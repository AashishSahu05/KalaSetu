import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  computeProvenanceHash,
  GENESIS_PREVIOUS_HASH,
  SANDBOX_ANCHOR_NETWORK,
  verifyProvenanceChain,
} from "@/lib/provenance-ledger";

const postProvenanceSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("VERIFY"),
    passportCode: z.string().trim().min(3).max(80),
  }),
  z.object({
    action: z.literal("APPEND"),
    passportCode: z.string().trim().min(3).max(80),
    eventType: z.enum([
      "MATERIAL_BATCH_ANCHORED",
      "QUALITY_PASSED",
      "DISPATCH_RECORDED",
    ]),
    note: z.string().trim().min(3).max(240),
  }),
]);

async function loadAndVerifyPassportLedger(passportCode: string) {
  const passport = await prisma.digitalCraftPassport.findUnique({
    where: { passportCode },
    include: {
      artisan: {
        select: { id: true, userId: true, displayName: true, district: true },
      },
      ledgerEntries: {
        orderBy: { blockIndex: "asc" },
      },
    },
  });
  if (!passport) return null;

  const verification = verifyProvenanceChain(
    passport.passportCode,
    passport.ledgerEntries.map((e) => ({
      blockIndex: e.blockIndex,
      eventType: e.eventType,
      actorLabel: e.actorLabel,
      payloadJson: e.payloadJson,
      previousHash: e.previousHash,
      entryHash: e.entryHash,
      createdAtIso: e.createdAt.toISOString(),
    }))
  );

  return { passport, verification };
}

export async function GET(req: NextRequest) {
  const passportCode = req.nextUrl.searchParams.get("passportCode")?.trim();
  if (!passportCode) {
    return NextResponse.json({ error: "passportCode query parameter required." }, { status: 400 });
  }

  const data = await loadAndVerifyPassportLedger(passportCode);
  if (!data) {
    return NextResponse.json({ error: "Craft Passport not found." }, { status: 404 });
  }

  return NextResponse.json({
    passportCode: data.passport.passportCode,
    networkMode: SANDBOX_ANCHOR_NETWORK,
    verification: data.verification,
    entries: data.passport.ledgerEntries,
  });
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = postProvenanceSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid provenance request.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const loaded = await loadAndVerifyPassportLedger(input.passportCode);
    if (!loaded) {
      return NextResponse.json({ error: "Craft Passport not found." }, { status: 404 });
    }

    if (input.action === "VERIFY") {
      return NextResponse.json({
        passportCode: loaded.passport.passportCode,
        networkMode: SANDBOX_ANCHOR_NETWORK,
        verification: loaded.verification,
        entries: loaded.passport.ledgerEntries,
      });
    }

    const user = await getCurrentUser();
    if (!user || !["ARTISAN", "ADMIN", "WHOLESALER"].includes(user.role)) {
      return NextResponse.json(
        { error: "Sign in as Artisan, Wholesaler, or Admin to anchor a new checkpoint." },
        { status: 401 }
      );
    }

    if (
      user.role === "ARTISAN" &&
      loaded.passport.artisan.userId !== user.id
    ) {
      return NextResponse.json(
        { error: "You can only anchor checkpoints for your own workshop passports." },
        { status: 403 }
      );
    }

    const nextIndex = loaded.passport.ledgerEntries.length;
    const prevHash =
      nextIndex > 0
        ? loaded.passport.ledgerEntries[nextIndex - 1].entryHash
        : GENESIS_PREVIOUS_HASH;

    const createdAt = new Date();
    const createdAtIso = createdAt.toISOString();
    const actorLabel = `${user.name} (${user.role})`;
    const payloadObj = {
      craftName: loaded.passport.craftName,
      district: loaded.passport.district,
      note: input.note,
    };

    const entryHash = computeProvenanceHash({
      blockIndex: nextIndex,
      passportCode: loaded.passport.passportCode,
      eventType: input.eventType,
      actorLabel,
      payloadJson: payloadObj,
      previousHash: prevHash,
      createdAtIso,
    });

    await prisma.provenanceLedgerEntry.create({
      data: {
        passportId: loaded.passport.id,
        blockIndex: nextIndex,
        eventType: input.eventType,
        actorLabel,
        payloadJson: payloadObj as Prisma.InputJsonValue,
        previousHash: prevHash,
        entryHash,
        anchorNetwork: SANDBOX_ANCHOR_NETWORK,
        createdAt,
      },
    });

    const refreshed = await loadAndVerifyPassportLedger(loaded.passport.passportCode);
    return NextResponse.json(
      {
        passportCode: loaded.passport.passportCode,
        networkMode: SANDBOX_ANCHOR_NETWORK,
        verification: refreshed?.verification,
        entries: refreshed?.passport.ledgerEntries ?? [],
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Provenance API error:", err);
    return NextResponse.json(
      { error: "Unable to process provenance operation." },
      { status: 500 }
    );
  }
}
