import { NextResponse } from "next/server";
import { fetchMacroTaxonomy } from "@/lib/ai-client";
import { UP_CRAFT_CLUSTERS, UP_DISTRICTS } from "@/lib/craft-catalog";

export async function GET() {
  const tax = await fetchMacroTaxonomy();
  if (tax.live && tax.categories.length > 0) {
    return NextResponse.json(tax);
  }

  return NextResponse.json({
    live: false,
    categories: UP_CRAFT_CLUSTERS.map((c) => ({
      category_id: c.slug,
      display_name: c.name,
      domain_id: c.category,
      odop_products: [c.name],
      traditional_techniques: c.description,
    })),
    districts: UP_DISTRICTS.map((d, idx) => ({
      district_code: `UP-${String(idx + 1).padStart(2, "0")}`,
      district: d,
      odop_products: ["Regional Craft"],
      taxonomy_category_id: "",
    })),
  });
}
