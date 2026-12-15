"use client";

import React, { useState, useMemo } from "react";
import { Scale, CheckCircle2 } from "lucide-react";
import { calculateFairPriceFloor } from "@/lib/fair-pricing";
import { formatInr } from "@/lib/utils";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function FairPricingClient() {
  const [materialCostInr, setMaterialCostInr] = useState(1800);
  const [laborHours, setLaborHours] = useState(14);
  const [hourlyCraftWageInr, setHourlyCraftWageInr] = useState(180);
  const [skillComplexityMultiplier, setSkillComplexityMultiplier] = useState(1.25);
  const [workshopOverheadPercent, setWorkshopOverheadPercent] = useState(12);
  const [artisanMarginPercent, setArtisanMarginPercent] = useState(20);

  const result = useMemo(
    () =>
      calculateFairPriceFloor({
        materialCostInr,
        laborHours,
        hourlyCraftWageInr,
        skillComplexityMultiplier,
        workshopOverheadPercent,
        artisanMarginPercent,
      }),
    [
      materialCostInr,
      laborHours,
      hourlyCraftWageInr,
      skillComplexityMultiplier,
      workshopOverheadPercent,
      artisanMarginPercent,
    ]
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12 items-start">
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#C59B45]" />
            Workshop Cost &amp; Craftsmanship Inputs
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#163D30]">
                Raw Material Cost per Unit (INR)
              </label>
              <Input
                type="number"
                min={0}
                value={materialCostInr}
                onChange={(e) => setMaterialCostInr(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#163D30]">
                Skilled Artisan Hours per Unit
              </label>
              <Input
                type="number"
                min={1}
                value={laborHours}
                onChange={(e) => setLaborHours(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#163D30]">
                Base Craft Wage / Hour (INR)
              </label>
              <Input
                type="number"
                min={50}
                value={hourlyCraftWageInr}
                onChange={(e) => setHourlyCraftWageInr(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#163D30]">
                Skill &amp; Technique Complexity
              </label>
              <select
                value={skillComplexityMultiplier}
                onChange={(e) => setSkillComplexityMultiplier(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm"
              >
                <option value={1.0}>1.0x · Standard Craft Batch</option>
                <option value={1.25}>1.25x · Fine Handwork / Nakshi / Chikankari</option>
                <option value={1.5}>1.5x · Master Loom / Kadhua / Custom Naksha</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#163D30]">
                Workshop Overhead (%)
              </label>
              <Input
                type="number"
                min={0}
                max={40}
                value={workshopOverheadPercent}
                onChange={(e) => setWorkshopOverheadPercent(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#163D30]">
                Artisan Profit Margin (min 10%)
              </label>
              <Input
                type="number"
                min={10}
                max={60}
                value={artisanMarginPercent}
                onChange={(e) => setArtisanMarginPercent(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5 border-[#C59B45]/60 bg-[#163D30] text-[#FAF7EF]">
        <CardContent className="p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#E6D5AD]">
              Calculated Fair Price Floor
            </p>
            <p className="font-editorial text-5xl font-bold text-[#C59B45] mt-1">
              {formatInr(result.fairPriceFloorInr)}
            </p>
            <p className="text-xs text-[#FAF7EF]/80 mt-1">
              Minimum recommended payment to the artisan workshop per unit.
            </p>
          </div>

          <div className="space-y-2 border-y border-[#FAF7EF]/15 py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#FAF7EF]/80">Raw Materials</span>
              <span>{formatInr(result.materialCostInr)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#FAF7EF]/80">Weighted Craft Labour</span>
              <span>{formatInr(result.laborCostInr)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#FAF7EF]/80">Workshop Overhead</span>
              <span>{formatInr(result.overheadInr)}</span>
            </div>
            <div className="flex justify-between font-semibold text-[#E6D5AD]">
              <span>Artisan Workshop Profit</span>
              <span>{formatInr(result.artisanProfitInr)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-[#0F2B22] p-3">
              <p className="text-[#FAF7EF]/70">Suggested Wholesale</p>
              <p className="text-base font-bold text-[#FAF7EF]">
                {formatInr(result.recommendedWholesaleInr)}
              </p>
            </div>
            <div className="rounded-lg bg-[#0F2B22] p-3">
              <p className="text-[#FAF7EF]/70">Suggested Retail</p>
              <p className="text-base font-bold text-[#FAF7EF]">
                {formatInr(result.recommendedRetailInr)}
              </p>
            </div>
          </div>

          <p className="text-xs text-[#E6D5AD] flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            Protects craftspeople from predatory underbidding during bulk RFQs and collective pools.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
