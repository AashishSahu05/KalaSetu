import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLoyaltyBenefits } from "@/lib/loyalty";
import { CartClient } from "@/components/cart-client";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }

  const items = await prisma.cartItem.findMany({
    where: { userId: user.id },
    include: {
      product: {
        include: {
          artisan: { select: { slug: true, displayName: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const benefits = getLoyaltyBenefits(user.loyaltyTier);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Multi-Workshop Checkout
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Your Craft Bag
        </h1>
      </div>
      <CartClient
        items={items}
        loyaltyLabel={benefits.label}
        platformFeePercent={benefits.platformFeePercent}
      />
    </div>
  );
}
