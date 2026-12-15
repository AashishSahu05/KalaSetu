import React from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CollectiveBuyingClient } from "@/components/collective-buying-client";

export const dynamic = "force-dynamic";

export default async function CollectiveBuyingPage() {
  const user = await getCurrentUser();
  const [pools, artisans] = await Promise.all([
    prisma.collectivePool.findMany({
      include: {
        artisan: {
          select: { slug: true, displayName: true, district: true, craftSpecialization: true },
        },
        _count: { select: { participants: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.artisanProfile.findMany({
      select: { id: true, displayName: true, district: true, craftSpecialization: true },
      orderBy: { displayName: "asc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Collective Purchasing &amp; Demand Aggregation
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Collective Craft Buying Pools
        </h1>
      </div>

      <CollectiveBuyingClient
        pools={pools}
        artisans={artisans}
        isAuthenticated={Boolean(user)}
      />
    </div>
  );
}
