import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runCraftIntelligenceAnalysis } from "@/lib/ai-client";

const analyzeSchema = z.object({
  mode: z.enum(["AUTO", "MANUAL"]).default("AUTO"),
  imageBase64: z.string().optional(),
  imageName: z.string().max(200).optional(),
  mimeType: z.string().max(80).optional(),
  craftHint: z.string().max(120).optional(),
  districtHint: z.string().max(80).optional(),
  materialNotes: z.string().max(500).optional(),
  visualNotes: z.string().max(1000).optional(),
  language: z.enum(["en", "hi"]).default("en"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = analyzeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid craft analysis payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const result = await runCraftIntelligenceAnalysis(parsed.data);

    const savedReport = await prisma.craftIntelligenceReport.create({
      data: {
        userId: user?.id ?? null,
        mode: result.mode,
        imageName: parsed.data.imageName ?? null,
        craftPrediction: result.craftPrediction,
        districtPrediction: result.districtPrediction,
        confidenceScore: result.confidenceScore,
        summary: result.summary,
        visualEvidence: result.visualEvidence,
        qualityFeedback: result.qualityFeedback,
        adaptionReasoning: result.adaptionReasoning,
        disclaimers: result.disclaimers,
        rawResponse: (result.rawResponse ?? undefined) as never,
        serviceStatus: result.serviceStatus,
      },
    });

    return NextResponse.json({
      reportId: savedReport.id,
      result,
    });
  } catch (err) {
    console.error("AI analyze proxy error:", err);
    return NextResponse.json(
      { error: "Craft Intelligence proxy encountered an error." },
      { status: 500 }
    );
  }
}
