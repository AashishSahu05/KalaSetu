import { NextResponse } from "next/server";
import { StockStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const resaleSchema = z.object({
  artisanId: z.string().min(1),
  title: z.string().min(4).max(160),
  description: z.string().min(10).max(2000),
  priceInr: z.coerce.number().int().min(100).max(10000000),
  inventoryCount: z.coerce.number().int().min(1).max(10000),
  imageUrl: z.string().min(1),
});

/**
 * Allows Wholesalers to list eligible finished products for B2C sale
 * ONLY with mandatory artisan attribution and origin preservation.
 */
export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.WHOLESALER, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = resaleSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid B2C attributed listing fields" }, { status: 400 });
  }

  const artisan = await prisma.artisanProfile.findUnique({
    where: { id: parsed.data.artisanId },
  });
  if (!artisan) {
    return NextResponse.json({ error: "Originating artisan workshop not found" }, { status: 404 });
  }

  const slugBase = parsed.data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const product = await prisma.product.create({
    data: {
      artisanId: artisan.id,
      wholesalerSellerId: auth.user.id,
      isWholesaleResale: true,
      attributionNote: `Curated & stocked by ${auth.user.organizationName || auth.user.name} · Handcrafted in ${artisan.district} by ${artisan.displayName}.`,
      slug: `${slugBase || "craft"}-w-${Date.now().toString(36)}`,
      title: parsed.data.title.trim(),
      craftType: artisan.craftSpecialization,
      district: artisan.district,
      description: parsed.data.description.trim(),
      story: `Sourced from ${artisan.displayName} (${artisan.district}) with mandatory artisan attribution preserved.`,
      priceInr: parsed.data.priceInr,
      moq: 1,
      inventoryCount: parsed.data.inventoryCount,
      stockStatus: StockStatus.READY_TO_SHIP,
      leadTimeDays: 5,
      materials: artisan.materials.length > 0 ? artisan.materials : ["Regional Craft Media"],
      customizable: false,
      imageUrl: parsed.data.imageUrl,
      galleryUrls: [parsed.data.imageUrl],
      giClusterTag: artisan.giNote || `${artisan.district} Craft Region`,
      isDemo: false,
    },
  });

  return NextResponse.json({ product }, { status: 201 });
}
