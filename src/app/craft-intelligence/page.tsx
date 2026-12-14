import React from "react";
import { prisma } from "@/lib/prisma";
import { CraftIntelligenceClient } from "@/components/craft-intelligence-client";

export const dynamic = "force-dynamic";

export default async function CraftIntelligencePage() {
  const reports = await prisma.craftIntelligenceReport.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      mode: true,
      craftPrediction: true,
      districtPrediction: true,
      serviceStatus: true,
      summary: true,
      createdAt: true,
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Independent Microservice · FastAPI + Adaption Labs
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Craft Intelligence Engine
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Connects server-side to the existing <code>KalaSetu-MacroAI</code> FastAPI service for
          ODOP craft recognition, Adaption multimodal reasoning, visual evidence, and image
          quality feedback across 75 Uttar Pradesh districts.
        </p>
      </div>

      <CraftIntelligenceClient
        recentReports={reports.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
