import { NextResponse } from "next/server";
import { UserRole, VerificationStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const adminVerifySchema = z.object({
  verificationStatus: z.enum(["DEMO_SAMPLE", "PENDING_REVIEW", "VERIFIED"]),
  isDemo: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth([UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = adminVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid verification payload" }, { status: 400 });
  }

  const existing = await prisma.artisanProfile.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Artisan profile not found" }, { status: 404 });
  }

  if (existing.isDemo && parsed.data.verificationStatus === "VERIFIED") {
    return NextResponse.json(
      {
        error:
          "Demo sample workshop profiles cannot be elevated to VERIFIED commercial status.",
      },
      { status: 400 }
    );
  }

  const updated = await prisma.artisanProfile.update({
    where: { id },
    data: {
      verificationStatus: parsed.data.verificationStatus as VerificationStatus,
      ...(parsed.data.isDemo !== undefined && !existing.isDemo
        ? { isDemo: parsed.data.isDemo }
        : {}),
    },
  });

  return NextResponse.json({ artisan: updated });
}
