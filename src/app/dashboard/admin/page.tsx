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

  const [artisans, orders, customRequests, rfqs, aiReports] = await Promise.all([
    prisma.artisanProfile.findMany({
      select: {
        id: true,
        slug: true,
        displayName: true,
        district: true,
        craftSpecialization: true,
        verificationStatus: true,
        isDemo: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.count(),
    prisma.customRequest.count(),
    prisma.bulkRfq.count(),
    prisma.craftIntelligenceReport.count(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminDashboardClient
        artisans={artisans}
        counts={{ orders, customRequests, rfqs, aiReports }}
      />
    </div>
  );
}
