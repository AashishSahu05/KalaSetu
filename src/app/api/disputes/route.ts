import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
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
      : {
          OR: [
            { raisedById: auth.user.id },
            ...(auth.user.artisanProfile
              ? [{ order: { artisanId: auth.user.artisanProfile.id } }]
              : []),
          ],
        };

  const disputes = await prisma.disputeCase.findMany({
    where,
    include: {
      order: { select: { orderNumber: true, title: true } },
      raisedBy: { select: { name: true, role: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ disputes });
}

const createDisputeSchema = z.object({
  orderId: z.string().min(1),
  reason: z.string().min(5).max(1000),
  requestedResolution: z.string().min(4).max(400),
});

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = createDisputeSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid dispute request" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const isParticipant =
    auth.user.role === UserRole.ADMIN ||
    order.buyerId === auth.user.id ||
    auth.user.artisanProfile?.id === order.artisanId;

  if (!isParticipant) {
    return NextResponse.json(
      { error: "Forbidden: you may only raise a dispute for your own order." },
      { status: 403 }
    );
  }

  const dispute = await prisma.disputeCase.create({
    data: {
      caseNumber: generateReferenceCode("DSP"),
      orderId: order.id,
      raisedById: auth.user.id,
      reason: parsed.data.reason.trim(),
      requestedResolution: parsed.data.requestedResolution.trim(),
      status: "OPEN",
    },
  });

  return NextResponse.json({ dispute }, { status: 201 });
}

const resolveSchema = z.object({
  disputeId: z.string().min(1),
  status: z.enum(["UNDER_REVIEW", "REPLACEMENT_APPROVED", "RESOLVED"]),
  adminResolutionNote: z.string().min(4).max(1000),
});

export async function PATCH(req: Request) {
  const auth = await requireAuth([UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = resolveSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid resolution update" }, { status: 400 });
  }

  const updated = await prisma.disputeCase.update({
    where: { id: parsed.data.disputeId },
    data: {
      status: parsed.data.status,
      adminResolutionNote: parsed.data.adminResolutionNote.trim(),
    },
  });

  return NextResponse.json({ dispute: updated });
}
