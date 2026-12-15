import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { getLoyaltyBenefits } from "@/lib/loyalty";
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
        : { wholesalerId: auth.user.id };

  const contracts = await prisma.sourcingContract.findMany({
    where,
    include: {
      artisan: { select: { slug: true, displayName: true, district: true } },
      wholesaler: { select: { name: true, organizationName: true, loyaltyTier: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ contracts });
}

const contractSchema = z.object({
  artisanId: z.string().min(1),
  title: z.string().min(4).max(160),
  craftCategory: z.string().min(2).max(120),
  committedMonthlyUnits: z.coerce.number().int().min(5).max(50000),
  agreedUnitPriceInr: z.coerce.number().int().min(50).max(10000000),
  termsSummary: z.string().min(10).max(1500),
});

export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.WHOLESALER, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = contractSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid sourcing contract data" }, { status: 400 });
  }

  const benefits = getLoyaltyBenefits(auth.user.loyaltyTier);

  const contract = await prisma.sourcingContract.create({
    data: {
      contractNumber: generateReferenceCode("CON"),
      wholesalerId: auth.user.id,
      artisanId: parsed.data.artisanId,
      title: parsed.data.title.trim(),
      craftCategory: parsed.data.craftCategory.trim(),
      committedMonthlyUnits: parsed.data.committedMonthlyUnits,
      agreedUnitPriceInr: parsed.data.agreedUnitPriceInr,
      platformFeePercent: benefits.platformFeePercent,
      exclusivityAllowed: false, // Never impose compulsory exclusivity
      consentConfirmed: true,
      termsSummary: parsed.data.termsSummary.trim(),
      status: "ACTIVE_SANDBOX",
    },
  });

  return NextResponse.json({ contract }, { status: 201 });
}
