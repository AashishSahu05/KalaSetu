import React from "react";
import { FairPricingClient } from "@/components/fair-pricing-client";

export default function FairPricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Artisan Financial Empowerment
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Fair Price Floor Calculator
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Compute a transparent workshop floor combining raw materials, weighted artisan hours,
          craft complexity, workshop overhead, and sustainable artisan profit margins.
        </p>
      </div>

      <FairPricingClient />
    </div>
  );
}
