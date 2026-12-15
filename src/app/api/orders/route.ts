import { NextResponse } from "next/server";
import {
  AdvanceStatus,
  MilestoneStatus,
  OrderStatus,
  OrderType,
  PaymentKind,
  SettlementStatus,
  UserRole,
} from "@prisma/client";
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

    const totalAmountInr = product.priceInr * parsed.data.quantity;

    const order = await prisma.$transaction(async (tx) => {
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
          materialAdvanceInr: 0,
          balanceAmountInr: totalAmountInr,
          advanceStatus: AdvanceStatus.RELEASED_TO_ARTISAN,
          settlementStatus: SettlementStatus.SETTLED_SANDBOX,
          status: OrderStatus.PENDING_CONFIRMATION,
          shippingAddress: parsed.data.shippingAddress.trim(),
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

      return created;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("Create direct order error:", err);
    return NextResponse.json({ error: "Failed to place direct order" }, { status: 500 });
  }
}
