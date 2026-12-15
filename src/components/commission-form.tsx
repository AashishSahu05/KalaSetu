"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, CheckCircle2, Hammer, ArrowRight, ArrowLeft } from "lucide-react";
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
}

const STEPS = [
  { id: 1, title: "Craft & Workshop" },
  { id: 2, title: "Design & Materials" },
  { id: 3, title: "Quantity & Timeline" },
];

export function CommissionForm({
  artisans,
  preselectedArtisanSlug,
  isAuthenticated,
}: {
  artisans: ArtisanOption[];
  preselectedArtisanSlug?: string;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const initialArtisan = artisans.find((a) => a.slug === preselectedArtisanSlug);

  const [step, setStep] = useState(1);
  const [artisanId, setArtisanId] = useState(initialArtisan?.id || "");
  const [title, setTitle] = useState("");
  const [craftType, setCraftType] = useState(
    initialArtisan?.craftSpecialization || UP_CRAFT_CLUSTERS[0].name
  );
  const [districtPreference, setDistrictPreference] = useState(
    initialArtisan?.district || ""
  );
  const [description, setDescription] = useState("");
  const [materialPreferences, setMaterialPreferences] = useState("");
  const [dimensionsOrSpecs, setDimensionsOrSpecs] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [budgetInr, setBudgetInr] = useState(15000);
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
    } catch {
      setError("Failed to upload reference image.");
    } finally {
      setUploading(false);
    }
  }

  function nextStep() {
    setError(null);
    if (step === 1 && title.trim().length < 4) {
      setError("Please enter a descriptive commission title (at least 4 characters).");
      return;
    }
    if (step === 2 && (description.trim().length < 10 || materialPreferences.trim().length < 2)) {
      setError("Please describe your design requirements and preferred materials.");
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
      const res = await fetch("/api/custom-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artisanId: artisanId || null,
          title,
          craftType,
          districtPreference: districtPreference || null,
          description,
          materialPreferences,
          dimensionsOrSpecs: dimensionsOrSpecs || null,
          quantity,
          budgetInr,
          deadlineDate: deadlineDate || null,
          referenceImageUrls,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to submit commission request.");
        return;
      }
      router.push("/dashboard/buyer");
      router.refresh();
    } catch {
      setError("Network error while submitting custom commission.");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedWorkshop = artisans.find((a) => a.id === artisanId);

  return (
    <Card>
      <CardContent className="p-6 sm:p-8 space-y-6">
        {!isAuthenticated && (
          <div className="rounded-lg border border-[#C59B45] bg-[#F1EAD8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-[#163D30]">
              Sign in as a Customer or Wholesaler to submit your commission brief and receive
              workshop quotations.
            </p>
            <Button size="sm" asChild>
              <Link href="/auth">Sign In / Demo Account</Link>
            </Button>
          </div>
        )}

        {/* Guided 3-Step Indicator */}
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
              <div>
                <label className="text-xs font-semibold text-[#163D30]">
                  What would you like crafted? (Commission Title)
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Custom Heritage Green Banarasi Silk Table Runners"
                  className="mt-1"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Select Artisan Workshop (Optional)
                  </label>
                  <select
                    value={artisanId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setArtisanId(id);
                      const found = artisans.find((a) => a.id === id);
                      if (found) {
                        setCraftType(found.craftSpecialization);
                        setDistrictPreference(found.district);
                      }
                    }}
                    className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm"
                  >
                    <option value="">Open to matching Uttar Pradesh workshops</option>
                    {artisans.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.displayName} — {a.district}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#163D30]">Craft Tradition</label>
                  <select
                    value={craftType}
                    onChange={(e) => setCraftType(e.target.value)}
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
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#163D30]">
                  Requirement Description &amp; Motif Vision
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe motifs, color palette, finish, personalization, and how the craft will be used..."
                  className="mt-1"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Material Preferences
                  </label>
                  <Input
                    value={materialPreferences}
                    onChange={(e) => setMaterialPreferences(e.target.value)}
                    placeholder="e.g. Katan Mulberry Silk, Solid Brass, Seasoned Sheesham"
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Dimensions / Finish Specs
                  </label>
                  <Input
                    value={dimensionsOrSpecs}
                    onChange={(e) => setDimensionsOrSpecs(e.target.value)}
                    placeholder="e.g. 24 x 48 inches, matte antique finish"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-dashed border-[#C59B45]/60 bg-[#FAF7EF] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#163D30]">
                      Reference Design Images (Optional)
                    </p>
                    <p className="text-xs text-[#52615B]">
                      Upload sketches, motif inspiration, or room photos (PNG/JPG/WEBP).
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-md border border-[#163D30]/30 bg-[#FFFDF8] px-3 py-1.5 text-xs font-medium text-[#163D30] hover:bg-[#F1EAD8] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload Image"}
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
                          alt="Uploaded reference"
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
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">Quantity</label>
                  <Input
                    type="number"
                    min={1}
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
                    min={500}
                    value={budgetInr}
                    onChange={(e) => setBudgetInr(Number(e.target.value))}
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">Target Deadline</label>
                  <Input
                    type="date"
                    value={deadlineDate}
                    onChange={(e) => setDeadlineDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-2 text-xs">
                <p className="font-semibold text-[#163D30]">Commission Summary</p>
                <p>
                  <strong>Title:</strong> {title}
                </p>
                <p>
                  <strong>Workshop:</strong>{" "}
                  {selectedWorkshop
                    ? `${selectedWorkshop.displayName} (${selectedWorkshop.district})`
                    : `Open to matching ${craftType} workshops`}
                </p>
                <p>
                  <strong>Materials:</strong> {materialPreferences}
                </p>
                <p>
                  <strong>Quantity &amp; Budget:</strong> {quantity} unit(s) · Target{" "}
                  {formatInr(budgetInr)}
                </p>
              </div>
            </div>
          )}

          {error && <p className="text-sm font-medium text-[#8B261D]">{error}</p>}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#DFD5BE]">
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
                <Hammer className="h-4 w-4" />
                {submitting ? "Submitting Commission..." : "Submit Commission Brief"}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
