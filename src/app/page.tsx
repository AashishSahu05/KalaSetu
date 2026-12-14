import React from "react";
import { prisma } from "@/lib/prisma";
import { HomeContent } from "@/components/home-content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const artisans = await prisma.artisanProfile.findMany({
    take: 6,
    include: {
      _count: {
        select: { products: true, portfolioItems: true },
      },
    },
    orderBy: [{ isDemo: "asc" }, { experienceYears: "desc" }],
  });

  return <HomeContent artisans={artisans} />;
}
