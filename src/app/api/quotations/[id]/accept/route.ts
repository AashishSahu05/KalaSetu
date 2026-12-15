import { NextResponse } from "next/server";
import {
  AdvanceStatus,
  MilestoneStatus,
  OrderStatus,
  OrderType,
  QuotationStatus,
  RequestStatus,
  RfqStatus,
  SettlementStatus,
  UserRole,
} from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { computeLoyaltyTier, getLoyaltyBenefits } from "@/lib/loyalty";
import { generateReferenceCode } from "@/lib/utils";

const acceptSchema = z.object({
  shippingAddress: z.string().min(5).max(300).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth([UserRole.BUYER, UserRole.WHOLESALER, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = acceptSchema.safeParse(body);
    const shippingAddress = parsed.success ? parsed.data.shippingAddress : undefined;

    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: {
        customRequest: { include: { buyer: true } },
        bulkRfq: { include: { buyer: true } },
        order: true,
      },
    });

    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
    }

    const ownerBuyer = quotation.customRequest?.buyer ?? quotation.bulkRfq?.buyer;
    if (!ownerBuyer) {
      return NextResponse.json({ error: "Quotation buyer reference missing" }, { status: 400 });
    }

    if (auth.user.role !== UserRole.ADMIN && ownerBuyer.id !== auth.user.id) {
      return NextResponse.json(
        { error: "Only the requesting buyer may accept this quotation." },
        { status: 403 }
      );
    }

    if (quotation.status !== QuotationStatus.PENDING || quotation.order) {
      return NextResponse.json(
        { error: "This quotation has already been processed." },
        { status: 409 }
      );
    }

    const benefits = getLoyaltyBenefits(ownerBuyer.loyaltyTier);
    const platformFeeInr = Math.round(
      (quotation.totalPriceInr * benefits.platformFeePercent) / 100
    );

    const result = await prisma.$transaction(async (tx) => {
      await tx.quotation.update({
        where: { id: quotation.id },
        data: { status: QuotationStatus.ACCEPTED },
      });

      if (quotation.customRequestId) {
        await tx.quotation.updateMany({
          where: {
            customRequestId: quotation.customRequestId,
            id: { not: quotation.id },
          },
          data: { status: QuotationStatus.DECLINED },
        });
        await tx.customRequest.update({
          where: { id: quotation.customRequestId },
          data: { status: RequestStatus.ACCEPTED },
        });
      }

      if (quotation.bulkRfqId) {
        await tx.quotation.updateMany({
          where: {
            bulkRfqId: quotation.bulkRfqId,
            id: { not: quotation.id },
          },
          data: { status: QuotationStatus.DECLINED },
        });
        await tx.bulkRfq.update({
          where: { id: quotation.bulkRfqId },
          data: { status: RfqStatus.AWARDED },
        });
      }

      const quantity =
        quotation.customRequest?.quantity ?? quotation.bulkRfq?.quantity ?? 1;
      const title =
        quotation.customRequest?.title ??
        quotation.bulkRfq?.title ??
        "Commissioned Craft Order";
      const balanceAmountInr = Math.max(
        0,
        quotation.totalPriceInr - quotation.materialAdvanceInr
      );

      const order = await tx.order.create({
        data: {
          orderNumber: generateReferenceCode("KS"),
          buyerId: ownerBuyer.id,
          artisanId: quotation.artisanId,
          orderType: quotation.bulkRfqId
            ? OrderType.BULK_RFQ
            : OrderType.CUSTOM_COMMISSION,
          customRequestId: quotation.customRequestId,
          bulkRfqId: quotation.bulkRfqId,
          acceptedQuotationId: quotation.id,
          title,
          quantity,
          totalAmountInr: quotation.totalPriceInr,
          platformFeePercent: benefits.platformFeePercent,
          platformFeeInr,
          materialAdvanceInr: quotation.materialAdvanceInr,
          balanceAmountInr,
          advanceStatus: AdvanceStatus.PENDING,
          settlementStatus: SettlementStatus.UNPAID,
          status: OrderStatus.CONFIRMED,
          shippingAddress:
            shippingAddress ||
            quotation.bulkRfq?.deliveryLocation ||
            "Buyer delivery address on file",
          milestones: {
            create: [
              {
                stepOrder: 1,
                title: "Raw Material Procurement",
                description:
                  "Sourcing agreed raw materials upon raw-material advance confirmation.",
                status: MilestoneStatus.PENDING,
              },
              {
                stepOrder: 2,
                title: "Primary Craft Production",
                description:
                  "Core handcrafting, weaving, casting, wheel-throwing, or carving in the workshop.",
                status: MilestoneStatus.PENDING,
              },
              {
                stepOrder: 3,
                title: "Finishing & Detailing",
                description:
                  "Surface engraving, glazing, embroidery detailing, washing, or polishing.",
                status: MilestoneStatus.PENDING,
              },
              {
                stepOrder: 4,
                title: "Quality Inspection",
                description:
                  "Workshop dimension/finish check and buyer pre-dispatch review.",
                status: MilestoneStatus.PENDING,
              },
              {
                stepOrder: 5,
                title: "Packaging & Dispatch",
                description:
                  "Protective transit packaging and final sandbox settlement verification.",
                status: MilestoneStatus.PENDING,
              },
            ],
          },
        },
        include: { milestones: true },
      });

      const newSpend = ownerBuyer.lifetimeSpendInr + quotation.totalPriceInr;
      const newCount = ownerBuyer.completedOrderCount + 1;
      await tx.user.update({
        where: { id: ownerBuyer.id },
        data: {
          lifetimeSpendInr: newSpend,
          completedOrderCount: newCount,
          loyaltyPoints: { increment: Math.round(quotation.totalPriceInr / 100) },
          loyaltyTier: computeLoyaltyTier(newSpend, newCount),
        },
      });

      return order;
    });

    return NextResponse.json({ order: result }, { status: 201 });
  } catch (err) {
    console.error("Accept quotation error:", err);
    return NextResponse.json({ error: "Failed to accept quotation" }, { status: 500 });
  }
}
