import { NextResponse } from "next/server";
import { checkAiServiceHealth } from "@/lib/ai-client";

export async function GET() {
  const health = await checkAiServiceHealth();
  return NextResponse.json(health);
}
