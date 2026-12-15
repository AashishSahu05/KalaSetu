import React from "react";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLoyaltyBenefits } from "@/lib/loyalty";
import { WholesalerDashboardClient } from "@/components/wholesaler-dashboard-client";

export const dynamic = "force-dynamic";

export default async function WholesalerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }
  if (user.role !== UserRole.WHOLESALER && user.role !== UserRole.ADMIN) {
    redirect("/dashboard/buyer");
  }

  const loyalty = getLoyaltyBenefits(user.loyaltyTier);

  const [artisans, rfqs, allocations, contracts, resaleProducts, licenses, orders, financingApps] =
    await Promise.all([
      prisma.artisanProfile.findMany({
        select: {
          id: true,
          slug: true,
          displayName: true,
          craftSpecialization: true,
          district: true,
          minOrderQuantity: true,
          monthlyCapacityUnits: true,
          estimatedLeadDays: true,
          fairPriceFloorMinInr: true,
          coverImageUrl: true,
        },
        orderBy: { monthlyCapacityUnits: "desc" },
      }),
      prisma.bulkRfq.findMany({
        where: { buyerId: user.id },
        include: {
          quotations: {
            include: { artisan: { select: { displayName: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.wholesalerAllocation.findMany({
        where: { bulkRfq: { buyerId: user.id } },
        include: {
          bulkRfq: { select: { rfqNumber: true, title: true } },
          artisan: { select: { displayName: true, district: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.sourcingContract.findMany({
        where: { wholesalerId: user.id },
        include: { artisan: { select: { displayName: true, district: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.findMany({
        where: { wholesalerSellerId: user.id },
        include: { artisan: { select: { displayName: true, district: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.designLicense.findMany({
        where: { licenseeId: user.id },
        include: { artisan: { select: { displayName: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.findMany({
        where: { buyerId: user.id },
        include: { artisan: { select: { displayName: true, district: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.financingApplication.findMany({
        where: { applicantId: user.id },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <WholesalerDashboardClient
        data={{
          user: {
            name: user.name,
            email: user.email,
            organizationName: user.organizationName,
            loyaltyTier: user.loyaltyTier,
            loyaltyPoints: user.loyaltyPoints,
            lifetimeSpendInr: user.lifetimeSpendInr,
            savedCreditLimitSandbox: user.savedCreditLimitSandbox,
          },
          loyalty,
          artisans,
          rfqs,
          allocations,
          contracts,
          resaleProducts,
          licenses,
          orders,
          financingApps,
        }}
      />
    </div>
  );
}
