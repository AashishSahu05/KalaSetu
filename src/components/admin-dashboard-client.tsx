"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Layers } from "lucide-react";
import { FUTURE_INTELLIGENCE_MODULES } from "@/lib/future-modules";
import { VerificationBadge } from "./artisan-card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function AdminDashboardClient({
  artisans,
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
  }>;
  counts: {
    orders: number;
    customRequests: number;
    rfqs: number;
    aiReports: number;
  };
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateStatus(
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
      if (res.ok) {
        router.refresh();
      }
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
          Admin Verification &amp; Operations Console
        </h1>
      </div>

      {/* Real Database Counts */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Total DB Orders", value: counts.orders },
          { label: "Custom Commissions", value: counts.customRequests },
          { label: "Bulk RFQs", value: counts.rfqs },
          { label: "AI Craft Reports", value: counts.aiReports },
        ].map((stat) => (
          <Card key={stat.label} className="p-5">
            <p className="text-xs text-[#52615B]">{stat.label}</p>
            <p className="font-editorial text-3xl font-bold text-[#163D30] mt-1">
              {stat.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Verification Table */}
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
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busyId === a.id}
                  onClick={() => updateStatus(a.id, "VERIFIED", false)}
                >
                  Mark Verified
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busyId === a.id}
                  onClick={() => updateStatus(a.id, "PENDING_REVIEW", false)}
                >
                  Pending Review
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busyId === a.id}
                  onClick={() => updateStatus(a.id, "DEMO_SAMPLE", true)}
                >
                  Sample Demo
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Phase 7 Extension Points */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#C59B45]" />
            Phase 7 Modular Intelligence Extension Points (Planned Only)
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
              <p className="text-[11px] font-mono text-[#52615B]">{m.integrationBoundary}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
