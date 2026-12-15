"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Heart, PlusSquare, ShieldAlert, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { formatInr } from "@/lib/utils";

export function ProductPurchaseBox({
  productId,
  priceInr,
  moq,
  isAuthenticated,
  initiallyWishlisted = false,
}: {
  productId: string;
  priceInr: number;
  moq: number;
  isAuthenticated: boolean;
  initiallyWishlisted?: boolean;
}) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(moq);
  const [shippingAddress, setShippingAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cartAdded, setCartAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(initiallyWishlisted);
  const [error, setError] = useState<string | null>(null);

  async function handleAddToCart() {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: Math.max(moq, quantity) }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setError(d.error || "Could not add to cart.");
        return;
      }
      setCartAdded(true);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWishlistToggle() {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { wishlisted: boolean };
      setWishlisted(data.wishlisted);
      router.refresh();
    }
  }

  async function handleDirectOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: Math.max(moq, quantity),
          shippingAddress,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not place order.");
        return;
      }
      router.push("/dashboard/buyer");
      router.refresh();
    } catch {
      setError("Network error while creating order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[#163D30]">Order Options</span>
        <span className="text-lg font-bold text-[#163D30]">
          {formatInr(priceInr * Math.max(moq, quantity))}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="w-28">
          <label className="text-[11px] font-medium text-[#52615B]">Qty (MOQ {moq})</label>
          <Input
            type="number"
            min={moq}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
        </div>
        <div className="flex-1 flex flex-wrap gap-2 pt-4">
          <Button
            type="button"
            variant="gold"
            className="flex-1"
            onClick={handleAddToCart}
            disabled={submitting}
          >
            {cartAdded ? (
              <>
                <Check className="h-4 w-4" />
                Added to Cart
              </>
            ) : (
              <>
                <PlusSquare className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </Button>
          <Button type="button" variant="outline" onClick={handleWishlistToggle}>
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-[#8B261D] text-[#8B261D]" : ""}`} />
            {wishlisted ? "Saved" : "Wishlist"}
          </Button>
        </div>
      </div>

      <form onSubmit={handleDirectOrder} className="space-y-3 pt-3 border-t border-[#DFD5BE]">
        <p className="text-xs font-semibold text-[#163D30]">Or Place Immediate Direct Order</p>
        <Input
          value={shippingAddress}
          onChange={(e) => setShippingAddress(e.target.value)}
          placeholder="Delivery address (City, State, PIN)"
          required
        />
        <p className="text-xs text-[#6D4F12] flex items-start gap-1.5">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          Sandbox Order Mode: Simulated order tracking only—no real funds are charged.
        </p>

        {error && <p className="text-xs font-medium text-[#8B261D]">{error}</p>}

        <Button type="submit" className="w-full" disabled={submitting}>
          <ShoppingBag className="h-4 w-4" />
          {submitting
            ? "Recording Sandbox Order..."
            : isAuthenticated
              ? "Buy Now (Sandbox Order)"
              : "Sign In to Order"}
        </Button>
      </form>
    </div>
  );
}
