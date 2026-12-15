import React from "react";
import { prisma } from "@/lib/prisma";
import { CraftPassportClient } from "@/components/craft-passport-client";

export const dynamic = "force-dynamic";

export default async function CraftPassportPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const passports = await prisma.digitalCraftPassport.findMany({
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
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Trust &amp; Provenance Verification
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          QR Digital Craft Passport
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Verify artisan attribution, raw material origins, quality inspection records, and
          regional GI status notes.
        </p>
      </div>

      <CraftPassportClient
        passports={passports.map((p) => ({
          ...p,
          createdAt: p.createdAt.toISOString(),
        }))}
        initialCode={params.code || ""}
      />
    </div>
  );
}
