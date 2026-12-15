import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WishlistClient } from "@/components/wishlist-client";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }

  const items = await prisma.wishlistItem.findMany({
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Curated Saves
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Saved Craft Wishlist
        </h1>
      </div>
      <WishlistClient items={items} />
    </div>
  );
}
