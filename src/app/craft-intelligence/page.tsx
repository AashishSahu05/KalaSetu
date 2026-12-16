import React from "react";
import { prisma } from "@/lib/prisma";
import { CraftIntelligenceClient } from "@/components/craft-intelligence-client";

export const dynamic = "force-dynamic";

export default async function CraftIntelligencePage({
  searchParams,
}: {
  searchParams: Promise<{ sample?: string; craft?: string; district?: string; tab?: string; action?: string }>;
}) {
  const params = await searchParams;
  const reports = await prisma.craftIntelligenceReport.findMany({
    take: 25,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          ODOP Recognition · Macro Craft Screening · Adaption Multimodal RAG
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Craft Intelligence Studio
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Screen craft photographs in Automatic or Manual multi-angle mode with crop/rotate tools,
          CV visual evidence overlays, Adaption multimodal reasoning, and contextual Q&amp;A across
          all 75 Uttar Pradesh districts.
        </p>
      </div>

      <CraftIntelligenceClient
        initialReports={reports.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
        initialSamplePath={params.sample || ""}
        initialCraftHint={params.craft || ""}
        initialDistrictHint={params.district || ""}
        initialTab={params.tab === "history" ? "history" : "analyze"}
      />
    </div>
  );
}
