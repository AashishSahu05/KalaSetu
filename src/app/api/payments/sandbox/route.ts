import { NextResponse } from "next/server";
import {
  AdvanceStatus,
  OrderStatus,
  PaymentKind,
  SettlementStatus,
  UserRole,
} from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";

const sandboxPaymentSchema = z.object({
  orderId: z.string().min(1),
  kind: z.enum(["MATERIAL_ADVANCE", "FINAL_SETTLEMENT"]),
});

/**
 * Strictly sandbox / simulated payment tracking.
 * Does NOT transfer real money or represent simulated transactions as live financial settlements.
 */
export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.BUYER, UserRole.WHOLESALER, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = sandboxPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid sandbox payment request" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (auth.user.role !== UserRole.ADMIN && order.buyerId !== auth.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const isAdvance = parsed.data.kind === "MATERIAL_ADVANCE";

    if (isAdvance && order.advanceStatus !== AdvanceStatus.PENDING) {
      return NextResponse.json(
        { error: "Raw-material advance has already been recorded in sandbox." },
        { status: 409 }
      );
    }

    if (!isAdvance && order.settlementStatus === SettlementStatus.SETTLED_SANDBOX) {
      return NextResponse.json(
        { error: "Final sandbox settlement is already recorded." },
        { status: 409 }
      );
    }

    const amountInr = isAdvance
      ? order.materialAdvanceInr > 0
        ? order.materialAdvanceInr
        : Math.round(order.totalAmountInr * 0.3)
      : order.balanceAmountInr > 0
        ? order.balanceAmountInr
        : order.totalAmountInr;

    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.paymentRecord.create({
        data: {
          referenceNumber: generateReferenceCode("SBX"),
          orderId: order.id,
          buyerId: order.buyerId,
          artisanId: order.artisanId,
          paymentKind: isAdvance
            ? PaymentKind.SANDBOX_MATERIAL_ADVANCE
            : PaymentKind.SANDBOX_FINAL_SETTLEMENT,
          amountInr,
          isSandbox: true,
          recipientNote: isAdvance
            ? "Sandbox simulated direct raw-material advance to artisan under milestone safeguards (no real funds moved)."
            : "Sandbox simulated final craft settlement upon quality check (no real funds moved).",
          status: "RELEASED_SANDBOX",
        },
      });

      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: isAdvance
          ? {
              advanceStatus: AdvanceStatus.RELEASED_TO_ARTISAN,
              settlementStatus: SettlementStatus.ADVANCE_PAID,
              status:
                order.status === OrderStatus.CONFIRMED ||
                order.status === OrderStatus.PENDING_CONFIRMATION
                  ? OrderStatus.ADVANCE_RECEIVED
                  : order.status,
            }
          : {
              settlementStatus: SettlementStatus.SETTLED_SANDBOX,
            },
      });

      return { payment, order: updatedOrder };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("Sandbox payment error:", err);
    return NextResponse.json({ error: "Failed to record sandbox payment" }, { status: 500 });
  }
}
