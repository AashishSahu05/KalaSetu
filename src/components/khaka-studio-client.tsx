"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Compass,
  Download,
  Grid3X3,
  Layers,
  Sparkles,
  Wand2,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import {
  generateKhakaBlueprint,
  type KhakaSymmetryType,
} from "@/lib/khaka-engine";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export interface KhakaRecord {
  id: string;
  designCode: string;
  title: string;
  craftTradition: string;
  district: string;
  motifTheme: string;
  symmetryType: string;
  repeatInches: number;
  primaryColor: string;
  accentColor: string;
  loomOrToolSpec: string;
  notes: string | null;
  svgBlueprint: string;
  aiAdvice: string | null;
  aiSourceStatus: string;
  isDemo: boolean;
  createdAt: string;
  artisan?: {
    id: string;
    slug: string;
    displayName: string;
    district: string;
    verificationStatus: string;
    isDemo: boolean;
  } | null;
}

export interface KhakaArtisanOption {
  id: string;
  slug: string;
  displayName: string;
  craftSpecialization: string;
  district: string;
}

const UP_CRAFT_PRESETS = [
  { craft: "Banarasi Silk & Zari Brocade", district: "Varanasi" },
  { craft: "Lucknowi Chikankari Embroidery", district: "Lucknow" },
  { craft: "Moradabad Engraved Brassware", district: "Moradabad" },
  { craft: "Bhadohi Hand-Knotted Carpets", district: "Bhadohi" },
  { craft: "Khurja Glazed Pottery", district: "Bulandshahr" },
  { craft: "Saharanpur Wood Carving", district: "Saharanpur" },
];

const SYMMETRY_OPTIONS: Array<{ value: KhakaSymmetryType; label: string }> = [
  { value: "jangla-repeat", label: "Jangla Flowing Trellis" },
  { value: "paisley-buti", label: "Kairi / Paisley Buti Repeat" },
  { value: "medallion-sym", label: "Central Medallion + Corner Spandrels" },
  { value: "jaali-lattice", label: "Architectural Jaali Lattice" },
  { value: "floral-vine", label: "Bel-Buta Floral Vine" },
];

const PALETTE_PRESETS = [
  { name: "Heritage Green & Zari Gold", primary: "#163D30", accent: "#C59B45" },
  { name: "Kashi Crimson & Antique Zari", primary: "#7A1F2B", accent: "#D4A44A" },
  { name: "Awadh Indigo & Chalk White", primary: "#1E3A5F", accent: "#8FA8BE" },
  { name: "Moradabad Charcoal & Brass", primary: "#262626", accent: "#C6922E" },
];

export function KhakaStudioClient({
  initialDesigns,
  artisans,
  initialCraft = "",
}: {
  initialDesigns: KhakaRecord[];
  artisans: KhakaArtisanOption[];
  initialCraft?: string;
}) {
  const matchedPreset =
    UP_CRAFT_PRESETS.find((p) =>
      p.craft.toLowerCase().includes(initialCraft.toLowerCase())
    ) || UP_CRAFT_PRESETS[0];

  const [title, setTitle] = useState("Kadhua Shikargah Pallu Graph");
  const [craftTradition, setCraftTradition] = useState(matchedPreset.craft);
  const [district, setDistrict] = useState(matchedPreset.district);
  const [motifTheme, setMotifTheme] = useState("Lotus Vine & Peacock Kairi");
  const [symmetryType, setSymmetryType] = useState<KhakaSymmetryType>("jangla-repeat");
  const [repeatInches, setRepeatInches] = useState(4);
  const [primaryColor, setPrimaryColor] = useState("#163D30");
  const [accentColor, setAccentColor] = useState("#C59B45");
  const [artisanId, setArtisanId] = useState(artisans[0]?.id || "");
  const [notes, setNotes] = useState("");
  const [enrichWithAi, setEnrichWithAi] = useState(true);

  const [designs, setDesigns] = useState<KhakaRecord[]>(initialDesigns);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const liveBlueprint = useMemo(
    () =>
      generateKhakaBlueprint({
        title: title || "Custom Khaka Sheet",
        craftTradition,
        district,
        motifTheme: motifTheme || "Traditional Motif",
        symmetryType,
        repeatInches,
        primaryColor,
        accentColor,
      }),
    [title, craftTradition, district, motifTheme, symmetryType, repeatInches, primaryColor, accentColor]
  );

  function handleCraftChange(nextCraft: string) {
    setCraftTradition(nextCraft);
    const preset = UP_CRAFT_PRESETS.find((p) => p.craft === nextCraft);
    if (preset) setDistrict(preset.district);
  }

  function downloadSvg(svgString: string, filename: string) {
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSaveKhaka(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/khaka", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          craftTradition,
          district,
          motifTheme,
          symmetryType,
          repeatInches,
          primaryColor,
          accentColor,
          artisanId: artisanId || undefined,
          notes: notes || undefined,
          enrichWithAi,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to save Khaka blueprint.");
      } else {
        setDesigns((prev) => [data.design, ...prev]);
        setStatusMsg(
          `Saved Khaka blueprint ${data.design.designCode} (${
            data.design.aiSourceStatus === "LIVE_MACRO_AI"
              ? "enriched via live Macro AI Craft Advisor"
              : "local vector khaka engine"
          }).`
        );
      }
    } catch {
      setErrorMsg("Network error while saving Khaka blueprint.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Controls */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#163D30]">
              <Wand2 className="h-5 w-5 text-[#C59B45]" />
              Configure Khaka &amp; Motif Grid
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveKhaka} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#52615B] mb-1">
                  Blueprint Title
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Kadhua Jangla Pallu Khaka"
                  required
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#52615B] mb-1">
                    UP Craft Tradition
                  </label>
                  <select
                    value={craftTradition}
                    onChange={(e) => handleCraftChange(e.target.value)}
                    className="h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm text-[#163D30]"
                  >
                    {UP_CRAFT_PRESETS.map((p) => (
                      <option key={p.craft} value={p.craft}>
                        {p.craft}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#52615B] mb-1">
                    Cluster District
                  </label>
                  <Input
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#52615B] mb-1">
                  Motif Theme
                </label>
                <Input
                  value={motifTheme}
                  onChange={(e) => setMotifTheme(e.target.value)}
                  placeholder="e.g. Floral Kairi with Peacock Spandrel"
                  required
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#52615B] mb-1">
                    Symmetry &amp; Layout
                  </label>
                  <select
                    value={symmetryType}
                    onChange={(e) => setSymmetryType(e.target.value as KhakaSymmetryType)}
                    className="h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm text-[#163D30]"
                  >
                    {SYMMETRY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#52615B] mb-1">
                    Repeat Scale (Inches)
                  </label>
                  <select
                    value={repeatInches}
                    onChange={(e) => setRepeatInches(Number(e.target.value))}
                    className="h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm text-[#163D30]"
                  >
                    <option value={2}>2&quot; Dense Micro-Repeat</option>
                    <option value={4}>4&quot; Standard Workshop Grid</option>
                    <option value={6}>6&quot; Broad Architectural Field</option>
                    <option value={8}>8&quot; Statement Medallion</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#52615B] mb-1.5">
                  Dye / Thread / Patina Palette
                </label>
                <div className="flex flex-wrap gap-2">
                  {PALETTE_PRESETS.map((pal) => {
                    const active = primaryColor === pal.primary && accentColor === pal.accent;
                    return (
                      <button
                        key={pal.name}
                        type="button"
                        onClick={() => {
                          setPrimaryColor(pal.primary);
                          setAccentColor(pal.accent);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                          active
                            ? "border-[#163D30] bg-[#163D30] text-[#FAF7EF]"
                            : "border-[#DFD5BE] bg-[#FAF7EF] text-[#163D30]"
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-white/60"
                          style={{ backgroundColor: pal.primary }}
                        />
                        <span
                          className="h-3 w-3 rounded-full border border-white/60"
                          style={{ backgroundColor: pal.accent }}
                        />
                        <span>{pal.name.split(" ")[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#52615B] mb-1">
                  Link Workshop / Master Artisan (Optional)
                </label>
                <select
                  value={artisanId}
                  onChange={(e) => setArtisanId(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm text-[#163D30]"
                >
                  <option value="">General Reference Sheet (Unassigned)</option>
                  {artisans.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.displayName} — {a.district}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#52615B] mb-1">
                  Workshop Notes / Border Instructions
                </label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Optional selvedge guard, dye lot, or engraving depth notes..."
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 text-xs text-[#1A2420] cursor-pointer">
                <input
                  type="checkbox"
                  checked={enrichWithAi}
                  onChange={(e) => setEnrichWithAi(e.target.checked)}
                  className="mt-0.5 accent-[#163D30]"
                />
                <span>
                  <strong className="text-[#163D30]">
                    Enrich with Macro AI Craft Advisor (Port 8008 RAG)
                  </strong>
                  <span className="block text-[#52615B] mt-0.5">
                    Fetches craft-specific transfer &amp; material prep notes from your local FastAPI
                    service when running (zero paid external VLM credits spent).
                  </span>
                </span>
              </label>

              {statusMsg && (
                <p className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{statusMsg}</span>
                </p>
              )}
              {errorMsg && (
                <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900">
                  {errorMsg}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={saving}>
                <Sparkles className="h-4 w-4" />
                {saving ? "Saving Khaka Blueprint..." : "Save Khaka Blueprint"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right Live Vector Khaka Canvas */}
        <div className="lg:col-span-7 space-y-5">
          <Card className="overflow-hidden">
            <CardHeader className="bg-[#163D30] text-[#FAF7EF] flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-[#FAF7EF] flex items-center gap-2 text-lg">
                  <Grid3X3 className="h-5 w-5 text-[#C59B45]" />
                  Live Vector Khaka Sheet (SVG)
                </CardTitle>
                <p className="text-xs text-[#E6D5AD] mt-0.5">
                  Algorithmic repeat graph calibrated for human master-artisan review
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="gold"
                onClick={() =>
                  downloadSvg(
                    liveBlueprint.svgBlueprint,
                    `khaka-${symmetryType}-${repeatInches}in.svg`
                  )
                }
              >
                <Download className="h-3.5 w-3.5" />
                Export SVG
              </Button>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-3 flex items-center justify-center">
                <img
                  src={`data:image/svg+xml;utf8,${encodeURIComponent(liveBlueprint.svgBlueprint)}`}
                  alt={`${title} vector khaka blueprint`}
                  className="w-full max-w-[540px] h-auto rounded-lg"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-3.5">
                  <p className="font-semibold text-[#163D30] flex items-center gap-1.5 mb-1">
                    <Layers className="h-3.5 w-3.5 text-[#C59B45]" />
                    Workshop Tooling / Transfer Spec
                  </p>
                  <p className="text-[#52615B] leading-relaxed">{liveBlueprint.loomOrToolSpec}</p>
                </div>
                <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-3.5">
                  <p className="font-semibold text-[#163D30] flex items-center gap-1.5 mb-1">
                    <Compass className="h-3.5 w-3.5 text-[#C59B45]" />
                    Density &amp; Sampling Estimate
                  </p>
                  <p className="text-[#52615B] leading-relaxed">
                    {liveBlueprint.stitchOrPickGuidance}
                  </p>
                  <p className="mt-1.5 font-medium text-[#163D30]">
                    Est. Khaka Graph / Sampling: ~{liveBlueprint.estimatedSamplingHours} workshop
                    hours
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DFD5BE]">
                <p className="text-xs text-[#52615B]">
                  Need an artisan to execute this motif pattern? Send specs to Custom Commission.
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={`/commission?craft=${encodeURIComponent(craftTradition)}&motif=${encodeURIComponent(motifTheme)}`}
                  >
                    Commission This Khaka
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Saved Blueprints Library */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#163D30]">
              Saved Khaka Blueprint Library ({designs.length})
            </h2>
            <p className="text-sm text-[#52615B]">
              Persisted in PostgreSQL for workshop sampling, buyer approvals, and B2B custom specs.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {designs.map((d) => (
            <Card key={d.id} className="overflow-hidden flex flex-col">
              <div className="bg-[#FAF7EF] p-3 border-b border-[#DFD5BE]">
                <img
                  src={`data:image/svg+xml;utf8,${encodeURIComponent(d.svgBlueprint)}`}
                  alt={d.title}
                  className="w-full h-auto rounded-md"
                />
              </div>
              <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-mono text-[#6D4F12] bg-[#F1EAD8] px-2 py-0.5 rounded">
                      {d.designCode}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {d.isDemo && <Badge variant="demo">Sample Blueprint</Badge>}
                      <Badge variant="outline">
                        {d.aiSourceStatus === "LIVE_MACRO_AI"
                          ? "Macro AI"
                          : "Local Vector"}
                      </Badge>
                    </div>
                  </div>
                  <h3 className="font-editorial text-lg font-bold text-[#163D30] leading-snug">
                    {d.title}
                  </h3>
                  <p className="text-xs text-[#52615B]">
                    {d.craftTradition} · {d.district} · {d.repeatInches}&quot; repeat
                  </p>
                  {d.aiAdvice && (
                    <p className="text-xs text-[#1A2420] bg-[#FAF7EF] border border-[#DFD5BE] rounded-lg p-2.5 line-clamp-3">
                      {d.aiAdvice}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#DFD5BE]">
                  <button
                    type="button"
                    onClick={() => downloadSvg(d.svgBlueprint, `${d.designCode}.svg`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#163D30] hover:underline cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    SVG Sheet
                  </button>
                  <Link
                    href={`/commission?craft=${encodeURIComponent(d.craftTradition)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D4F12] hover:underline"
                  >
                    Commission
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
