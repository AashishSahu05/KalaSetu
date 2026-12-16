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
  Mic,
  Truck,
  QrCode,
  Sparkles,
  Scale,
  TrendingUp,
  ShieldAlert,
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
    businessContactEmail: string | null;
    businessContactPhone: string | null;
    contactConsentGiven: boolean;
    fairPriceFloorMinInr: number | null;
    giNote: string | null;
    serviceableRegions?: string[];
    verificationDocUrl?: string | null;
    commercialConsentAccepted?: boolean;
    privacyConsentAccepted?: boolean;
  };
  products: Array<{
    id: string;
    slug: string;
    title: string;
    priceInr: number;
    moq: number;
    inventoryCount: number;
    stockStatus: "READY_TO_SHIP" | "MADE_TO_ORDER";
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
    craftPassport: { passportCode: string } | null;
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
  licenses: Array<{
    id: string;
    licenseNumber: string;
    designTitle: string;
    royaltyPercent: number;
    fixedLicenseFeeInr: number;
    accruedRoyaltySandboxInr: number;
  }>;
  pickups: Array<{
    id: string;
    trackingNumber: string;
    pickupAddress: string;
    scheduledDate: string;
    packagingSupport: string;
    status: string;
    order: { orderNumber: string };
  }>;
  financingApps: Array<{
    id: string;
    applicationNumber: string;
    programType: string;
    amountInr: number;
    eligibilityScore: string;
    status: string;
  }>;
  demandSignals: {
    openCustomDemandUnits: number;
    openBulkDemandUnits: number;
    reservedAllocationUnits: number;
  };
}

function parseVoiceListingText(spoken: string) {
  const cleaned = spoken.trim();
  const priceMatch = cleaned.match(/(\d{3,6})\s*(?:रुपये|रुपए|rupees|rs|inr|₹)?/i);
  const price = priceMatch ? Number(priceMatch[1]) : 3500;
  const titleCandidate = cleaned
    .replace(/(\d{3,6})\s*(?:रुपये|रुपए|rupees|rs|inr|₹)?/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  return {
    title: titleCandidate.length >= 3 ? titleCandidate : cleaned,
    price,
  };
}

export function ArtisanDashboardClient({ data }: { data: ArtisanDashboardData }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Capacity, Contact Consent & Fair Floor editor state
  const [moq, setMoq] = useState(data.profile.minOrderQuantity);
  const [capacity, setCapacity] = useState(data.profile.monthlyCapacityUnits);
  const [leadDays, setLeadDays] = useState(data.profile.estimatedLeadDays);
  const [bio, setBio] = useState(data.profile.bio);
  const [contactEmail, setContactEmail] = useState(data.profile.businessContactEmail || "");
  const [contactPhone, setContactPhone] = useState(data.profile.businessContactPhone || "");
  const [contactConsent, setContactConsent] = useState(data.profile.contactConsentGiven);
  const [fairFloor, setFairFloor] = useState(data.profile.fairPriceFloorMinInr || 3000);
  const [serviceableRegionsInput, setServiceableRegionsInput] = useState(
    (data.profile.serviceableRegions || ["Uttar Pradesh", "Pan-India"]).join(", ")
  );
  const [verificationDocUrl, setVerificationDocUrl] = useState(
    data.profile.verificationDocUrl || ""
  );
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Voice-assisted Product Listing state
  const [voiceInput, setVoiceInput] = useState("");
  const [voiceLang, setVoiceLang] = useState<"hi-IN" | "en-IN">("hi-IN");
  const [listening, setListening] = useState(false);
  const [prodTitle, setProdTitle] = useState("");
  const [prodPrice, setProdPrice] = useState(3500);
  const [prodDesc, setProdDesc] = useState("");

  // AI Khaka Ideation helper
  const [khakaMotifInput, setKhakaMotifInput] = useState("Floral Jangla Border with Peacock Corner");
  const [khakaOutput, setKhakaOutput] = useState<string | null>(null);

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

  // Logistics pickup state
  const [pickupOrderId, setPickupOrderId] = useState(data.orders[0]?.id || "");
  const [pickupAddress, setPickupAddress] = useState(`${data.profile.district}, Uttar Pradesh`);
  const [pickupDate, setPickupDate] = useState("");
  const [packagingType, setPackagingType] = useState("Moisture-sealed Craft Box + Cushioning");

  // Sandbox financing state
  const [finType, setFinType] = useState<"ARTISAN_RAW_MATERIAL_ADVANCE" | "ARTISAN_EARLY_PAYMENT">(
    "ARTISAN_RAW_MATERIAL_ADVANCE"
  );
  const [finAmount, setFinAmount] = useState(25000);
  const [finPurpose, setFinPurpose] = useState("");

  function startVoiceCapture() {
    type SpeechRecCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setMessage(
        "Browser microphone speech recognition is unavailable here—type Hindi/English phrase below and click Parse Voice Input."
      );
      return;
    }
    const recognition = new Rec();
    recognition.lang = voiceLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || "";
      setVoiceInput(transcript);
      const parsed = parseVoiceListingText(transcript);
      setProdTitle(parsed.title);
      setProdPrice(parsed.price);
      setProdDesc(
        `Voice-drafted craft listing (${voiceLang === "hi-IN" ? "Hindi" : "English"}): ${transcript}`
      );
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  }

  function applyVoiceText() {
    if (!voiceInput.trim()) return;
    const parsed = parseVoiceListingText(voiceInput);
    setProdTitle(parsed.title);
    setProdPrice(parsed.price);
    setProdDesc(
      `Drafted via ${voiceLang === "hi-IN" ? "Hindi" : "English"} voice/text entry: ${voiceInput}`
    );
    setMessage("Voice phrase parsed into product listing fields below.");
  }

  async function saveCapacity(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const regions = serviceableRegionsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/artisans", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          minOrderQuantity: moq,
          monthlyCapacityUnits: capacity,
          estimatedLeadDays: leadDays,
          bio,
          businessContactEmail: contactEmail || null,
          businessContactPhone: contactPhone || null,
          contactConsentGiven: contactConsent,
          fairPriceFloorMinInr: fairFloor,
          serviceableRegions: regions,
          verificationDocUrl: verificationDocUrl || null,
        }),
      });
      if (res.ok) {
        setMessage("Workshop profile, capacity, serviceable regions & verification saved.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function uploadVerificationDoc(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDoc(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("purpose", "VERIFICATION_DOC");
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setVerificationDocUrl(data.url);
        setMessage("Verification image uploaded. Click Save Workshop Settings to submit for Admin review.");
      } else {
        setMessage(data.error || "Unable to upload verification document.");
      }
    } finally {
      setUploadingDoc(false);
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
          imageUrl: "/images/crafts/banarasi-brocade.jpg",
        }),
      });
      if (res.ok) {
        setProdTitle("");
        setProdDesc("");
        setVoiceInput("");
        setMessage("New craft piece published under your workshop.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function updateInventory(
    productId: string,
    inventoryCount: number,
    stockStatus: "READY_TO_SHIP" | "MADE_TO_ORDER"
  ) {
    setBusy(true);
    try {
      const res = await fetch("/api/artisan/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, inventoryCount, stockStatus }),
      });
      if (res.ok) {
        setMessage("Workshop inventory updated.");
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
      if (res.ok) {
        setQuoteTarget(null);
        setMaterialsBreakdown("");
        setProductionPlan("");
        setMessage("Structured quotation sent to buyer.");
        router.refresh();
      }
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
        setMessage(`Order updated to ${status.replace(/_/g, " ")}.`);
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

  async function issueCraftPassport(orderId: string, craftName: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/passports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          craftName,
          rawMaterialOrigin: `${data.profile.district} regional craft materials`,
          giStatusNote:
            data.profile.giNote ||
            `${data.profile.district} craft cluster provenance (not an official GI certificate).`,
          qualityInspectionSummary: "Workshop pre-dispatch check logged by master artisan.",
        }),
      });
      if (res.ok) {
        setMessage("QR Digital Craft Passport issued for order.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function schedulePickup(e: React.FormEvent) {
    e.preventDefault();
    if (!pickupOrderId) return;
    setBusy(true);
    try {
      const res = await fetch("/api/logistics/pickups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: pickupOrderId,
          pickupAddress,
          scheduledDate: pickupDate || new Date(Date.now() + 86400000).toISOString(),
          packagingSupport: packagingType,
        }),
      });
      if (res.ok) {
        setMessage("Doorstep pickup & protective craft packaging scheduled.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitFinancing(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/financing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programType: finType,
          amountInr: finAmount,
          purpose: finPurpose,
        }),
      });
      if (res.ok) {
        setFinPurpose("");
        setMessage("Sandbox financial assistance request logged (demo only).");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  function generateKhakaBrief() {
    setKhakaOutput(
      `Khaka Graph Plan (${data.profile.craftSpecialization}): Primary field motif "${khakaMotifInput}" arranged on balanced 4-inch repeat grid with 1.5-inch selvedge guard. Recommended loom/tool prep: verify warp tension / base surface priming prior to dye or chisel transfer.`
    );
  }

  const craftEarningsTotal = data.payments.reduce((acc, p) => acc + p.amountInr, 0);
  const royaltyTotal = data.licenses.reduce((acc, l) => acc + l.accruedRoyaltySandboxInr, 0);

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

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/raw-materials">Raw Material Marketplace</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/fair-pricing">
              <Scale className="h-3.5 w-3.5" />
              Fair Price Floor
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/artisan-connect">WhatsApp &amp; IVR</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/artisans/${data.profile.slug}`}>Public Portfolio</Link>
          </Button>
        </div>
      </div>

      {/* Live Demand Forecasting & Production Planning Strip */}
      <div className="space-y-2">
        <div className="grid gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-[#52615B] flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5 text-[#C59B45]" />
            Open Custom Demand
          </p>
          <p className="font-editorial text-2xl font-bold text-[#163D30] mt-1">
            {data.demandSignals.openCustomDemandUnits} units
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#52615B]">Open Bulk RFQ Demand</p>
          <p className="font-editorial text-2xl font-bold text-[#163D30] mt-1">
            {data.demandSignals.openBulkDemandUnits} units
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#52615B]">Reserved Wholesaler Slots</p>
          <p className="font-editorial text-2xl font-bold text-[#163D30] mt-1">
            {data.demandSignals.reservedAllocationUnits} / {data.profile.monthlyCapacityUnits} mo
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#52615B]">Craft vs Royalty Ledger (Sandbox)</p>
          <p className="font-editorial text-xl font-bold text-[#163D30] mt-1">
            {formatInr(craftEarningsTotal)} / {formatInr(royaltyTotal)}
          </p>
        </Card>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52615B]">
          <p>
            Demand signals reflect current marketplace requests and sample demonstration records in
            PostgreSQL only—not historical seasonal market volume.
          </p>
          <Link
            href="/demand-intelligence"
            className="font-semibold text-[#163D30] hover:underline shrink-0"
          >
            Open Demand Intelligence Hub →
          </Link>
        </div>
      </div>

      {message && (
        <div className="rounded-lg border border-[#163D30]/30 bg-[#163D30]/5 px-4 py-3 text-sm font-medium text-[#163D30]">
          {message}
        </div>
      )}

      {/* Quotation Builder */}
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
                    {data.profile.fairPriceFloorMinInr && unitPriceInr < data.profile.fairPriceFloorMinInr
                      ? ` · Below Fair Floor (${formatInr(data.profile.fairPriceFloorMinInr)}/unit)`
                      : data.profile.fairPriceFloorMinInr
                        ? ` · Meets Fair Floor (${formatInr(data.profile.fairPriceFloorMinInr)}+)`
                        : ""}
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
              <Input
                value={materialsBreakdown}
                onChange={(e) => setMaterialsBreakdown(e.target.value)}
                placeholder="Raw materials breakdown (e.g. Katan silk, tested zari, natural dyes)"
                required
              />
              <Textarea
                value={productionPlan}
                onChange={(e) => setProductionPlan(e.target.value)}
                placeholder="Production schedule & finishing plan..."
                className="min-h-[80px]"
                required
              />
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
              Wholesaler &amp; Business RFQs ({data.rfqs.length})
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

      {/* Workshop Orders, Milestones & Craft Passport Issuance */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#163D30] flex items-center gap-2">
          <PackageCheck className="h-5 w-5 text-[#C59B45]" />
          Workshop Orders, Milestones &amp; Passports ({data.orders.length})
        </h2>

        {data.orders.length === 0 ? (
          <Card className="p-6 text-sm text-[#52615B]">
            No active orders yet. Quote incoming commissions or RFQs above.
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
                      {!order.craftPassport ? (
                        <Button
                          size="sm"
                          variant="gold"
                          disabled={busy}
                          onClick={() => issueCraftPassport(order.id, order.title)}
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          Issue Craft Passport
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/craft-passport?code=${order.craftPassport.passportCode}`}>
                            <QrCode className="h-3.5 w-3.5" />
                            {order.craftPassport.passportCode}
                          </Link>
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
                                  updateMilestone(m.id, "IN_PROGRESS", "Started stage in workshop")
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
                                  "Stage completed by master artisan"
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

      {/* Voice-Assisted Listing, Inventory, and AI Khaka */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Mic className="h-4 w-4 text-[#C59B45]" />
              Hindi / Regional Voice Listing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <select
                value={voiceLang}
                onChange={(e) => setVoiceLang(e.target.value as "hi-IN" | "en-IN")}
                className="h-8 rounded border border-[#DFD5BE] bg-[#FFFDF8] px-2"
              >
                <option value="hi-IN">हिंदी (hi-IN)</option>
                <option value="en-IN">English (en-IN)</option>
              </select>
              <Button type="button" size="sm" variant="gold" onClick={startVoiceCapture}>
                <Mic className="h-3.5 w-3.5" />
                {listening ? "Listening..." : "Speak Listing"}
              </Button>
              <Link
                href="/voice-commerce"
                className="ml-auto text-[11px] font-semibold text-[#163D30] hover:underline"
              >
                Zero-UI Voice →
              </Link>
            </div>
            <div className="flex gap-1.5">
              <Input
                value={voiceInput}
                onChange={(e) => setVoiceInput(e.target.value)}
                placeholder="e.g. बनारसी रेशम दुपट्टा 4500 रुपये"
              />
              <Button type="button" size="sm" variant="outline" onClick={applyVoiceText}>
                Parse
              </Button>
            </div>

            <form onSubmit={publishProduct} className="space-y-2.5 pt-2 border-t border-[#DFD5BE]">
              <Input
                value={prodTitle}
                onChange={(e) => setProdTitle(e.target.value)}
                placeholder="Piece Title"
                required
              />
              <Input
                type="number"
                min={100}
                value={prodPrice}
                onChange={(e) => setProdPrice(Number(e.target.value))}
                placeholder="Unit Price INR"
                required
              />
              <Textarea
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                placeholder="Craft description..."
                className="min-h-[60px]"
                required
              />
              <Button type="submit" size="sm" disabled={busy}>
                <PlusCircle className="h-3.5 w-3.5" />
                Publish Craft Piece
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-[#C59B45]" />
              Workshop Inventory ({data.products.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {data.products.map((p) => (
              <div key={p.id} className="rounded border border-[#DFD5BE] bg-[#FAF7EF] p-2.5 space-y-1.5">
                <p className="font-semibold text-[#163D30] truncate">{p.title}</p>
                <div className="flex items-center justify-between gap-2">
                  <span>Stock: {p.inventoryCount} · {p.stockStatus}</span>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => updateInventory(p.id, p.inventoryCount + 5, "READY_TO_SHIP")}
                    >
                      +5 Ready
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#C59B45]" />
              AI Khaka &amp; Motif Planner
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <Input
              value={khakaMotifInput}
              onChange={(e) => setKhakaMotifInput(e.target.value)}
              placeholder="Enter motif or border theme..."
            />
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={generateKhakaBrief}>
                Draft Khaka Spec
              </Button>
              <Button type="button" size="sm" variant="gold" asChild>
                <Link href={`/khaka-studio?craft=${encodeURIComponent(data.profile.craftSpecialization)}`}>
                  Open AI Khaka Studio
                </Link>
              </Button>
              <Button type="button" size="sm" variant="outline" asChild>
                <Link href="/craft-intelligence">Craft Intelligence</Link>
              </Button>
            </div>
            {khakaOutput && (
              <div className="rounded-lg border border-[#C59B45]/45 bg-[#FAF7EF] p-3 text-[#1A2420]">
                {khakaOutput}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Workshop Settings, Logistics Doorstep Pickup, Sandbox Financing, and Separate Royalties */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Settings className="h-4 w-4 text-[#C59B45]" />
              Capacity, Floor &amp; Contact Consent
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
                <label className="text-[#52615B]">Fair Price Floor Benchmark (INR)</label>
                <Input
                  type="number"
                  min={100}
                  value={fairFloor}
                  onChange={(e) => setFairFloor(Number(e.target.value))}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Business email"
                />
                <Input
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Business phone"
                />
              </div>
              <div>
                <label className="text-[#52615B]">Serviceable Locations (comma-separated)</label>
                <Input
                  value={serviceableRegionsInput}
                  onChange={(e) => setServiceableRegionsInput(e.target.value)}
                  placeholder="Uttar Pradesh, Delhi NCR, Pan-India"
                />
              </div>
              <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-2.5 space-y-1.5">
                <label className="block font-medium text-[#163D30]">
                  Artisan / Guild Verification Image (PNG/JPG/WEBP, max 5 MB)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={uploadVerificationDoc}
                  disabled={uploadingDoc}
                  className="text-[11px] w-full"
                />
                {verificationDocUrl && (
                  <p className="text-[11px] text-emerald-800 truncate">
                    Attached: {verificationDocUrl}
                  </p>
                )}
              </div>
              <label className="flex items-center gap-2 text-[#163D30] cursor-pointer">
                <input
                  type="checkbox"
                  checked={contactConsent}
                  onChange={(e) => setContactConsent(e.target.checked)}
                />
                Show direct business contact publicly (consent-based)
              </label>
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="min-h-[65px]"
              />
              <Button type="submit" size="sm" disabled={busy}>
                Save Workshop Settings
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#C59B45]" />
              Doorstep Pickup &amp; Logistics ({data.pickups.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {data.orders.length > 0 ? (
              <form onSubmit={schedulePickup} className="space-y-2">
                <select
                  value={pickupOrderId}
                  onChange={(e) => setPickupOrderId(e.target.value)}
                  className="h-9 w-full rounded border border-[#DFD5BE] bg-[#FFFDF8] px-2"
                >
                  {data.orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.orderNumber} — {o.title}
                    </option>
                  ))}
                </select>
                <Input
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  placeholder="Workshop pickup address"
                  required
                />
                <Input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                />
                <Input
                  value={packagingType}
                  onChange={(e) => setPackagingType(e.target.value)}
                  placeholder="Packaging support needed"
                />
                <Button type="submit" size="sm" disabled={busy}>
                  Schedule Doorstep Pickup
                </Button>
              </form>
            ) : (
              <p className="text-[#52615B]">Accept an order to schedule workshop doorstep pickup.</p>
            )}
            {data.pickups.map((pk) => (
              <div key={pk.id} className="rounded border border-[#DFD5BE] bg-[#FAF7EF] p-2.5">
                <div className="flex justify-between font-semibold text-[#163D30]">
                  <span>{pk.trackingNumber}</span>
                  <Badge variant="outline">{pk.status}</Badge>
                </div>
                <p className="text-[#52615B]">
                  Order {pk.order.orderNumber} · {pk.packagingSupport}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#C59B45]" />
              Sandbox Finance &amp; Separate Royalties
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="rounded border border-amber-700/30 bg-amber-50 p-2.5 text-amber-950 flex items-start gap-1.5">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              Sandbox Demo Only: Raw material advances &amp; early payment workflows do not
              disburse regulated credit.
            </div>

            <form onSubmit={submitFinancing} className="space-y-2">
              <select
                value={finType}
                onChange={(e) =>
                  setFinType(
                    e.target.value as "ARTISAN_RAW_MATERIAL_ADVANCE" | "ARTISAN_EARLY_PAYMENT"
                  )
                }
                className="h-9 w-full rounded border border-[#DFD5BE] bg-[#FFFDF8] px-2"
              >
                <option value="ARTISAN_RAW_MATERIAL_ADVANCE">
                  Raw Material Assistance (Sandbox)
                </option>
                <option value="ARTISAN_EARLY_PAYMENT">Early Payment Eligibility (Sandbox)</option>
              </select>
              <Input
                type="number"
                min={1000}
                value={finAmount}
                onChange={(e) => setFinAmount(Number(e.target.value))}
                placeholder="Amount INR"
              />
              <Input
                value={finPurpose}
                onChange={(e) => setFinPurpose(e.target.value)}
                placeholder="e.g. Mulberry silk warp yarn & zari batch purchase"
                required
              />
              <Button type="submit" size="sm" disabled={busy}>
                Apply (Sandbox Demo)
              </Button>
            </form>

            {data.licenses.length > 0 && (
              <div className="pt-2 border-t border-[#DFD5BE] space-y-1.5">
                <p className="font-semibold text-[#163D30]">
                  Design Royalties (Separate from Craft Wages)
                </p>
                {data.licenses.map((lic) => (
                  <div key={lic.id} className="rounded border border-[#DFD5BE] bg-[#FAF7EF] p-2">
                    <span className="font-semibold">{lic.designTitle}</span> ({lic.royaltyPercent}%)
                    — Accrued: {formatInr(lic.accruedRoyaltySandboxInr)}
                  </div>
                ))}
              </div>
            )}

            {data.financingApps.map((app) => (
              <div key={app.id} className="rounded border border-[#DFD5BE] bg-[#FAF7EF] p-2">
                {app.applicationNumber} · {formatInr(app.amountInr)} · {app.status}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
