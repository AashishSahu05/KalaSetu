import { NextResponse } from "next/server";
import { StockStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { isProductionStrictMode } from "@/lib/security";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const craftType = searchParams.get("craftType")?.trim() || "";
  const district = searchParams.get("district")?.trim() || "";

  const products = await prisma.product.findMany({
    where: {
      ...(isProductionStrictMode() ? { isDemo: false, artisan: { isDemo: false } } : {}),
      ...(craftType ? { craftType: { contains: craftType, mode: "insensitive" } } : {}),
      ...(district ? { district: { contains: district, mode: "insensitive" } } : {}),
    },
    include: {
      artisan: {
        select: {
          id: true,
          slug: true,
          displayName: true,
          district: true,
          verificationStatus: true,
          isDemo: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

const createProductSchema = z.object({
  title: z.string().min(3).max(160),
  craftType: z.string().min(2).max(120),
  district: z.string().min(2).max(80),
  description: z.string().min(10).max(2000),
  story: z.string().min(5).max(1500),
  priceInr: z.coerce.number().int().min(100).max(10000000),
  moq: z.coerce.number().int().min(1).max(5000).default(1),
  stockStatus: z.enum(["READY_TO_SHIP", "MADE_TO_ORDER"]).default("MADE_TO_ORDER"),
  leadTimeDays: z.coerce.number().int().min(1).max(180).default(14),
  materials: z.array(z.string()).min(1),
  customizable: z.boolean().default(true),
  imageUrl: z.string().min(1).default("/images/crafts/banarasi-brocade.jpg"),
});

export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.ARTISAN]);
  if (!auth.user || !auth.user.artisanProfile) {
    return NextResponse.json(
      { error: auth.error || "Artisan profile required" },
      { status: auth.status === 200 ? 403 : auth.status }
    );
  }

  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product details", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const baseSlug = parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const product = await prisma.product.create({
      data: {
        ...parsed.data,
        stockStatus:
          parsed.data.stockStatus === "READY_TO_SHIP"
            ? StockStatus.READY_TO_SHIP
            : StockStatus.MADE_TO_ORDER,
        slug: `${baseSlug || "craft"}-${Date.now().toString(36)}`,
        artisanId: auth.user.artisanProfile.id,
        isDemo: false,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Failed to publish craft item" }, { status: 500 });
  }
}
