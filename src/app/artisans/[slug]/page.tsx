import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Clock,
  Layers,
  PackageCheck,
  Sparkles,
  ArrowLeft,
  Hammer,
  Building2,
  MessageSquareQuote,
  Phone,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatInr } from "@/lib/utils";
import { VerificationBadge } from "@/components/artisan-card";
import { SaveArtisanButton } from "@/components/save-artisan-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ArtisanProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const artisan = await prisma.artisanProfile.findUnique({
    where: { slug },
    include: {
      portfolioItems: { orderBy: { createdAt: "desc" } },
      products: { orderBy: { createdAt: "desc" } },
      reviews: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!artisan) {
    notFound();
  }

  const savedRecord = user
    ? await prisma.savedArtisan.findUnique({
        where: {
          buyerId_artisanId: {
            buyerId: user.id,
            artisanId: artisan.id,
          },
        },
      })
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div>
        <Link
          href="/artisans"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#163D30] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Discover Artisans
        </Link>
      </div>

      {/* Workshop Hero Card */}
      <div className="rounded-2xl border border-[#DFD5BE] bg-[#FFFDF8] overflow-hidden shadow-sm">
        <div className="relative h-64 sm:h-80 bg-[#163D30]">
          <Image
            src={artisan.coverImageUrl}
            alt={`Illustrative ${artisan.craftSpecialization} workshop photograph`}
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F2B22]/85 via-transparent to-transparent" />
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <VerificationBadge status={artisan.verificationStatus} isDemo={artisan.isDemo} />
            {artisan.isDemo && (
              <Badge variant="dark">Illustrative Craft Photo · Sample Profile</Badge>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#C59B45] bg-[#163D30] font-editorial text-2xl font-bold text-[#C59B45]">
                {artisan.displayName.charAt(0)}
              </div>
              <div className="space-y-1">
                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#163D30]">
                  {artisan.displayName}
                </h1>
                <p className="text-sm font-medium text-[#6D4F12] flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-[#C59B45]" />
                    {artisan.district}, {artisan.state}
                  </span>
                  <span>·</span>
                  <span>{artisan.craftSpecialization}</span>
                  <span>·</span>
                  <span>{artisan.experienceYears} years experience</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <SaveArtisanButton
                artisanId={artisan.id}
                initiallySaved={Boolean(savedRecord)}
                canSave={Boolean(user)}
              />
              <Button variant="outline" asChild>
                <Link href={`/rfq?artisan=${artisan.slug}`}>
                  <Building2 className="h-4 w-4" />
                  Submit Bulk RFQ
                </Link>
              </Button>
              <Button asChild>
                <Link href={`/commission?artisan=${artisan.slug}`}>
                  <Hammer className="h-4 w-4" />
                  Commission Craft
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4 rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4">
            <div>
              <p className="text-xs text-[#52615B]">Minimum Order (MOQ)</p>
              <p className="text-lg font-semibold text-[#163D30]">
                {artisan.minOrderQuantity} unit{artisan.minOrderQuantity > 1 ? "s" : ""}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#52615B]">Monthly Production Capacity</p>
              <p className="text-lg font-semibold text-[#163D30]">
                {artisan.monthlyCapacityUnits} units / month
              </p>
            </div>
            <div>
              <p className="text-xs text-[#52615B]">Estimated Lead Time</p>
              <p className="text-lg font-semibold text-[#163D30] flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#C59B45]" />
                {artisan.estimatedLeadDays} days
              </p>
            </div>
            <div>
              <p className="text-xs text-[#52615B]">Fair Price Floor Benchmark</p>
              <p className="text-lg font-semibold text-[#163D30]">
                {artisan.fairPriceFloorMinInr
                  ? `${formatInr(artisan.fairPriceFloorMinInr)}+`
                  : "Custom Quote"}
              </p>
            </div>
          </div>

          {/* GI Status & Consent-Based Business Contact */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 text-xs space-y-1">
              <p className="font-semibold text-[#163D30] flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#C59B45]" />
                Regional GI Status ({artisan.giStatus.replace(/_/g, " ")})
              </p>
              <p className="text-[#52615B]">
                {artisan.giNote ||
                  "Regional craft cluster context only—distinct from official GI Registry certification."}
              </p>
            </div>

            <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 text-xs space-y-1">
              <p className="font-semibold text-[#163D30]">
                Direct Workshop Contact (Consent-Based)
              </p>
              {artisan.contactConsentGiven &&
              (artisan.businessContactEmail || artisan.businessContactPhone) ? (
                <div className="flex flex-wrap gap-4 text-[#1A2420] pt-1">
                  {artisan.businessContactEmail && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-[#C59B45]" />
                      {artisan.businessContactEmail}
                    </span>
                  )}
                  {artisan.businessContactPhone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-[#C59B45]" />
                      {artisan.businessContactPhone}
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-[#52615B]">
                  Workshop handles initial inquiries through कलाSetu Commissions &amp; RFQs until
                  direct contact consent is enabled in the Artisan Portal.
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold text-[#163D30]">
                Workshop Story &amp; Lineage
              </h2>
              <p className="text-sm sm:text-base text-[#1A2420] leading-relaxed">{artisan.bio}</p>
              <p className="text-sm text-[#52615B] leading-relaxed">{artisan.story}</p>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6D4F12] mb-2">
                  Customization Capabilities
                </h3>
                <ul className="space-y-2 text-sm text-[#1A2420]">
                  {artisan.customizationCapabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2">
                      <Sparkles className="h-4 w-4 text-[#C59B45] mt-0.5 shrink-0" />
                      {cap}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6D4F12] mb-2">
                  Primary Materials
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {artisan.materials.map((mat) => (
                    <Badge key={mat} variant="heritage">
                      {mat}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-3xl font-semibold text-[#163D30]">
            Workshop Portfolio
          </h2>
          <Badge variant="outline">
            <Layers className="h-3.5 w-3.5" />
            {artisan.portfolioItems.length} portfolio study
            {artisan.portfolioItems.length === 1 ? "" : "ies"}
          </Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {artisan.portfolioItems.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="relative h-56 bg-[#163D30]">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="gold">{item.craftForm}</Badge>
                  {item.year && <span className="text-xs text-[#52615B]">{item.year}</span>}
                </div>
                <CardTitle className="pt-1">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-[#52615B]">{item.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Available Craft Listings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-3xl font-semibold text-[#163D30]">
            Available Craft Pieces from This Workshop
          </h2>
          <Badge variant="outline">
            <PackageCheck className="h-3.5 w-3.5" />
            {artisan.products.length} listing{artisan.products.length === 1 ? "" : "s"}
          </Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {artisan.products.map((product) => (
            <Card key={product.id} className="overflow-hidden flex flex-col">
              <div className="relative h-48 bg-[#163D30]">
                <Image
                  src={product.imageUrl}
                  alt={product.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <CardContent className="p-5 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="heritage">
                    {product.stockStatus === "READY_TO_SHIP" ? "Ready to Ship" : "Made to Order"}
                  </Badge>
                  <span className="text-xs text-[#52615B]">Lead {product.leadTimeDays}d</span>
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#163D30]">
                  {product.title}
                </h3>
                <p className="text-sm text-[#52615B] line-clamp-2">{product.description}</p>
                <div className="mt-auto pt-2 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold text-[#163D30]">
                      {formatInr(product.priceInr)}
                    </p>
                    <p className="text-[11px] text-[#52615B]">MOQ {product.moq}</p>
                  </div>
                  <Button size="sm" asChild>
                    <Link href={`/products/${product.slug}`}>View Piece</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Genuine Reviews Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-3xl font-semibold text-[#163D30]">
            Verified Buyer Reviews
          </h2>
          <Badge variant="outline">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            {artisan.reviews.length} verified review{artisan.reviews.length === 1 ? "" : "s"}
          </Badge>
        </div>

        {artisan.reviews.length === 0 ? (
          <Card className="p-6 bg-[#FFFDF8]">
            <p className="text-sm text-[#52615B]">
              No verified buyer reviews recorded yet. Reviews appear here only after a real order
              from this workshop is completed and delivered.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {artisan.reviews.map((review) => (
              <Card key={review.id} className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#163D30]">{review.authorName}</span>
                  <Badge variant="verified">Verified Purchase · {review.rating}/5</Badge>
                </div>
                {review.organization && (
                  <p className="text-xs text-[#6D4F12]">{review.organization}</p>
                )}
                <p className="text-sm text-[#1A2420]">{review.comment}</p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
