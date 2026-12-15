import { NextResponse } from "next/server";
import { RfqStatus, UserRole } from "@prisma/client";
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
            OR: [{ artisanId: auth.user.artisanProfile.id }, { artisanId: null }],
          }
        : { buyerId: auth.user.id };

  const rfqs = await prisma.bulkRfq.findMany({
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

  return NextResponse.json({ rfqs });
}

const createRfqSchema = z.object({
  artisanId: z.string().optional().nullable(),
  organizationName: z.string().min(2).max(140),
  title: z.string().min(4).max(160),
  craftCategory: z.string().min(2).max(120),
  districtPreference: z.string().max(80).optional().nullable(),
  description: z.string().min(10).max(2500),
  materialPreferences: z.string().min(2).max(500),
  quantity: z.coerce.number().int().min(5).max(500000),
  targetBudgetInr: z.coerce.number().int().min(1000).max(500000000),
  deliveryLocation: z.string().min(2).max(200),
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
    const parsed = createRfqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid Bulk RFQ payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const rfq = await prisma.bulkRfq.create({
      data: {
        rfqNumber: generateReferenceCode("RFQ"),
        buyerId: auth.user.id,
        artisanId: d.artisanId || null,
        organizationName: d.organizationName.trim(),
        title: d.title.trim(),
        craftCategory: d.craftCategory.trim(),
        districtPreference: d.districtPreference?.trim() || null,
        description: d.description.trim(),
        materialPreferences: d.materialPreferences.trim(),
        quantity: d.quantity,
        targetBudgetInr: d.targetBudgetInr,
        deliveryLocation: d.deliveryLocation.trim(),
        deadlineDate: d.deadlineDate ? new Date(d.deadlineDate) : null,
        referenceImageUrls: d.referenceImageUrls,
        status: RfqStatus.OPEN,
      },
    });

    return NextResponse.json({ rfq }, { status: 201 });
  } catch (err) {
    console.error("Create RFQ error:", err);
    return NextResponse.json({ error: "Failed to submit Bulk RFQ" }, { status: 500 });
  }
}
