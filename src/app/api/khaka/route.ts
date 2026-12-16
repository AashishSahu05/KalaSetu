import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { askMacroAssistant } from "@/lib/ai-client";
import {
  generateKhakaBlueprint,
  type KhakaSymmetryType,
} from "@/lib/khaka-engine";
import { generateReferenceCode } from "@/lib/utils";

const createKhakaSchema = z.object({
  title: z.string().trim().min(3).max(100),
  craftTradition: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(60),
  motifTheme: z.string().trim().min(2).max(100),
  symmetryType: z.enum([
    "jangla-repeat",
    "medallion-sym",
    "paisley-buti",
    "jaali-lattice",
    "floral-vine",
  ]),
  repeatInches: z.coerce.number().min(1.5).max(12).default(4),
  primaryColor: z.string().trim().optional(),
  accentColor: z.string().trim().optional(),
  artisanId: z.string().trim().optional(),
  notes: z.string().trim().max(500).optional(),
  enrichWithAi: z.boolean().optional().default(false),
});

function craftToMacroCategory(craft: string): string {
  const c = craft.toLowerCase();
  if (c.includes("silk") || c.includes("banarasi")) return "silk_and_zari_sarees";
  if (c.includes("chikan")) return "embroidery_and_zardozi";
  if (c.includes("brass") || c.includes("metal")) return "brass_and_metalwork";
  if (c.includes("carpet") || c.includes("durrie")) return "carpets_and_durries";
  if (c.includes("pottery")) return "pottery_and_ceramics";
  if (c.includes("wood")) return "woodcraft_and_carving";
  return "embroidery_and_zardozi";
}

export async function GET(req: NextRequest) {
  const craft = req.nextUrl.searchParams.get("craft")?.trim();
  const district = req.nextUrl.searchParams.get("district")?.trim();

  const designs = await prisma.khakaDesign.findMany({
    where: {
      ...(craft ? { craftTradition: { contains: craft, mode: "insensitive" } } : {}),
      ...(district ? { district: { contains: district, mode: "insensitive" } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 24,
    include: {
      artisan: {
        select: {
          id: true,
          slug: true,
          displayName: true,
          district: true,
          verificationStatus: true,
          isDemo: true,
        },
      },
    },
  });

  return NextResponse.json({ designs });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const json = await req.json();
    const parsed = createKhakaSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid khaka parameters.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const blueprint = generateKhakaBlueprint({
      title: input.title,
      craftTradition: input.craftTradition,
      district: input.district,
      motifTheme: input.motifTheme,
      symmetryType: input.symmetryType as KhakaSymmetryType,
      repeatInches: input.repeatInches,
      primaryColor: input.primaryColor,
      accentColor: input.accentColor,
    });

    let aiAdvice: string | null =
      `Local Vector Khaka Spec: ${blueprint.stitchOrPickGuidance} (~${blueprint.estimatedSamplingHours} workshop sampling hrs).`;
    let aiSourceStatus = "LOCAL_BLUEPRINT";

    if (input.enrichWithAi) {
      const assistantRes = await askMacroAssistant({
        question: `Provide concise khaka motif transfer, repeat proportion, and traditional material preparation advice for "${input.motifTheme}" (${input.symmetryType}, ${input.repeatInches}" repeat) in ${input.craftTradition} from ${input.district}.`,
        category_id: craftToMacroCategory(input.craftTradition),
        language: "en",
        call_remote_vlm: false,
        analysis_context: {
          craft: input.craftTradition,
          district: input.district,
          repeat_inches: input.repeatInches,
          symmetry: input.symmetryType,
        },
      });

      if (assistantRes.ok && assistantRes.answer) {
        aiAdvice = assistantRes.answer;
        aiSourceStatus = "LIVE_MACRO_AI";
      } else {
        aiSourceStatus = "LOCAL_FALLBACK";
      }
    }

    let validArtisanId: string | null = null;
    if (input.artisanId) {
      const artisanExists = await prisma.artisanProfile.findUnique({
        where: { id: input.artisanId },
        select: { id: true },
      });
      if (artisanExists) validArtisanId = artisanExists.id;
    }

    const designCode = generateReferenceCode("KHK");
    const saved = await prisma.khakaDesign.create({
      data: {
        designCode,
        creatorId: user?.id ?? null,
        artisanId: validArtisanId,
        title: input.title,
        craftTradition: input.craftTradition,
        district: input.district,
        motifTheme: input.motifTheme,
        symmetryType: input.symmetryType,
        repeatInches: input.repeatInches,
        primaryColor: input.primaryColor || "#163D30",
        accentColor: input.accentColor || "#C59B45",
        loomOrToolSpec: blueprint.loomOrToolSpec,
        notes:
          input.notes ||
          `${blueprint.stitchOrPickGuidance} · Estimated sampling time: ${blueprint.estimatedSamplingHours} hrs`,
        svgBlueprint: blueprint.svgBlueprint,
        aiAdvice,
        aiSourceStatus,
        isDemo: false,
      },
      include: {
        artisan: {
          select: {
            id: true,
            slug: true,
            displayName: true,
            district: true,
            verificationStatus: true,
            isDemo: true,
          },
        },
      },
    });

    return NextResponse.json({ design: saved, blueprint }, { status: 201 });
  } catch (err) {
    console.error("Khaka POST error:", err);
    return NextResponse.json(
      { error: "Unable to save Khaka blueprint." },
      { status: 500 }
    );
  }
}
