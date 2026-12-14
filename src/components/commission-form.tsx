"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, CheckCircle2, Hammer } from "lucide-react";
import { UP_CRAFT_CLUSTERS, UP_DISTRICTS } from "@/lib/craft-catalog";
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

  return (
    <Card>
      <CardContent className="p-6 sm:p-8">
        {!isAuthenticated && (
          <div className="mb-6 rounded-lg border border-[#C59B45] bg-[#F1EAD8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-[#163D30]">
              Sign in as a Buyer (or use the demo buyer account) to submit and track your custom
              commission in PostgreSQL.
            </p>
            <Button size="sm" asChild>
              <Link href="/auth">Sign In / Demo Buyer</Link>
            </Button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#163D30]">
                Target Artisan Workshop (Optional)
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
                <option value="">Open to matching Uttar Pradesh artisans</option>
                {artisans.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.displayName} — {a.district} ({a.craftSpecialization})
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#163D30]">Commission Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Custom Heritage Green Banarasi Wall Panel"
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

          <div>
            <label className="text-xs font-semibold text-[#163D30]">
              Requirement Description &amp; Craft Details
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe motifs, color palette, finish, personalization, and usage..."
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
                placeholder="e.g. Katan Mulberry Silk, Tested Zari, Seasoned Sheesham"
                className="mt-1"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#163D30]">
                Dimensions / Technical Specs
              </label>
              <Input
                value={dimensionsOrSpecs}
                onChange={(e) => setDimensionsOrSpecs(e.target.value)}
                placeholder="e.g. 24 x 48 inches, matte finish"
                className="mt-1"
              />
            </div>
          </div>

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

          <div className="rounded-lg border border-dashed border-[#C59B45]/60 bg-[#FAF7EF] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#163D30]">
                  Reference Design Images (Optional)
                </p>
                <p className="text-xs text-[#52615B]">
                  Upload sketches, motif inspiration, or room photos (PNG/JPG/WEBP, max 5 MB).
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

          {error && <p className="text-sm font-medium text-[#8B261D]">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs text-[#52615B]">
              After submission, artisans respond with itemized quotations including agreed
              raw-material advance % and milestone schedule.
            </p>
            <Button type="submit" size="lg" disabled={submitting}>
              <Hammer className="h-4 w-4" />
              {submitting ? "Submitting Commission..." : "Submit Custom Commission"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
