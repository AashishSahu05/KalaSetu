import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim();

  if (code) {
    const passport = await prisma.digitalCraftPassport.findUnique({
      where: { passportCode: code },
      include: {
        artisan: {
          select: {
            slug: true,
            displayName: true,
            district: true,
            craftSpecialization: true,
            verificationStatus: true,
            giStatus: true,
            isDemo: true,
          },
        },
        product: { select: { slug: true, title: true, imageUrl: true } },
        order: {
          select: {
            orderNumber: true,
            qualityInspectionStatus: true,
            rawMaterialBatch: {
              select: { batchCode: true, originTrace: true, qualityGrade: true },
            },
          },
        },
      },
    });
    if (!passport) {
      return NextResponse.json({ error: "Digital Craft Passport not found" }, { status: 404 });
    }
    return NextResponse.json({ passport });
  }

  const passports = await prisma.digitalCraftPassport.findMany({
    take: 12,
    include: {
      artisan: {
        select: {
          slug: true,
          displayName: true,
          district: true,
          craftSpecialization: true,
          verificationStatus: true,
          isDemo: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ passports });
}

const createPassportSchema = z.object({
  orderId: z.string().optional().nullable(),
  productId: z.string().optional().nullable(),
  craftName: z.string().min(3).max(160),
  rawMaterialOrigin: z.string().min(4).max(400),
  giStatusNote: z.string().min(4).max(400),
  qualityInspectionSummary: z.string().min(4).max(600),
});

export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.ARTISAN, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = createPassportSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid Craft Passport fields" }, { status: 400 });
  }

  const artisanId = auth.user.artisanProfile?.id;
  if (!artisanId) {
    return NextResponse.json({ error: "Artisan profile required to issue Craft Passport" }, { status: 403 });
  }

  if (parsed.data.orderId) {
    const order = await prisma.order.findUnique({
      where: { id: parsed.data.orderId },
      include: { craftPassport: true },
    });
    if (!order || (auth.user.role !== UserRole.ADMIN && order.artisanId !== artisanId)) {
      return NextResponse.json({ error: "Order not found for this workshop" }, { status: 404 });
    }
    if (order.craftPassport) {
      return NextResponse.json(
        { error: "A Craft Passport has already been issued for this order." },
        { status: 409 }
      );
    }
  }

  if (parsed.data.productId) {
    const prod = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
    if (!prod || (auth.user.role !== UserRole.ADMIN && prod.artisanId !== artisanId)) {
      return NextResponse.json({ error: "Product not found for this workshop" }, { status: 404 });
    }
  }

  const artisan = await prisma.artisanProfile.findUniqueOrThrow({ where: { id: artisanId } });

  const passport = await prisma.digitalCraftPassport.create({
    data: {
      passportCode: generateReferenceCode("KSP"),
      orderId: parsed.data.orderId || null,
      productId: parsed.data.productId || null,
      artisanId: artisan.id,
      craftName: parsed.data.craftName.trim(),
      district: artisan.district,
      rawMaterialOrigin: parsed.data.rawMaterialOrigin.trim(),
      giStatusNote: parsed.data.giStatusNote.trim(),
      isOfficialGiCertified: false,
      qualityInspectionSummary: parsed.data.qualityInspectionSummary.trim(),
      isDemo: artisan.isDemo,
    },
  });

  return NextResponse.json({ passport }, { status: 201 });
}
