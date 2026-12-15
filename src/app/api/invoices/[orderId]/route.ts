import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { formatInr } from "@/lib/utils";

export async function GET(
  _req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { orderId } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      buyer: { select: { name: true, email: true, organizationName: true, loyaltyTier: true } },
      artisan: { select: { displayName: true, district: true, craftSpecialization: true, slug: true } },
      payments: { orderBy: { createdAt: "asc" } },
      craftPassport: true,
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const allowed =
    auth.user.role === UserRole.ADMIN ||
    order.buyerId === auth.user.id ||
    auth.user.artisanProfile?.id === order.artisanId;

  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const lines = [
    "============================================================",
    "कलाSetu — VERIFIED SOURCING & SANDBOX TRANSACTION RECORD",
    "============================================================",
    `Order Number      : ${order.orderNumber}`,
    `Order Type        : ${order.orderType}`,
    `Date Issued       : ${order.createdAt.toISOString()}`,
    `Status            : ${order.status}`,
    `Sandbox Notice    : SANDBOX LEDGER ENTRY ONLY (No real financial transfer)`,
    "",
    "BUYER DETAILS",
    `Name              : ${order.buyer.name}`,
    `Organization      : ${order.buyer.organizationName || "Individual"}`,
    `Loyalty Tier      : ${order.buyer.loyaltyTier}`,
    `Shipping Address  : ${order.shippingAddress}`,
    "",
    "ORIGINATING ARTISAN WORKSHOP (ATTRIBUTION PRESERVED)",
    `Workshop          : ${order.artisan.displayName}`,
    `District          : ${order.artisan.district}, Uttar Pradesh`,
    `Craft Tradition   : ${order.artisan.craftSpecialization}`,
    `Craft Passport    : ${order.craftPassport?.passportCode || "Not yet issued"}`,
    "",
    "COMMERCIAL BREAKDOWN",
    `Item / Commission : ${order.title}`,
    `Quantity          : ${order.quantity}`,
    `Total Value       : ${formatInr(order.totalAmountInr)}`,
    `Material Advance  : ${formatInr(order.materialAdvanceInr)} (${order.advanceStatus})`,
    `Platform Fee Tier : ${order.platformFeePercent}% (${formatInr(order.platformFeeInr)})`,
    `Quality Check     : ${order.qualityInspectionStatus}`,
    "",
    "RECORDED SANDBOX PAYMENTS",
    ...(order.payments.length === 0
      ? ["None recorded yet."]
      : order.payments.map(
          (p) => `- ${p.referenceNumber} | ${p.paymentKind} | ${formatInr(p.amountInr)} | ${p.status}`
        )),
    "============================================================",
  ].join("\n");

  return new NextResponse(lines, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="kalasetu-sourcing-record-${order.orderNumber}.txt"`,
    },
  });
}
