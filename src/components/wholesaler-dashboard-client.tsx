"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Crown,
  FileText,
  Layers,
  Store,
  Sparkles,
  Download,
  CreditCard,
  ShieldAlert,
  Repeat,
  AlertTriangle,
} from "lucide-react";
import { formatInr } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export interface WholesalerDashboardData {
  user: {
    name: string;
    email: string;
    organizationName: string | null;
    loyaltyTier: string;
    loyaltyPoints: number;
    lifetimeSpendInr: number;
    savedCreditLimitSandbox: number;
  };
  loyalty: {
    label: string;
    platformFeePercent: number;
    feeDiscountNote: string;
    nextTierHint: string;
  };
  artisans: Array<{
    id: string;
    slug: string;
    displayName: string;
    craftSpecialization: string;
    district: string;
    minOrderQuantity: number;
    monthlyCapacityUnits: number;
    estimatedLeadDays: number;
    fairPriceFloorMinInr: number | null;
    coverImageUrl: string;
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
      totalPriceInr: number;
      materialAdvanceInr: number;
      estimatedLeadDays: number;
      status: string;
      artisan: { displayName: string };
    }>;
  }>;
  allocations: Array<{
    id: string;
    allocationNumber: string;
    allocatedUnits: number;
    reservedCapacityUnits: number;
    agreedUnitPriceInr: number;
    status: string;
    bulkRfq: { rfqNumber: string; title: string };
    artisan: { displayName: string; district: string };
  }>;
  contracts: Array<{
    id: string;
    contractNumber: string;
    title: string;
    craftCategory: string;
    committedMonthlyUnits: number;
    agreedUnitPriceInr: number;
    platformFeePercent: number;
    status: string;
    artisan: { displayName: string; district: string };
  }>;
  resaleProducts: Array<{
    id: string;
    slug: string;
    title: string;
    priceInr: number;
    inventoryCount: number;
    artisan: { displayName: string; district: string };
  }>;
  licenses: Array<{
    id: string;
    licenseNumber: string;
    designTitle: string;
    royaltyPercent: number;
    fixedLicenseFeeInr: number;
    accruedRoyaltySandboxInr: number;
    artisan: { displayName: string };
  }>;
  orders: Array<{
    id: string;
    orderNumber: string;
    title: string;
    quantity: number;
    totalAmountInr: number;
    status: string;
    productId: string | null;
    shippingAddress: string;
    artisan: { displayName: string; district: string };
  }>;
  financingApps: Array<{
    id: string;
    applicationNumber: string;
    programType: string;
    amountInr: number;
    eligibilityScore: string;
    status: string;
  }>;
}

export function WholesalerDashboardClient({ data }: { data: WholesalerDashboardData }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Intelligent Matcher
  const [matchCraft, setMatchCraft] = useState("");
  const [neededUnits, setNeededUnits] = useState(40);

  const matchedArtisans = useMemo(() => {
    return data.artisans.filter((a) => {
      if (matchCraft && !a.craftSpecialization.toLowerCase().includes(matchCraft.toLowerCase())) {
        return false;
      }
      return a.monthlyCapacityUnits >= neededUnits;
    });
  }, [data.artisans, matchCraft, neededUnits]);

  // Multi-artisan allocation state
  const [allocRfqId, setAllocRfqId] = useState(data.rfqs[0]?.id || "");
  const [allocArtisanId, setAllocArtisanId] = useState(data.artisans[0]?.id || "");
  const [allocUnits, setAllocUnits] = useState(25);
  const [allocUnitPrice, setAllocUnitPrice] = useState(1800);
  const [allocBatchNote, setAllocBatchNote] = useState("");

  // Contract state
  const [conArtisanId, setConArtisanId] = useState(data.artisans[0]?.id || "");
  const [conTitle, setConTitle] = useState("");
  const [conUnits, setConUnits] = useState(30);
  const [conPrice, setConPrice] = useState(2400);
  const [conTerms, setConTerms] = useState("");

  // B2C Attributed Resale listing state
  const [resaleArtisanId, setResaleArtisanId] = useState(data.artisans[0]?.id || "");
  const [resaleTitle, setResaleTitle] = useState("");
  const [resalePrice, setResalePrice] = useState(4200);
  const [resaleStock, setResaleStock] = useState(15);
  const [resaleDesc, setResaleDesc] = useState("");

  // BNPL Sandbox Financing state
  const [bnplAmount, setBnplAmount] = useState(100000);
  const [bnplPurpose, setBnplPurpose] = useState("");

  // Design License state
  const [licArtisanId, setLicArtisanId] = useState(data.artisans[0]?.id || "");
  const [licTitle, setLicTitle] = useState("");
  const [licRoyalty, setLicRoyalty] = useState(6);
  const [licFee, setLicFee] = useState(15000);
  const [licTerms, setLicTerms] = useState("");

  async function acceptQuote(quoteId: string) {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/quotations/${quoteId}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        setMsg("Quotation accepted and procurement order created.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function createAllocation(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/wholesaler/allocations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bulkRfqId: allocRfqId,
          artisanId: allocArtisanId,
          allocatedUnits: allocUnits,
          reservedCapacityUnits: allocUnits,
          agreedUnitPriceInr: allocUnitPrice,
          rawMaterialBatchNote: allocBatchNote,
        }),
      });
      if (res.ok) {
        setAllocBatchNote("");
        setMsg("Workshop capacity reserved & allocation recorded.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function createContract(e: React.FormEvent) {
    e.preventDefault();
    const art = data.artisans.find((a) => a.id === conArtisanId);
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/wholesaler/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artisanId: conArtisanId,
          title: conTitle,
          craftCategory: art?.craftSpecialization || "UP Craft",
          committedMonthlyUnits: conUnits,
          agreedUnitPriceInr: conPrice,
          termsSummary: conTerms,
        }),
      });
      if (res.ok) {
        setConTitle("");
        setConTerms("");
        setMsg("Non-exclusive corporate sourcing contract created.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function publishResale(e: React.FormEvent) {
    e.preventDefault();
    const art = data.artisans.find((a) => a.id === resaleArtisanId);
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/wholesaler/resale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artisanId: resaleArtisanId,
          title: resaleTitle,
          description: resaleDesc,
          priceInr: resalePrice,
          inventoryCount: resaleStock,
          imageUrl: art?.coverImageUrl || "/images/crafts/brassware-vessel.jpg",
        }),
      });
      if (res.ok) {
        setResaleTitle("");
        setResaleDesc("");
        setMsg("Attributed B2C listing published with originating workshop credit.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitBnplDemo(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/financing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programType: "WHOLESALER_BNPL_DEMO",
          amountInr: bnplAmount,
          purpose: bnplPurpose,
        }),
      });
      if (res.ok) {
        setBnplPurpose("");
        setMsg("Sandbox wholesaler BNPL eligibility application logged (demo only).");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function createDesignLicense(e: React.FormEvent) {
    e.preventDefault();
    const art = data.artisans.find((a) => a.id === licArtisanId);
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/licensing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artisanId: licArtisanId,
          designTitle: licTitle,
          craftForm: art?.craftSpecialization || "UP Craft",
          royaltyPercent: licRoyalty,
          fixedLicenseFeeInr: licFee,
          termsSummary: licTerms,
        }),
      });
      if (res.ok) {
        setLicTitle("");
        setLicTerms("");
        setMsg("Commercial design license created with separate royalty tracking.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function recordRoyaltySale(licenseId: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/licensing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          licenseId,
          unitsSoldInBatch: 10,
          unitRetailValueInr: 4500,
        }),
      });
      if (res.ok) {
        setMsg("Recorded 10-unit royalty batch accrual (sandbox ledger).");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function repeatOrder(order: WholesalerDashboardData["orders"][number]) {
    if (!order.productId) {
      router.push("/rfq");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: order.productId,
          quantity: order.quantity,
          shippingAddress: order.shippingAddress,
        }),
      });
      if (res.ok) {
        setMsg(`Repeat order placed for ${order.title}.`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function raiseDispute(orderId: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/disputes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          reason: "Batch quality variance / transit damage check requested",
          requestedResolution: "Inspection review & eligible replacement assistance",
        }),
      });
      if (res.ok) {
        setMsg("Dispute & replacement assistance case opened.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header + Loyalty Tier Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#DFD5BE] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
            Wholesaler &amp; B2B Procurement Portal
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
            {data.user.organizationName || data.user.name}
          </h1>
          <p className="text-sm text-[#52615B]">{data.user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="gold" className="px-3 py-1.5 text-xs">
            <Crown className="h-3.5 w-3.5" />
            {data.loyalty.label} ({data.loyalty.platformFeePercent}% Fee)
          </Badge>
          <Button size="sm" asChild>
            <Link href="/rfq">New Bulk RFQ</Link>
          </Button>
          <Button variant="gold" size="sm" asChild>
            <Link href="/craft-intelligence">
              <Sparkles className="h-3.5 w-3.5" />
              Craft Intelligence Screening
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/collective-buying">Collective Pools</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/demand-intelligence">Demand Intelligence</Link>
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-[#C59B45]/40 bg-[#F1EAD8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6D4F12]">
        <span>
          <strong>Volume Retention Perk:</strong> {data.loyalty.feeDiscountNote} ·{" "}
          {data.user.loyaltyPoints} pts · {data.loyalty.nextTierHint}
        </span>
        <span>
          Sandbox BNPL Demo Limit: <strong>{formatInr(data.user.savedCreditLimitSandbox)}</strong>
        </span>
      </div>

      {msg && (
        <div className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
          {msg}
        </div>
      )}

      {/* Intelligent Artisan Matching & Capacity Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#C59B45]" />
            Intelligent Artisan Matching &amp; Capacity Comparison
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="w-64">
              <label className="text-xs font-medium text-[#52615B]">Filter by Craft</label>
              <Input
                value={matchCraft}
                onChange={(e) => setMatchCraft(e.target.value)}
                placeholder="e.g. Brass, Silk, Pottery..."
              />
            </div>
            <div className="w-44">
              <label className="text-xs font-medium text-[#52615B]">Required Monthly Units</label>
              <Input
                type="number"
                min={1}
                value={neededUnits}
                onChange={(e) => setNeededUnits(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#DFD5BE] text-[#52615B]">
                  <th className="py-2 pr-3">Workshop</th>
                  <th className="py-2 pr-3">District &amp; Craft</th>
                  <th className="py-2 pr-3">MOQ</th>
                  <th className="py-2 pr-3">Monthly Cap</th>
                  <th className="py-2 pr-3">Lead Days</th>
                  <th className="py-2 pr-3">Fair Floor</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {matchedArtisans.map((a) => (
                  <tr key={a.id} className="border-b border-[#DFD5BE]/60">
                    <td className="py-2.5 pr-3 font-semibold text-[#163D30]">
                      <Link href={`/artisans/${a.slug}`} className="underline">
                        {a.displayName}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3">
                      {a.district} · {a.craftSpecialization}
                    </td>
                    <td className="py-2.5 pr-3">{a.minOrderQuantity}</td>
                    <td className="py-2.5 pr-3 font-semibold">{a.monthlyCapacityUnits}/mo</td>
                    <td className="py-2.5 pr-3">{a.estimatedLeadDays}d</td>
                    <td className="py-2.5 pr-3">
                      {a.fairPriceFloorMinInr ? formatInr(a.fairPriceFloorMinInr) : "Custom"}
                    </td>
                    <td className="py-2.5">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/rfq?artisan=${a.slug}`}>Issue RFQ</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Multi-Artisan Allocation & Corporate Sourcing Contracts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Layers className="h-5 w-5 text-[#C59B45]" />
              Multi-Artisan Allocation &amp; Reserved Capacity ({data.allocations.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.rfqs.length > 0 ? (
              <form onSubmit={createAllocation} className="space-y-3 rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 text-xs">
                <p className="font-semibold text-[#163D30]">Reserve Workshop Capacity for an RFQ</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <select
                    value={allocRfqId}
                    onChange={(e) => setAllocRfqId(e.target.value)}
                    className="h-9 rounded border border-[#DFD5BE] bg-[#FFFDF8] px-2"
                  >
                    {data.rfqs.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.rfqNumber} — {r.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={allocArtisanId}
                    onChange={(e) => setAllocArtisanId(e.target.value)}
                    className="h-9 rounded border border-[#DFD5BE] bg-[#FFFDF8] px-2"
                  >
                    {data.artisans.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.displayName} ({a.monthlyCapacityUnits}/mo)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    min={1}
                    value={allocUnits}
                    onChange={(e) => setAllocUnits(Number(e.target.value))}
                    placeholder="Allocated Units"
                  />
                  <Input
                    type="number"
                    min={50}
                    value={allocUnitPrice}
                    onChange={(e) => setAllocUnitPrice(Number(e.target.value))}
                    placeholder="Agreed Unit INR"
                  />
                </div>
                <Input
                  value={allocBatchNote}
                  onChange={(e) => setAllocBatchNote(e.target.value)}
                  placeholder="Raw material traceability batch note..."
                />
                <Button type="submit" size="sm" disabled={busy}>
                  Reserve Capacity Slot
                </Button>
              </form>
            ) : (
              <p className="text-xs text-[#52615B]">Submit a Bulk RFQ first to allocate multi-artisan capacity.</p>
            )}

            <div className="space-y-2 text-xs">
              {data.allocations.map((al) => (
                <div
                  key={al.id}
                  className="rounded-md border border-[#DFD5BE] bg-[#FFFDF8] p-3 flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold text-[#163D30]">
                      {al.allocationNumber} → {al.artisan.displayName}
                    </p>
                    <p className="text-[#52615B]">
                      {al.bulkRfq.rfqNumber} · {al.allocatedUnits} units @{" "}
                      {formatInr(al.agreedUnitPriceInr)}
                    </p>
                  </div>
                  <Badge variant="heritage">{al.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#C59B45]" />
              Corporate Sourcing Contracts ({data.contracts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={createContract} className="space-y-3 rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 text-xs">
              <p className="font-semibold text-[#163D30]">
                New Non-Exclusive Sourcing Contract (Artisan Retains Independence)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={conArtisanId}
                  onChange={(e) => setConArtisanId(e.target.value)}
                  className="h-9 rounded border border-[#DFD5BE] bg-[#FFFDF8] px-2"
                >
                  {data.artisans.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.displayName} ({a.district})
                    </option>
                  ))}
                </select>
                <Input
                  value={conTitle}
                  onChange={(e) => setConTitle(e.target.value)}
                  placeholder="Contract title..."
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  min={5}
                  value={conUnits}
                  onChange={(e) => setConUnits(Number(e.target.value))}
                  placeholder="Monthly Units"
                />
                <Input
                  type="number"
                  min={50}
                  value={conPrice}
                  onChange={(e) => setConPrice(Number(e.target.value))}
                  placeholder="Unit Price INR"
                />
              </div>
              <Input
                value={conTerms}
                onChange={(e) => setConTerms(e.target.value)}
                placeholder="Material advance, quality gate & non-exclusivity terms..."
                required
              />
              <Button type="submit" size="sm" disabled={busy}>
                Create Sourcing Contract
              </Button>
            </form>

            <div className="space-y-2 text-xs">
              {data.contracts.map((c) => (
                <div
                  key={c.id}
                  className="rounded-md border border-[#DFD5BE] bg-[#FFFDF8] p-3 space-y-1"
                >
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#163D30]">{c.title}</span>
                    <Badge variant="gold">{c.platformFeePercent}% fee</Badge>
                  </div>
                  <p className="text-[#52615B]">
                    {c.contractNumber} · {c.artisan.displayName} · {c.committedMonthlyUnits}/mo @{" "}
                    {formatInr(c.agreedUnitPriceInr)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* B2C Attributed Resale & Design Licensing */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Store className="h-5 w-5 text-[#C59B45]" />
              B2C Resale with Mandatory Artisan Attribution ({data.resaleProducts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={publishResale} className="space-y-3 rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 text-xs">
              <p className="font-semibold text-[#163D30]">
                Publish Sourced Inventory to B2C Catalogue
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={resaleArtisanId}
                  onChange={(e) => setResaleArtisanId(e.target.value)}
                  className="h-9 rounded border border-[#DFD5BE] bg-[#FFFDF8] px-2"
                >
                  {data.artisans.map((a) => (
                    <option key={a.id} value={a.id}>
                      Credit: {a.displayName}
                    </option>
                  ))}
                </select>
                <Input
                  value={resaleTitle}
                  onChange={(e) => setResaleTitle(e.target.value)}
                  placeholder="B2C Listing Title"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  min={100}
                  value={resalePrice}
                  onChange={(e) => setResalePrice(Number(e.target.value))}
                  placeholder="Retail Price INR"
                />
                <Input
                  type="number"
                  min={1}
                  value={resaleStock}
                  onChange={(e) => setResaleStock(Number(e.target.value))}
                  placeholder="Stock Qty"
                />
              </div>
              <Textarea
                value={resaleDesc}
                onChange={(e) => setResaleDesc(e.target.value)}
                placeholder="Product description (originating artisan will be credited automatically)..."
                className="min-h-[65px]"
                required
              />
              <Button type="submit" size="sm" disabled={busy}>
                Publish Attributed Listing
              </Button>
            </form>

            <div className="space-y-2 text-xs">
              {data.resaleProducts.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  className="block rounded-md border border-[#DFD5BE] bg-[#FFFDF8] p-3 hover:border-[#C59B45]"
                >
                  <div className="flex justify-between font-semibold text-[#163D30]">
                    <span>{p.title}</span>
                    <span>{formatInr(p.priceInr)}</span>
                  </div>
                  <p className="text-[#52615B]">
                    Attributed to {p.artisan.displayName} ({p.artisan.district}) · Stock{" "}
                    {p.inventoryCount}
                  </p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#C59B45]" />
              Design Licensing &amp; Separate Royalties ({data.licenses.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={createDesignLicense} className="space-y-3 rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 text-xs">
              <p className="font-semibold text-[#163D30]">
                License Original Workshop Motif (Tracked Separately from Craft Wages)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={licArtisanId}
                  onChange={(e) => setLicArtisanId(e.target.value)}
                  className="h-9 rounded border border-[#DFD5BE] bg-[#FFFDF8] px-2"
                >
                  {data.artisans.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.displayName}
                    </option>
                  ))}
                </select>
                <Input
                  value={licTitle}
                  onChange={(e) => setLicTitle(e.target.value)}
                  placeholder="Design / Khaka Motif Title"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  step="0.5"
                  min={1}
                  max={25}
                  value={licRoyalty}
                  onChange={(e) => setLicRoyalty(Number(e.target.value))}
                  placeholder="Royalty %"
                />
                <Input
                  type="number"
                  min={1000}
                  value={licFee}
                  onChange={(e) => setLicFee(Number(e.target.value))}
                  placeholder="Fixed License Fee INR"
                />
              </div>
              <Input
                value={licTerms}
                onChange={(e) => setLicTerms(e.target.value)}
                placeholder="Usage scope & attribution rules..."
                required
              />
              <Button type="submit" size="sm" disabled={busy}>
                Issue Design License
              </Button>
            </form>

            <div className="space-y-2 text-xs">
              {data.licenses.map((lic) => (
                <div
                  key={lic.id}
                  className="rounded-md border border-[#DFD5BE] bg-[#FFFDF8] p-3 flex flex-wrap justify-between items-center gap-2"
                >
                  <div>
                    <p className="font-semibold text-[#163D30]">
                      {lic.designTitle} ({lic.licenseNumber})
                    </p>
                    <p className="text-[#52615B]">
                      {lic.artisan.displayName} · {lic.royaltyPercent}% royalty · Accrued Sandbox:{" "}
                      <strong>{formatInr(lic.accruedRoyaltySandboxInr)}</strong>
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => recordRoyaltySale(lic.id)}
                  >
                    +10 Batch Royalty
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bulk RFQs, Procurement History & BNPL Sandbox */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              Procurement History, Invoices &amp; Repeat Orders ({data.orders.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {data.rfqs.map((r) => (
              <div key={r.id} className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 space-y-2">
                <div className="flex justify-between">
                  <span className="font-mono text-[#6D4F12]">{r.rfqNumber}</span>
                  <Badge variant="heritage">{r.status}</Badge>
                </div>
                <p className="font-semibold text-[#163D30]">{r.title}</p>
                {r.quotations.map((q) => (
                  <div key={q.id} className="rounded border border-[#C59B45]/40 bg-white p-2 flex justify-between items-center">
                    <span>
                      {q.artisan.displayName}: {formatInr(q.totalPriceInr)} ({q.estimatedLeadDays}d)
                    </span>
                    {q.status === "PENDING" ? (
                      <Button size="sm" disabled={busy} onClick={() => acceptQuote(q.id)}>
                        Accept Quote
                      </Button>
                    ) : (
                      <Badge variant="outline">{q.status}</Badge>
                    )}
                  </div>
                ))}
              </div>
            ))}

            {data.orders.map((o) => (
              <div key={o.id} className="rounded-lg border border-[#DFD5BE] bg-[#FFFDF8] p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#163D30]">
                    {o.orderNumber} · {o.title}
                  </span>
                  <Badge variant="heritage">{o.status}</Badge>
                </div>
                <p className="text-[#52615B]">
                  {o.artisan.displayName} ({o.artisan.district}) · Qty {o.quantity} ·{" "}
                  {formatInr(o.totalAmountInr)}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <a href={`/api/invoices/${o.id}`} target="_blank" rel="noreferrer">
                      <Download className="h-3.5 w-3.5" />
                      Sourcing Record
                    </a>
                  </Button>
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => repeatOrder(o)}>
                    <Repeat className="h-3.5 w-3.5" />
                    Repeat Order
                  </Button>
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => raiseDispute(o.id)}>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Dispute / Replace
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#C59B45]" />
              Wholesaler BNPL &amp; Credit Eligibility (Sandbox Demo)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-amber-700/30 bg-amber-50 p-3 text-xs text-amber-950 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              Strictly Sandbox Demonstration: Credit eligibility and BNPL applications are mock
              workflows until regulated NBFC/banking partners are integrated.
            </div>

            <form onSubmit={submitBnplDemo} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#163D30]">
                  Requested Sandbox Credit Line (INR)
                </label>
                <Input
                  type="number"
                  min={5000}
                  value={bnplAmount}
                  onChange={(e) => setBnplAmount(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="font-semibold text-[#163D30]">Procurement Purpose</label>
                <Input
                  value={bnplPurpose}
                  onChange={(e) => setBnplPurpose(e.target.value)}
                  placeholder="e.g. Seasonal festive hospitality procurement batch"
                  className="mt-1"
                  required
                />
              </div>
              <Button type="submit" size="sm" disabled={busy}>
                Submit Sandbox BNPL Check
              </Button>
            </form>

            <div className="space-y-2 text-xs">
              {data.financingApps.map((f) => (
                <div key={f.id} className="rounded border border-[#DFD5BE] bg-[#FAF7EF] p-3">
                  <div className="flex justify-between font-semibold text-[#163D30]">
                    <span>{f.applicationNumber}</span>
                    <span>{formatInr(f.amountInr)}</span>
                  </div>
                  <p className="text-[#52615B]">
                    {f.eligibilityScore} · {f.status}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
