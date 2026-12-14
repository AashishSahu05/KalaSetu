import React from "react";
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
        Field Verified Artisan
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
      Sample Demonstration Profile
    </Badge>
  );
}

export function ArtisanCard({ artisan }: { artisan: ArtisanCardData }) {
  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(22,61,48,0.09)] flex flex-col">
      <div className="relative h-48 overflow-hidden bg-[#163D30]">
        <img
          src={artisan.coverImageUrl}
          alt={`${artisan.craftSpecialization} illustrative motif`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <VerificationBadge status={artisan.verificationStatus} isDemo={artisan.isDemo} />
        </div>
        <div className="absolute bottom-3 right-3 rounded-md bg-[#163D30]/90 px-2.5 py-1 text-[11px] font-medium text-[#FAF7EF] backdrop-blur-sm border border-[#C59B45]/40">
          {artisan.experienceYears} yrs craft lineage
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <img
            src={artisan.avatarUrl}
            alt={artisan.displayName}
            className="h-12 w-12 rounded-full border-2 border-[#C59B45]/70 object-cover shrink-0 bg-[#163D30]"
          />
          <div className="min-w-0">
            <h3 className="font-editorial text-xl font-semibold text-[#163D30] leading-snug truncate">
              {artisan.displayName}
            </h3>
            <p className="text-xs font-medium text-[#6D4F12] flex items-center gap-1 mt-0.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C59B45]" />
              {artisan.district} · {artisan.craftSpecialization}
            </p>
          </div>
        </div>

        <p className="text-sm text-[#52615B] line-clamp-3">{artisan.bio}</p>

        <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 text-center">
          <div>
            <p className="text-[11px] text-[#52615B]">MOQ</p>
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
              Custom Commissions
            </Badge>
          )}
          {artisan.acceptsBulkOrders && (
            <Badge variant="outline">
              <PackageCheck className="h-3 w-3 text-[#163D30]" />
              B2B Bulk Ready
            </Badge>
          )}
        </div>

        <div className="mt-auto pt-2 flex items-center gap-2">
          <Button className="flex-1" size="sm" asChild>
            <Link href={`/artisans/${artisan.slug}`}>View Workshop</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/commission?artisan=${artisan.slug}`}>Commission</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
