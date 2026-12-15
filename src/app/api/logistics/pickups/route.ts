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
      : auth.user.role === UserRole.ARTISAN && auth.user.artisanProfile
        ? { artisanId: auth.user.artisanProfile.id }
        : { order: { buyerId: auth.user.id } };

  const pickups = await prisma.pickupRequest.findMany({
    where,
    include: {
      order: { select: { orderNumber: true, title: true } },
      artisan: { select: { displayName: true, district: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ pickups });
}

const createPickupSchema = z.object({
  orderId: z.string().min(1),
  pickupAddress: z.string().min(5).max(300),
  scheduledDate: z.string().min(4),
  packagingSupport: z.string().min(3).max(200),
});

export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.ARTISAN, UserRole.WHOLESALER, UserRole.BUYER, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = createPickupSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid pickup scheduling data" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const isAllowed =
    auth.user.role === UserRole.ADMIN ||
    order.buyerId === auth.user.id ||
    auth.user.artisanProfile?.id === order.artisanId;

  if (!isAllowed) {
    return NextResponse.json({ error: "Forbidden: not a participant on this order." }, { status: 403 });
  }

  const pickup = await prisma.pickupRequest.create({
    data: {
      trackingNumber: generateReferenceCode("PKP"),
      orderId: order.id,
      artisanId: order.artisanId,
      pickupAddress: parsed.data.pickupAddress.trim(),
      scheduledDate: new Date(parsed.data.scheduledDate),
      packagingSupport: parsed.data.packagingSupport.trim(),
      status: "SCHEDULED",
    },
  });

  return NextResponse.json({ pickup }, { status: 201 });
}

const updatePickupSchema = z.object({
  pickupId: z.string().min(1),
  status: z.enum(["SCHEDULED", "PICKED_UP", "IN_TRANSIT", "DELIVERED"]),
});

export async function PATCH(req: Request) {
  const auth = await requireAuth([UserRole.ARTISAN, UserRole.ADMIN]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = updatePickupSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid pickup status update" }, { status: 400 });
  }

  const existing = await prisma.pickupRequest.findUnique({
    where: { id: parsed.data.pickupId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Pickup request not found" }, { status: 404 });
  }

  if (
    auth.user.role !== UserRole.ADMIN &&
    existing.artisanId !== auth.user.artisanProfile?.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.pickupRequest.update({
    where: { id: existing.id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ pickup: updated });
}
