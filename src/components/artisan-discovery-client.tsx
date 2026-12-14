"use client";

import React, { useState, useMemo } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ArtisanCard, ArtisanCardData } from "./artisan-card";
import { UP_CRAFT_CLUSTERS, UP_DISTRICTS } from "@/lib/craft-catalog";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

export function ArtisanDiscoveryClient({
  initialArtisans,
  initialCraft = "",
  initialDistrict = "",
}: {
  initialArtisans: ArtisanCardData[];
  initialCraft?: string;
  initialDistrict?: string;
}) {
  const [query, setQuery] = useState("");
  const [craft, setCraft] = useState(initialCraft);
  const [district, setDistrict] = useState(initialDistrict);
  const [customOnly, setCustomOnly] = useState(false);
  const [bulkOnly, setBulkOnly] = useState(false);
  const [minCapacity, setMinCapacity] = useState(0);
  const [verification, setVerification] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialArtisans.filter((a) => {
      if (q) {
        const hay = `${a.displayName} ${a.craftSpecialization} ${a.district} ${a.bio}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (craft && !a.craftSpecialization.toLowerCase().includes(craft.toLowerCase())) {
        return false;
      }
      if (district && !a.district.toLowerCase().includes(district.toLowerCase())) {
        return false;
      }
      if (customOnly && !a.acceptsCustomOrders) return false;
      if (bulkOnly && !a.acceptsBulkOrders) return false;
      if (minCapacity > 0 && a.monthlyCapacityUnits < minCapacity) return false;
      if (verification && a.verificationStatus !== verification) return false;
      return true;
    });
  }, [
    initialArtisans,
    query,
    craft,
    district,
    customOnly,
    bulkOnly,
    minCapacity,
    verification,
  ]);

  function resetFilters() {
    setQuery("");
    setCraft("");
    setDistrict("");
    setCustomOnly(false);
    setBulkOnly(false);
    setMinCapacity(0);
    setVerification("");
  }

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="rounded-xl border border-[#DFD5BE] bg-[#FFFDF8] p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#163D30]">
            <SlidersHorizontal className="h-4 w-4 text-[#C59B45]" />
            Filter Artisan Workshops
          </span>
          {(query || craft || district || customOnly || bulkOnly || minCapacity > 0 || verification) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6D4F12] hover:underline cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="h-4 w-4 text-[#7A8781] absolute left-3 top-3" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search artisan, craft, or product type..."
              className="pl-9"
            />
          </div>

          <select
            value={craft}
            onChange={(e) => setCraft(e.target.value)}
            className="h-10 rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm text-[#1A2420] focus:outline-none focus:ring-2 focus:ring-[#C59B45]"
          >
            <option value="">All Craft Specializations</option>
            {UP_CRAFT_CLUSTERS.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="h-10 rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm text-[#1A2420] focus:outline-none focus:ring-2 focus:ring-[#C59B45]"
          >
            <option value="">All UP Districts</option>
            {UP_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={verification}
            onChange={(e) => setVerification(e.target.value)}
            className="h-10 rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm text-[#1A2420] focus:outline-none focus:ring-2 focus:ring-[#C59B45]"
          >
            <option value="">All Verification States</option>
            <option value="VERIFIED">Field Verified Only</option>
            <option value="PENDING_REVIEW">Verification Pending</option>
            <option value="DEMO_SAMPLE">Sample Demonstration Profiles</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#1A2420]">
            <input
              type="checkbox"
              checked={customOnly}
              onChange={(e) => setCustomOnly(e.target.checked)}
              className="rounded border-[#DFD5BE] accent-[#163D30]"
            />
            Accepts Custom Commissions
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#1A2420]">
            <input
              type="checkbox"
              checked={bulkOnly}
              onChange={(e) => setBulkOnly(e.target.checked)}
              className="rounded border-[#DFD5BE] accent-[#163D30]"
            />
            B2B Bulk Capable
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#52615B]">Min. Monthly Capacity:</span>
            <select
              value={minCapacity}
              onChange={(e) => setMinCapacity(Number(e.target.value))}
              className="h-8 rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-2 text-xs text-[#1A2420]"
            >
              <option value={0}>Any capacity</option>
              <option value={25}>25+ units/mo</option>
              <option value={100}>100+ units/mo</option>
              <option value={300}>300+ units/mo</option>
            </select>
          </div>
          <Badge variant="heritage" className="ml-auto">
            {filtered.length} workshop{filtered.length === 1 ? "" : "s"} found
          </Badge>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DFD5BE] bg-[#FFFDF8] p-12 text-center space-y-3">
          <p className="font-editorial text-2xl text-[#163D30]">
            No workshops match those filters yet
          </p>
          <p className="text-sm text-[#52615B] max-w-md mx-auto">
            Adjust your district, capacity, or verification filters—or submit an open Custom
            Commission or Bulk RFQ to reach matching craft clusters.
          </p>
          <Button variant="outline" onClick={resetFilters}>
            Reset All Filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((artisan) => (
            <ArtisanCard key={artisan.id} artisan={artisan} />
          ))}
        </div>
      )}
    </div>
  );
}
