import React from "react";
import { prisma } from "@/lib/prisma";
import { KhakaStudioClient } from "@/components/khaka-studio-client";

export const dynamic = "force-dynamic";

export default async function KhakaStudioPage({
  searchParams,
}: {
  searchParams: Promise<{ craft?: string }>;
}) {
  const params = await searchParams;

  const [designs, artisans] = await Promise.all([
    prisma.khakaDesign.findMany({
      orderBy: { createdAt: "desc" },
      take: 24,
      include: {
        artisan: {
          select: {
            id: true,
            slug: true,
            displayName: true,
            district: true,
            verificationStatus: true,
            isDemo: true,
          },
        },
      },
    }),
    prisma.artisanProfile.findMany({
      orderBy: { displayName: "asc" },
      select: {
        id: true,
        slug: true,
        displayName: true,
        craftSpecialization: true,
        district: true,
      },
    }),
  ]);

  const serializedDesigns = designs.map((d) => ({
    ...d,
    createdAt: d.createdAt.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Master-Artisan Design Aid · Phase 9
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          AI Khaka &amp; Motif Blueprint Studio
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Draft printable repeat-grid vector khakas (naqsha / chhapa sheets) for Banarasi looms,
          Chikankari wooden blocks, and Moradabad chiseling—with optional local Macro AI craft
          advice and direct commission handoff. Designed as a decision aid for human master artisans,
          never replacing craft skill.
        </p>
      </div>

      <KhakaStudioClient
        initialDesigns={serializedDesigns}
        artisans={artisans}
        initialCraft={params.craft || ""}
      />
    </div>
  );
}
