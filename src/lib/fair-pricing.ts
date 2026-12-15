export interface FairPriceInput {
  materialCostInr: number;
  laborHours: number;
  hourlyCraftWageInr: number;
  skillComplexityMultiplier: number; // 1.0 (standard) to 1.6 (master naksha/kadhua)
  workshopOverheadPercent: number; // e.g. 12%
  artisanMarginPercent: number; // e.g. 20%
}

export interface FairPriceBreakdown {
  materialCostInr: number;
  laborCostInr: number;
  overheadInr: number;
  artisanProfitInr: number;
  fairPriceFloorInr: number;
  recommendedWholesaleInr: number;
  recommendedRetailInr: number;
}

export function calculateFairPriceFloor(input: FairPriceInput): FairPriceBreakdown {
  const material = Math.max(0, Math.round(input.materialCostInr));
  const labor = Math.max(
    0,
    Math.round(input.laborHours * input.hourlyCraftWageInr * input.skillComplexityMultiplier)
  );
  const directBase = material + labor;
  const overhead = Math.round((directBase * Math.max(0, input.workshopOverheadPercent)) / 100);
  const subtotal = directBase + overhead;
  const artisanProfit = Math.round((subtotal * Math.max(10, input.artisanMarginPercent)) / 100);
  const fairPriceFloorInr = subtotal + artisanProfit;

  return {
    materialCostInr: material,
    laborCostInr: labor,
    overheadInr: overhead,
    artisanProfitInr: artisanProfit,
    fairPriceFloorInr,
    recommendedWholesaleInr: Math.round(fairPriceFloorInr * 1.12),
    recommendedRetailInr: Math.round(fairPriceFloorInr * 1.28),
  };
}
