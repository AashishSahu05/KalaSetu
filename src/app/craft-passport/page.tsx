import React from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { verifyProvenanceChain } from "@/lib/provenance-ledger";
import { isProductionStrictMode } from "@/lib/security";
import { CraftPassportClient } from "@/components/craft-passport-client";

export const dynamic = "force-dynamic";

export default async function CraftPassportPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const canAppendCheckpoint =
    Boolean(user) && ["ARTISAN", "WHOLESALER", "ADMIN"].includes(user!.role);

  const passports = await prisma.digitalCraftPassport.findMany({
    where: isProductionStrictMode() ? { isDemo: false } : undefined,
    take: 12,
    include: {
      artisan: {
        select: {
          slug: true,
          displayName: true,
          district: true,
          craftSpecialization: true,
          verificationStatus: true,
          isDemo: true,
        },
      },
      ledgerEntries: {
        orderBy: { blockIndex: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Trust &amp; Cryptographic Provenance Verification · Phase 9
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          QR Digital Craft Passport &amp; SHA-256 Ledger
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Verify artisan attribution, raw material origins, quality inspection records, regional GI
          status notes, and tamper-evident SHA-256 provenance hash chains.
        </p>
      </div>

      <CraftPassportClient
        passports={passports.map((p) => ({
          ...p,
          createdAt: p.createdAt.toISOString(),
          ledgerEntries: p.ledgerEntries.map((e) => ({
            id: e.id,
            blockIndex: e.blockIndex,
            eventType: e.eventType,
            actorLabel: e.actorLabel,
            previousHash: e.previousHash,
            entryHash: e.entryHash,
            anchorNetwork: e.anchorNetwork,
            createdAt: e.createdAt.toISOString(),
          })),
          initialVerification: verifyProvenanceChain(
            p.passportCode,
            p.ledgerEntries.map((e) => ({
              blockIndex: e.blockIndex,
              eventType: e.eventType,
              actorLabel: e.actorLabel,
              payloadJson: e.payloadJson,
              previousHash: e.previousHash,
              entryHash: e.entryHash,
              createdAtIso: e.createdAt.toISOString(),
            }))
          ),
        }))}
        initialCode={params.code || ""}
        canAppendCheckpoint={canAppendCheckpoint}
      />
    </div>
  );
}
