import React from "react";
import { prisma } from "@/lib/prisma";
import { resolveTransportMode } from "@/lib/artisan-messaging";
import { ArtisanConnectClient } from "@/components/artisan-connect-client";

export const dynamic = "force-dynamic";

export default async function ArtisanConnectPage() {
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

  const serializedSessions = sessions.map((s) => ({
    ...s,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
    messages: s.messages.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Assisted Low-Bandwidth Commerce · Phase 9
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          WhatsApp &amp; Missed-Call IVR Workbench
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Enables village artisans with basic phones or low connectivity to check live order status,
          open bulk RFQs, and sandbox material advances via WhatsApp replies or DTMF missed-call
          callbacks.
        </p>
      </div>

      <ArtisanConnectClient
        mode={resolveTransportMode()}
        initialSessions={serializedSessions}
        artisans={artisans}
      />
    </div>
  );
}
