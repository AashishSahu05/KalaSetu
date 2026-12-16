import { NextResponse } from "next/server";
import { Prisma, UserRole, VerificationStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { isProductionStrictMode } from "@/lib/security";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const craft = searchParams.get("craft")?.trim() || "";
  const district = searchParams.get("district")?.trim() || "";
  const customOnly = searchParams.get("customOnly") === "true";
  const minCapacity = Number(searchParams.get("minCapacity") || "0");
  const verification = searchParams.get("verification")?.trim() || "";

  const where: Prisma.ArtisanProfileWhereInput = isProductionStrictMode()
    ? { isDemo: false, verificationStatus: { not: VerificationStatus.DEMO_SAMPLE } }
    : {};

  if (q) {
    where.OR = [
      { displayName: { contains: q, mode: "insensitive" } },
      { craftSpecialization: { contains: q, mode: "insensitive" } },
      { district: { contains: q, mode: "insensitive" } },
      { bio: { contains: q, mode: "insensitive" } },
      { products: { some: { title: { contains: q, mode: "insensitive" } } } },
    ];
  }
  if (craft) {
    where.craftSpecialization = { contains: craft, mode: "insensitive" };
  }
  if (district) {
    where.district = { contains: district, mode: "insensitive" };
  }
  if (customOnly) {
    where.acceptsCustomOrders = true;
  }
  if (minCapacity > 0 && !Number.isNaN(minCapacity)) {
    where.monthlyCapacityUnits = { gte: minCapacity };
  }
  if (
    verification &&
    ["DEMO_SAMPLE", "PENDING_REVIEW", "VERIFIED"].includes(verification)
  ) {
    where.verificationStatus = verification as VerificationStatus;
  }

  const artisans = await prisma.artisanProfile.findMany({
    where,
    include: {
      _count: { select: { products: true, portfolioItems: true } },
    },
    orderBy: [{ isDemo: "asc" }, { experienceYears: "desc" }],
  });

  return NextResponse.json({ artisans });
}

const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(120).optional(),
  craftSpecialization: z.string().min(2).max(120).optional(),
  district: z.string().min(2).max(80).optional(),
  experienceYears: z.coerce.number().int().min(0).max(80).optional(),
  bio: z.string().min(10).max(1000).optional(),
  story: z.string().min(10).max(3000).optional(),
  minOrderQuantity: z.coerce.number().int().min(1).max(10000).optional(),
  monthlyCapacityUnits: z.coerce.number().int().min(1).max(100000).optional(),
  estimatedLeadDays: z.coerce.number().int().min(1).max(365).optional(),
  acceptsCustomOrders: z.boolean().optional(),
  acceptsBulkOrders: z.boolean().optional(),
  materials: z.array(z.string()).optional(),
  customizationCapabilities: z.array(z.string()).optional(),
  businessContactEmail: z.string().email().optional().nullable(),
  businessContactPhone: z.string().max(30).optional().nullable(),
  contactConsentGiven: z.boolean().optional(),
  fairPriceFloorMinInr: z.coerce.number().int().min(100).max(10000000).optional().nullable(),
  giNote: z.string().max(400).optional().nullable(),
  allowCollaborations: z.boolean().optional(),
  serviceableRegions: z.array(z.string().min(2).max(60)).max(15).optional(),
  verificationDocUrl: z.string().max(240).optional().nullable(),
  commercialConsentAccepted: z.boolean().optional(),
  privacyConsentAccepted: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  const auth = await requireAuth([UserRole.ARTISAN]);
  if (!auth.user || !auth.user.artisanProfile) {
    return NextResponse.json(
      { error: auth.error || "Artisan profile not found" },
      { status: auth.status === 200 ? 404 : auth.status }
    );
  }

  try {
    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid workshop update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await prisma.artisanProfile.update({
      where: { id: auth.user.artisanProfile.id },
      data: parsed.data,
    });

    return NextResponse.json({ artisan: updated });
  } catch (err) {
    console.error("Artisan update error:", err);
    return NextResponse.json({ error: "Failed to update workshop profile" }, { status: 500 });
  }
}
