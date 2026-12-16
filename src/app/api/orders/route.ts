import { NextResponse } from "next/server";
import {
  AdvanceStatus,
  MilestoneStatus,
  OrderStatus,
  OrderType,
  PaymentKind,
  SettlementStatus,
  StockStatus,
  UserRole,
} from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { computeLoyaltyTier, getLoyaltyBenefits } from "@/lib/loyalty";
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
        : { buyerId: auth.user.id };

  const orders = await prisma.order.findMany({
    where,
    include: {
      buyer: { select: { id: true, name: true, email: true, organizationName: true } },
      artisan: { select: { id: true, slug: true, displayName: true, district: true } },
      product: { select: { id: true, slug: true, title: true } },
      milestones: { orderBy: { stepOrder: "asc" } },
      payments: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

const directOrderSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(10000),
  shippingAddress: z.string().min(5).max(300),
  idempotencyKey: z.string().trim().min(8).max(100).optional(),
});

export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.BUYER, UserRole.WHOLESALER, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = directOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid direct order details", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: parsed.data.productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (parsed.data.quantity < product.moq) {
      return NextResponse.json(
        { error: `Minimum order quantity for this craft item is ${product.moq}.` },
        { status: 400 }
      );
    }

    const idempotencyKey =
      req.headers.get("x-idempotency-key")?.trim() || parsed.data.idempotencyKey || undefined;

    if (idempotencyKey) {
      const existingByKey = await prisma.order.findUnique({
        where: { idempotencyKey },
        include: { milestones: true },
      });
      if (existingByKey) {
        return NextResponse.json({ order: existingByKey, deduplicated: true }, { status: 200 });
      }
    }

    // Duplicate-order protection within 15 seconds for identical buyer+product+quantity
    const recentDuplicate = await prisma.order.findFirst({
      where: {
        buyerId: auth.user.id,
        productId: product.id,
        quantity: parsed.data.quantity,
        createdAt: { gte: new Date(Date.now() - 15_000) },
      },
    });
    if (recentDuplicate) {
      return NextResponse.json(
        { error: "Duplicate order prevented. Your recent order is already recorded.", order: recentDuplicate },
        { status: 409 }
      );
    }

    const totalAmountInr = product.priceInr * parsed.data.quantity;
    const benefits = getLoyaltyBenefits(auth.user.loyaltyTier);
    const platformFeeInr = Math.round((totalAmountInr * benefits.platformFeePercent) / 100);

    const order = await prisma.$transaction(async (tx) => {
      if (product.stockStatus === StockStatus.READY_TO_SHIP && product.inventoryCount > 0) {
        const res = await tx.product.updateMany({
          where: { id: product.id, inventoryCount: { gte: parsed.data.quantity } },
          data: { inventoryCount: { decrement: parsed.data.quantity } },
        });
        if (res.count === 0) {
          throw new Error("INSUFFICIENT_READY_STOCK");
        }
      }

      const created = await tx.order.create({
        data: {
          orderNumber: generateReferenceCode("KS"),
          buyerId: auth.user.id,
          artisanId: product.artisanId,
          orderType: OrderType.DIRECT_PRODUCT,
          productId: product.id,
          title: product.title,
          quantity: parsed.data.quantity,
          totalAmountInr,
          platformFeePercent: benefits.platformFeePercent,
          platformFeeInr,
          materialAdvanceInr: 0,
          balanceAmountInr: totalAmountInr,
          advanceStatus: AdvanceStatus.RELEASED_TO_ARTISAN,
          settlementStatus: SettlementStatus.SETTLED_SANDBOX,
          status: OrderStatus.PENDING_CONFIRMATION,
          shippingAddress: parsed.data.shippingAddress.trim(),
          idempotencyKey: idempotencyKey ?? null,
          logisticsSupportNote: "Protected craft packaging & pickup assistance eligible.",
          milestones: {
            create: [
              {
                stepOrder: 1,
                title: "Workshop Confirmation & Craft Check",
                description: "Artisan confirms availability or made-to-order loom/studio slot.",
                status: MilestoneStatus.PENDING,
              },
              {
                stepOrder: 2,
                title: "Protective Packaging & Dispatch",
                description: "Craft piece packed with regional provenance note for delivery.",
                status: MilestoneStatus.PENDING,
              },
            ],
          },
        },
        include: { milestones: true },
      });

      await tx.paymentRecord.create({
        data: {
          referenceNumber: generateReferenceCode("SBX"),
          orderId: created.id,
          buyerId: auth.user.id,
          artisanId: product.artisanId,
          paymentKind: PaymentKind.SANDBOX_DIRECT_PURCHASE,
          amountInr: totalAmountInr,
          isSandbox: true,
          recipientNote:
            "Sandbox simulated direct craft purchase ledger entry (no real funds moved).",
          status: "RECORDED_SANDBOX",
        },
      });

      const newSpend = auth.user.lifetimeSpendInr + totalAmountInr;
      const newCount = auth.user.completedOrderCount + 1;
      await tx.user.update({
        where: { id: auth.user.id },
        data: {
          lifetimeSpendInr: newSpend,
          completedOrderCount: newCount,
          loyaltyPoints: { increment: Math.round(totalAmountInr / 100) },
          loyaltyTier: computeLoyaltyTier(newSpend, newCount),
        },
      });

      return created;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "INSUFFICIENT_READY_STOCK") {
      return NextResponse.json(
        { error: "Requested ready-to-ship quantity exceeds current workshop stock." },
        { status: 409 }
      );
    }
    console.error("Create direct order error:", err);
    return NextResponse.json({ error: "Failed to place direct order" }, { status: 500 });
  }
}
