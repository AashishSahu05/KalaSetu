import React from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CommissionForm } from "@/components/commission-form";

export const dynamic = "force-dynamic";

export default async function CustomCommissionPage({
  searchParams,
}: {
  searchParams: Promise<{ artisan?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const artisans = await prisma.artisanProfile.findMany({
    where: { acceptsCustomOrders: true },
    select: {
      id: true,
      slug: true,
      displayName: true,
      craftSpecialization: true,
      district: true,
    },
    orderBy: { displayName: "asc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Purchase Pathway 2 · Bespoke Craftsmanship
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Commission a Custom Craft
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Share your motif vision, material specifications, quantity, budget, and timeline. Receive
          structured workshop quotations with transparent raw-material advances and 5-stage
          milestone tracking.
        </p>
      </div>

      <CommissionForm
        artisans={artisans}
        preselectedArtisanSlug={params.artisan}
        isAuthenticated={Boolean(user)}
      />
    </div>
  );
}
