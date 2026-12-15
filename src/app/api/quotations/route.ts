import { NextResponse } from "next/server";
import { QuotationStatus, RequestStatus, RfqStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";

const createQuotationSchema = z.object({
  customRequestId: z.string().optional().nullable(),
  bulkRfqId: z.string().optional().nullable(),
  unitPriceInr: z.coerce.number().int().min(50).max(50000000),
  totalPriceInr: z.coerce.number().int().min(100).max(500000000),
  materialAdvancePercent: z.coerce.number().int().min(10).max(60).default(30),
  estimatedLeadDays: z.coerce.number().int().min(1).max(365),
  materialsBreakdown: z.string().min(5).max(1500),
  productionPlan: z.string().min(5).max(1500),
  termsNote: z.string().max(1000).optional().nullable(),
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
    const parsed = createQuotationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid quotation data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (!d.customRequestId && !d.bulkRfqId) {
      return NextResponse.json(
        { error: "Quotation must reference either a custom request or a bulk RFQ." },
        { status: 400 }
      );
    }

    const artisanId = auth.user.artisanProfile.id;

    if (d.customRequestId) {
      const cr = await prisma.customRequest.findUnique({ where: { id: d.customRequestId } });
      if (!cr) {
        return NextResponse.json({ error: "Custom request not found" }, { status: 404 });
      }
      if (cr.artisanId && cr.artisanId !== artisanId) {
        return NextResponse.json(
          { error: "This custom commission was directed to a different workshop." },
          { status: 403 }
        );
      }
    }

    if (d.bulkRfqId) {
      const rfq = await prisma.bulkRfq.findUnique({ where: { id: d.bulkRfqId } });
      if (!rfq) {
        return NextResponse.json({ error: "Bulk RFQ not found" }, { status: 404 });
      }
      if (rfq.artisanId && rfq.artisanId !== artisanId) {
        return NextResponse.json(
          { error: "This bulk RFQ was directed to a different workshop." },
          { status: 403 }
        );
      }
    }

    const materialAdvanceInr = Math.round(
      (d.totalPriceInr * d.materialAdvancePercent) / 100
    );

    const quotation = await prisma.$transaction(async (tx) => {
      const created = await tx.quotation.create({
        data: {
          quoteNumber: generateReferenceCode("QTE"),
          artisanId,
          customRequestId: d.customRequestId || null,
          bulkRfqId: d.bulkRfqId || null,
          unitPriceInr: d.unitPriceInr,
          totalPriceInr: d.totalPriceInr,
          materialAdvancePercent: d.materialAdvancePercent,
          materialAdvanceInr,
          estimatedLeadDays: d.estimatedLeadDays,
          materialsBreakdown: d.materialsBreakdown.trim(),
          productionPlan: d.productionPlan.trim(),
          termsNote: d.termsNote?.trim() || null,
          status: QuotationStatus.PENDING,
        },
      });

      if (d.customRequestId) {
        await tx.customRequest.update({
          where: { id: d.customRequestId },
          data: { status: RequestStatus.QUOTED },
        });
      }

      if (d.bulkRfqId) {
        await tx.bulkRfq.update({
          where: { id: d.bulkRfqId },
          data: { status: RfqStatus.QUOTED },
        });
      }

      return created;
    });

    return NextResponse.json({ quotation }, { status: 201 });
  } catch (err) {
    console.error("Create quotation error:", err);
    return NextResponse.json({ error: "Failed to submit quotation" }, { status: 500 });
  }
}
