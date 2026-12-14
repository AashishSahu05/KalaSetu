import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Hammer, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatInr } from "@/lib/utils";
import { VerificationBadge } from "@/components/artisan-card";
import { ProductPurchaseBox } from "@/components/product-purchase-box";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      artisan: true,
    },
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <Link
          href={`/artisans/${product.artisan.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#163D30] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {product.artisan.displayName}
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          <div className="overflow-hidden rounded-2xl border border-[#DFD5BE] bg-[#163D30]">
            <img
              src={product.imageUrl}
              alt={product.title}
              className="w-full object-cover aspect-[4/3]"
            />
          </div>
          <p className="text-xs text-[#52615B]">
            {product.isDemo
              ? "Illustrative craft visual · Sample demonstration catalogue entry."
              : "Workshop craft photograph."}
          </p>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <VerificationBadge
                status={product.artisan.verificationStatus}
                isDemo={product.artisan.isDemo}
              />
              <Badge variant="heritage">
                {product.stockStatus === "READY_TO_SHIP" ? "Ready to Ship" : "Made to Order"}
              </Badge>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#163D30]">
              {product.title}
            </h1>
            <p className="text-sm text-[#6D4F12] flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#C59B45]" />
              {product.district} · Crafted by{" "}
              <Link href={`/artisans/${product.artisan.slug}`} className="underline font-semibold">
                {product.artisan.displayName}
              </Link>
            </p>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-editorial text-3xl font-bold text-[#163D30]">
              {formatInr(product.priceInr)}
            </span>
            <span className="text-xs text-[#52615B]">
              MOQ {product.moq} · Est. lead time {product.leadTimeDays} days
            </span>
          </div>

          <p className="text-sm sm:text-base text-[#1A2420] leading-relaxed">
            {product.description}
          </p>
          <p className="text-sm text-[#52615B]">{product.story}</p>

          <div className="flex flex-wrap gap-1.5">
            {product.materials.map((m) => (
              <Badge key={m} variant="outline">
                {m}
              </Badge>
            ))}
          </div>

          <ProductPurchaseBox
            productId={product.id}
            priceInr={product.priceInr}
            moq={product.moq}
            isAuthenticated={Boolean(user)}
          />

          {product.customizable && (
            <div className="rounded-xl border border-[#C59B45]/45 bg-[#FFFDF8] p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#163D30]">
                  Need custom sizing, motifs, or bulk quantities?
                </p>
                <p className="text-xs text-[#52615B]">
                  Send a Custom Commission directly to {product.artisan.displayName}.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/commission?artisan=${product.artisan.slug}`}>
                  <Hammer className="h-4 w-4" />
                  Customize
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
