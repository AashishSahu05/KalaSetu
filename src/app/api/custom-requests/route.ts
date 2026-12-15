import { NextResponse } from "next/server";
import { RequestStatus, UserRole } from "@prisma/client";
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
    auth.user.role === UserRole.ADMIN
      ? {}
      : auth.user.role === UserRole.ARTISAN && auth.user.artisanProfile
        ? {
            OR: [
              { artisanId: auth.user.artisanProfile.id },
              { artisanId: null },
            ],
          }
        : { buyerId: auth.user.id };

  const requests = await prisma.customRequest.findMany({
    where,
    include: {
      buyer: { select: { id: true, name: true, organizationName: true } },
      artisan: { select: { id: true, slug: true, displayName: true, district: true } },
      quotations: {
        include: {
          artisan: { select: { id: true, slug: true, displayName: true, district: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      order: { select: { id: true, orderNumber: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ requests });
}

const createCustomRequestSchema = z.object({
  artisanId: z.string().optional().nullable(),
  title: z.string().min(4).max(160),
  craftType: z.string().min(2).max(120),
  districtPreference: z.string().max(80).optional().nullable(),
  description: z.string().min(10).max(2500),
  materialPreferences: z.string().min(2).max(500),
  dimensionsOrSpecs: z.string().max(500).optional().nullable(),
  quantity: z.coerce.number().int().min(1).max(100000),
  budgetInr: z.coerce.number().int().min(500).max(100000000),
  deadlineDate: z.string().optional().nullable(),
  referenceImageUrls: z.array(z.string()).max(6).default([]),
});

export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.BUYER, UserRole.WHOLESALER, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = createCustomRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid custom commission request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.customRequest.create({
      data: {
        requestNumber: generateReferenceCode("CUST"),
        buyerId: auth.user.id,
        artisanId: d.artisanId || null,
        title: d.title.trim(),
        craftType: d.craftType.trim(),
        districtPreference: d.districtPreference?.trim() || null,
        description: d.description.trim(),
        materialPreferences: d.materialPreferences.trim(),
        dimensionsOrSpecs: d.dimensionsOrSpecs?.trim() || null,
        quantity: d.quantity,
        budgetInr: d.budgetInr,
        deadlineDate: d.deadlineDate ? new Date(d.deadlineDate) : null,
        referenceImageUrls: d.referenceImageUrls,
        status: RequestStatus.SUBMITTED,
      },
    });

    return NextResponse.json({ request: created }, { status: 201 });
  } catch (err) {
    console.error("Create custom request error:", err);
    return NextResponse.json({ error: "Failed to submit custom commission" }, { status: 500 });
  }
}
