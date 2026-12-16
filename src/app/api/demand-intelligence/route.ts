import { NextRequest, NextResponse } from "next/server";
import { loadDemandIntelligence } from "@/lib/demand-server";

export async function GET(req: NextRequest) {
  const craft = req.nextUrl.searchParams.get("craft")?.trim() || undefined;
  const district = req.nextUrl.searchParams.get("district")?.trim() || undefined;

  const data = await loadDemandIntelligence({ craft, district });
  return NextResponse.json(data);
}
