import { NextResponse } from "next/server";
import { OrderStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

const reviewSchema = z.object({
  artisanId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(5).max(1000),
});

export async function POST(req: Request) {
  const auth = await requireAuth([UserRole.BUYER]);
  if (!auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review fields" }, { status: 400 });
  }

  // Only allow reviews when buyer has an actual delivered order with this artisan
  const deliveredOrder = await prisma.order.findFirst({
    where: {
      buyerId: auth.user.id,
      artisanId: parsed.data.artisanId,
      status: OrderStatus.DELIVERED,
    },
  });

  if (!deliveredOrder) {
    return NextResponse.json(
      {
        error:
          "Verified reviews can only be submitted after an order from this artisan is marked delivered.",
      },
      { status: 403 }
    );
  }

  const review = await prisma.review.create({
    data: {
      artisanId: parsed.data.artisanId,
      authorName: auth.user.name,
      organization: auth.user.organizationName,
      rating: parsed.data.rating,
      comment: parsed.data.comment.trim(),
      isVerifiedPurchase: true,
    },
  });

  return NextResponse.json({ review }, { status: 201 });
}
