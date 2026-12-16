import React from "react";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/admin-dashboard-client";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }
  if (user.role !== UserRole.ADMIN) {
    redirect("/dashboard/buyer");
  }

  const [
    artisans,
    wholesalers,
    disputes,
    financingApps,
    orders,
    customRequests,
    rfqs,
    aiReports,
    passports,
    contracts,
  ] = await Promise.all([
    prisma.artisanProfile.findMany({
      select: {
        id: true,
        slug: true,
        displayName: true,
        district: true,
        craftSpecialization: true,
        verificationStatus: true,
        isDemo: true,
        monthlyCapacityUnits: true,
        serviceableRegions: true,
        verificationDocUrl: true,
        commercialConsentAccepted: true,
        privacyConsentAccepted: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: UserRole.WHOLESALER },
      select: {
        id: true,
        name: true,
        email: true,
        organizationName: true,
        businessLicenseOrGst: true,
        wholesalerStatus: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.disputeCase.findMany({
      include: {
        order: { select: { orderNumber: true } },
        raisedBy: { select: { name: true, role: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.financingApplication.findMany({
      include: { applicant: { select: { name: true, role: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.count(),
    prisma.customRequest.count(),
    prisma.bulkRfq.count(),
    prisma.craftIntelligenceReport.count(),
    prisma.digitalCraftPassport.count(),
    prisma.sourcingContract.count(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminDashboardClient
        artisans={artisans}
        wholesalers={wholesalers}
        disputes={disputes}
        financingApps={financingApps}
        counts={{ orders, customRequests, rfqs, aiReports, passports, contracts }}
      />
    </div>
  );
}
