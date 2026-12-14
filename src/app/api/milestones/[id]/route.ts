import { NextResponse } from "next/server";
import { MilestoneStatus, OrderStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const milestoneSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
  artisanNote: z.string().max(800).optional(),
  evidenceImageUrl: z.string().max(400).optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth([UserRole.ARTISAN, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = milestoneSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid milestone update" }, { status: 400 });
    }

    const milestone = await prisma.productionMilestone.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!milestone) {
      return NextResponse.json({ error: "Milestone not found" }, { status: 404 });
    }

    if (
      auth.user.role !== UserRole.ADMIN &&
      auth.user.artisanProfile?.id !== milestone.order.artisanId
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const m = await tx.productionMilestone.update({
        where: { id },
        data: {
          status: parsed.data.status as MilestoneStatus,
          artisanNote: parsed.data.artisanNote?.trim(),
          evidenceImageUrl: parsed.data.evidenceImageUrl,
          completedAt:
            parsed.data.status === "COMPLETED" ? new Date() : null,
        },
      });

      if (
        parsed.data.status === "IN_PROGRESS" &&
        milestone.order.status === OrderStatus.ADVANCE_RECEIVED
      ) {
        await tx.order.update({
          where: { id: milestone.orderId },
          data: { status: OrderStatus.IN_PRODUCTION },
        });
      }

      return m;
    });

    return NextResponse.json({ milestone: updated });
  } catch (err) {
    console.error("Update milestone error:", err);
    return NextResponse.json({ error: "Failed to update milestone" }, { status: 500 });
  }
}
