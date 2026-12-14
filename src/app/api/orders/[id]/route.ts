import { NextResponse } from "next/server";
import { OrderStatus, QualityStatus, RequestStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const updateOrderSchema = z.object({
  status: z
    .enum([
      "CONFIRMED",
      "IN_PRODUCTION",
      "QUALITY_INSPECTION",
      "DISPATCHED",
      "DELIVERED",
      "DECLINED",
      "CANCELLED",
    ])
    .optional(),
  qualityInspectionStatus: z.enum(["PENDING", "PASSED", "REVISION_REQUESTED"]).optional(),
  qualityNotes: z.string().max(1000).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const isBuyer = order.buyerId === auth.user.id;
    const isArtisan = auth.user.artisanProfile?.id === order.artisanId;
    const isAdmin = auth.user.role === UserRole.ADMIN;

    if (!isBuyer && !isArtisan && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updateData: {
      status?: OrderStatus;
      qualityInspectionStatus?: QualityStatus;
      qualityNotes?: string;
    } = {};

    if (parsed.data.status) {
      if (!isArtisan && !isAdmin && parsed.data.status !== "DELIVERED" && parsed.data.status !== "CANCELLED") {
        return NextResponse.json(
          { error: "Only the assigned artisan can advance workshop order status." },
          { status: 403 }
        );
      }
      updateData.status = parsed.data.status as OrderStatus;
    }

    if (parsed.data.qualityInspectionStatus) {
      updateData.qualityInspectionStatus =
        parsed.data.qualityInspectionStatus as QualityStatus;
    }
    if (parsed.data.qualityNotes !== undefined) {
      updateData.qualityNotes = parsed.data.qualityNotes.trim();
    }

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.order.update({
        where: { id },
        data: updateData,
      });

      if (order.customRequestId && updateData.status) {
        const mappedStatus =
          updateData.status === OrderStatus.IN_PRODUCTION
            ? RequestStatus.IN_PRODUCTION
            : updateData.status === OrderStatus.QUALITY_INSPECTION
              ? RequestStatus.QUALITY_CHECK
              : updateData.status === OrderStatus.DELIVERED
                ? RequestStatus.DELIVERED
                : undefined;
        if (mappedStatus) {
          await tx.customRequest.update({
            where: { id: order.customRequestId },
            data: { status: mappedStatus },
          });
        }
      }

      return saved;
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("Update order error:", err);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
