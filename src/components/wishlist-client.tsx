"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { formatInr } from "@/lib/utils";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

export interface WishlistItemView {
  id: string;
  product: {
    id: string;
    slug: string;
    title: string;
    priceInr: number;
    moq: number;
    district: string;
    imageUrl: string;
    artisan: { slug: string; displayName: string };
  };
}

export function WishlistClient({ items }: { items: WishlistItemView[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function moveToCart(productId: string, moq: number) {
    setBusyId(productId);
    try {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: moq }),
      });
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      router.push("/cart");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function removeWishlist(productId: string) {
    setBusyId(productId);
    try {
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <Card className="p-10 text-center space-y-3">
        <Heart className="h-8 w-8 text-[#C59B45] mx-auto" />
        <h2 className="font-editorial text-2xl font-semibold text-[#163D30]">
          Your Saved Craft Wishlist is Empty
        </h2>
        <p className="text-sm text-[#52615B]">
          Save handwoven textiles, brassware, ceramics, and rugs from Uttar Pradesh workshops to
          revisit or commission later.
        </p>
        <div>
          <Button asChild>
            <Link href="/crafts">Explore Crafts</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Card key={item.id} className="overflow-hidden flex flex-col">
          <div className="relative h-48 bg-[#163D30]">
            <Image
              src={item.product.imageUrl}
              alt={item.product.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          </div>
          <CardContent className="p-5 flex-1 flex flex-col gap-3">
            <p className="text-xs text-[#6D4F12]">
              {item.product.district} ·{" "}
              <Link href={`/artisans/${item.product.artisan.slug}`} className="underline">
                {item.product.artisan.displayName}
              </Link>
            </p>
            <Link
              href={`/products/${item.product.slug}`}
              className="font-editorial text-xl font-semibold text-[#163D30] hover:underline"
            >
              {item.product.title}
            </Link>
            <p className="text-lg font-bold text-[#163D30]">
              {formatInr(item.product.priceInr)}
            </p>
            <div className="mt-auto pt-2 flex items-center gap-2">
              <Button
                size="sm"
                className="flex-1"
                disabled={busyId === item.product.id}
                onClick={() => moveToCart(item.product.id, item.product.moq)}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Move to Cart
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busyId === item.product.id}
                onClick={() => removeWishlist(item.product.id)}
                aria-label="Remove from wishlist"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
