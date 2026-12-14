import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { UP_CRAFT_CLUSTERS } from "@/lib/craft-catalog";
import { formatInr } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ExploreCraftsPage() {
  const products = await prisma.product.findMany({
    include: {
      artisan: {
        select: {
          slug: true,
          displayName: true,
          district: true,
          verificationStatus: true,
          isDemo: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
          Explore Regional Traditions
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#163D30]">
          Uttar Pradesh Living Crafts &amp; Workshop Listings
        </h1>
        <p className="text-sm sm:text-base text-[#52615B]">
          Every craft piece is anchored to its originating artisan workshop—browse by regional
          tradition or commission custom variations directly.
        </p>
      </div>

      {/* Craft Clusters */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {UP_CRAFT_CLUSTERS.map((cluster) => (
          <Card key={cluster.slug} className="overflow-hidden flex flex-col">
            <div className="h-44 bg-[#163D30]">
              <img
                src={cluster.imageUrl}
                alt={cluster.name}
                className="h-full w-full object-cover"
              />
            </div>
            <CardContent className="p-5 flex-1 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs">
                <Badge variant="heritage">{cluster.district}</Badge>
                <span className="text-[#52615B]">{cluster.typicalLeadDays}</span>
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#163D30]">
                {cluster.name}
              </h2>
              <p className="text-xs text-[#6D4F12]" lang="hi">
                {cluster.hindiName}
              </p>
              <p className="text-sm text-[#52615B]">{cluster.description}</p>
              <div className="mt-auto pt-2">
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={`/artisans?craft=${encodeURIComponent(cluster.name)}`}>
                    Find {cluster.district} Workshops
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Workshop Pieces */}
      <section className="space-y-5">
        <h2 className="font-editorial text-3xl font-semibold text-[#163D30]">
          Available Workshop Creations
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden flex flex-col">
              <div className="h-44 bg-[#163D30]">
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <CardContent className="p-5 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={product.isDemo ? "demo" : "heritage"}>
                    {product.isDemo ? "Sample Listing" : "Workshop Listing"}
                  </Badge>
                  <span className="text-xs text-[#52615B]">{product.district}</span>
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#163D30]">
                  {product.title}
                </h3>
                <p className="text-xs text-[#6D4F12]">
                  Crafted by{" "}
                  <Link
                    href={`/artisans/${product.artisan.slug}`}
                    className="underline font-medium"
                  >
                    {product.artisan.displayName}
                  </Link>
                </p>
                <p className="text-sm text-[#52615B] line-clamp-2">{product.description}</p>
                <div className="mt-auto pt-2 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold text-[#163D30]">
                      {formatInr(product.priceInr)}
                    </p>
                    <p className="text-[11px] text-[#52615B]">
                      MOQ {product.moq} · {product.leadTimeDays}d lead
                    </p>
                  </div>
                  <Button size="sm" asChild>
                    <Link href={`/products/${product.slug}`}>View Details</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
