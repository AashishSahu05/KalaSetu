import { NextResponse } from "next/server";
import { z } from "zod";
import { askMacroAssistant } from "@/lib/ai-client";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security";

const assistantSchema = z.object({
  question: z.string().min(2).max(600),
  category_id: z.string().default("embroidery_and_zardozi"),
  language: z.enum(["en", "hi"]).default("en"),
  call_remote_vlm: z.boolean().default(true),
  analysis_context: z.record(z.unknown()).optional(),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(`ai-assistant:${getClientIp(req)}`, 35, 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.resetAfterSec);
  }

  const parsed = assistantSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid assistant question" }, { status: 400 });
  }

  const reply = await askMacroAssistant(parsed.data);
  return NextResponse.json(reply);
}
