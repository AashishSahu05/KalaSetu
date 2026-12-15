"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Upload, CheckCircle2, ArrowRight, ArrowLeft } from "lucide-react";
import { UP_CRAFT_CLUSTERS, UP_DISTRICTS } from "@/lib/craft-catalog";
import { formatInr } from "@/lib/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent } from "./ui/card";

interface ArtisanOption {
  id: string;
  slug: string;
  displayName: string;
  craftSpecialization: string;
  district: string;
  monthlyCapacityUnits: number;
}

const STEPS = [
  { id: 1, title: "Organization & Craft" },
  { id: 2, title: "Batch Specs & Materials" },
  { id: 3, title: "Volume, Budget & Delivery" },
];

export function RfqForm({
  artisans,
  preselectedArtisanSlug,
  isAuthenticated,
  defaultOrganization,
}: {
  artisans: ArtisanOption[];
  preselectedArtisanSlug?: string;
  isAuthenticated: boolean;
  defaultOrganization?: string | null;
}) {
  const router = useRouter();
  const initialArtisan = artisans.find((a) => a.slug === preselectedArtisanSlug);

  const [step, setStep] = useState(1);
  const [artisanId, setArtisanId] = useState(initialArtisan?.id || "");
  const [organizationName, setOrganizationName] = useState(defaultOrganization || "");
  const [title, setTitle] = useState("");
  const [craftCategory, setCraftCategory] = useState(
    initialArtisan?.craftSpecialization || UP_CRAFT_CLUSTERS[2].name
  );
  const [districtPreference, setDistrictPreference] = useState(
    initialArtisan?.district || ""
  );
  const [description, setDescription] = useState("");
  const [materialPreferences, setMaterialPreferences] = useState("");
  const [quantity, setQuantity] = useState(50);
  const [targetBudgetInr, setTargetBudgetInr] = useState(125000);
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [referenceImageUrls, setReferenceImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Image upload failed.");
        return;
      }
      setReferenceImageUrls((prev) => [...prev, data.url!]);
    } finally {
      setUploading(false);
    }
  }

  function nextStep() {
    setError(null);
    if (step === 1 && (organizationName.trim().length < 2 || title.trim().length < 4)) {
      setError("Please enter your organization name and RFQ title.");
      return;
    }
    if (step === 2 && (description.trim().length < 10 || materialPreferences.trim().length < 2)) {
      setError("Please provide batch specifications and material preferences.");
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/rfqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artisanId: artisanId || null,
          organizationName,
          title,
          craftCategory,
          districtPreference: districtPreference || null,
          description,
          materialPreferences,
          quantity,
          targetBudgetInr,
          deliveryLocation,
          deadlineDate: deadlineDate || null,
          referenceImageUrls,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to submit RFQ.");
        return;
      }
      router.push("/dashboard/wholesaler");
      router.refresh();
    } catch {
      setError("Network error while submitting RFQ.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-6 sm:p-8 space-y-6">
        {!isAuthenticated && (
          <div className="rounded-lg border border-[#C59B45] bg-[#F1EAD8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-[#163D30]">
              Sign in as a Wholesaler or Buyer to publish bulk RFQs and allocate orders across
              artisan workshops.
            </p>
            <Button size="sm" asChild>
              <Link href="/auth">Sign In / Demo Wholesaler</Link>
            </Button>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => s.id < step && setStep(s.id)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                step === s.id
                  ? "border-[#163D30] bg-[#163D30] text-[#FAF7EF]"
                  : s.id < step
                    ? "border-[#C59B45] bg-[#F1EAD8] text-[#163D30] cursor-pointer"
                    : "border-[#DFD5BE] bg-[#FAF7EF] text-[#52615B]"
              }`}
            >
              <span className="text-[11px] uppercase tracking-wider opacity-80">
                Step 0{s.id}
              </span>
              <p className="text-xs sm:text-sm font-semibold">{s.title}</p>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Organization / Hospitality / Brand Name
                  </label>
                  <Input
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="e.g. Awadh Heritage Hotels Pvt Ltd"
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">RFQ Title</label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. 120 Engraved Brass Amenities Trays"
                    className="mt-1"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Direct Workshop (Optional — or allocate multi-artisan later)
                  </label>
                  <select
                    value={artisanId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setArtisanId(id);
                      const found = artisans.find((a) => a.id === id);
                      if (found) {
                        setCraftCategory(found.craftSpecialization);
                        setDistrictPreference(found.district);
                      }
                    }}
                    className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm"
                  >
                    <option value="">Open to matching capacity workshops</option>
                    {artisans.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.displayName} ({a.monthlyCapacityUnits}/mo cap · {a.district})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">Craft Category</label>
                  <select
                    value={craftCategory}
                    onChange={(e) => setCraftCategory(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm"
                  >
                    {UP_CRAFT_CLUSTERS.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#163D30]">
                  Batch Specifications, Branding &amp; Packaging Requirements
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Include unit sizing, quality tolerances, engraving/stamping, and packaging expectations..."
                  className="mt-1"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Material &amp; Finish Preferences
                  </label>
                  <Input
                    value={materialPreferences}
                    onChange={(e) => setMaterialPreferences(e.target.value)}
                    placeholder="e.g. Heavy-gauge solid brass, antique matte finish"
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Preferred District (Optional)
                  </label>
                  <select
                    value={districtPreference}
                    onChange={(e) => setDistrictPreference(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm"
                  >
                    <option value="">Any UP District</option>
                    {UP_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-lg border border-dashed border-[#C59B45]/60 bg-[#FAF7EF] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#163D30]">
                    Reference Tech-Pack / Inspiration Image (Optional)
                  </p>
                  <label className="inline-flex items-center gap-1.5 rounded-md border border-[#163D30]/30 bg-[#FFFDF8] px-3 py-1.5 text-xs font-medium text-[#163D30] hover:bg-[#F1EAD8] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload Reference"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={!isAuthenticated || uploading}
                    />
                  </label>
                </div>
                {referenceImageUrls.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {referenceImageUrls.map((url) => (
                      <div key={url} className="relative">
                        <img
                          src={url}
                          alt="Uploaded RFQ reference"
                          className="h-16 w-16 rounded-md border border-[#DFD5BE] object-cover"
                        />
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 absolute -top-1.5 -right-1.5 bg-white rounded-full" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">Quantity (min 5)</label>
                  <Input
                    type="number"
                    min={5}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Target Budget (INR)
                  </label>
                  <Input
                    type="number"
                    min={1000}
                    value={targetBudgetInr}
                    onChange={(e) => setTargetBudgetInr(Number(e.target.value))}
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">Delivery City</label>
                  <Input
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                    placeholder="e.g. Lucknow, UP"
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">Deadline</label>
                  <Input
                    type="date"
                    value={deadlineDate}
                    onChange={(e) => setDeadlineDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 text-xs space-y-1.5">
                <p className="font-semibold text-[#163D30]">RFQ Summary</p>
                <p>
                  <strong>Organization:</strong> {organizationName}
                </p>
                <p>
                  <strong>Requirement:</strong> {title} ({craftCategory})
                </p>
                <p>
                  <strong>Batch:</strong> {quantity} units · Target {formatInr(targetBudgetInr)} ·{" "}
                  Delivery to {deliveryLocation || "TBD"}
                </p>
              </div>
            </div>
          )}

          {error && <p className="text-sm font-medium text-[#8B261D]">{error}</p>}

          <div className="flex items-center justify-between pt-2 border-t border-[#DFD5BE]">
            {step > 1 ? (
              <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            ) : (
              <span className="text-xs text-[#52615B]">Step {step} of 3</span>
            )}

            {step < 3 ? (
              <Button type="button" onClick={nextStep}>
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" size="lg" disabled={submitting}>
                <Building2 className="h-4 w-4" />
                {submitting ? "Publishing RFQ..." : "Submit Bulk RFQ"}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
