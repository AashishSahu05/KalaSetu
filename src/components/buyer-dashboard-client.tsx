"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ShieldAlert,
  Bookmark,
  Package,
  Hammer,
  Building2,
  CreditCard,
  Sparkles,
  Crown,
  Download,
  QrCode,
  AlertTriangle,
  Star,
} from "lucide-react";
import { formatInr } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export interface BuyerDashboardData {
  user: {
    name: string;
    email: string;
    organizationName: string | null;
    loyaltyTier: string;
    loyaltyPoints: number;
    lifetimeSpendInr: number;
  };
  loyalty: {
    label: string;
    platformFeePercent: number;
    feeDiscountNote: string;
    perks: string[];
    nextTierHint: string;
  };
  orders: Array<{
    id: string;
    orderNumber: string;
    orderType: string;
    title: string;
    quantity: number;
    totalAmountInr: number;
    materialAdvanceInr: number;
    balanceAmountInr: number;
    advanceStatus: string;
    settlementStatus: string;
    status: string;
    qualityInspectionStatus: string;
    artisan: { id: string; slug: string; displayName: string; district: string };
    craftPassport: { passportCode: string } | null;
    milestones: Array<{
      id: string;
      stepOrder: number;
      title: string;
      status: string;
      artisanNote: string | null;
    }>;
  }>;
  customRequests: Array<{
    id: string;
    requestNumber: string;
    title: string;
    craftType: string;
    quantity: number;
    budgetInr: number;
    status: string;
    quotations: Array<{
      id: string;
      quoteNumber: string;
      unitPriceInr: number;
      totalPriceInr: number;
      materialAdvancePercent: number;
      materialAdvanceInr: number;
      estimatedLeadDays: number;
      materialsBreakdown: string;
      productionPlan: string;
      status: string;
      artisan: { displayName: string; district: string; slug: string };
    }>;
  }>;
  rfqs: Array<{
    id: string;
    rfqNumber: string;
    title: string;
    craftCategory: string;
    quantity: number;
    targetBudgetInr: number;
    status: string;
    quotations: Array<{
      id: string;
      quoteNumber: string;
      unitPriceInr: number;
      totalPriceInr: number;
      materialAdvancePercent: number;
      materialAdvanceInr: number;
      estimatedLeadDays: number;
      materialsBreakdown: string;
      productionPlan: string;
      status: string;
      artisan: { displayName: string; district: string; slug: string };
    }>;
  }>;
  savedArtisans: Array<{
    artisan: {
      id: string;
      slug: string;
      displayName: string;
      craftSpecialization: string;
      district: string;
    };
  }>;
  payments: Array<{
    id: string;
    referenceNumber: string;
    paymentKind: string;
    amountInr: number;
    recipientNote: string;
    status: string;
    createdAt: string;
    artisan: { displayName: string };
  }>;
  disputes: Array<{
    id: string;
    caseNumber: string;
    reason: string;
    status: string;
    adminResolutionNote: string | null;
    order: { orderNumber: string };
  }>;
  craftReports: Array<{
    id: string;
    mode: string;
    craftPrediction: string | null;
    serviceStatus: string;
    summary: string;
    createdAt: string;
  }>;
}

export function BuyerDashboardClient({ data }: { data: BuyerDashboardData }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [reviewText, setReviewText] = useState<Record<string, string>>({});

  async function acceptQuotation(quotationId: string) {
    setBusyId(quotationId);
    setMessage(null);
    try {
      const res = await fetch(`/api/quotations/${quotationId}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage(json.error || "Failed to accept quotation.");
        return;
      }
      setMessage("Quotation accepted! Order and 5 production milestones created.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function recordSandboxPayment(
    orderId: string,
    kind: "MATERIAL_ADVANCE" | "FINAL_SETTLEMENT"
  ) {
    setBusyId(`${orderId}-${kind}`);
    setMessage(null);
    try {
      const res = await fetch("/api/payments/sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, kind }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage(json.error || "Failed to record sandbox payment.");
        return;
      }
      setMessage(
        kind === "MATERIAL_ADVANCE"
          ? "Sandbox raw-material advance recorded for artisan workshop."
          : "Sandbox final settlement recorded."
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function updateQuality(orderId: string, status: "PASSED" | "REVISION_REQUESTED") {
    setBusyId(`${orderId}-qc`);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qualityInspectionStatus: status,
          ...(status === "PASSED" ? { status: "DELIVERED" } : {}),
        }),
      });
      if (res.ok) {
        setMessage(
          status === "PASSED"
            ? "Quality inspection approved and order marked Delivered."
            : "Revision requested from artisan workshop."
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function submitDispute(orderId: string) {
    setBusyId(`${orderId}-dispute`);
    try {
      const res = await fetch("/api/disputes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          reason: "Quality / transit replacement assistance requested",
          requestedResolution: "Replacement or workshop rectification",
        }),
      });
      if (res.ok) {
        setMessage("Replacement & dispute assistance case opened.");
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function submitVerifiedReview(orderId: string, artisanId: string) {
    const comment = (reviewText[orderId] || "").trim();
    if (comment.length < 5) {
      setMessage("Please enter at least 5 characters for your verified review.");
      return;
    }
    setBusyId(`${orderId}-review`);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artisanId, rating: 5, comment }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage(json.error || "Could not post review.");
        return;
      }
      setMessage("Verified buyer review published on artisan workshop profile.");
      setReviewText((prev) => ({ ...prev, [orderId]: "" }));
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFD5BE] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
            Collector &amp; Customer Workspace
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
            Welcome, {data.user.name}
          </h1>
          <p className="text-sm text-[#52615B]">
            {data.user.email}
            {data.user.organizationName ? ` · ${data.user.organizationName}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/commission">New Custom Commission</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/collective-buying">Join Collective Pool</Link>
          </Button>
        </div>
      </div>

      {/* Loyalty Tier Retention Card */}
      <Card className="border-[#C59B45]/55 bg-[#163D30] text-[#FAF7EF]">
        <CardContent className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold">
                <Crown className="h-3.5 w-3.5" />
                {data.loyalty.label}
              </Badge>
              <span className="text-xs text-[#E6D5AD]">
                {data.user.loyaltyPoints} Repeat Patronage Points ·{" "}
                {formatInr(data.user.lifetimeSpendInr)} Lifetime Spend
              </span>
            </div>
            <p className="text-sm font-medium text-[#FAF7EF]">
              {data.loyalty.feeDiscountNote} — {data.loyalty.nextTierHint}
            </p>
          </div>
          <div className="text-xs text-[#FAF7EF]/85 space-y-1">
            {data.loyalty.perks.slice(0, 2).map((perk) => (
              <p key={perk}>• {perk}</p>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="rounded-lg border border-amber-700/25 bg-amber-50 p-3.5 text-xs text-amber-950 flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        Sandbox Payment Ledger Active: All material advances and settlements are simulated ledger
        records only—no real money is transferred.
      </div>

      {message && (
        <div className="rounded-lg border border-[#163D30]/30 bg-[#163D30]/5 px-4 py-3 text-sm font-medium text-[#163D30]">
          {message}
        </div>
      )}

      {/* Orders & Production Milestones */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#163D30] flex items-center gap-2">
          <Package className="h-5 w-5 text-[#C59B45]" />
          Orders, Sourcing Records &amp; Milestones ({data.orders.length})
        </h2>

        {data.orders.length === 0 ? (
          <Card className="p-6 text-sm text-[#52615B]">
            No orders yet. Accept an artisan quotation below or explore{" "}
            <Link href="/crafts" className="underline text-[#163D30]">
              Explore Crafts
            </Link>
            .
          </Card>
        ) : (
          <div className="space-y-4">
            {data.orders.map((order) => (
              <Card key={order.id}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono text-[#6D4F12]">
                          {order.orderNumber}
                        </span>
                        <Badge variant="heritage">{order.status.replace(/_/g, " ")}</Badge>
                        <Badge variant="outline">{order.orderType.replace(/_/g, " ")}</Badge>
                      </div>
                      <h3 className="font-editorial text-2xl font-semibold text-[#163D30] mt-1">
                        {order.title}
                      </h3>
                      <p className="text-xs text-[#52615B]">
                        Artisan:{" "}
                        <Link
                          href={`/artisans/${order.artisan.slug}`}
                          className="underline font-medium text-[#163D30]"
                        >
                          {order.artisan.displayName}
                        </Link>{" "}
                        ({order.artisan.district}) · Qty {order.quantity}
                      </p>
                    </div>

                    <div className="text-left md:text-right">
                      <p className="text-xl font-bold text-[#163D30]">
                        {formatInr(order.totalAmountInr)}
                      </p>
                      {order.materialAdvanceInr > 0 && (
                        <p className="text-xs text-[#52615B]">
                          Raw-Material Advance: {formatInr(order.materialAdvanceInr)} (
                          {order.advanceStatus.replace(/_/g, " ")})
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {order.advanceStatus === "PENDING" && order.materialAdvanceInr > 0 && (
                      <Button
                        size="sm"
                        variant="gold"
                        disabled={busyId === `${order.id}-MATERIAL_ADVANCE`}
                        onClick={() => recordSandboxPayment(order.id, "MATERIAL_ADVANCE")}
                      >
                        Record Sandbox Material Advance ({formatInr(order.materialAdvanceInr)})
                      </Button>
                    )}

                    {order.qualityInspectionStatus === "PENDING" &&
                      order.status !== "DECLINED" &&
                      order.status !== "CANCELLED" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === `${order.id}-qc`}
                            onClick={() => updateQuality(order.id, "PASSED")}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve Quality Inspection
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={busyId === `${order.id}-qc`}
                            onClick={() => updateQuality(order.id, "REVISION_REQUESTED")}
                          >
                            Request Revision
                          </Button>
                        </>
                      )}

                    {order.settlementStatus !== "SETTLED_SANDBOX" &&
                      order.advanceStatus !== "PENDING" && (
                        <Button
                          size="sm"
                          disabled={busyId === `${order.id}-FINAL_SETTLEMENT`}
                          onClick={() => recordSandboxPayment(order.id, "FINAL_SETTLEMENT")}
                        >
                          Record Sandbox Final Settlement ({formatInr(order.balanceAmountInr)})
                        </Button>
                      )}

                    <Button size="sm" variant="outline" asChild>
                      <a href={`/api/invoices/${order.id}`} target="_blank" rel="noreferrer">
                        <Download className="h-3.5 w-3.5" />
                        Download Sourcing Record
                      </a>
                    </Button>

                    {order.craftPassport && (
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/craft-passport?code=${order.craftPassport.passportCode}`}>
                          <QrCode className="h-3.5 w-3.5" />
                          Craft Passport
                        </Link>
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busyId === `${order.id}-dispute`}
                      onClick={() => submitDispute(order.id)}
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Replacement / Dispute
                    </Button>
                  </div>

                  {/* Verified Review Box for Delivered Orders */}
                  {order.status === "DELIVERED" && (
                    <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 flex flex-col sm:flex-row gap-2 items-center">
                      <Input
                        value={reviewText[order.id] || ""}
                        onChange={(e) =>
                          setReviewText((prev) => ({ ...prev, [order.id]: e.target.value }))
                        }
                        placeholder="Share verified craft feedback for this delivered order..."
                        className="flex-1"
                      />
                      <Button
                        size="sm"
                        disabled={busyId === `${order.id}-review`}
                        onClick={() => submitVerifiedReview(order.id, order.artisan.id)}
                      >
                        <Star className="h-3.5 w-3.5" />
                        Post Verified Review
                      </Button>
                    </div>
                  )}

                  {/* Production Milestones */}
                  <div className="grid gap-2 sm:grid-cols-5 pt-2">
                    {order.milestones.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-lg border p-2.5 text-xs ${
                          m.status === "COMPLETED"
                            ? "border-emerald-700/30 bg-emerald-50"
                            : m.status === "IN_PROGRESS"
                              ? "border-[#C59B45] bg-[#F1EAD8]"
                              : "border-[#DFD5BE] bg-[#FAF7EF]"
                        }`}
                      >
                        <p className="font-semibold text-[#163D30]">
                          {m.stepOrder}. {m.title}
                        </p>
                        <p className="text-[11px] text-[#52615B] mt-0.5">{m.status}</p>
                        {m.artisanNote && (
                          <p className="text-[11px] text-[#1A2420] mt-1 italic">
                            &ldquo;{m.artisanNote}&rdquo;
                          </p>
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

      {/* Custom Requests & Quotations */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Hammer className="h-5 w-5 text-[#C59B45]" />
              Custom Requests &amp; Quotes ({data.customRequests.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.customRequests.map((reqItem) => (
              <div
                key={reqItem.id}
                className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#6D4F12]">
                    {reqItem.requestNumber}
                  </span>
                  <Badge variant="heritage">{reqItem.status}</Badge>
                </div>
                <p className="font-semibold text-[#163D30]">{reqItem.title}</p>
                <p className="text-xs text-[#52615B]">
                  {reqItem.craftType} · Qty {reqItem.quantity} · Budget{" "}
                  {formatInr(reqItem.budgetInr)}
                </p>

                {reqItem.quotations.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-md border border-[#C59B45]/50 bg-[#FFFDF8] p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#163D30]">
                        {q.artisan.displayName} ({q.quoteNumber})
                      </span>
                      <Badge variant="gold">{q.status}</Badge>
                    </div>
                    <p>
                      Total: <strong>{formatInr(q.totalPriceInr)}</strong> · Material Advance:{" "}
                      {q.materialAdvancePercent}% ({formatInr(q.materialAdvanceInr)}) · Lead{" "}
                      {q.estimatedLeadDays}d
                    </p>
                    <p className="text-[#52615B]">{q.materialsBreakdown}</p>
                    {q.status === "PENDING" && (
                      <Button
                        size="sm"
                        disabled={busyId === q.id}
                        onClick={() => acceptQuotation(q.id)}
                      >
                        Accept Quotation &amp; Start Order
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#C59B45]" />
              Bulk RFQs &amp; Replacement Cases ({data.rfqs.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.rfqs.map((rfq) => (
              <div
                key={rfq.id}
                className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#6D4F12]">{rfq.rfqNumber}</span>
                  <Badge variant="heritage">{rfq.status}</Badge>
                </div>
                <p className="font-semibold text-[#163D30]">{rfq.title}</p>
                <p className="text-xs text-[#52615B]">
                  {rfq.craftCategory} · Qty {rfq.quantity} · Target{" "}
                  {formatInr(rfq.targetBudgetInr)}
                </p>

                {rfq.quotations.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-md border border-[#C59B45]/50 bg-[#FFFDF8] p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#163D30]">
                        {q.artisan.displayName} ({q.quoteNumber})
                      </span>
                      <Badge variant="gold">{q.status}</Badge>
                    </div>
                    <p>
                      Total: <strong>{formatInr(q.totalPriceInr)}</strong> · Advance:{" "}
                      {formatInr(q.materialAdvanceInr)} · Lead {q.estimatedLeadDays}d
                    </p>
                    {q.status === "PENDING" && (
                      <Button
                        size="sm"
                        disabled={busyId === q.id}
                        onClick={() => acceptQuotation(q.id)}
                      >
                        Award RFQ &amp; Start Order
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ))}

            {data.disputes.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-semibold text-[#163D30]">
                  Replacement &amp; Dispute Assistance Cases
                </p>
                {data.disputes.map((d) => (
                  <div
                    key={d.id}
                    className="rounded border border-[#DFD5BE] bg-[#FFFDF8] p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-[#163D30]">
                      <span>
                        {d.caseNumber} ({d.order.orderNumber})
                      </span>
                      <Badge variant="outline">{d.status}</Badge>
                    </div>
                    <p className="text-[#52615B]">{d.reason}</p>
                    {d.adminResolutionNote && (
                      <p className="text-emerald-800">Resolution: {d.adminResolutionNote}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Saved Artisans, Sandbox Payments, Craft Intelligence Reports */}
      <section className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-[#C59B45]" />
              Saved Artisans ({data.savedArtisans.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {data.savedArtisans.length === 0 ? (
              <p className="text-xs text-[#52615B]">No saved workshops yet.</p>
            ) : (
              data.savedArtisans.map((s) => (
                <Link
                  key={s.artisan.id}
                  href={`/artisans/${s.artisan.slug}`}
                  className="block rounded-md border border-[#DFD5BE] bg-[#FAF7EF] p-3 hover:border-[#C59B45]"
                >
                  <p className="font-semibold text-[#163D30]">{s.artisan.displayName}</p>
                  <p className="text-xs text-[#52615B]">
                    {s.artisan.district} · {s.artisan.craftSpecialization}
                  </p>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#C59B45]" />
              Sandbox Payment Ledger ({data.payments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {data.payments.length === 0 ? (
              <p className="text-[#52615B]">No sandbox payment entries yet.</p>
            ) : (
              data.payments.map((p) => (
                <div
                  key={p.id}
                  className="rounded-md border border-[#DFD5BE] bg-[#FAF7EF] p-3 space-y-1"
                >
                  <div className="flex justify-between font-semibold text-[#163D30]">
                    <span>{p.referenceNumber}</span>
                    <span>{formatInr(p.amountInr)}</span>
                  </div>
                  <p className="text-[#52615B]">
                    {p.paymentKind.replace(/_/g, " ")} → {p.artisan.displayName}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#C59B45]" />
              Craft Intelligence Reports ({data.craftReports.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {data.craftReports.length === 0 ? (
              <p className="text-[#52615B]">No analysis reports run under your account yet.</p>
            ) : (
              data.craftReports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-md border border-[#DFD5BE] bg-[#FAF7EF] p-3 space-y-1"
                >
                  <div className="flex justify-between font-semibold text-[#163D30]">
                    <span>{rep.mode}</span>
                    <Badge variant="outline">{rep.serviceStatus}</Badge>
                  </div>
                  <p className="text-[#52615B] line-clamp-2">{rep.summary}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
