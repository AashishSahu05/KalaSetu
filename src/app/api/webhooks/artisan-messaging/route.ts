import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  buildArtisanMessagingReply,
  resolveTransportMode,
  type MessagingChannel,
} from "@/lib/artisan-messaging";
import { generateReferenceCode } from "@/lib/utils";

const webhookPayloadSchema = z.object({
  channel: z.enum(["WHATSAPP", "IVR_MISSED_CALL"]),
  artisanId: z.string().trim().optional(),
  phoneMasked: z.string().trim().max(32).optional(),
  language: z.enum(["hi", "en"]).optional().default("hi"),
  message: z.string().trim().max(300).optional(),
  dtmfKey: z.string().trim().max(8).optional(),
});

export async function GET() {
  const [sessions, artisans] = await Promise.all([
    prisma.messagingSession.findMany({
      orderBy: { updatedAt: "desc" },
      take: 10,
      include: {
        artisan: {
          select: {
            id: true,
            displayName: true,
            district: true,
          },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          take: 20,
        },
      },
    }),
    prisma.artisanProfile.findMany({
      orderBy: { displayName: "asc" },
      select: {
        id: true,
        displayName: true,
        district: true,
        craftSpecialization: true,
      },
    }),
  ]);

  return NextResponse.json({
    mode: resolveTransportMode(),
    sessions,
    artisans,
  });
}

export async function POST(req: NextRequest) {
  try {
    const webhookSecret = process.env.WEBHOOK_SHARED_SECRET;
    if (webhookSecret) {
      const provided = req.headers.get("x-kalasetu-webhook-secret");
      if (provided !== webhookSecret) {
        return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
      }
    }

    const json = await req.json();
    const parsed = webhookPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid messaging webhook payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const artisan = input.artisanId
      ? await prisma.artisanProfile.findUnique({ where: { id: input.artisanId } })
      : await prisma.artisanProfile.findFirst({ orderBy: { createdAt: "asc" } });

    if (!artisan) {
      return NextResponse.json({ error: "No registered artisan workshop found." }, { status: 404 });
    }

    const [orders, openRfqs, advances] = await Promise.all([
      prisma.order.findMany({
        where: { artisanId: artisan.id, status: { notIn: ["CANCELLED", "DECLINED"] } },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { orderNumber: true },
      }),
      prisma.bulkRfq.findMany({
        where: { status: { in: ["OPEN", "QUOTED"] } },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { rfqNumber: true },
      }),
      prisma.paymentRecord.aggregate({
        where: { artisanId: artisan.id, paymentKind: "SANDBOX_MATERIAL_ADVANCE" },
        _sum: { amountInr: true },
      }),
    ]);

    const transportMode = resolveTransportMode();
    const phoneMasked = input.phoneMasked || "+91-98XXX-XX410";

    // Find recent session or create a new one for this workshop + channel
    let session = await prisma.messagingSession.findFirst({
      where: {
        artisanId: artisan.id,
        channel: input.channel,
      },
      orderBy: { updatedAt: "desc" },
    });

    const activeLang = (session?.language === "en" || session?.language === "hi"
      ? session.language
      : input.language) as "hi" | "en";

    const reply = buildArtisanMessagingReply({
      channel: input.channel as MessagingChannel,
      language: input.message ? input.language : activeLang,
      message: input.message,
      dtmfKey: input.dtmfKey,
      context: {
        artisanDisplayName: artisan.displayName,
        district: artisan.district,
        activeOrderCount: orders.length,
        openRfqCount: openRfqs.length,
        sandboxAdvanceTotalInr: advances._sum.amountInr || 0,
        latestOrderNumber: orders[0]?.orderNumber ?? null,
        latestRfqNumber: openRfqs[0]?.rfqNumber ?? null,
      },
    });

    if (!session) {
      session = await prisma.messagingSession.create({
        data: {
          sessionCode: generateReferenceCode("MSG"),
          channel: input.channel,
          artisanId: artisan.id,
          phoneMasked,
          language: reply.nextLanguage,
          transportMode,
          currentMenu: reply.nextMenu,
        },
      });
    } else {
      session = await prisma.messagingSession.update({
        where: { id: session.id },
        data: {
          language: reply.nextLanguage,
          currentMenu: reply.nextMenu,
          transportMode,
        },
      });
    }

    const inboundLabel =
      input.channel === "IVR_MISSED_CALL"
        ? input.dtmfKey
          ? `Pressed DTMF Key [${input.dtmfKey}]`
          : "Missed-Call Callback Request"
        : input.message || "HI";

    const [inboundMsg, outboundMsg] = await prisma.$transaction([
      prisma.messagingMessage.create({
        data: {
          sessionId: session.id,
          direction: "INBOUND",
          payloadText: inboundLabel,
          dtmfKey: input.dtmfKey ?? null,
          intentTag: reply.intentTag,
        },
      }),
      prisma.messagingMessage.create({
        data: {
          sessionId: session.id,
          direction: "OUTBOUND",
          payloadText: reply.replyText,
          dtmfKey: input.dtmfKey ?? null,
          intentTag: reply.intentTag,
        },
      }),
    ]);

    const updatedSession = await prisma.messagingSession.findUnique({
      where: { id: session.id },
      include: {
        artisan: {
          select: { id: true, displayName: true, district: true },
        },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json({
      mode: transportMode,
      session: updatedSession,
      inbound: inboundMsg,
      outbound: outboundMsg,
    });
  } catch (err) {
    console.error("Artisan messaging webhook error:", err);
    return NextResponse.json(
      { error: "Unable to process messaging webhook." },
      { status: 500 }
    );
  }
}
