"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Trash2, Crown, ShieldAlert } from "lucide-react";
import { formatInr } from "@/lib/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";

export interface CartItemView {
  id: string;
  quantity: number;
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

export function CartClient({
  items,
  loyaltyLabel,
  platformFeePercent,
}: {
  items: CartItemView[];
  loyaltyLabel: string;
  platformFeePercent: number;
}) {
  const router = useRouter();
  const [shippingAddress, setShippingAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceInr * item.quantity,
    0
  );
  const feePreview = Math.round((subtotal * platformFeePercent) / 100);

  async function updateQty(productId: string, quantity: number) {
    setBusy(true);
    try {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(productId: string) {
    setBusy(true);
    try {
      await fetch(`/api/cart?productId=${encodeURIComponent(productId)}`, {
        method: "DELETE",
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CHECKOUT", shippingAddress }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Checkout failed.");
        return;
      }
      router.push("/dashboard/buyer");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return (
      <Card className="p-10 text-center space-y-3">
        <ShoppingBag className="h-8 w-8 text-[#C59B45] mx-auto" />
        <h2 className="font-editorial text-2xl font-semibold text-[#163D30]">
          Your Craft Bag is Empty
        </h2>
        <p className="text-sm text-[#52615B]">
          Add ready-to-ship or made-to-order pieces from Uttar Pradesh artisans to check out
          together.
        </p>
        <div>
          <Button asChild>
            <Link href="/crafts">Browse Craft Catalogue</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 items-start">
      <div className="lg:col-span-7 space-y-4">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="p-4 flex gap-4 items-center">
              <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-lg bg-[#163D30]">
                <Image
                  src={item.product.imageUrl}
                  alt={item.product.title}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-xs text-[#6D4F12]">
                  {item.product.district} · {item.product.artisan.displayName}
                </p>
                <Link
                  href={`/products/${item.product.slug}`}
                  className="font-editorial text-xl font-semibold text-[#163D30] hover:underline block truncate"
                >
                  {item.product.title}
                </Link>
                <p className="text-sm font-bold text-[#163D30]">
                  {formatInr(item.product.priceInr)} each
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={item.product.moq}
                  value={item.quantity}
                  onChange={(e) =>
                    updateQty(item.product.id, Math.max(item.product.moq, Number(e.target.value)))
                  }
                  className="w-20"
                  disabled={busy}
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => removeItem(item.product.id)}
                  disabled={busy}
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4 text-[#8B261D]" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="lg:col-span-5">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-semibold text-[#163D30]">
              Order Summary
            </h2>
            <Badge variant="gold">
              <Crown className="h-3 w-3" />
              {loyaltyLabel}
            </Badge>
          </div>

          <div className="space-y-2 text-sm border-y border-[#DFD5BE] py-4">
            <div className="flex justify-between">
              <span className="text-[#52615B]">Craft Subtotal</span>
              <span className="font-semibold text-[#163D30]">{formatInr(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#52615B]">
                Tier Facilitation Rate ({platformFeePercent}% included/tracked)
              </span>
              <span className="text-[#6D4F12]">{formatInr(feePreview)}</span>
            </div>
          </div>

          <form onSubmit={handleCheckout} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-[#163D30]">
                Delivery Address
              </label>
              <Input
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Street, City, Uttar Pradesh / State, PIN"
                className="mt-1"
                required
              />
            </div>

            <p className="text-xs text-[#6D4F12] flex items-start gap-1.5">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              Sandbox Checkout: Creates persistent workshop orders &amp; sourcing records without
              charging real funds.
            </p>

            {error && <p className="text-xs font-medium text-[#8B261D]">{error}</p>}

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              <ShoppingBag className="h-4 w-4" />
              {busy ? "Processing Checkout..." : `Checkout (${formatInr(subtotal)})`}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
