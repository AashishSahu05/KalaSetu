export interface ArtisanCapacityInput {
  id: string;
  craftSpecialization: string;
  district: string;
  monthlyCapacityUnits: number;
  estimatedLeadDays: number;
  verificationStatus: string;
}

export interface DemandSignalInput {
  craftType: string;
  district?: string | null;
  quantity: number;
  unitBudgetInr?: number | null;
}

export interface OrderSignalInput {
  craftType: string;
  district: string;
  quantity: number;
  totalAmountInr: number;
}

export interface PoolSignalInput {
  craftType: string;
  district: string;
  targetQuantity: number;
  committedQuantity: number;
}

export type DemandPressure = "SURPLUS_CAPACITY" | "BALANCED" | "HIGH_DEMAND";

export interface ClusterDemandMetric {
  clusterKey: string;
  craft: string;
  district: string;
  artisanCount: number;
  monthlyCapacityUnits: number;
  avgLeadDays: number;
  openCustomUnits: number;
  openRfqUnits: number;
  activeOrderUnits: number;
  poolTargetUnits: number;
  poolCommittedUnits: number;
  totalDemandUnits: number;
  utilizationRatio: number;
  pressure: DemandPressure;
  avgBudgetInr: number | null;
}

export interface SeasonalWindow {
  windowLabel: string;
  months: string;
  focusCrafts: string[];
  guidanceEn: string;
  guidanceHi: string;
}

export const UP_SEASONAL_CALENDAR: SeasonalWindow[] = [
  {
    windowLabel: "Festive & Bridal Loom Peak",
    months: "Oct – Feb",
    focusCrafts: ["Banarasi Silk & Zari Brocade", "Lucknowi Chikankari Embroidery"],
    guidanceEn:
      "Lead times expand by 25–40% for kadhua weaving and shadow-work; wholesalers typically lock raw silk batches 45 days ahead.",
    guidanceHi:
      "त्योहारी और विवाह सीज़न में कढ़ुआ बुनाई व चिकनकारी की मांग बढ़ने से उत्पादन समय 25–40% बढ़ सकता है।",
  },
  {
    windowLabel: "Hospitality & Spring Export Cycle",
    months: "Mar – May",
    focusCrafts: ["Moradabad Engraved Brassware", "Bhadohi Hand-Knotted Carpets", "Saharanpur Wood Carving"],
    guidanceEn:
      "Hotels and interior buyers consolidate bulk tableware, carved panels, and knotted area rugs across multi-workshop allocations.",
    guidanceHi:
      "होटल और एक्सपोर्ट खरीदार पीतल, भदोही कालीन व सहारनपुर काष्ठ शिल्प के थोक ऑर्डर मार्च–मई में बुक करते हैं।",
  },
  {
    windowLabel: "Monsoon Sampling & Khaka Prep",
    months: "Jun – Sep",
    focusCrafts: ["Khurja Glazed Pottery", "Banarasi Silk & Zari Brocade"],
    guidanceEn:
      "Ideal window for custom sampling, khaka blueprint sign-offs, pottery mold casting, and lower-congestion artisan onboarding.",
    guidanceHi:
      "जून–सितंबर कस्टम सैंपलिंग, खाका अनुमोदन और नई कार्यशाला क्षमता बुक करने का उपयुक्त समय है।",
  },
];

export const DEMAND_SCOPE_DISCLAIMER =
  "Transparency Notice: Utilization ratios and unit totals reflect real active PostgreSQL marketplace records (including clearly labeled Sample Demonstration orders, RFQs, and capacities). No external market forecast figures are fabricated.";

export function computeClusterDemandMetrics(params: {
  artisans: ArtisanCapacityInput[];
  customRequests: DemandSignalInput[];
  rfqs: DemandSignalInput[];
  orders: OrderSignalInput[];
  pools: PoolSignalInput[];
}): ClusterDemandMetric[] {
  const map = new Map<
    string,
    {
      craft: string;
      district: string;
      artisanCount: number;
      monthlyCapacityUnits: number;
      leadDaysSum: number;
      openCustomUnits: number;
      openRfqUnits: number;
      activeOrderUnits: number;
      poolTargetUnits: number;
      poolCommittedUnits: number;
      budgetSum: number;
      budgetCount: number;
    }
  >();

  function getOrCreate(craft: string, district: string) {
    const cleanCraft = craft.trim() || "Uttar Pradesh Craft";
    const cleanDistrict = (district || "Uttar Pradesh").trim();
    const key = `${cleanCraft}__${cleanDistrict}`;
    let entry = map.get(key);
    if (!entry) {
      entry = {
        craft: cleanCraft,
        district: cleanDistrict,
        artisanCount: 0,
        monthlyCapacityUnits: 0,
        leadDaysSum: 0,
        openCustomUnits: 0,
        openRfqUnits: 0,
        activeOrderUnits: 0,
        poolTargetUnits: 0,
        poolCommittedUnits: 0,
        budgetSum: 0,
        budgetCount: 0,
      };
      map.set(key, entry);
    }
    return entry;
  }

  for (const a of params.artisans) {
    const entry = getOrCreate(a.craftSpecialization, a.district);
    entry.artisanCount += 1;
    entry.monthlyCapacityUnits += Math.max(0, a.monthlyCapacityUnits);
    entry.leadDaysSum += Math.max(1, a.estimatedLeadDays);
  }

  function findTargetEntry(craftType: string, district?: string | null) {
    if (district) {
      const exact = map.get(`${craftType.trim()}__${district.trim()}`);
      if (exact) return exact;
    }
    const lowerCraft = craftType.toLowerCase();
    for (const v of map.values()) {
      if (
        v.craft.toLowerCase() === lowerCraft ||
        v.craft.toLowerCase().includes(lowerCraft) ||
        lowerCraft.includes(v.craft.toLowerCase())
      ) {
        return v;
      }
    }
    return getOrCreate(craftType, district || "Uttar Pradesh");
  }

  for (const c of params.customRequests) {
    const entry = findTargetEntry(c.craftType, c.district);
    entry.openCustomUnits += Math.max(0, c.quantity);
    if (c.unitBudgetInr && c.unitBudgetInr > 0) {
      entry.budgetSum += c.unitBudgetInr;
      entry.budgetCount += 1;
    }
  }

  for (const r of params.rfqs) {
    const entry = findTargetEntry(r.craftType, r.district);
    entry.openRfqUnits += Math.max(0, r.quantity);
    if (r.unitBudgetInr && r.unitBudgetInr > 0) {
      entry.budgetSum += r.unitBudgetInr;
      entry.budgetCount += 1;
    }
  }

  for (const o of params.orders) {
    const entry = findTargetEntry(o.craftType, o.district);
    entry.activeOrderUnits += Math.max(0, o.quantity);
  }

  for (const p of params.pools) {
    const entry = findTargetEntry(p.craftType, p.district);
    entry.poolTargetUnits += Math.max(0, p.targetQuantity);
    entry.poolCommittedUnits += Math.max(0, p.committedQuantity);
  }

  return Array.from(map.entries())
    .map(([clusterKey, e]) => {
      const totalDemandUnits = e.openCustomUnits + e.openRfqUnits + e.activeOrderUnits;
      const denom = Math.max(1, e.monthlyCapacityUnits);
      const utilizationRatio = Number((totalDemandUnits / denom).toFixed(2));
      const pressure: DemandPressure =
        utilizationRatio >= 0.85
          ? "HIGH_DEMAND"
          : utilizationRatio >= 0.45
            ? "BALANCED"
            : "SURPLUS_CAPACITY";

      return {
        clusterKey,
        craft: e.craft,
        district: e.district,
        artisanCount: e.artisanCount,
        monthlyCapacityUnits: e.monthlyCapacityUnits,
        avgLeadDays: e.artisanCount > 0 ? Math.round(e.leadDaysSum / e.artisanCount) : 14,
        openCustomUnits: e.openCustomUnits,
        openRfqUnits: e.openRfqUnits,
        activeOrderUnits: e.activeOrderUnits,
        poolTargetUnits: e.poolTargetUnits,
        poolCommittedUnits: e.poolCommittedUnits,
        totalDemandUnits,
        utilizationRatio,
        pressure,
        avgBudgetInr: e.budgetCount > 0 ? Math.round(e.budgetSum / e.budgetCount) : null,
      };
    })
    .sort((a, b) => b.totalDemandUnits - a.totalDemandUnits);
}
