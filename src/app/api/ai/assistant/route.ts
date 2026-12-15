import { NextResponse } from "next/server";
import { z } from "zod";
import { askMacroAssistant } from "@/lib/ai-client";

const assistantSchema = z.object({
  question: z.string().min(2).max(600),
  category_id: z.string().default("embroidery_and_zardozi"),
  language: z.enum(["en", "hi"]).default("en"),
  call_remote_vlm: z.boolean().default(true),
  analysis_context: z.record(z.unknown()).optional(),
});

export async function POST(req: Request) {
  const parsed = assistantSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid assistant question" }, { status: 400 });
  }

  const reply = await askMacroAssistant(parsed.data);
  return NextResponse.json(reply);
}
