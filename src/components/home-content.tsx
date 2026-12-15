"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Crown,
  FlaskConical,
  Hammer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useLanguage } from "./language-provider";
import { BrandName } from "./brand-mark";
import { ArtisanCard, ArtisanCardData } from "./artisan-card";
import { UP_CRAFT_CLUSTERS } from "@/lib/craft-catalog";
import { formatInr } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

export interface FeaturedProductItem {
  id: string;
  slug: string;
  title: string;
  craftType: string;
  district: string;
  priceInr: number;
  moq: number;
  imageUrl: string;
  isWholesaleResale: boolean;
  attributionNote: string | null;
  isDemo: boolean;
  artisan: {
    slug: string;
    displayName: string;
  };
}

export function HomeContent({
  artisans,
  featuredProducts,
}: {
  artisans: ArtisanCardData[];
  featuredProducts: FeaturedProductItem[];
}) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col">
      {/* Transparent Demonstration Banner */}
      <div className="border-b border-[#C59B45]/35 bg-[#F1EAD8] px-4 py-2 text-center text-xs text-[#6D4F12]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <FlaskConical className="h-3.5 w-3.5 shrink-0" />
          Craft photographs are licensed via Wikimedia Commons (illustrative craft imagery).
          Seeded workshops are clearly marked as Sample Demonstration Profiles.
        </span>
      </div>

      {/* Immersive Photographic Hero */}
      <section className="relative overflow-hidden bg-[#0F2B22] text-[#FAF7EF]">
        <div className="absolute inset-0">
          <Image
            src="/images/crafts/hero-weaving.jpg"
            alt="Traditional Indian handloom silk weaving (illustrative craft scene)"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F2B22]/95 via-[#163D30]/88 to-[#163D30]/55" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B45]/50 bg-[#0F2B22]/80 px-4 py-1.5 text-xs font-medium text-[#E6D5AD] backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#C59B45]" />
                {t.hero.eyebrow}
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] text-[#FAF7EF]">
                {t.hero.title}
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-[#FAF7EF]/90 leading-relaxed">
                {t.hero.subtitle}
              </p>

              <p className="text-sm italic text-[#E6D5AD]">{t.tagline}</p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button variant="gold" size="lg" asChild>
                  <Link href="/artisans">
                    {t.hero.primaryCta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="border-[#FAF7EF]/45 bg-[#0F2B22]/50 text-[#FAF7EF] hover:bg-[#FAF7EF]/15"
                  asChild
                >
                  <Link href="/commission">{t.hero.secondaryCta}</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  className="text-[#E6D5AD] hover:bg-[#FAF7EF]/10 hover:text-[#FAF7EF]"
                  asChild
                >
                  <Link href="/craft-intelligence">
                    <Sparkles className="h-4 w-4 text-[#C59B45]" />
                    Craft Intelligence
                  </Link>
                </Button>
              </div>
            </div>

            {/* Curated Craft Collage */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <div className="space-y-3.5">
                <Link
                  href="/crafts"
                  className="group relative block overflow-hidden rounded-2xl border border-[#C59B45]/45 aspect-[4/5] shadow-2xl"
                >
                  <Image
                    src="/images/crafts/banarasi-brocade.jpg"
                    alt="Banarasi silk brocade craft"
                    fill
                    sizes="(max-width: 1024px) 50vw, 22vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2B22]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-[11px] uppercase tracking-wider text-[#E6D5AD]">Varanasi</p>
                    <p className="font-editorial text-lg font-semibold text-[#FAF7EF]">
                      Banarasi Silk Brocade
                    </p>
                  </div>
                </Link>

                <Link
                  href="/crafts"
                  className="group relative block overflow-hidden rounded-2xl border border-[#C59B45]/45 aspect-[4/3] shadow-xl"
                >
                  <Image
                    src="/images/crafts/khurja-pottery.jpg"
                    alt="Khurja glazed stoneware pottery"
                    fill
                    sizes="(max-width: 1024px) 50vw, 22vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2B22]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-[11px] uppercase tracking-wider text-[#E6D5AD]">Khurja</p>
                    <p className="font-editorial text-lg font-semibold text-[#FAF7EF]">
                      Glazed Pottery
                    </p>
                  </div>
                </Link>
              </div>

              <div className="space-y-3.5 pt-6">
                <Link
                  href="/crafts"
                  className="group relative block overflow-hidden rounded-2xl border border-[#C59B45]/45 aspect-[4/3] shadow-xl"
                >
                  <Image
                    src="/images/crafts/chikankari-lucknow.jpg"
                    alt="Lucknowi Chikankari hand embroidery"
                    fill
                    sizes="(max-width: 1024px) 50vw, 22vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2B22]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-[11px] uppercase tracking-wider text-[#E6D5AD]">Lucknow</p>
                    <p className="font-editorial text-lg font-semibold text-[#FAF7EF]">
                      Chikankari Embroidery
                    </p>
                  </div>
                </Link>

                <Link
                  href="/crafts"
                  className="group relative block overflow-hidden rounded-2xl border border-[#C59B45]/45 aspect-[4/5] shadow-2xl"
                >
                  <Image
                    src="/images/crafts/brassware-vessel.jpg"
                    alt="Handcrafted Moradabad brassware"
                    fill
                    sizes="(max-width: 1024px) 50vw, 22vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2B22]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-[11px] uppercase tracking-wider text-[#E6D5AD]">Moradabad</p>
                    <p className="font-editorial text-lg font-semibold text-[#FAF7EF]">
                      Engraved Brassware
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Commercial Value Strip */}
      <section className="border-b border-[#DFD5BE] bg-[#FFFDF8]">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5 text-[#163D30]">
            <ShieldCheck className="h-5 w-5 text-[#C59B45] shrink-0" />
            <span>Direct Artisan Attribution Always Preserved</span>
          </div>
          <div className="flex items-center gap-2.5 text-[#163D30]">
            <Users className="h-5 w-5 text-[#C59B45] shrink-0" />
            <span>Collective Buying Pools &amp; B2B Contracts</span>
          </div>
          <div className="flex items-center gap-2.5 text-[#163D30]">
            <Crown className="h-5 w-5 text-[#C59B45] shrink-0" />
            <span>Silver, Gold &amp; Platinum Fee Discounts</span>
          </div>
          <div className="flex items-center gap-2.5 text-[#163D30]">
            <QrCode className="h-5 w-5 text-[#C59B45] shrink-0" />
            <span>QR Digital Craft Passport Provenance</span>
          </div>
        </div>
      </section>

      {/* Visually Rich ODOP Craft Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
              Living Heritage Regions
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#163D30]">
              {t.sections.exploreCraftsTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#52615B]">
              {t.sections.exploreCraftsSubtitle}
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/crafts">
              Browse Full Craft Catalogue
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {UP_CRAFT_CLUSTERS.map((cluster) => (
            <Link
              key={cluster.slug}
              href={`/artisans?craft=${encodeURIComponent(cluster.name)}`}
              className="group rounded-2xl border border-[#DFD5BE] bg-[#FFFDF8] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#C59B45] hover:shadow-lg flex flex-col"
            >
              <div className="relative h-56 overflow-hidden bg-[#163D30]">
                <Image
                  src={cluster.imageUrl}
                  alt={cluster.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2B22]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[#FAF7EF]">
                  <span className="rounded-full bg-[#163D30]/90 px-3 py-0.5 text-xs font-medium text-[#E6D5AD] border border-[#C59B45]/45">
                    {cluster.district}
                  </span>
                  <span className="text-xs text-[#FAF7EF]/90">{cluster.typicalLeadDays}</span>
                </div>
              </div>
              <div className="p-5 space-y-2 flex-1 flex flex-col">
                <span className="text-xs font-medium text-[#6D4F12]">{cluster.category}</span>
                <h3 className="font-editorial text-2xl font-semibold text-[#163D30]">
                  {cluster.name}
                </h3>
                <p className="text-xs text-[#6D4F12]" lang="hi">
                  {cluster.hindiName}
                </p>
                <p className="text-sm text-[#52615B] line-clamp-2 pt-1">{cluster.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Artisan Workshops */}
      <section className="border-y border-[#DFD5BE] bg-[#F4EFE2] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
                Artisan-First Discovery
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#163D30]">
                {t.sections.featuredArtisansTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#52615B]">
                {t.sections.featuredArtisansSubtitle}
              </p>
            </div>
            <Button asChild>
              <Link href="/artisans">
                Explore All Workshops
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {artisans.map((artisan) => (
              <ArtisanCard key={artisan.id} artisan={artisan} />
            ))}
          </div>
        </div>
      </section>

      {/* Curated Product Collections (Direct Workshop + Attributed Wholesaler Editions) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
              Ready &amp; Made-to-Order Editions
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#163D30]">
              Curated Craft Collections
            </h2>
            <p className="text-sm sm:text-base text-[#52615B]">
              Shop finished studio editions or wholesaler-stocked pieces—every listing credits its
              originating Uttar Pradesh artisan workshop.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/crafts">View All Pieces</Link>
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group rounded-2xl border border-[#DFD5BE] bg-[#FFFDF8] overflow-hidden hover:shadow-lg hover:border-[#C59B45] transition-all flex flex-col"
            >
              <div className="relative h-52 bg-[#163D30] overflow-hidden">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                  <Badge variant={item.isWholesaleResale ? "gold" : "dark"}>
                    {item.isWholesaleResale ? "Wholesaler Curated" : item.district}
                  </Badge>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col gap-2">
                <p className="text-[11px] font-medium text-[#6D4F12]">
                  By {item.artisan.displayName}
                </p>
                <h3 className="font-editorial text-lg font-semibold text-[#163D30] line-clamp-2">
                  {item.title}
                </h3>
                <div className="mt-auto pt-2 flex items-center justify-between">
                  <span className="text-base font-bold text-[#163D30]">
                    {formatInr(item.priceInr)}
                  </span>
                  <span className="text-xs text-[#52615B]">MOQ {item.moq}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Promotional Commercial Banner: Collective Buying & Fair Pricing */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 w-full">
        <div className="rounded-2xl bg-gradient-to-r from-[#163D30] via-[#1C4D3D] to-[#235744] text-[#FAF7EF] p-8 sm:p-10 grid gap-8 lg:grid-cols-12 items-center border border-[#C59B45]/45 shadow-xl">
          <div className="lg:col-span-8 space-y-3">
            <Badge variant="gold">Collective Purchasing &amp; Ethical Patronage</Badge>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold">
              Pool Orders for Better Workshop Pricing — Without Compromising Artisan Wages
            </h2>
            <p className="text-sm sm:text-base text-[#FAF7EF]/85 max-w-2xl">
              Join open Collective Buying Pools with fellow hospitality studios and boutiques,
              verify Fair Price Floors before quoting, and unlock Silver, Gold, or Platinum fee
              reductions as your repeat patronage grows.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Button variant="gold" size="lg" asChild>
              <Link href="/collective-buying">
                Join Collective Pools
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-[#FAF7EF]/40 text-[#FAF7EF] hover:bg-[#FAF7EF]/10"
              asChild
            >
              <Link href="/fair-pricing">Fair Price Floor</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Three-Sided Ecosystem: Custom Commission & Wholesaler Procurement */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 w-full">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="border-[#163D30]/20 bg-[#FFFDF8] p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#163D30] text-[#C59B45]">
                <Hammer className="h-5 w-5" />
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#163D30]">
                {t.sections.customManufacturingTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#52615B]">
                {t.sections.customManufacturingSubtitle}
              </p>
              <ul className="space-y-2 text-sm text-[#1A2420]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#163D30] mt-0.5 shrink-0" />
                  Guided 3-step custom commission brief with reference image uploads
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#163D30] mt-0.5 shrink-0" />
                  Itemized artisan quotations with direct raw-material advance terms
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#163D30] mt-0.5 shrink-0" />
                  Quality inspection checkpoint &amp; QR Digital Craft Passport
                </li>
              </ul>
            </div>
            <div>
              <Button asChild>
                <Link href="/commission">
                  Start Guided Custom Commission
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Card>

          <Card className="border-[#C59B45]/45 bg-[#163D30] text-[#FAF7EF] p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#C59B45] text-[#163D30]">
                <Building2 className="h-5 w-5" />
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#FAF7EF]">
                Wholesaler Sourcing &amp; Multi-Artisan Allocation
              </h2>
              <p className="text-sm sm:text-base text-[#FAF7EF]/85">
                Dedicated infrastructure for wholesalers and business buyers: allocate bulk RFQs
                across multiple workshops, reserve monthly loom/kiln capacity, sign non-exclusive
                sourcing contracts, and retail attributed pieces.
              </p>
              <ul className="space-y-2 text-sm text-[#FAF7EF]/90">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#C59B45] mt-0.5 shrink-0" />
                  Compare workshop capacity, MOQ &amp; lead times side by side
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#C59B45] mt-0.5 shrink-0" />
                  Corporate contracts &amp; repeat procurement records
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#C59B45] mt-0.5 shrink-0" />
                  Optional consent-based design licensing with separate royalty tracking
                </li>
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="gold" asChild>
                <Link href="/rfq">
                  Submit Guided Bulk RFQ
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                variant="outline"
                className="border-[#FAF7EF]/40 text-[#FAF7EF] hover:bg-[#FAF7EF]/10"
                asChild
              >
                <Link href="/business-orders">Wholesaler Ecosystem</Link>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Trust, Craft Passport & Craft Intelligence */}
      <section className="border-t border-[#DFD5BE] bg-[#F4EFE2] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-2">
          <Card>
            <CardContent className="p-7 space-y-4">
              <Badge variant="heritage">
                <QrCode className="h-3.5 w-3.5 text-[#C59B45]" />
                Provenance &amp; Trust
              </Badge>
              <h3 className="font-editorial text-3xl font-semibold text-[#163D30]">
                QR Digital Craft Passport
              </h3>
              <p className="text-sm text-[#52615B]">
                Every eligible craft order receives a verifiable provenance passport linking to
                workshop origin, raw material batch notes, quality inspection logs, and regional GI
                context—distinct from official GI certification.
              </p>
              <Button variant="outline" asChild>
                <Link href="/craft-passport">Verify a Craft Passport</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-7 space-y-4">
              <Badge variant="gold">
                <Sparkles className="h-3.5 w-3.5" />
                Craft Intelligence
              </Badge>
              <h3 className="font-editorial text-3xl font-semibold text-[#163D30]">
                Visual Craft Recognition &amp; Authenticity Screening
              </h3>
              <p className="text-sm text-[#52615B]">
                Inspect weave patterns, glaze textures, and regional craft markers with Automatic
                and Manual screening tools, complete with visual evidence and transparent
                uncertainty guidance.
              </p>
              <Button variant="gold" asChild>
                <Link href="/craft-intelligence">Open Craft Intelligence Studio</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
