import React from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { VoiceCommerceClient } from "@/components/voice-commerce-client";

export const dynamic = "force-dynamic";

export default async function VoiceCommercePage() {
  const user = await getCurrentUser();
  const logs = await prisma.voiceCommerceLog.findMany({
    where: user ? { userId: user.id } : { userId: null },
    orderBy: { createdAt: "desc" },
    take: 12,
  });

  const serializedLogs = logs.map((l) => ({
    id: l.id,
    language: l.language,
    transcript: l.transcript,
    detectedIntent: l.detectedIntent,
    actionSummary: l.actionSummary,
    executionMode: l.executionMode,
    createdAt: l.createdAt.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Hindi &amp; English Voice-First Access · Phase 9
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Zero-UI Voice Commerce Console
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Spoken Hindi (Devanagari numerals &amp; craft terms) and English marketplace actions:
          search artisan clusters, draft commissions, check live order statuses, or add workshop
          products directly without navigating complex forms.
        </p>
      </div>

      <VoiceCommerceClient initialLogs={serializedLogs} userRole={user?.role ?? null} />
    </div>
  );
}
