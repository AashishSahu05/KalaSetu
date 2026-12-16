import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  CraftAnalysisUploadInput,
  runCraftIntelligenceAnalysis,
} from "@/lib/ai-client";
import {
  checkRateLimit,
  getClientIp,
  hasValidImageMagicBytes,
  MAX_AI_BASE64_LENGTH,
  MAX_AI_IMAGE_BYTES,
  rateLimitResponse,
} from "@/lib/security";

const jsonAnalyzeSchema = z.object({
  mode: z.enum(["AUTO", "MANUAL"]).default("AUTO"),
  imageBase64: z.string().optional(),
  localSamplePath: z.string().optional(),
  imageName: z.string().max(200).optional(),
  mimeType: z.string().max(80).optional(),
  craftHint: z.string().max(120).optional(),
  districtHint: z.string().max(80).optional(),
  categoryId: z.string().max(120).optional(),
  claimedDistrict: z.string().max(80).optional(),
  callRemoteVlm: z.boolean().optional(),
  language: z.enum(["en", "hi"]).default("en"),
});

export async function GET() {
  const reports = await prisma.craftIntelligenceReport.findMany({
    take: 25,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reports });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Report id required" }, { status: 400 });
  }
  const user = await getCurrentUser();
  const report = await prisma.craftIntelligenceReport.findUnique({ where: { id } });
  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }
  if (report.userId && user?.id !== report.userId && user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await prisma.craftIntelligenceReport.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

async function fileToUploadPart(entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return undefined;
  if (entry.size > MAX_AI_IMAGE_BYTES) {
    throw new Error("IMAGE_TOO_LARGE");
  }
  const buf = Buffer.from(await entry.arrayBuffer());
  const mime = entry.type || "image/jpeg";
  if (!hasValidImageMagicBytes(buf, mime)) {
    throw new Error("INVALID_IMAGE_BYTES");
  }
  return {
    buffer: buf,
    filename: entry.name || "craft.jpg",
    mimeType: mime,
  };
}

export async function POST(req: Request) {
  const rl = checkRateLimit(`ai-analyze:${getClientIp(req)}`, 20, 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.resetAfterSec, "Too many AI screening requests.");
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let input: CraftAnalysisUploadInput;

    if (contentType.includes("multipart/form-data")) {
      const fd = await req.formData();
      const modeRaw = String(fd.get("mode") || "AUTO").toUpperCase();
      const mode = modeRaw === "MANUAL" ? "MANUAL" : "AUTO";
      const frontFile = await fileToUploadPart(fd.get("front_file"));
      const reverseFile = await fileToUploadPart(fd.get("reverse_file"));
      const macroFile = await fileToUploadPart(fd.get("macro_file"));
      const totalBytes =
        (frontFile?.buffer.length || 0) +
        (reverseFile?.buffer.length || 0) +
        (macroFile?.buffer.length || 0);
      if (totalBytes > 4_400_000) {
        return NextResponse.json(
          {
            error:
              "Combined multi-angle upload exceeds 4.4 MB host limit. Please compress or submit smaller images.",
          },
          { status: 413 }
        );
      }
      const localSamplePath = fd.get("local_sample_path")?.toString() || undefined;
      const categoryId = fd.get("category_id")?.toString() || undefined;
      const claimedDistrict = fd.get("claimed_district")?.toString() || undefined;
      const callRemoteVlm = fd.get("call_remote_vlm")?.toString() !== "false";
      const language = fd.get("language")?.toString() === "hi" ? "hi" : "en";

      input = {
        mode,
        frontFile,
        reverseFile,
        macroFile,
        localSamplePath,
        imageName: frontFile?.filename || localSamplePath,
        mimeType: frontFile?.mimeType,
        categoryId,
        claimedDistrict,
        callRemoteVlm,
        blindVlm: true,
        language,
      };
    } else {
      const body = await req.json();
      const parsed = jsonAnalyzeSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid craft analysis payload", details: parsed.error.flatten() },
          { status: 400 }
        );
      }
      const d = parsed.data;
      if (d.imageBase64 && d.imageBase64.length > MAX_AI_BASE64_LENGTH) {
        return NextResponse.json(
          { error: "Uploaded image payload exceeds 6 MB resource cap." },
          { status: 413 }
        );
      }
      input = {
        mode: d.mode,
        imageBase64: d.imageBase64,
        localSamplePath: d.localSamplePath,
        imageName: d.imageName || d.localSamplePath,
        mimeType: d.mimeType,
        categoryId: d.categoryId || d.craftHint,
        claimedDistrict: d.claimedDistrict || d.districtHint,
        callRemoteVlm: d.callRemoteVlm ?? true,
        blindVlm: true,
        language: d.language,
      };
    }

    const user = await getCurrentUser();
    const result = await runCraftIntelligenceAnalysis(input);

    const savedReport = await prisma.craftIntelligenceReport.create({
      data: {
        userId: user?.id ?? null,
        mode: result.mode,
        imageName: input.imageName ?? null,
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
      createdAt: savedReport.createdAt.toISOString(),
      result,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "IMAGE_TOO_LARGE") {
      return NextResponse.json(
        { error: "Each uploaded craft image must be 6 MB or smaller." },
        { status: 413 }
      );
    }
    if (err instanceof Error && err.message === "INVALID_IMAGE_BYTES") {
      return NextResponse.json(
        { error: "Invalid image format. Only valid PNG, JPG, or WEBP signatures are allowed." },
        { status: 400 }
      );
    }
    console.error("AI analyze proxy error:", err);
    return NextResponse.json(
      { error: "Craft Intelligence proxy encountered an error." },
      { status: 500 }
    );
  }
}
