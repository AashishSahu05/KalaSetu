import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, PackageCheck, Sparkles, ShieldCheck, FlaskConical } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export interface ArtisanCardData {
  id: string;
  slug: string;
  displayName: string;
  craftSpecialization: string;
  district: string;
  experienceYears: number;
  bio: string;
  avatarUrl: string;
  coverImageUrl: string;
  acceptsCustomOrders: boolean;
  acceptsBulkOrders: boolean;
  minOrderQuantity: number;
  monthlyCapacityUnits: number;
  estimatedLeadDays: number;
  verificationStatus: "DEMO_SAMPLE" | "PENDING_REVIEW" | "VERIFIED";
  isDemo: boolean;
  _count?: {
    products: number;
    portfolioItems: number;
  };
}

export function VerificationBadge({
  status,
  isDemo,
}: {
  status: "DEMO_SAMPLE" | "PENDING_REVIEW" | "VERIFIED";
  isDemo: boolean;
}) {
  if (status === "VERIFIED" && !isDemo) {
    return (
      <Badge variant="verified">
        <ShieldCheck className="h-3 w-3" />
        Field Verified Workshop
      </Badge>
    );
  }
  if (status === "PENDING_REVIEW") {
    return (
      <Badge variant="gold">
        <Clock className="h-3 w-3" />
        Verification Pending
      </Badge>
    );
  }
  return (
    <Badge variant="demo">
      <FlaskConical className="h-3 w-3" />
      Sample Workshop Profile
    </Badge>
  );
}

export function ArtisanCard({ artisan }: { artisan: ArtisanCardData }) {
  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(22,61,48,0.12)] flex flex-col border-[#DFD5BE]">
      <div className="relative h-56 overflow-hidden bg-[#163D30]">
        <Image
          src={artisan.coverImageUrl}
          alt={`Illustrative ${artisan.craftSpecialization} photograph`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F2B22]/85 via-[#0F2B22]/20 to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <VerificationBadge status={artisan.verificationStatus} isDemo={artisan.isDemo} />
        </div>
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-[#FAF7EF]">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#E6D5AD] font-medium">
              {artisan.district}, Uttar Pradesh
            </p>
            <h3 className="font-editorial text-2xl font-semibold leading-tight text-[#FAF7EF]">
              {artisan.displayName}
            </h3>
          </div>
          <span className="shrink-0 rounded-md bg-[#163D30]/90 px-2.5 py-1 text-[11px] font-medium text-[#E6D5AD] border border-[#C59B45]/45">
            {artisan.experienceYears} yrs
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6D4F12]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#C59B45]" />
            {artisan.craftSpecialization}
          </span>
          {artisan._count && (
            <span className="text-[#52615B]">
              {artisan._count.products} piece{artisan._count.products === 1 ? "" : "s"}
            </span>
          )}
        </div>

        <p className="text-sm text-[#52615B] line-clamp-3 leading-relaxed">{artisan.bio}</p>

        <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 text-center">
          <div>
            <p className="text-[11px] text-[#52615B]">Min Order</p>
            <p className="text-sm font-semibold text-[#163D30]">{artisan.minOrderQuantity} units</p>
          </div>
          <div className="border-x border-[#DFD5BE]">
            <p className="text-[11px] text-[#52615B]">Capacity/mo</p>
            <p className="text-sm font-semibold text-[#163D30]">
              {artisan.monthlyCapacityUnits}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#52615B]">Lead Time</p>
            <p className="text-sm font-semibold text-[#163D30]">{artisan.estimatedLeadDays}d</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {artisan.acceptsCustomOrders && (
            <Badge variant="heritage">
              <Sparkles className="h-3 w-3 text-[#C59B45]" />
              Custom Craft
            </Badge>
          )}
          {artisan.acceptsBulkOrders && (
            <Badge variant="outline">
              <PackageCheck className="h-3 w-3 text-[#163D30]" />
              Wholesale Ready
            </Badge>
          )}
        </div>

        <div className="mt-auto pt-2 flex items-center gap-2">
          <Button className="flex-1" size="sm" asChild>
            <Link href={`/artisans/${artisan.slug}`}>Explore Workshop</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/commission?artisan=${artisan.slug}`}>Commission</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
