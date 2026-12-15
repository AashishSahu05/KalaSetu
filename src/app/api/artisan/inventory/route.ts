import { NextResponse } from "next/server";
import { StockStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const inventorySchema = z.object({
  productId: z.string().min(1),
  inventoryCount: z.coerce.number().int().min(0).max(100000),
  stockStatus: z.enum(["READY_TO_SHIP", "MADE_TO_ORDER"]),
});

export async function PATCH(req: Request) {
  const auth = await requireAuth([UserRole.ARTISAN]);
  if (!auth.user || !auth.user.artisanProfile) {
    return NextResponse.json({ error: "Artisan profile required" }, { status: 403 });
  }

  const parsed = inventorySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid inventory update" }, { status: 400 });
  }

  const prod = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
  if (!prod || prod.artisanId !== auth.user.artisanProfile.id) {
    return NextResponse.json({ error: "Product not found for this workshop" }, { status: 404 });
  }

  const updated = await prisma.product.update({
    where: { id: prod.id },
    data: {
      inventoryCount: parsed.data.inventoryCount,
      stockStatus:
        parsed.data.stockStatus === "READY_TO_SHIP"
          ? StockStatus.READY_TO_SHIP
          : StockStatus.MADE_TO_ORDER,
    },
  });

  return NextResponse.json({ product: updated });
}
