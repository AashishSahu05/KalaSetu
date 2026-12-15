import React from "react";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { RawMaterialsClient } from "@/components/raw-materials-client";

export const dynamic = "force-dynamic";

export default async function RawMaterialsPage() {
  const user = await getCurrentUser();
  const [suppliers, batches] = await Promise.all([
    prisma.rawMaterialSupplier.findMany({
      include: { listings: { orderBy: { createdAt: "desc" } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.rawMaterialBatch.findMany({
      take: 20,
      include: {
        listing: {
          include: {
            supplier: { select: { name: true, district: true, supplierCode: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const canRegisterSupplier = Boolean(user && user.role !== UserRole.BUYER);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Supply Chain &amp; Origin Traceability
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Raw Material Marketplace &amp; Batch Traceability
        </h1>
      </div>

      <RawMaterialsClient
        suppliers={suppliers}
        batches={batches}
        isAuthenticated={Boolean(user)}
        canRegisterSupplier={canRegisterSupplier}
      />
    </div>
  );
}
