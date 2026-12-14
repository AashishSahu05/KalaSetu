import React from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { RfqForm } from "@/components/rfq-form";

export const dynamic = "force-dynamic";

export default async function RfqPage({
  searchParams,
}: {
  searchParams: Promise<{ artisan?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const artisans = await prisma.artisanProfile.findMany({
    where: { acceptsBulkOrders: true },
    select: {
      id: true,
      slug: true,
      displayName: true,
      craftSpecialization: true,
      district: true,
      monthlyCapacityUnits: true,
    },
    orderBy: { monthlyCapacityUnits: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Purchase Pathway 3 · B2B Procurement
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Submit a Request for Quotation (RFQ)
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Request formal quotes for hospitality, corporate gifting, or institutional craft batches
          with transparent material advances and milestone inspection gates.
        </p>
      </div>

      <RfqForm
        artisans={artisans}
        preselectedArtisanSlug={params.artisan}
        isAuthenticated={Boolean(user)}
        defaultOrganization={user?.organizationName}
      />
    </div>
  );
}
