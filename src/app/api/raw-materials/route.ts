import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";

export async function GET() {
  const [suppliers, batches] = await Promise.all([
    prisma.rawMaterialSupplier.findMany({
      include: {
        listings: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.rawMaterialBatch.findMany({
      take: 20,
      include: {
        listing: {
          include: {
            supplier: { select: { name: true, district: true, supplierCode: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({ suppliers, batches });
}

const rawMaterialActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("PROCURE_BATCH"),
    listingId: z.string().min(1),
    quantityUnits: z.coerce.number().int().min(1).max(10000),
    orderId: z.string().optional().nullable(),
  }),
  z.object({
    action: z.literal("REGISTER_SUPPLIER"),
    name: z.string().min(3).max(140),
    district: z.string().min(2).max(80),
    specialty: z.string().min(3).max(140),
    contactInfo: z.string().min(4).max(200),
    listingTitle: z.string().min(3).max(160),
    materialGrade: z.string().min(2).max(100),
    unit: z.string().min(1).max(40),
    pricePerUnitInr: z.coerce.number().int().min(10).max(1000000),
    availableUnits: z.coerce.number().int().min(1).max(100000),
    description: z.string().min(6).max(600),
  }),
]);

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = rawMaterialActionSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid raw material request" }, { status: 400 });
  }

  if (parsed.data.action === "PROCURE_BATCH") {
    const procureData = parsed.data;
    const listing = await prisma.rawMaterialListing.findUnique({
      where: { id: procureData.listingId },
      include: { supplier: true },
    });
    if (!listing) {
      return NextResponse.json({ error: "Raw material listing not found" }, { status: 404 });
    }
    if (procureData.quantityUnits > listing.availableUnits) {
      return NextResponse.json(
        { error: `Only ${listing.availableUnits} ${listing.unit} available in this batch.` },
        { status: 409 }
      );
    }

    const batch = await prisma.$transaction(async (tx) => {
      await tx.rawMaterialListing.update({
        where: { id: listing.id },
        data: { availableUnits: { decrement: procureData.quantityUnits } },
      });

      const created = await tx.rawMaterialBatch.create({
        data: {
          batchCode: generateReferenceCode("RMB"),
          listingId: listing.id,
          buyerUserId: auth.user.id,
          quantityUnits: procureData.quantityUnits,
          totalCostInr: listing.pricePerUnitInr * procureData.quantityUnits,
          qualityGrade: listing.materialGrade,
          originTrace: `${listing.originRegion} · Supplied by ${listing.supplier.name} (${listing.supplier.supplierCode})`,
          status: "ALLOCATED_SANDBOX",
        },
      });

      if (procureData.orderId) {
        await tx.order.update({
          where: { id: procureData.orderId },
          data: { rawMaterialBatchId: created.id },
        });
      }

      return created;
    });

    return NextResponse.json({ batch }, { status: 201 });
  }

  if (auth.user.role === UserRole.BUYER) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const d = parsed.data;
  const supplier = await prisma.rawMaterialSupplier.create({
    data: {
      supplierCode: generateReferenceCode("SUP"),
      name: d.name.trim(),
      district: d.district.trim(),
      specialty: d.specialty.trim(),
      contactInfo: d.contactInfo.trim(),
      verifiedCluster: auth.user.role === UserRole.ADMIN,
      isDemo: false,
      listings: {
        create: {
          title: d.listingTitle.trim(),
          materialGrade: d.materialGrade.trim(),
          unit: d.unit.trim(),
          pricePerUnitInr: d.pricePerUnitInr,
          availableUnits: d.availableUnits,
          originRegion: `${d.district.trim()}, Uttar Pradesh`,
          description: d.description.trim(),
          isDemo: false,
        },
      },
    },
    include: { listings: true },
  });

  return NextResponse.json({ supplier }, { status: 201 });
}
