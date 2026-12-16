"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, AlertTriangle, Building2, CreditCard, Layers } from "lucide-react";
import { FUTURE_INTELLIGENCE_MODULES } from "@/lib/future-modules";
import { formatInr } from "@/lib/utils";
import { VerificationBadge } from "./artisan-card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function AdminDashboardClient({
  artisans,
  wholesalers,
  disputes,
  financingApps,
  counts,
}: {
  artisans: Array<{
    id: string;
    slug: string;
    displayName: string;
    district: string;
    craftSpecialization: string;
    verificationStatus: "DEMO_SAMPLE" | "PENDING_REVIEW" | "VERIFIED";
    isDemo: boolean;
    monthlyCapacityUnits?: number;
    serviceableRegions?: string[];
    verificationDocUrl?: string | null;
    commercialConsentAccepted?: boolean;
    privacyConsentAccepted?: boolean;
  }>;
  wholesalers: Array<{
    id: string;
    name: string;
    email: string;
    organizationName: string | null;
    businessLicenseOrGst: string | null;
    wholesalerStatus: string | null;
  }>;
  disputes: Array<{
    id: string;
    caseNumber: string;
    reason: string;
    requestedResolution: string;
    status: string;
    order: { orderNumber: string };
    raisedBy: { name: string; role: string };
  }>;
  financingApps: Array<{
    id: string;
    applicationNumber: string;
    programType: string;
    amountInr: number;
    eligibilityScore: string;
    status: string;
    applicant: { name: string; role: string };
  }>;
  counts: {
    orders: number;
    customRequests: number;
    rfqs: number;
    aiReports: number;
    passports: number;
    contracts: number;
  };
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateArtisanStatus(
    artisanId: string,
    verificationStatus: "DEMO_SAMPLE" | "PENDING_REVIEW" | "VERIFIED",
    isDemo: boolean
  ) {
    setBusyId(artisanId);
    try {
      const res = await fetch(`/api/admin/artisans/${artisanId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verificationStatus, isDemo }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function updateWholesalerStatus(
    wholesalerId: string,
    wholesalerStatus: "PENDING_APPROVAL" | "APPROVED" | "REJECTED"
  ) {
    setBusyId(wholesalerId);
    try {
      const res = await fetch(`/api/admin/wholesalers/${wholesalerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wholesalerStatus }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function resolveDispute(
    disputeId: string,
    status: "UNDER_REVIEW" | "REPLACEMENT_APPROVED" | "RESOLVED"
  ) {
    setBusyId(disputeId);
    try {
      const res = await fetch("/api/disputes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          disputeId,
          status,
          adminResolutionNote: `Admin action: marked ${status.replace(/_/g, " ")}.`,
        }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Platform Governance
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Admin Verification, Wholesalers, Disputes &amp; Sandbox Finance
        </h1>
      </div>

      {/* Real Database Counts */}
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "DB Orders", value: counts.orders },
          { label: "Custom Briefs", value: counts.customRequests },
          { label: "Bulk RFQs", value: counts.rfqs },
          { label: "Craft Passports", value: counts.passports },
          { label: "Sourcing Contracts", value: counts.contracts },
          { label: "AI Reports", value: counts.aiReports },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-xs text-[#52615B]">{stat.label}</p>
            <p className="font-editorial text-3xl font-bold text-[#163D30] mt-1">
              {stat.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Artisan Verification Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#C59B45]" />
            Artisan Verification Registry
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {artisans.map((a) => (
            <div
              key={a.id}
              className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#163D30]">{a.displayName}</span>
                  <VerificationBadge status={a.verificationStatus} isDemo={a.isDemo} />
                </div>
                <p className="text-xs text-[#52615B] mt-0.5">
                  {a.district} · {a.craftSpecialization}
                  {a.monthlyCapacityUnits ? ` · ${a.monthlyCapacityUnits}/mo` : ""}
                  {a.serviceableRegions?.length ? ` · Regions: ${a.serviceableRegions.join(", ")}` : ""}
                </p>
                <p className="text-[11px] text-[#6D4F12] mt-0.5">
                  Consent: {a.commercialConsentAccepted && a.privacyConsentAccepted ? "Recorded" : "Pending"} · Doc:{" "}
                  {a.verificationDocUrl ? (
                    <a
                      href={a.verificationDocUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline font-semibold text-[#163D30]"
                    >
                      Private Verification Asset
                    </a>
                  ) : (
                    "None uploaded"
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busyId === a.id || a.isDemo}
                  title={a.isDemo ? "Demo profiles cannot be verified for commercial trade" : undefined}
                  onClick={() => updateArtisanStatus(a.id, "VERIFIED", false)}
                >
                  Mark Verified
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busyId === a.id}
                  onClick={() => updateArtisanStatus(a.id, "PENDING_REVIEW", false)}
                >
                  Pending Review
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busyId === a.id}
                  onClick={() => updateArtisanStatus(a.id, "DEMO_SAMPLE", true)}
                >
                  Sample Demo
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Wholesaler Approval Console */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#C59B45]" />
            Wholesaler Approval Registry ({wholesalers.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {wholesalers.map((w) => (
            <div
              key={w.id}
              className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-[#163D30]">
                    {w.organizationName || w.name}
                  </span>
                  <Badge variant={w.wholesalerStatus === "APPROVED" ? "verified" : "gold"}>
                    {w.wholesalerStatus || "APPROVED"}
                  </Badge>
                </div>
                <p className="text-[#52615B]">
                  {w.email} · GST/Reg: {w.businessLicenseOrGst || "Not provided"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busyId === w.id}
                  onClick={() => updateWholesalerStatus(w.id, "APPROVED")}
                >
                  Approve Wholesaler
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busyId === w.id}
                  onClick={() => updateWholesalerStatus(w.id, "REJECTED")}
                >
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Dispute & Sandbox Financing Monitoring */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#C59B45]" />
              Replacement &amp; Dispute Resolution ({disputes.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {disputes.length === 0 ? (
              <p className="text-sm text-[#52615B]">No open replacement or dispute cases.</p>
            ) : (
              disputes.map((d) => (
                <div
                  key={d.id}
                  className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-[#163D30]">{d.caseNumber}</span>
                    <Badge variant="outline">{d.status}</Badge>
                  </div>
                  <p className="text-[#1A2420]">{d.reason}</p>
                  <p className="text-[#52615B]">
                    Order {d.order.orderNumber} · {d.raisedBy.name} ({d.raisedBy.role})
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === d.id}
                      onClick={() => resolveDispute(d.id, "REPLACEMENT_APPROVED")}
                    >
                      Approve Replacement
                    </Button>
                    <Button
                      size="sm"
                      disabled={busyId === d.id}
                      onClick={() => resolveDispute(d.id, "RESOLVED")}
                    >
                      Resolve
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#C59B45]" />
              Financial Sandbox Monitoring ({financingApps.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {financingApps.length === 0 ? (
              <p className="text-sm text-[#52615B]">No sandbox financing applications yet.</p>
            ) : (
              financingApps.map((app) => (
                <div key={app.id} className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3.5 space-y-1">
                  <div className="flex justify-between font-semibold text-[#163D30]">
                    <span>
                      {app.applicationNumber} · {app.applicant.name}
                    </span>
                    <span>{formatInr(app.amountInr)}</span>
                  </div>
                  <p className="text-[#52615B]">
                    {app.programType} · {app.eligibilityScore} · {app.status}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Architecture Extension Registry */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#C59B45]" />
            Platform Extension Architecture
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {FUTURE_INTELLIGENCE_MODULES.map((m) => (
            <div key={m.id} className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-[#163D30]">{m.name}</span>
                <Badge variant="outline">{m.status}</Badge>
              </div>
              <p className="text-xs text-[#6D4F12]" lang="hi">
                {m.hindiName}
              </p>
              <p className="text-xs text-[#52615B]">{m.summary}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
