import { NextResponse } from "next/server";
import {
  AdvanceStatus,
  MilestoneStatus,
  OrderStatus,
  OrderType,
  PaymentKind,
  SettlementStatus,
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

  const items = await prisma.cartItem.findMany({
    where: { userId: auth.user.id },
    include: {
      product: {
        include: {
          artisan: {
            select: { id: true, slug: true, displayName: true, district: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ items });
}

const addCartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(1000).default(1),
});

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();

  // Checkout action converts current cart into persisted orders
  if (body && body.action === "CHECKOUT") {
    const address =
      typeof body.shippingAddress === "string" && body.shippingAddress.trim().length >= 5
        ? body.shippingAddress.trim()
        : null;
    if (!address) {
      return NextResponse.json(
        { error: "Please provide a valid shipping address (minimum 5 characters)." },
        { status: 400 }
      );
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: auth.user.id },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const benefits = getLoyaltyBenefits(auth.user.loyaltyTier);

    const createdOrders = await prisma.$transaction(async (tx) => {
      const orders = [];
      let totalOrderSpend = 0;

      for (const item of cartItems) {
        const effectiveQty = Math.max(item.quantity, item.product.moq);
        const totalAmountInr = item.product.priceInr * effectiveQty;
        const platformFeeInr = Math.round(
          (totalAmountInr * benefits.platformFeePercent) / 100
        );
        totalOrderSpend += totalAmountInr;

        const order = await tx.order.create({
          data: {
            orderNumber: generateReferenceCode("KS"),
            buyerId: auth.user.id,
            artisanId: item.product.artisanId,
            orderType: OrderType.DIRECT_PRODUCT,
            productId: item.product.id,
            title: item.product.title,
            quantity: effectiveQty,
            totalAmountInr,
            platformFeePercent: benefits.platformFeePercent,
            platformFeeInr,
            materialAdvanceInr: 0,
            balanceAmountInr: totalAmountInr,
            advanceStatus: AdvanceStatus.RELEASED_TO_ARTISAN,
            settlementStatus: SettlementStatus.SETTLED_SANDBOX,
            status: OrderStatus.PENDING_CONFIRMATION,
            shippingAddress: address,
            logisticsSupportNote: "Protected craft packaging & pickup assistance eligible.",
            milestones: {
              create: [
                {
                  stepOrder: 1,
                  title: "Workshop Confirmation & Craft Check",
                  description: "Artisan confirms workshop stock or loom slot.",
                  status: MilestoneStatus.PENDING,
                },
                {
                  stepOrder: 2,
                  title: "Protective Packaging & Dispatch",
                  description: "Craft piece packed with regional provenance card.",
                  status: MilestoneStatus.PENDING,
                },
              ],
            },
          },
        });

        await tx.paymentRecord.create({
          data: {
            referenceNumber: generateReferenceCode("SBX"),
            orderId: order.id,
            buyerId: auth.user.id,
            artisanId: item.product.artisanId,
            paymentKind: PaymentKind.SANDBOX_DIRECT_PURCHASE,
            amountInr: totalAmountInr,
            isSandbox: true,
            recipientNote:
              "Sandbox simulated cart checkout ledger entry (no real funds moved).",
            status: "RECORDED_SANDBOX",
          },
        });

        orders.push(order);
      }

      await tx.cartItem.deleteMany({ where: { userId: auth.user.id } });

      const newSpend = auth.user.lifetimeSpendInr + totalOrderSpend;
      const newCount = auth.user.completedOrderCount + orders.length;
      const nextTier = computeLoyaltyTier(newSpend, newCount);
      await tx.user.update({
        where: { id: auth.user.id },
        data: {
          lifetimeSpendInr: newSpend,
          completedOrderCount: newCount,
          loyaltyPoints: { increment: Math.round(totalOrderSpend / 100) },
          loyaltyTier: nextTier,
        },
      });

      return orders;
    });

    return NextResponse.json({ orders: createdOrders }, { status: 201 });
  }

  const parsed = addCartSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const qty = Math.max(parsed.data.quantity, product.moq);
  const item = await prisma.cartItem.upsert({
    where: {
      userId_productId: {
        userId: auth.user.id,
        productId: product.id,
      },
    },
    update: { quantity: qty },
    create: {
      userId: auth.user.id,
      productId: product.id,
      quantity: qty,
    },
  });

  return NextResponse.json({ item }, { status: 201 });
}

export async function DELETE(req: Request) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");

  if (productId) {
    await prisma.cartItem.deleteMany({
      where: { userId: auth.user.id, productId },
    });
  } else {
    await prisma.cartItem.deleteMany({ where: { userId: auth.user.id } });
  }

  return NextResponse.json({ ok: true });
}
