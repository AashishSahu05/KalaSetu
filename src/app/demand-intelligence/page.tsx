import React from "react";
import { loadDemandIntelligence } from "@/lib/demand-server";
import { DemandIntelligenceClient } from "@/components/demand-intelligence-client";

export const dynamic = "force-dynamic";

export default async function DemandIntelligencePage() {
  const data = await loadDemandIntelligence();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          District Capacity &amp; Sourcing Analytics · Phase 9
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Demand Intelligence &amp; Cluster Capacity
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Live Uttar Pradesh craft cluster demand aggregated from open custom commissions, bulk
          RFQs, collective pools, and active production orders against workshop capacity.
        </p>
      </div>

      <DemandIntelligenceClient
        summary={data.summary}
        clusters={data.clusters}
        seasonalCalendar={data.seasonalCalendar}
        dataScopeDisclaimer={data.dataScopeDisclaimer}
      />
    </div>
  );
}
