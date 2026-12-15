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

  const parsed = allocationSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid allocation payload" }, { status: 400 });
  }

  const rfq = await prisma.bulkRfq.findUnique({ where: { id: parsed.data.bulkRfqId } });
  if (!rfq) {
    return NextResponse.json({ error: "RFQ not found" }, { status: 404 });
  }
  if (auth.user.role !== UserRole.ADMIN && rfq.buyerId !== auth.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
