import React from "react";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ArtisanDashboardClient } from "@/components/artisan-dashboard-client";

export const dynamic = "force-dynamic";

export default async function ArtisanDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }
  if (user.role !== UserRole.ARTISAN || !user.artisanProfile) {
    redirect("/dashboard/buyer");
  }

  const profile = await prisma.artisanProfile.findUniqueOrThrow({
    where: { id: user.artisanProfile.id },
  });

  const [products, customRequests, rfqs, orders, payments] = await Promise.all([
    prisma.product.findMany({
      where: { artisanId: profile.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customRequest.findMany({
      where: { OR: [{ artisanId: profile.id }, { artisanId: null }] },
      include: { buyer: { select: { name: true, organizationName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.bulkRfq.findMany({
      where: { OR: [{ artisanId: profile.id }, { artisanId: null }] },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { artisanId: profile.id },
      include: {
        buyer: { select: { name: true, organizationName: true } },
        milestones: { orderBy: { stepOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.paymentRecord.findMany({
      where: { artisanId: profile.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <ArtisanDashboardClient
        data={{
          profile,
          products,
          customRequests,
          rfqs,
          orders,
          payments: payments.map((p) => ({
            ...p,
            createdAt: p.createdAt.toISOString(),
          })),
        }}
      />
    </div>
  );
}
