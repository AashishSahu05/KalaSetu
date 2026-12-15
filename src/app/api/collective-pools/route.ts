import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";

export async function GET() {
  const pools = await prisma.collectivePool.findMany({
    include: {
      artisan: {
        select: { slug: true, displayName: true, district: true, craftSpecialization: true },
      },
      _count: { select: { participants: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ pools });
}

const joinOrCreateSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("JOIN"),
    poolId: z.string().min(1),
    unitsBooked: z.coerce.number().int().min(1).max(10000),
    notes: z.string().max(400).optional(),
  }),
  z.object({
    action: z.literal("CREATE"),
    artisanId: z.string().min(1),
    title: z.string().min(4).max(160),
    craftCategory: z.string().min(2).max(120),
    district: z.string().min(2).max(80),
    targetUnits: z.coerce.number().int().min(10).max(100000),
    unitPriceTargetInr: z.coerce.number().int().min(50).max(10000000),
    description: z.string().min(10).max(1500),
  }),
]);

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = joinOrCreateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid collective pool request" }, { status: 400 });
  }

  if (parsed.data.action === "JOIN") {
    const pool = await prisma.collectivePool.findUnique({
      where: { id: parsed.data.poolId },
    });
    if (!pool) {
      return NextResponse.json({ error: "Collective pool not found" }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.collectivePoolParticipant.create({
        data: {
          poolId: pool.id,
          userId: auth.user.id,
          unitsBooked: parsed.data.action === "JOIN" ? parsed.data.unitsBooked : 1,
          notes: parsed.data.action === "JOIN" ? parsed.data.notes?.trim() || null : null,
        },
      });
      const newTotal = pool.committedUnits + (parsed.data.action === "JOIN" ? parsed.data.unitsBooked : 0);
      return tx.collectivePool.update({
        where: { id: pool.id },
        data: {
          committedUnits: newTotal,
          status: newTotal >= pool.targetUnits ? "TARGET_MET" : "OPEN",
        },
      });
    });

    return NextResponse.json({ pool: updated });
  }

  const d = parsed.data;
  const created = await prisma.collectivePool.create({
    data: {
      poolCode: generateReferenceCode("POOL"),
      artisanId: d.artisanId,
      title: d.title.trim(),
      craftCategory: d.craftCategory.trim(),
      district: d.district.trim(),
      targetUnits: d.targetUnits,
      committedUnits: 0,
      unitPriceTargetInr: d.unitPriceTargetInr,
      description: d.description.trim(),
      status: "OPEN",
      isDemo: false,
    },
  });

  return NextResponse.json({ pool: created }, { status: 201 });
}
