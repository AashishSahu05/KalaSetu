"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Hammer,
  Building2,
  PackageCheck,
  CreditCard,
  Settings,
  PlusCircle,
} from "lucide-react";
import { formatInr } from "@/lib/utils";
import { VerificationBadge } from "./artisan-card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export interface ArtisanDashboardData {
  profile: {
    id: string;
    slug: string;
    displayName: string;
    craftSpecialization: string;
    district: string;
    bio: string;
    story: string;
    minOrderQuantity: number;
    monthlyCapacityUnits: number;
    estimatedLeadDays: number;
    verificationStatus: "DEMO_SAMPLE" | "PENDING_REVIEW" | "VERIFIED";
    isDemo: boolean;
  };
  products: Array<{
    id: string;
    slug: string;
    title: string;
    priceInr: number;
    moq: number;
    stockStatus: string;
  }>;
  customRequests: Array<{
    id: string;
    requestNumber: string;
    title: string;
    craftType: string;
    description: string;
    materialPreferences: string;
    quantity: number;
    budgetInr: number;
    status: string;
    buyer: { name: string; organizationName: string | null };
  }>;
  rfqs: Array<{
    id: string;
    rfqNumber: string;
    organizationName: string;
    title: string;
    craftCategory: string;
    description: string;
    materialPreferences: string;
    quantity: number;
    targetBudgetInr: number;
    deliveryLocation: string;
    status: string;
  }>;
  orders: Array<{
    id: string;
    orderNumber: string;
    title: string;
    quantity: number;
    totalAmountInr: number;
    materialAdvanceInr: number;
    advanceStatus: string;
    status: string;
    buyer: { name: string; organizationName: string | null };
    milestones: Array<{
      id: string;
      stepOrder: number;
      title: string;
      status: string;
      artisanNote: string | null;
    }>;
  }>;
  payments: Array<{
    id: string;
    referenceNumber: string;
    paymentKind: string;
    amountInr: number;
    recipientNote: string;
    createdAt: string;
  }>;
}

export function ArtisanDashboardClient({ data }: { data: ArtisanDashboardData }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Capacity & Profile editor state
  const [moq, setMoq] = useState(data.profile.minOrderQuantity);
  const [capacity, setCapacity] = useState(data.profile.monthlyCapacityUnits);
  const [leadDays, setLeadDays] = useState(data.profile.estimatedLeadDays);
  const [bio, setBio] = useState(data.profile.bio);

  // New Product form
  const [prodTitle, setProdTitle] = useState("");
  const [prodPrice, setProdPrice] = useState(3500);
  const [prodDesc, setProdDesc] = useState("");

  // Quotation drawer state
  const [quoteTarget, setQuoteTarget] = useState<{
    kind: "CUSTOM" | "RFQ";
    id: string;
    title: string;
    quantity: number;
    budget: number;
  } | null>(null);
  const [unitPriceInr, setUnitPriceInr] = useState(2500);
  const [advancePercent, setAdvancePercent] = useState(30);
  const [quoteLeadDays, setQuoteLeadDays] = useState(data.profile.estimatedLeadDays);
  const [materialsBreakdown, setMaterialsBreakdown] = useState("");
  const [productionPlan, setProductionPlan] = useState("");

  async function saveCapacity(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/artisans", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          minOrderQuantity: moq,
          monthlyCapacityUnits: capacity,
          estimatedLeadDays: leadDays,
          bio,
        }),
      });
      if (res.ok) {
        setMessage("Workshop capacity and bio updated in PostgreSQL.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function publishProduct(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: prodTitle,
          craftType: data.profile.craftSpecialization,
          district: data.profile.district,
          description: prodDesc,
          story: `Handcrafted at ${data.profile.displayName}, ${data.profile.district}.`,
          priceInr: prodPrice,
          moq: 1,
          stockStatus: "MADE_TO_ORDER",
          leadTimeDays: data.profile.estimatedLeadDays,
          materials: ["Traditional Craft Media"],
          customizable: true,
        }),
      });
      if (res.ok) {
        setProdTitle("");
        setProdDesc("");
        setMessage("New craft piece published under your workshop.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitQuotation(e: React.FormEvent) {
    e.preventDefault();
    if (!quoteTarget) return;
    setBusy(true);
    setMessage(null);
    try {
      const totalPriceInr = unitPriceInr * quoteTarget.quantity;
      const res = await fetch("/api/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customRequestId: quoteTarget.kind === "CUSTOM" ? quoteTarget.id : null,
          bulkRfqId: quoteTarget.kind === "RFQ" ? quoteTarget.id : null,
          unitPriceInr,
          totalPriceInr,
          materialAdvancePercent: advancePercent,
          estimatedLeadDays: quoteLeadDays,
          materialsBreakdown,
          productionPlan,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage(json.error || "Failed to send quotation.");
        return;
      }
      setQuoteTarget(null);
      setMaterialsBreakdown("");
      setProductionPlan("");
      setMessage("Structured quotation sent to buyer.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function updateOrderStatus(orderId: string, status: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setMessage(`Order status updated to ${status.replace(/_/g, " ")}.`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function updateMilestone(
    milestoneId: string,
    status: "IN_PROGRESS" | "COMPLETED",
    artisanNote: string
  ) {
    setBusy(true);
    try {
      const res = await fetch(`/api/milestones/${milestoneId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, artisanNote }),
      });
      if (res.ok) {
        setMessage(`Milestone updated to ${status}.`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  const sandboxEarningsTotal = data.payments.reduce((acc, p) => acc + p.amountInr, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFD5BE] pb-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <VerificationBadge
              status={data.profile.verificationStatus}
              isDemo={data.profile.isDemo}
            />
            <Badge variant="heritage">{data.profile.district}</Badge>
          </div>
          <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
            {data.profile.displayName}
          </h1>
          <p className="text-sm text-[#52615B]">{data.profile.craftSpecialization}</p>
        </div>

        <Button variant="outline" size="sm" asChild>
          <Link href={`/artisans/${data.profile.slug}`}>View Public Workshop Profile</Link>
        </Button>
      </div>

      {message && (
        <div className="rounded-lg border border-[#163D30]/30 bg-[#163D30]/5 px-4 py-3 text-sm font-medium text-[#163D30]">
          {message}
        </div>
      )}

      {/* Quotation Builder Modal / Inline Panel */}
      {quoteTarget && (
        <Card className="border-[#C59B45] bg-[#FFFDF8]">
          <CardHeader className="border-b border-[#DFD5BE]">
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">
                Create Quotation for {quoteTarget.title}
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setQuoteTarget(null)}>
                Cancel
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={submitQuotation} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Unit Price (INR) · Qty {quoteTarget.quantity}
                  </label>
                  <Input
                    type="number"
                    min={50}
                    value={unitPriceInr}
                    onChange={(e) => setUnitPriceInr(Number(e.target.value))}
                    className="mt-1"
                    required
                  />
                  <p className="text-[11px] text-[#6D4F12] mt-1">
                    Total Quote: {formatInr(unitPriceInr * quoteTarget.quantity)}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Raw-Material Advance (%)
                  </label>
                  <Input
                    type="number"
                    min={10}
                    max={60}
                    value={advancePercent}
                    onChange={(e) => setAdvancePercent(Number(e.target.value))}
                    className="mt-1"
                    required
                  />
                  <p className="text-[11px] text-[#52615B] mt-1">
                    Advance:{" "}
                    {formatInr(
                      Math.round((unitPriceInr * quoteTarget.quantity * advancePercent) / 100)
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Estimated Lead Days
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={quoteLeadDays}
                    onChange={(e) => setQuoteLeadDays(Number(e.target.value))}
                    className="mt-1"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#163D30]">
                  Raw Materials Breakdown
                </label>
                <Input
                  value={materialsBreakdown}
                  onChange={(e) => setMaterialsBreakdown(e.target.value)}
                  placeholder="e.g. Katan silk yarn, tested zari spools, natural dye batch"
                  className="mt-1"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#163D30]">
                  Workshop Production Plan
                </label>
                <Textarea
                  value={productionPlan}
                  onChange={(e) => setProductionPlan(e.target.value)}
                  placeholder="Outline loom setup, sample check, crafting days, and finishing..."
                  className="mt-1 min-h-[80px]"
                  required
                />
              </div>

              <Button type="submit" disabled={busy}>
                Send Quotation to Buyer
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Incoming Requests & Business RFQs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Hammer className="h-5 w-5 text-[#C59B45]" />
              Incoming Custom Requests ({data.customRequests.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.customRequests.map((reqItem) => (
              <div
                key={reqItem.id}
                className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#6D4F12]">{reqItem.requestNumber}</span>
                  <Badge variant="heritage">{reqItem.status}</Badge>
                </div>
                <p className="text-sm font-semibold text-[#163D30]">{reqItem.title}</p>
                <p className="text-[#52615B]">
                  Buyer: {reqItem.buyer.name} · Qty {reqItem.quantity} · Budget{" "}
                  {formatInr(reqItem.budgetInr)}
                </p>
                <p className="text-[#1A2420]">{reqItem.description}</p>
                <Button
                  size="sm"
                  onClick={() => {
                    setQuoteTarget({
                      kind: "CUSTOM",
                      id: reqItem.id,
                      title: reqItem.title,
                      quantity: reqItem.quantity,
                      budget: reqItem.budgetInr,
                    });
                    setUnitPriceInr(Math.max(500, Math.round(reqItem.budgetInr / reqItem.quantity)));
                  }}
                >
                  Create Quotation
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#C59B45]" />
              Business Bulk RFQs ({data.rfqs.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.rfqs.map((rfq) => (
              <div
                key={rfq.id}
                className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#6D4F12]">{rfq.rfqNumber}</span>
                  <Badge variant="heritage">{rfq.status}</Badge>
                </div>
                <p className="text-sm font-semibold text-[#163D30]">{rfq.title}</p>
                <p className="text-[#52615B]">
                  {rfq.organizationName} · Qty {rfq.quantity} · Target{" "}
                  {formatInr(rfq.targetBudgetInr)} · {rfq.deliveryLocation}
                </p>
                <p className="text-[#1A2420]">{rfq.description}</p>
                <Button
                  size="sm"
                  onClick={() => {
                    setQuoteTarget({
                      kind: "RFQ",
                      id: rfq.id,
                      title: rfq.title,
                      quantity: rfq.quantity,
                      budget: rfq.targetBudgetInr,
                    });
                    setUnitPriceInr(Math.max(200, Math.round(rfq.targetBudgetInr / rfq.quantity)));
                  }}
                >
                  Quote Bulk RFQ
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Workshop Orders & Milestone Updates */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#163D30] flex items-center gap-2">
          <PackageCheck className="h-5 w-5 text-[#C59B45]" />
          Workshop Orders &amp; Milestones ({data.orders.length})
        </h2>

        {data.orders.length === 0 ? (
          <Card className="p-6 text-sm text-[#52615B]">
            No active orders yet. Submit quotations on incoming requests or RFQs above.
          </Card>
        ) : (
          <div className="space-y-4">
            {data.orders.map((order) => (
              <Card key={order.id}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-[#6D4F12]">
                          {order.orderNumber}
                        </span>
                        <Badge variant="heritage">{order.status.replace(/_/g, " ")}</Badge>
                        <Badge variant="outline">
                          Advance: {order.advanceStatus.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <h3 className="font-editorial text-2xl font-semibold text-[#163D30] mt-1">
                        {order.title}
                      </h3>
                      <p className="text-xs text-[#52615B]">
                        Buyer: {order.buyer.name} · Qty {order.quantity} · Value{" "}
                        {formatInr(order.totalAmountInr)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {order.status === "PENDING_CONFIRMATION" && (
                        <>
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => updateOrderStatus(order.id, "CONFIRMED")}
                          >
                            Accept Order
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={busy}
                            onClick={() => updateOrderStatus(order.id, "DECLINED")}
                          >
                            Decline
                          </Button>
                        </>
                      )}
                      {order.status !== "DISPATCHED" &&
                        order.status !== "DELIVERED" &&
                        order.status !== "DECLINED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() => updateOrderStatus(order.id, "DISPATCHED")}
                          >
                            Mark Dispatched
                          </Button>
                        )}
                    </div>
                  </div>

                  <div className="grid gap-3 md:grid-cols-5">
                    {order.milestones.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 text-xs space-y-2"
                      >
                        <p className="font-semibold text-[#163D30]">
                          {m.stepOrder}. {m.title}
                        </p>
                        <Badge variant="outline">{m.status}</Badge>
                        {m.status !== "COMPLETED" && (
                          <div className="flex flex-col gap-1 pt-1">
                            {m.status === "PENDING" && (
                              <Button
                                size="sm"
                                variant="subtle"
                                disabled={busy}
                                onClick={() =>
                                  updateMilestone(
                                    m.id,
                                    "IN_PROGRESS",
                                    "Started stage in workshop"
                                  )
                                }
                              >
                                Start Stage
                              </Button>
                            )}
                            <Button
                              size="sm"
                              disabled={busy}
                              onClick={() =>
                                updateMilestone(
                                  m.id,
                                  "COMPLETED",
                                  "Stage completed & verified by master artisan"
                                )
                              }
                            >
                              Complete
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Capacity Editor, New Product Publisher, and Sandbox Earnings */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Settings className="h-4 w-4 text-[#C59B45]" />
              Workshop Capacity &amp; Bio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveCapacity} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[#52615B]">MOQ</label>
                  <Input
                    type="number"
                    min={1}
                    value={moq}
                    onChange={(e) => setMoq(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-[#52615B]">Cap/Mo</label>
                  <Input
                    type="number"
                    min={1}
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-[#52615B]">Lead (d)</label>
                  <Input
                    type="number"
                    min={1}
                    value={leadDays}
                    onChange={(e) => setLeadDays(Number(e.target.value))}
                  />
                </div>
              </div>
              <div>
                <label className="text-[#52615B]">Workshop Bio</label>
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 min-h-[80px]"
                />
              </div>
              <Button type="submit" size="sm" disabled={busy}>
                Save Workshop Capacity
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <PlusCircle className="h-4 w-4 text-[#C59B45]" />
              Publish Craft Piece ({data.products.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={publishProduct} className="space-y-3 text-xs">
              <div>
                <label className="text-[#52615B]">Piece Title</label>
                <Input
                  value={prodTitle}
                  onChange={(e) => setProdTitle(e.target.value)}
                  placeholder="e.g. Handwoven Katan Silk Stole"
                  required
                />
              </div>
              <div>
                <label className="text-[#52615B]">Unit Price (INR)</label>
                <Input
                  type="number"
                  min={100}
                  value={prodPrice}
                  onChange={(e) => setProdPrice(Number(e.target.value))}
                  required
                />
              </div>
              <div>
                <label className="text-[#52615B]">Description</label>
                <Textarea
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Craft technique, dimensions, materials..."
                  className="min-h-[64px]"
                  required
                />
              </div>
              <Button type="submit" size="sm" disabled={busy}>
                Add to Catalogue
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#C59B45]" />
              Sandbox Ledger ({formatInr(sandboxEarningsTotal)})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <p className="text-[#52615B]">
              Simulated advances &amp; settlements recorded for this workshop:
            </p>
            {data.payments.length === 0 ? (
              <p className="text-[#52615B]">No sandbox ledger entries recorded yet.</p>
            ) : (
              data.payments.map((p) => (
                <div
                  key={p.id}
                  className="rounded-md border border-[#DFD5BE] bg-[#FAF7EF] p-2.5 flex justify-between"
                >
                  <span>{p.referenceNumber}</span>
                  <span className="font-semibold text-[#163D30]">{formatInr(p.amountInr)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
