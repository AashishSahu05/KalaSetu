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
    auth.user.role === UserRole.ADMIN
      ? {}
      : auth.user.role === UserRole.ARTISAN && auth.user.artisanProfile
        ? { artisanId: auth.user.artisanProfile.id }
        : { bulkRfq: { buyerId: auth.user.id } };

  const allocations = await prisma.wholesalerAllocation.findMany({
    where,
    include: {
      bulkRfq: { select: { rfqNumber: true, title: true, quantity: true } },
      artisan: {
        select: { id: true, slug: true, displayName: true, district: true, monthlyCapacityUnits: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ allocations });
}

const allocationSchema = z.object({
  bulkRfqId: z.string().min(1),
  artisanId: z.string().min(1),
  allocatedUnits: z.coerce.number().int().min(1).max(100000),
  reservedCapacityUnits: z.coerce.number().int().min(1).max(100000),
  agreedUnitPriceInr: z.coerce.number().int().min(50).max(10000000),
  rawMaterialBatchNote: z.string().max(400).optional(),
});

export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.WHOLESALER, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (
    auth.user.role === UserRole.WHOLESALER &&
    auth.user.wholesalerStatus === "REJECTED"
  ) {
    return NextResponse.json(
      { error: "Wholesaler account is not approved for capacity reservation." },
      { status: 403 }
    );
  }

  const parsed = allocationSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid allocation payload" }, { status: 400 });
  }

  const [rfq, artisan, existingReserved] = await Promise.all([
    prisma.bulkRfq.findUnique({ where: { id: parsed.data.bulkRfqId } }),
    prisma.artisanProfile.findUnique({ where: { id: parsed.data.artisanId } }),
    prisma.wholesalerAllocation.aggregate({
      where: { artisanId: parsed.data.artisanId, status: "RESERVED" },
      _sum: { reservedCapacityUnits: true },
    }),
  ]);

  if (!rfq) {
    return NextResponse.json({ error: "RFQ not found" }, { status: 404 });
  }
  if (!artisan) {
    return NextResponse.json({ error: "Artisan workshop not found" }, { status: 404 });
  }
  if (auth.user.role !== UserRole.ADMIN && rfq.buyerId !== auth.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const alreadyReserved = existingReserved._sum.reservedCapacityUnits ?? 0;
  const remaining = Math.max(0, artisan.monthlyCapacityUnits - alreadyReserved);
  if (parsed.data.reservedCapacityUnits > remaining) {
    return NextResponse.json(
      {
        error: `Exceeds remaining monthly capacity (${remaining} of ${artisan.monthlyCapacityUnits} units available).`,
      },
      { status: 409 }
    );
  }

  const allocation = await prisma.wholesalerAllocation.create({
    data: {
      allocationNumber: generateReferenceCode("ALLOC"),
      bulkRfqId: parsed.data.bulkRfqId,
      artisanId: parsed.data.artisanId,
      allocatedUnits: parsed.data.allocatedUnits,
      reservedCapacityUnits: parsed.data.reservedCapacityUnits,
      agreedUnitPriceInr: parsed.data.agreedUnitPriceInr,
      rawMaterialBatchNote: parsed.data.rawMaterialBatchNote?.trim() || null,
      status: "RESERVED",
    },
  });

  return NextResponse.json({ allocation }, { status: 201 });
}
