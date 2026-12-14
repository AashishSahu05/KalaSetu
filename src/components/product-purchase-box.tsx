"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, ShieldAlert } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { formatInr } from "@/lib/utils";

export function ProductPurchaseBox({
  productId,
  priceInr,
  moq,
  isAuthenticated,
}: {
  productId: string;
  priceInr: number;
  moq: number;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(moq);
  const [shippingAddress, setShippingAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleOrder(e: React.FormEvent) {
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
          quantity,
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
    <form onSubmit={handleOrder} className="space-y-4 rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[#163D30]">
          Purchase Existing Piece (Pathway 1)
        </span>
        <span className="text-lg font-bold text-[#163D30]">
          {formatInr(priceInr * Math.max(moq, quantity))}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-medium text-[#52615B]">Quantity (MOQ {moq})</label>
          <Input
            type="number"
            min={moq}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            required
          />
        </div>
        <div>
          <label className="text-xs font-medium text-[#52615B]">Delivery Address</label>
          <Input
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            placeholder="City, State, PIN"
            required
          />
        </div>
      </div>

      <p className="text-xs text-[#6D4F12] flex items-start gap-1.5">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
        Sandbox Order Mode: Placing this order records a simulated ledger entry only—no real money
        is charged.
      </p>

      {error && <p className="text-xs font-medium text-[#8B261D]">{error}</p>}

      <Button type="submit" className="w-full" disabled={submitting}>
        <ShoppingBag className="h-4 w-4" />
        {submitting
          ? "Recording Sandbox Order..."
          : isAuthenticated
            ? "Place Sandbox Purchase Order"
            : "Sign In to Order"}
      </Button>
    </form>
  );
}
