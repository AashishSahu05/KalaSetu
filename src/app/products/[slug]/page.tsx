import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Hammer, MapPin, QrCode, Sparkles, Store } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatInr } from "@/lib/utils";
import { VerificationBadge } from "@/components/artisan-card";
import { ProductGallery } from "@/components/product-gallery";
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
      craftPassports: { take: 1, orderBy: { createdAt: "desc" } },
    },
  });

  if (!product) {
    notFound();
  }

  const wishlistEntry = user
    ? await prisma.wishlistItem.findUnique({
        where: {
          userId_productId: {
            userId: user.id,
            productId: product.id,
          },
        },
      })
    : null;

  const gallery = [product.imageUrl, ...product.galleryUrls];
  const passport = product.craftPassports[0];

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
        <div className="lg:col-span-6">
          <ProductGallery
            images={gallery}
            title={product.title}
            caption={
              product.isDemo
                ? "CC-licensed craft photograph (illustrative sample demonstration catalogue listing)."
                : "Workshop craft gallery."
            }
          />
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <VerificationBadge
                status={product.artisan.verificationStatus}
                isDemo={product.artisan.isDemo}
              />
              <Badge variant="heritage">
                {product.stockStatus === "READY_TO_SHIP" ? "Ready to Ship" : "Made to Order"}
              </Badge>
              <Badge variant="outline">{product.inventoryCount} in workshop stock</Badge>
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

          {product.isWholesaleResale && product.attributionNote && (
            <div className="rounded-lg border border-[#C59B45]/50 bg-[#F1EAD8] p-3.5 text-xs text-[#6D4F12] flex items-start gap-2">
              <Store className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{product.attributionNote}</span>
            </div>
          )}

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
            {product.giClusterTag && <Badge variant="gold">{product.giClusterTag}</Badge>}
          </div>

          <ProductPurchaseBox
            productId={product.id}
            priceInr={product.priceInr}
            moq={product.moq}
            isAuthenticated={Boolean(user)}
            initiallyWishlisted={Boolean(wishlistEntry)}
          />

          {passport && (
            <div className="rounded-xl border border-[#163D30]/25 bg-[#FFFDF8] p-4 flex items-center justify-between gap-4">
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-[#163D30] flex items-center gap-1.5">
                  <QrCode className="h-4 w-4 text-[#C59B45]" />
                  Digital Craft Passport: {passport.passportCode}
                </p>
                <p className="text-[#52615B]">
                  View raw material provenance &amp; regional GI status notes.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/craft-passport?code=${passport.passportCode}`}>Verify</Link>
              </Button>
            </div>
          )}

          <div className="rounded-xl border border-[#C59B45]/55 bg-[#F1EAD8] p-4 flex items-center justify-between gap-4">
            <div className="text-xs space-y-0.5">
              <p className="font-semibold text-[#163D30] flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#C59B45]" />
                Screen With Macro Craft Intelligence
              </p>
              <p className="text-[#6D4F12]">
                Inspect ODOP category, CV weave/glaze evidence, and Adaption craft guidance for this
                piece.
              </p>
            </div>
            <Button size="sm" variant="gold" asChild>
              <Link
                href={`/craft-intelligence?sample=${encodeURIComponent(product.imageUrl)}&craft=${encodeURIComponent(product.craftType)}&district=${encodeURIComponent(product.district)}`}
              >
                Screen Piece
              </Link>
            </Button>
          </div>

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
