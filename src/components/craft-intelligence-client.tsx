"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Activity,
  ShieldAlert,
  Eye,
  Image as ImageIcon,
} from "lucide-react";
import { UP_CRAFT_CLUSTERS, UP_DISTRICTS } from "@/lib/craft-catalog";
import type { CraftAnalysisResult } from "@/lib/ai-client";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

interface HealthState {
  reachable: boolean;
  configuredUrl: string | null;
  detail: string;
}

interface RecentReport {
  id: string;
  mode: string;
  craftPrediction: string | null;
  districtPrediction: string | null;
  serviceStatus: string;
  summary: string;
  createdAt: string;
}

export function CraftIntelligenceClient({
  recentReports,
}: {
  recentReports: RecentReport[];
}) {
  const [health, setHealth] = useState<HealthState | null>(null);
  const [mode, setMode] = useState<"AUTO" | "MANUAL">("AUTO");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [imageBase64, setImageBase64] = useState<string>("");
  const [imageName, setImageName] = useState<string>("");
  const [mimeType, setMimeType] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [craftHint, setCraftHint] = useState("");
  const [districtHint, setDistrictHint] = useState("");
  const [materialNotes, setMaterialNotes] = useState("");
  const [visualNotes, setVisualNotes] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<CraftAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/ai/health")
      .then((r) => r.json())
      .then((data: HealthState) => setHealth(data))
      .catch(() =>
        setHealth({
          reachable: false,
          configuredUrl: null,
          detail: "Could not reach internal AI health proxy.",
        })
      );
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      setPreviewUrl(dataUrl);
      const base64Part = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      setImageBase64(base64Part);
    };
    reader.readAsDataURL(file);
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          imageBase64: imageBase64 || undefined,
          imageName: imageName || undefined,
          mimeType: mimeType || undefined,
          craftHint: craftHint || undefined,
          districtHint: districtHint || undefined,
          materialNotes: materialNotes || undefined,
          visualNotes: visualNotes || undefined,
          language,
        }),
      });
      const data = (await res.json()) as {
        result?: CraftAnalysisResult;
        error?: string;
      };
      if (!res.ok || !data.result) {
        setError(data.error || "Analysis failed.");
        return;
      }
      setResult(data.result);
    } catch {
      setError("Network error communicating with Craft Intelligence proxy.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Service Connection Status Banner */}
      <div className="rounded-xl border border-[#DFD5BE] bg-[#FFFDF8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Activity
            className={`h-5 w-5 mt-0.5 shrink-0 ${
              health?.reachable ? "text-emerald-700" : "text-amber-700"
            }`}
          />
          <div>
            <p className="text-sm font-semibold text-[#163D30]">
              Independent KalaSetu-MacroAI FastAPI Service:{" "}
              {health === null
                ? "Checking..."
                : health.reachable
                  ? "Connected (Live)"
                  : "Offline / Unavailable Fallback Active"}
            </p>
            <p className="text-xs text-[#52615B]">
              {health?.detail || "Checking server-side KALASETU_AI_API_URL connection..."}
            </p>
          </div>
        </div>
        <Badge variant={health?.reachable ? "verified" : "demo"}>
          {health?.reachable ? "FastAPI Live" : "Graceful Fallback"}
        </Badge>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left: Analysis Input Form */}
        <Card className="lg:col-span-6">
          <CardHeader className="border-b border-[#DFD5BE]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-2xl flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#C59B45]" />
                Craft Analysis Console
              </CardTitle>
              <div className="inline-flex rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setMode("AUTO")}
                  className={`rounded px-3 py-1 font-medium cursor-pointer ${
                    mode === "AUTO" ? "bg-[#163D30] text-[#FAF7EF]" : "text-[#52615B]"
                  }`}
                >
                  Automatic AI
                </button>
                <button
                  type="button"
                  onClick={() => setMode("MANUAL")}
                  className={`rounded px-3 py-1 font-medium cursor-pointer ${
                    mode === "MANUAL" ? "bg-[#163D30] text-[#FAF7EF]" : "text-[#52615B]"
                  }`}
                >
                  Manual Analysis
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            <form onSubmit={handleAnalyze} className="space-y-4">
              <div className="rounded-lg border border-dashed border-[#C59B45]/60 bg-[#FAF7EF] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#163D30]">
                      Craft Specimen Image
                    </p>
                    <p className="text-xs text-[#52615B]">
                      Used for ODOP visual recognition, image quality feedback, and Adaption
                      multimodal evidence.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-md border border-[#163D30]/30 bg-[#FFFDF8] px-3 py-1.5 text-xs font-medium text-[#163D30] hover:bg-[#F1EAD8] cursor-pointer shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    Choose Image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {previewUrl && (
                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={previewUrl}
                      alt="Craft specimen preview"
                      className="h-20 w-20 rounded-md border border-[#DFD5BE] object-cover"
                    />
                    <span className="text-xs text-[#52615B] truncate">{imageName}</span>
                  </div>
                )}
              </div>

              {mode === "MANUAL" && (
                <div className="space-y-3 rounded-lg border border-[#DFD5BE] bg-[#FFFDF8] p-4">
                  <p className="text-xs font-semibold text-[#6D4F12]">
                    Manual Analysis Attributes (75-District ODOP Context)
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs text-[#52615B]">Suspected Craft</label>
                      <select
                        value={craftHint}
                        onChange={(e) => setCraftHint(e.target.value)}
                        className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-2.5 text-sm"
                      >
                        <option value="">Select craft cluster (optional)</option>
                        {UP_CRAFT_CLUSTERS.map((c) => (
                          <option key={c.slug} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-[#52615B]">Suspected District</label>
                      <select
                        value={districtHint}
                        onChange={(e) => setDistrictHint(e.target.value)}
                        className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-2.5 text-sm"
                      >
                        <option value="">Select UP district (optional)</option>
                        {UP_DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-[#52615B]">Material Observations</label>
                    <Input
                      value={materialNotes}
                      onChange={(e) => setMaterialNotes(e.target.value)}
                      placeholder="e.g. Heavy brass casting, hand-chiseled floral rim, matte patina"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#52615B]">
                      Visual Motifs / Craftsmanship Notes
                    </label>
                    <Textarea
                      value={visualNotes}
                      onChange={(e) => setVisualNotes(e.target.value)}
                      placeholder="Describe weave structure, glaze color, joinery, or hallmarked stamps..."
                      className="mt-1 min-h-[70px]"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#52615B]">Output Language:</span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as "en" | "hi")}
                    className="h-8 rounded border border-[#DFD5BE] bg-[#FFFDF8] px-2 text-xs"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिंदी (Hindi)</option>
                  </select>
                </div>

                <Button type="submit" disabled={running}>
                  <Sparkles className="h-4 w-4" />
                  {running ? "Analyzing via Server Proxy..." : "Run Craft Intelligence"}
                </Button>
              </div>

              {error && <p className="text-sm font-medium text-[#8B261D]">{error}</p>}
            </form>
          </CardContent>
        </Card>

        {/* Right: Structured Results + Safeguards */}
        <div className="lg:col-span-6 space-y-5">
          {result ? (
            <Card className="border-[#C59B45]/50">
              <CardHeader className="border-b border-[#DFD5BE]">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-2xl">Analysis Report</CardTitle>
                  <Badge variant={result.serviceStatus === "LIVE" ? "verified" : "demo"}>
                    {result.serviceStatus === "LIVE"
                      ? "Live FastAPI Result"
                      : "Service Unavailable Fallback"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4 text-sm">
                <p className="text-[#1A2420]">{result.summary}</p>

                {(result.craftPrediction || result.districtPrediction) && (
                  <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3">
                    <div>
                      <p className="text-xs text-[#52615B]">Predicted Craft</p>
                      <p className="font-semibold text-[#163D30]">
                        {result.craftPrediction || "Uncertain"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#52615B]">District Attribution</p>
                      <p className="font-semibold text-[#163D30]">
                        {result.districtPrediction || "Needs Workshop Verification"}
                      </p>
                    </div>
                  </div>
                )}

                {result.adaptionReasoning && (
                  <div className="rounded-lg border border-[#DFD5BE] bg-[#FFFDF8] p-3.5 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6D4F12]">
                      Adaption Multimodal Reasoning
                    </p>
                    <p className="text-xs text-[#52615B] leading-relaxed">
                      {result.adaptionReasoning}
                    </p>
                  </div>
                )}

                {result.visualEvidence.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#163D30] flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5 text-[#C59B45]" />
                      Visual Evidence
                    </p>
                    <ul className="list-disc pl-5 text-xs text-[#52615B] space-y-1">
                      {result.visualEvidence.map((v, i) => (
                        <li key={i}>{v}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.qualityFeedback.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#163D30] flex items-center gap-1.5">
                      <ImageIcon className="h-3.5 w-3.5 text-[#C59B45]" />
                      Image Quality Feedback
                    </p>
                    <ul className="list-disc pl-5 text-xs text-[#52615B] space-y-1">
                      {result.qualityFeedback.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="rounded-lg border border-amber-700/30 bg-amber-50 p-3.5 space-y-1.5">
                  <p className="text-xs font-semibold text-amber-950 flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    Experimental Model Safeguards &amp; Geographical Disclaimers
                  </p>
                  <ul className="space-y-1 text-xs text-amber-900">
                    {result.disclaimers.map((d, i) => (
                      <li key={i}>• {d}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-[#C59B45] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="font-editorial text-xl font-semibold text-[#163D30]">
                    Safeguards Preserved by Design
                  </h3>
                  <p className="text-xs text-[#52615B] leading-relaxed">
                    All AI calls route strictly through the server-side Next.js proxy to{" "}
                    <code>KALASETU_AI_API_URL</code>. Model weights and Adaption API credentials
                    remain isolated in <code>KalaSetu-MacroAI</code> and are never exposed to the
                    browser.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-[#52615B]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#163D30] shrink-0" />
                  Automatic AI &amp; Manual Analysis pathways
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#163D30] shrink-0" />
                  Adaption multimodal reasoning, visual evidence, and image quality feedback
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#163D30] shrink-0" />
                  Experimental model &amp; 75-district geographical verification disclaimers
                </li>
              </ul>
            </Card>
          )}

          {/* Persisted Report History */}
          {recentReports.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Recent Persisted Reports</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#163D30]">
                        {rep.mode} · {rep.craftPrediction || "No prediction"}
                      </span>
                      <Badge variant={rep.serviceStatus === "LIVE" ? "verified" : "demo"}>
                        {rep.serviceStatus}
                      </Badge>
                    </div>
                    <p className="text-[#52615B] line-clamp-2">{rep.summary}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
