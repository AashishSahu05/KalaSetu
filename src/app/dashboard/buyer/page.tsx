import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BuyerDashboardClient } from "@/components/buyer-dashboard-client";

export const dynamic = "force-dynamic";

export default async function BuyerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }

  const [orders, customRequests, rfqs, savedArtisans, payments, craftReports] =
    await Promise.all([
      prisma.order.findMany({
        where: { buyerId: user.id },
        include: {
          artisan: { select: { id: true, slug: true, displayName: true, district: true } },
          milestones: { orderBy: { stepOrder: "asc" } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.customRequest.findMany({
        where: { buyerId: user.id },
        include: {
          quotations: {
            include: {
              artisan: { select: { displayName: true, district: true, slug: true } },
            },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.bulkRfq.findMany({
        where: { buyerId: user.id },
        include: {
          quotations: {
            include: {
              artisan: { select: { displayName: true, district: true, slug: true } },
            },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.savedArtisan.findMany({
        where: { buyerId: user.id },
        include: {
          artisan: {
            select: {
              id: true,
              slug: true,
              displayName: true,
              craftSpecialization: true,
              district: true,
            },
          },
        },
      }),
      prisma.paymentRecord.findMany({
        where: { buyerId: user.id },
        include: { artisan: { select: { displayName: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.craftIntelligenceReport.findMany({
        where: { userId: user.id },
        take: 6,
        orderBy: { createdAt: "desc" },
      }),
    ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BuyerDashboardClient
        data={{
          user: {
            name: user.name,
            email: user.email,
            organizationName: user.organizationName,
          },
          orders,
          customRequests,
          rfqs,
          savedArtisans,
          payments: payments.map((p) => ({
            ...p,
            createdAt: p.createdAt.toISOString(),
          })),
          craftReports: craftReports.map((r) => ({
            ...r,
            createdAt: r.createdAt.toISOString(),
          })),
        }}
      />
    </div>
  );
}
