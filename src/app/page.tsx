import React from "react";
import { prisma } from "@/lib/prisma";
import { HomeContent } from "@/components/home-content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [artisans, featuredProducts] = await Promise.all([
    prisma.artisanProfile.findMany({
      take: 6,
      include: {
        _count: {
          select: { products: true, portfolioItems: true },
        },
      },
      orderBy: [{ isDemo: "asc" }, { experienceYears: "desc" }],
    }),
    prisma.product.findMany({
      take: 8,
      include: {
        artisan: {
          select: { slug: true, displayName: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return <HomeContent artisans={artisans} featuredProducts={featuredProducts} />;
}
