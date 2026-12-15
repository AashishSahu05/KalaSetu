import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, ShieldCheck, Layers, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ArtisanCard } from "@/components/artisan-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function BusinessOrdersPage() {
  const bulkArtisans = await prisma.artisanProfile.findMany({
    where: { acceptsBulkOrders: true },
    take: 3,
    include: { _count: { select: { products: true, portfolioItems: true } } },
    orderBy: { monthlyCapacityUnits: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="rounded-2xl bg-[#163D30] text-[#FAF7EF] p-8 sm:p-12 grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-8 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#E6D5AD]">
            <Building2 className="h-4 w-4" />
            Wholesaler Procurement &amp; Multi-Artisan Ecosystem
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold">
            Scale Ethical Sourcing Across Uttar Pradesh Craft Workshops
          </h1>
          <p className="text-sm sm:text-base text-[#FAF7EF]/85 max-w-2xl">
            Compare monthly workshop capacity, split large bulk RFQs across multiple artisans,
            reserve loom and kiln slots, manage corporate sourcing contracts, and retail finished
            pieces in our B2C marketplace with full artisan attribution.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="gold" size="lg" asChild>
              <Link href="/rfq">
                Submit Guided Bulk RFQ
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-[#FAF7EF]/40 text-[#FAF7EF] hover:bg-[#FAF7EF]/10"
              asChild
            >
              <Link href="/dashboard/wholesaler">Open Wholesaler Portal</Link>
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="text-[#E6D5AD] hover:bg-[#FAF7EF]/10"
              asChild
            >
              <Link href="/collective-buying">
                <Users className="h-4 w-4" />
                Collective Buying Pools
              </Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-3 rounded-xl border border-[#C59B45]/40 bg-[#0F2B22] p-5 text-sm">
          <p className="font-semibold text-[#C59B45]">Ethical Procurement Standards</p>
          <ul className="space-y-2.5 text-[#FAF7EF]/85 text-xs">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#C59B45] shrink-0" />
              Multi-artisan allocation &amp; reserved monthly capacity without compulsory exclusivity.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-[#C59B45] shrink-0" />
              Volume-based fee reductions (Silver 4%, Gold 3%, Platinum 2%) via positive loyalty.
            </li>
            <li className="flex items-start gap-2">
              <Layers className="h-4 w-4 text-[#C59B45] shrink-0" />
              Pre-dispatch quality inspection, Digital Craft Passports &amp; downloadable sourcing records.
            </li>
          </ul>
        </div>
      </div>

      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-editorial text-3xl font-semibold text-[#163D30]">
            High-Capacity Wholesale Ready Workshops
          </h2>
          <Button variant="outline" asChild>
            <Link href="/artisans">Compare All Workshops</Link>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {bulkArtisans.map((a) => (
            <ArtisanCard key={a.id} artisan={a} />
          ))}
        </div>
      </section>

      <Card className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-editorial text-2xl font-semibold text-[#163D30]">
            Ready to source or collaborate with master workshops?
          </h3>
          <p className="text-sm text-[#52615B]">
            Create a formal Request for Quotation or sign into the Wholesaler Portal to manage
            multi-artisan allocations and B2C attributed resale listings.
          </p>
        </div>
        <Button size="lg" asChild>
          <Link href="/rfq">Open Guided RFQ</Link>
        </Button>
      </Card>
    </div>
  );
}
