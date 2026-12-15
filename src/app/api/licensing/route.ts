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
        : { licenseeId: auth.user.id };

  const licenses = await prisma.designLicense.findMany({
    where,
    include: {
      artisan: { select: { slug: true, displayName: true, district: true } },
      licensee: { select: { name: true, organizationName: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ licenses });
}

const licenseSchema = z.object({
  artisanId: z.string().min(1),
  designTitle: z.string().min(4).max(160),
  craftForm: z.string().min(2).max(120),
  royaltyPercent: z.coerce.number().min(1).max(25),
  fixedLicenseFeeInr: z.coerce.number().int().min(1000).max(5000000),
  termsSummary: z.string().min(10).max(1000),
});

export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.WHOLESALER, UserRole.BUYER, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = licenseSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid design license request" }, { status: 400 });
  }

  const license = await prisma.designLicense.create({
    data: {
      licenseNumber: generateReferenceCode("LIC"),
      artisanId: parsed.data.artisanId,
      licenseeId: auth.user.id,
      designTitle: parsed.data.designTitle.trim(),
      craftForm: parsed.data.craftForm.trim(),
      royaltyPercent: parsed.data.royaltyPercent,
      fixedLicenseFeeInr: parsed.data.fixedLicenseFeeInr,
      accruedRoyaltySandboxInr: 0,
      termsSummary: `${parsed.data.termsSummary.trim()} [Design royalties tracked separately from craftsmanship wages]`,
      status: "ACTIVE_SANDBOX",
    },
  });

  return NextResponse.json({ license }, { status: 201 });
}

const royaltySchema = z.object({
  licenseId: z.string().min(1),
  unitsSoldInBatch: z.coerce.number().int().min(1).max(100000),
  unitRetailValueInr: z.coerce.number().int().min(100).max(1000000),
});

export async function PATCH(req: Request) {
  const auth = await requireAuth([UserRole.WHOLESALER, UserRole.ARTISAN, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = royaltySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid royalty batch payload" }, { status: 400 });
  }

  const existing = await prisma.designLicense.findUnique({
    where: { id: parsed.data.licenseId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Design license not found" }, { status: 404 });
  }

  const isAllowed =
    auth.user.role === UserRole.ADMIN ||
    existing.licenseeId === auth.user.id ||
    auth.user.artisanProfile?.id === existing.artisanId;

  if (!isAllowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const royaltyIncrement = Math.round(
    (parsed.data.unitsSoldInBatch *
      parsed.data.unitRetailValueInr *
      existing.royaltyPercent) /
      100
  );

  const updated = await prisma.designLicense.update({
    where: { id: existing.id },
    data: {
      accruedRoyaltySandboxInr: { increment: royaltyIncrement },
    },
  });

  return NextResponse.json({ license: updated, royaltyIncrement });
}
