import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where =
    auth.user.role === UserRole.ADMIN ? {} : { applicantId: auth.user.id };

  const applications = await prisma.financingApplication.findMany({
    where,
    include: { applicant: { select: { name: true, role: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ applications });
}

const financingSchema = z.object({
  programType: z.enum([
    "ARTISAN_RAW_MATERIAL_ADVANCE",
    "ARTISAN_EARLY_PAYMENT",
    "WHOLESALER_BNPL_DEMO",
  ]),
  amountInr: z.coerce.number().int().min(1000).max(5000000),
  purpose: z.string().min(6).max(600),
});

/**
 * Strictly sandbox-only financial empowerment workflow.
 * Does NOT disburse credit, move real funds, or imply regulated lending approval.
 */
export async function POST(req: Request) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = financingSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid sandbox financing request" }, { status: 400 });
  }

  const eligibilityScore =
    auth.user.role === UserRole.WHOLESALER && auth.user.completedOrderCount >= 3
      ? "SANDBOX_PRE_QUALIFIED_HIGH (Demo Only)"
      : auth.user.role === UserRole.ARTISAN
        ? "SANDBOX_ORDER_BACKED_ELIGIBLE (Demo Only)"
        : "SANDBOX_UNDER_REVIEW (Demo Only)";

  const application = await prisma.financingApplication.create({
    data: {
      applicationNumber: generateReferenceCode("FIN"),
      applicantId: auth.user.id,
      applicantRole: auth.user.role,
      programType: parsed.data.programType,
      amountInr: parsed.data.amountInr,
      purpose: parsed.data.purpose.trim(),
      eligibilityScore,
      isSandbox: true,
      status: "SANDBOX_SUBMITTED",
    },
  });

  return NextResponse.json({ application }, { status: 201 });
}
