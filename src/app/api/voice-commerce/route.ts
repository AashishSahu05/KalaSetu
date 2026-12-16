import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { parseVoiceCommand } from "@/lib/voice-nlu";
import { StockStatus } from "@prisma/client";

function toSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "craft-piece";
}

const voiceRequestSchema = z.object({
  transcript: z.string().trim().min(2).max(400),
  language: z.enum(["hi-IN", "en-IN"]).default("hi-IN"),
  autoPublishProduct: z.boolean().optional().default(false),
});

export async function GET() {
  const user = await getCurrentUser();
  const logs = await prisma.voiceCommerceLog.findMany({
    where: user ? { userId: user.id } : { userId: null },
    orderBy: { createdAt: "desc" },
    take: 12,
  });
  return NextResponse.json({ logs });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const json = await req.json();
    const parsedBody = voiceRequestSchema.safeParse(json);

    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "Provide a spoken or typed voice command.", details: parsedBody.error.flatten() },
        { status: 400 }
      );
    }

    const { transcript, language, autoPublishProduct } = parsedBody.data;
    const command = parseVoiceCommand(transcript, language);

    let artisans: Array<{
      id: string;
      slug: string;
      displayName: string;
      craftSpecialization: string;
      district: string;
      verificationStatus: string;
    }> = [];

    let orders: Array<{
      id: string;
      orderNumber: string;
      title: string;
      status: string;
      quantity: number;
      totalAmountInr: number;
    }> = [];

    let createdProduct: {
      id: string;
      slug: string;
      title: string;
      priceInr: number;
      inventoryCount: number;
    } | null = null;

    let actionUrl: string | null = null;
    let actionSummary = command.language === "hi-IN" ? command.replyHi : command.replyEn;
    let executionMode = "LIVE_DB_ACTION";

    if (command.intent === "SEARCH_ARTISAN") {
      artisans = await prisma.artisanProfile.findMany({
        where: {
          ...(command.district
            ? { district: { contains: command.district, mode: "insensitive" } }
            : {}),
          ...(command.craftType
            ? {
                craftSpecialization: {
                  contains: command.craftType.split(" ")[0],
                  mode: "insensitive",
                },
              }
            : {}),
        },
        take: 6,
        orderBy: { experienceYears: "desc" },
        select: {
          id: true,
          slug: true,
          displayName: true,
          craftSpecialization: true,
          district: true,
          verificationStatus: true,
        },
      });
      actionUrl = `/artisans${command.district ? `?district=${encodeURIComponent(command.district)}` : ""}`;
      actionSummary = `Matched ${artisans.length} registered workshop(s) in PostgreSQL.`;
    } else if (command.intent === "CHECK_ORDERS") {
      if (!user) {
        executionMode = "AUTH_REQUIRED";
        actionUrl = "/auth";
        actionSummary = "Sign in as Customer, Wholesaler, or Artisan to query personal order status.";
      } else {
        orders = await prisma.order.findMany({
          where:
            user.role === "ADMIN"
              ? undefined
              : user.role === "ARTISAN"
                ? { artisan: { userId: user.id } }
                : { buyerId: user.id },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            orderNumber: true,
            title: true,
            status: true,
            quantity: true,
            totalAmountInr: true,
          },
        });
        actionUrl =
          user.role === "ARTISAN"
            ? "/dashboard/artisan"
            : user.role === "WHOLESALER"
              ? "/dashboard/wholesaler"
              : "/dashboard/buyer";
        actionSummary = `Retrieved ${orders.length} order(s) for ${user.name}.`;
      }
    } else if (command.intent === "DRAFT_COMMISSION") {
      const qs = new URLSearchParams();
      if (command.craftType) qs.set("craft", command.craftType);
      if (command.quantity) qs.set("qty", String(command.quantity));
      actionUrl = `/commission?${qs.toString()}`;
      actionSummary = `Generated pre-filled custom commission handoff (${actionUrl}).`;
    } else if (command.intent === "LIST_PRODUCT") {
      if (autoPublishProduct && user?.role === "ARTISAN") {
        const profile = await prisma.artisanProfile.findUnique({
          where: { userId: user.id },
          select: { id: true, craftSpecialization: true, district: true },
        });
        if (profile) {
          const title = command.productTitle || `${profile.craftSpecialization} Piece`;
          const slug = `${toSlug(title)}-${Date.now().toString().slice(-5)}`;
          const priceInr = command.priceInr || 2500;
          const stock = command.quantity || 5;
          const created = await prisma.product.create({
            data: {
              artisanId: profile.id,
              slug,
              title,
              craftType: command.craftType || profile.craftSpecialization,
              district: command.district || profile.district,
              description: `Voice-assisted catalog entry (${language}): ${command.normalizedText}`,
              story: "Voice-drafted craft piece from registered Uttar Pradesh workshop.",
              materials: ["Traditional handcraft materials"],
              priceInr,
              moq: 1,
              inventoryCount: stock,
              stockStatus: StockStatus.READY_TO_SHIP,
              imageUrl: "/images/crafts/banarasi-brocade.jpg",
              isDemo: false,
            },
            select: {
              id: true,
              slug: true,
              title: true,
              priceInr: true,
              inventoryCount: true,
            },
          });
          createdProduct = created;
          actionUrl = `/products/${created.slug}`;
          actionSummary = `Published new product "${created.title}" directly to PostgreSQL catalog.`;
        }
      }

      if (!createdProduct) {
        executionMode = user?.role === "ARTISAN" ? "CATALOGUE_DRAFT" : "ARTISAN_AUTH_OR_DRAFT";
        actionUrl = user?.role === "ARTISAN" ? "/dashboard/artisan" : "/auth";
        actionSummary = `Extracted product draft: "${command.productTitle}" · ₹${command.priceInr ?? "TBD"} · ${command.quantity ?? 1} units.`;
      }
    }

    const log = await prisma.voiceCommerceLog.create({
      data: {
        userId: user?.id ?? null,
        language,
        transcript: command.normalizedText,
        detectedIntent: command.intent,
        extractedJson: {
          craftType: command.craftType,
          district: command.district,
          priceInr: command.priceInr,
          quantity: command.quantity,
          productTitle: command.productTitle,
        },
        actionSummary,
        executionMode,
      },
    });

    return NextResponse.json({
      parsed: command,
      log,
      artisans,
      orders,
      createdProduct,
      actionUrl,
      actionSummary,
    });
  } catch (err) {
    console.error("Voice commerce error:", err);
    return NextResponse.json(
      { error: "Unable to process voice command." },
      { status: 500 }
    );
  }
}
