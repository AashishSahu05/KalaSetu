import React from "react";
import { prisma } from "@/lib/prisma";
import { isProductionStrictMode } from "@/lib/security";
import { ArtisanDiscoveryClient } from "@/components/artisan-discovery-client";

export const dynamic = "force-dynamic";

export default async function DiscoverArtisansPage({
  searchParams,
}: {
  searchParams: Promise<{ craft?: string; district?: string }>;
}) {
  const params = await searchParams;
  const artisans = await prisma.artisanProfile.findMany({
    where: isProductionStrictMode() ? { isDemo: false, verificationStatus: { not: "DEMO_SAMPLE" } } : undefined,
    include: {
      _count: { select: { products: true, portfolioItems: true } },
    },
    orderBy: [{ isDemo: "asc" }, { experienceYears: "desc" }],
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Artisan-First Directory
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Discover Master Artisans Across Uttar Pradesh
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Explore workshops by craft specialization, district, customization capabilities, monthly
          production capacity, and verification status. Sample seeded workshops are explicitly
          badged as demonstration profiles.
        </p>
      </div>

      <ArtisanDiscoveryClient
        initialArtisans={artisans}
        initialCraft={params.craft || ""}
        initialDistrict={params.district || ""}
      />
    </div>
  );
}
