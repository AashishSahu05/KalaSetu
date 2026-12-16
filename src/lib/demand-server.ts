import { prisma } from "./prisma";
import {
  computeClusterDemandMetrics,
  DEMAND_SCOPE_DISCLAIMER,
  UP_SEASONAL_CALENDAR,
} from "./demand-intelligence";

export async function loadDemandIntelligence(filters?: {
  craft?: string;
  district?: string;
}) {
  const [artisans, customRequests, rfqs, orders, pools] = await Promise.all([
    prisma.artisanProfile.findMany({
      select: {
        id: true,
        craftSpecialization: true,
        district: true,
        monthlyCapacityUnits: true,
        estimatedLeadDays: true,
        verificationStatus: true,
      },
    }),
    prisma.customRequest.findMany({
      where: { status: { notIn: ["CANCELLED", "DELIVERED"] } },
      select: {
        craftType: true,
        districtPreference: true,
        quantity: true,
        budgetInr: true,
      },
    }),
    prisma.bulkRfq.findMany({
      where: { status: { in: ["OPEN", "QUOTED"] } },
      select: {
        craftCategory: true,
        districtPreference: true,
        quantity: true,
        targetBudgetInr: true,
      },
    }),
    prisma.order.findMany({
      where: { status: { notIn: ["CANCELLED", "DECLINED"] } },
      select: {
        quantity: true,
        totalAmountInr: true,
        artisan: {
          select: {
            craftSpecialization: true,
            district: true,
          },
        },
      },
    }),
    prisma.collectivePool.findMany({
      select: {
        craftCategory: true,
        district: true,
        targetUnits: true,
        committedUnits: true,
      },
    }),
  ]);

  let clusters = computeClusterDemandMetrics({
    artisans,
    customRequests: customRequests.map((c) => ({
      craftType: c.craftType,
      district: c.districtPreference,
      quantity: c.quantity,
      unitBudgetInr: c.quantity > 0 ? Math.round(c.budgetInr / c.quantity) : c.budgetInr,
    })),
    rfqs: rfqs.map((r) => ({
      craftType: r.craftCategory,
      district: r.districtPreference,
      quantity: r.quantity,
      unitBudgetInr: r.quantity > 0 ? Math.round(r.targetBudgetInr / r.quantity) : r.targetBudgetInr,
    })),
    orders: orders.map((o) => ({
      craftType: o.artisan.craftSpecialization,
      district: o.artisan.district,
      quantity: o.quantity,
      totalAmountInr: o.totalAmountInr,
    })),
    pools: pools.map((p) => ({
      craftType: p.craftCategory,
      district: p.district,
      targetQuantity: p.targetUnits,
      committedQuantity: p.committedUnits,
    })),
  });

  if (filters?.craft) {
    const q = filters.craft.toLowerCase();
    clusters = clusters.filter((c) => c.craft.toLowerCase().includes(q));
  }
  if (filters?.district) {
    const d = filters.district.toLowerCase();
    clusters = clusters.filter((c) => c.district.toLowerCase().includes(d));
  }

  const summary = {
    clusterCount: clusters.length,
    totalArtisans: clusters.reduce((s, c) => s + c.artisanCount, 0),
    totalMonthlyCapacity: clusters.reduce((s, c) => s + c.monthlyCapacityUnits, 0),
    totalOpenDemandUnits: clusters.reduce((s, c) => s + c.totalDemandUnits, 0),
    totalPoolCommitted: clusters.reduce((s, c) => s + c.poolCommittedUnits, 0),
    highDemandCount: clusters.filter((c) => c.pressure === "HIGH_DEMAND").length,
  };

  return {
    summary,
    clusters,
    seasonalCalendar: UP_SEASONAL_CALENDAR,
    dataScopeDisclaimer: DEMAND_SCOPE_DISCLAIMER,
  };
}
