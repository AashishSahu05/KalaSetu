"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calendar,
  Factory,
  TrendingUp,
  ArrowRight,
  Info,
} from "lucide-react";
import type {
  ClusterDemandMetric,
  DemandPressure,
  SeasonalWindow,
} from "@/lib/demand-intelligence";
import { formatInr } from "@/lib/utils";
import { useLanguage } from "./language-provider";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

function PressureBadge({ pressure }: { pressure: DemandPressure }) {
  if (pressure === "HIGH_DEMAND") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
        High Demand
      </span>
    );
  }
  if (pressure === "BALANCED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
        Balanced
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#F1EAD8] border border-[#DFD5BE] px-2.5 py-0.5 text-[11px] font-semibold text-[#163D30]">
      Surplus Capacity
    </span>
  );
}

export function DemandIntelligenceClient({
  summary,
  clusters,
  seasonalCalendar,
  dataScopeDisclaimer,
}: {
  summary: {
    clusterCount: number;
    totalArtisans: number;
    totalMonthlyCapacity: number;
    totalOpenDemandUnits: number;
    totalPoolCommitted: number;
    highDemandCount: number;
  };
  clusters: ClusterDemandMetric[];
  seasonalCalendar: SeasonalWindow[];
  dataScopeDisclaimer: string;
}) {
  const { locale } = useLanguage();
  const isHi = locale === "hi";
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [pressureFilter, setPressureFilter] = useState<"ALL" | DemandPressure>("ALL");

  const districts = useMemo(
    () => Array.from(new Set(clusters.map((c) => c.district))).sort(),
    [clusters]
  );

  const filteredClusters = useMemo(() => {
    return clusters.filter((c) => {
      if (districtFilter !== "ALL" && c.district !== districtFilter) return false;
      if (pressureFilter !== "ALL" && c.pressure !== pressureFilter) return false;
      return true;
    });
  }, [clusters, districtFilter, pressureFilter]);

  return (
    <div className="space-y-8">
      {/* Transparent Data Scope Notice */}
      <div className="rounded-xl border border-[#C59B45]/50 bg-[#F1EAD8]/70 px-4 py-3 text-xs text-[#1A2420] flex items-start gap-2.5">
        <Info className="h-4 w-4 text-[#6D4F12] shrink-0 mt-0.5" />
        <span>{dataScopeDisclaimer}</span>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#52615B]">
                {isHi ? "कुल सक्रिय मांग (यूनिट)" : "Open Marketplace Demand"}
              </p>
              <p className="font-editorial text-3xl font-bold text-[#163D30] mt-1">
                {summary.totalOpenDemandUnits}
              </p>
              <p className="text-[11px] text-[#52615B] mt-0.5">
                Custom + Bulk RFQ + Active Orders
              </p>
            </div>
            <TrendingUp className="h-7 w-7 text-[#C59B45]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#52615B]">
                {isHi ? "मासिक कार्यशाला क्षमता" : "Monthly Cluster Capacity"}
              </p>
              <p className="font-editorial text-3xl font-bold text-[#163D30] mt-1">
                {summary.totalMonthlyCapacity}
              </p>
              <p className="text-[11px] text-[#52615B] mt-0.5">
                Across {summary.totalArtisans} registered workshops
              </p>
            </div>
            <Factory className="h-7 w-7 text-[#163D30]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#52615B]">
                {isHi ? "सामूहिक क्रय पूल बुकिंग" : "Collective Pool Committed"}
              </p>
              <p className="font-editorial text-3xl font-bold text-[#163D30] mt-1">
                {summary.totalPoolCommitted}
              </p>
              <p className="text-[11px] text-[#52615B] mt-0.5">Aggregated B2B batch units</p>
            </div>
            <BarChart3 className="h-7 w-7 text-[#C59B45]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#52615B]">
                {isHi ? "उच्च-मांग वाले क्लस्टर" : "High-Demand Clusters"}
              </p>
              <p className="font-editorial text-3xl font-bold text-[#163D30] mt-1">
                {summary.highDemandCount}
              </p>
              <p className="text-[11px] text-[#52615B] mt-0.5">
                Out of {summary.clusterCount} active UP clusters
              </p>
            </div>
            <AlertTriangle className="h-7 w-7 text-amber-600" />
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFD5BE] bg-[#FFFDF8] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#52615B] mr-2">
              District
            </label>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="h-9 rounded-md border border-[#DFD5BE] bg-[#FAF7EF] px-3 text-xs font-medium text-[#163D30]"
            >
              <option value="ALL">All UP Districts ({districts.length})</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["ALL", "HIGH_DEMAND", "BALANCED", "SURPLUS_CAPACITY"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPressureFilter(p)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  pressureFilter === p
                    ? "bg-[#163D30] text-[#FAF7EF]"
                    : "bg-[#FAF7EF] text-[#163D30] border border-[#DFD5BE]"
                }`}
              >
                {p === "ALL"
                  ? "All Signals"
                  : p === "HIGH_DEMAND"
                    ? "High Demand"
                    : p === "BALANCED"
                      ? "Balanced"
                      : "Surplus Capacity"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link href="/rfq">Submit Bulk RFQ</Link>
          </Button>
          <Button size="sm" variant="gold" asChild>
            <Link href="/collective-buying">Join Collective Pool</Link>
          </Button>
        </div>
      </div>

      {/* District Craft Demand vs Workshop Capacity Matrix */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-[#163D30]">
            <Activity className="h-5 w-5 text-[#C59B45]" />
            Cluster Demand vs. Workshop Capacity Matrix
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {filteredClusters.length === 0 ? (
            <p className="text-sm text-[#52615B] py-6 text-center">
              No clusters match the selected filter criteria.
            </p>
          ) : (
            <div className="space-y-4">
              {filteredClusters.map((c) => {
                const barWidth = Math.min(100, Math.round(c.utilizationRatio * 100));
                return (
                  <div
                    key={c.clusterKey}
                    className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-editorial text-xl font-bold text-[#163D30]">
                            {c.craft}
                          </h3>
                          <Badge variant="outline">{c.district}</Badge>
                          <PressureBadge pressure={c.pressure} />
                        </div>
                        <p className="text-xs text-[#52615B] mt-1">
                          {c.artisanCount} workshops · Monthly capacity: {c.monthlyCapacityUnits}{" "}
                          units · Avg lead time: {c.avgLeadDays} days
                          {c.avgBudgetInr ? ` · Avg unit target: ${formatInr(c.avgBudgetInr)}` : ""}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs uppercase tracking-wider text-[#52615B]">
                          Utilization Index
                        </p>
                        <p className="font-editorial text-2xl font-bold text-[#163D30]">
                          {Math.round(c.utilizationRatio * 100)}%
                        </p>
                      </div>
                    </div>

                    {/* Ratio Bar */}
                    <div className="space-y-1">
                      <div className="h-3 w-full rounded-full bg-[#DFD5BE]/70 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            c.pressure === "HIGH_DEMAND"
                              ? "bg-[#C59B45]"
                              : c.pressure === "BALANCED"
                                ? "bg-[#163D30]"
                                : "bg-[#215241]"
                          }`}
                          style={{ width: `${Math.max(4, barWidth)}%` }}
                        />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs text-[#52615B]">
                        <span>Custom Req: {c.openCustomUnits} units</span>
                        <span>Open RFQ: {c.openRfqUnits} units</span>
                        <span>Active Orders: {c.activeOrderUnits} units</span>
                        <span>
                          Pool Booked: {c.poolCommittedUnits}/{c.poolTargetUnits}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-[#DFD5BE]/80 text-xs">
                      <span className="text-[#52615B]">
                        {c.pressure === "HIGH_DEMAND"
                          ? "Recommendation: Allocate across secondary district workshops or lock raw material early."
                          : c.pressure === "SURPLUS_CAPACITY"
                            ? "Recommendation: Ready capacity available for fast custom sampling or collective bulk pools."
                            : "Recommendation: Healthy demand-to-capacity equilibrium for standard lead times."}
                      </span>
                      <Link
                        href={`/artisans?district=${encodeURIComponent(c.district)}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#163D30] hover:underline"
                      >
                        Browse {c.district} Artisans
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* UP Seasonal Craft Sourcing Calendar */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-[#C59B45]" />
          <h2 className="font-editorial text-2xl font-bold text-[#163D30]">
            Uttar Pradesh Seasonal Craft Planning Calendar
          </h2>
        </div>
        <p className="text-xs text-[#52615B]">
          Domain sourcing calendar context for harvest, wedding, and export trade cycles (distinct
          from live order telemetry above).
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          {seasonalCalendar.map((win) => (
            <Card key={win.windowLabel}>
              <CardContent className="p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="gold">{win.months}</Badge>
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#163D30]">
                  {win.windowLabel}
                </h3>
                <p className="text-xs text-[#52615B] leading-relaxed">
                  {isHi ? win.guidanceHi : win.guidanceEn}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {win.focusCrafts.map((fc) => (
                    <span
                      key={fc}
                      className="rounded-md bg-[#F1EAD8] px-2 py-0.5 text-[11px] font-medium text-[#163D30]"
                    >
                      {fc}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
