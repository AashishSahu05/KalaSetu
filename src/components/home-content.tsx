"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  FlaskConical,
  Hammer,
  ShieldCheck,
  Sparkles,
  Layers,
} from "lucide-react";
import { useLanguage } from "./language-provider";
import { BrandName } from "./brand-mark";
import { ArtisanCard, ArtisanCardData } from "./artisan-card";
import { UP_CRAFT_CLUSTERS } from "@/lib/craft-catalog";
import { FUTURE_INTELLIGENCE_MODULES } from "@/lib/future-modules";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

export function HomeContent({ artisans }: { artisans: ArtisanCardData[] }) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col">
      {/* Transparent Demonstration Notice */}
      <div className="border-b border-[#C59B45]/35 bg-[#F1EAD8] px-4 py-2 text-center text-xs text-[#6D4F12]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <FlaskConical className="h-3.5 w-3.5 shrink-0" />
          {t.hero.demoBanner}
        </span>
      </div>

      {/* Artisan-Centered Editorial Hero */}
      <section className="relative overflow-hidden bg-[#163D30] text-[#FAF7EF] heritage-pattern">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <Badge variant="gold" className="bg-[#C59B45]/20 text-[#E6D5AD] border-[#C59B45]/50">
                {t.hero.eyebrow}
              </Badge>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-[#FAF7EF]">
                {t.hero.title}
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-[#FAF7EF]/85 leading-relaxed">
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
                  className="border-[#FAF7EF]/40 text-[#FAF7EF] hover:bg-[#FAF7EF]/10"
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
                  <Link href="/rfq">Submit Bulk RFQ</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#C59B45]/45 bg-[#0F2B22]/90 p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between text-xs text-[#E6D5AD]">
                  <span className="uppercase tracking-widest">Artisan-First Model</span>
                  <Badge variant="demo" className="bg-[#FAF7EF] text-[#163D30]">
                    Illustrative Craft Visual
                  </Badge>
                </div>
                <img
                  src="/images/craft-banarasi.svg"
                  alt="Banarasi silk brocade illustrative craft study"
                  className="w-full rounded-xl border border-[#C59B45]/30 object-cover aspect-[16/11]"
                />
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-[#FAF7EF]/15 bg-[#163D30]/70 p-3">
                    <p className="text-[#E6D5AD] font-semibold">Workshop-First Discovery</p>
                    <p className="mt-1 text-[#FAF7EF]/80">
                      Every piece links back to a named workshop, craft lineage, and capacity.
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#FAF7EF]/15 bg-[#163D30]/70 p-3">
                    <p className="text-[#E6D5AD] font-semibold">Direct Material Advance</p>
                    <p className="mt-1 text-[#FAF7EF]/80">
                      Agreed raw-material advances tracked with milestone &amp; quality gates.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Regional Crafts */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
              ODOP Uttar Pradesh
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
              Explore All Crafts
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {UP_CRAFT_CLUSTERS.map((cluster) => (
            <Link
              key={cluster.slug}
              href={`/artisans?craft=${encodeURIComponent(cluster.name)}`}
              className="group rounded-xl border border-[#DFD5BE] bg-[#FFFDF8] overflow-hidden transition-all hover:border-[#C59B45] hover:shadow-md flex flex-col"
            >
              <div className="relative h-40 overflow-hidden bg-[#163D30]">
                <img
                  src={cluster.imageUrl}
                  alt={cluster.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span className="absolute bottom-2.5 left-2.5 rounded bg-[#163D30]/88 px-2.5 py-0.5 text-[11px] font-medium text-[#FAF7EF] border border-[#C59B45]/40">
                  {cluster.district}
                </span>
              </div>
              <div className="p-5 space-y-2 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#6D4F12]">{cluster.category}</span>
                  <span className="text-xs text-[#52615B]">{cluster.typicalLeadDays}</span>
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#163D30] group-hover:text-[#0F2B22]">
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

      {/* Featured Artisan Portfolios */}
      <section className="border-y border-[#DFD5BE] bg-[#F4EFE2] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
                Artisan-First Directory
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
                Browse Full Directory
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

      {/* Custom Manufacturing & B2B Procurement Split */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 w-full">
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
                  Upload reference designs, dimensions, and material preferences
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#163D30] mt-0.5 shrink-0" />
                  Receive itemized artisan quotations with clear raw-material advance terms
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#163D30] mt-0.5 shrink-0" />
                  Track 5 workshop milestones from material sourcing to quality sign-off
                </li>
              </ul>
            </div>
            <div>
              <Button asChild>
                <Link href="/commission">
                  Start Custom Commission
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
                {t.sections.businessProcurementTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#FAF7EF]/85">
                {t.sections.businessProcurementSubtitle}
              </p>
              <ul className="space-y-2 text-sm text-[#FAF7EF]/90">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#C59B45] mt-0.5 shrink-0" />
                  Compare artisan monthly capacity &amp; MOQ before issuing bulk RFQs
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#C59B45] mt-0.5 shrink-0" />
                  Hospitality, architectural, and corporate gifting workflows
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#C59B45] mt-0.5 shrink-0" />
                  Sandbox payment tracking with explicit advance &amp; settlement safeguards
                </li>
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="gold" asChild>
                <Link href="/rfq">
                  Submit Bulk RFQ
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                variant="outline"
                className="border-[#FAF7EF]/40 text-[#FAF7EF] hover:bg-[#FAF7EF]/10"
                asChild
              >
                <Link href="/business-orders">Procurement Overview</Link>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Craft Intelligence Feature Band */}
      <section className="border-y border-[#DFD5BE] bg-[#FAF7EF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#C59B45]/45 bg-[#FFFDF8] p-8 lg:p-10 grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-8 space-y-4">
              <Badge variant="gold">
                <Sparkles className="h-3.5 w-3.5" />
                Independent FastAPI Microservice Integration
              </Badge>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#163D30]">
                {t.sections.craftIntelligenceTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#52615B]">
                {t.sections.craftIntelligenceSubtitle}
              </p>
              <div className="flex flex-wrap gap-2 text-xs text-[#52615B]">
                <span className="rounded-md bg-[#F1EAD8] px-2.5 py-1">Automatic AI Analysis</span>
                <span className="rounded-md bg-[#F1EAD8] px-2.5 py-1">Manual Analysis</span>
                <span className="rounded-md bg-[#F1EAD8] px-2.5 py-1">
                  Adaption Multimodal Reasoning
                </span>
                <span className="rounded-md bg-[#F1EAD8] px-2.5 py-1">
                  75-District ODOP Safeguards
                </span>
              </div>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Button size="lg" asChild>
                <Link href="/craft-intelligence">
                  Open Craft Intelligence
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
            Three Purchase Pathways
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#163D30]">
            {t.sections.howItWorksTitle}
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          {[
            {
              step: "01",
              icon: Compass,
              title: "Discover the Workshop",
              desc: "Filter artisans by UP district, craft lineage, customization ability, and monthly production capacity.",
            },
            {
              step: "02",
              icon: Layers,
              title: "Choose Your Pathway",
              desc: "Buy a ready piece, commission a custom creation with reference imagery, or issue a B2B bulk RFQ.",
            },
            {
              step: "03",
              icon: ShieldCheck,
              title: "Quote & Material Advance",
              desc: "Accept an itemized artisan quotation and record the agreed raw-material advance in sandbox ledger mode.",
            },
            {
              step: "04",
              icon: CheckCircle2,
              title: "Milestones & Inspection",
              desc: "Follow workshop progress stages, verify quality inspection notes, and complete sandbox settlement.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-2xl font-bold text-[#C59B45]">
                    {item.step}
                  </span>
                  <Icon className="h-5 w-5 text-[#163D30]" />
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#163D30]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#52615B]">{item.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Artisan Empowerment & Future Roadmap Transparency */}
      <section className="border-t border-[#DFD5BE] bg-[#F4EFE2] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6D4F12]">
                Trust &amp; Governance
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[#163D30]">
                {t.sections.trustTitle}
              </h2>
              <p className="text-sm text-[#52615B]">
                <BrandName className="text-base text-[#163D30]" /> never fabricates verified
                artisans, buyer reviews, or impact claims. Sample demonstration profiles are clearly
                badged, and all payment controls operate transparently in sandbox tracking mode.
              </p>
            </div>
            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {FUTURE_INTELLIGENCE_MODULES.slice(0, 4).map((mod) => (
                <Card key={mod.id}>
                  <CardContent className="p-5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#163D30]">{mod.name}</span>
                      <Badge variant="outline" className="text-[10px]">
                        Planned Hook
                      </Badge>
                    </div>
                    <p className="text-xs text-[#6D4F12]" lang="hi">
                      {mod.hindiName}
                    </p>
                    <p className="text-xs text-[#52615B]">{mod.summary}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
