"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Sparkles,
  Upload,
  Camera,
  RotateCw,
  Crop,
  RefreshCw,
  Trash2,
  ZoomIn,
  ZoomOut,
  Download,
  Printer,
  Send,
  Activity,
  ShieldAlert,
  Eye,
  History,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Search,
} from "lucide-react";
import type { CraftAnalysisResult, MacroAiRawPayload } from "@/lib/ai-client";
import { useLanguage } from "./language-provider";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

interface TaxonomyCategory {
  category_id: string;
  display_name: string;
  domain_id: string;
  odop_products: string[];
  macro_cues_handmade?: string[];
  macro_cues_machine_made?: string[];
  necessary_angles?: string[];
  traditional_techniques?: string;
}

interface TaxonomyDistrict {
  district_code: string;
  district: string;
  odop_products: string[];
  taxonomy_category_id: string;
}

export interface PersistedReportRow {
  id: string;
  mode: string;
  imageName: string | null;
  craftPrediction: string | null;
  districtPrediction: string | null;
  confidenceScore: number | null;
  serviceStatus: string;
  summary: string;
  visualEvidence: unknown;
  qualityFeedback: unknown;
  adaptionReasoning: string | null;
  disclaimers: string[];
  rawResponse: unknown;
  createdAt: string;
}

interface HealthState {
  reachable: boolean;
  configuredUrl: string | null;
  detail: string;
  healthPayload?: {
    districts_loaded?: number;
    categories_loaded?: number;
    specialists?: { product_classifier_version?: string };
    adaption?: { stack_model?: string; allow_paid_operations?: boolean };
  };
}

interface ChatMessage {
  role: "user" | "ai";
  text: string;
  source?: string;
  citations?: Array<{ district_code: string; district: string; odop_product: string }>;
}

const SAMPLE_SPECIMENS = [
  {
    label: "Lucknowi Chikankari",
    path: "/images/crafts/chikankari-lucknow.jpg",
    district: "Lucknow",
    categoryId: "embroidery_and_zardozi",
  },
  {
    label: "Banarasi Silk Brocade",
    path: "/images/crafts/banarasi-brocade.jpg",
    district: "Varanasi",
    categoryId: "silk_and_zari_sarees",
  },
  {
    label: "Khurja Glazed Pottery",
    path: "/images/crafts/khurja-pottery.jpg",
    district: "Bulandshahr",
    categoryId: "pottery_and_ceramics",
  },
  {
    label: "Moradabad Brassware",
    path: "/images/crafts/brassware-vessel.jpg",
    district: "Moradabad",
    categoryId: "brassware_and_metalcraft",
  },
];

function dataUrlToFile(dataUrl: string, filename: string): File {
  const parts = dataUrl.split(",");
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const bin = atob(parts[1]);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new File([arr], filename, { type: mime });
}

export function CraftIntelligenceClient({
  initialReports,
  initialSamplePath = "",
  initialCraftHint = "",
  initialDistrictHint = "",
  initialTab = "analyze",
}: {
  initialReports: PersistedReportRow[];
  initialSamplePath?: string;
  initialCraftHint?: string;
  initialDistrictHint?: string;
  initialTab?: "analyze" | "history" | "guide";
}) {
  const { locale, setLocale } = useLanguage();
  const isHi = locale === "hi";

  const [tab, setTab] = useState<"analyze" | "history" | "guide">(initialTab);
  const [health, setHealth] = useState<HealthState | null>(null);
  const [categories, setCategories] = useState<TaxonomyCategory[]>([]);
  const [districts, setDistricts] = useState<TaxonomyDistrict[]>([]);

  // Studio Input State
  const [mode, setMode] = useState<"AUTO" | "MANUAL">("AUTO");
  const [callRemoteVlm, setCallRemoteVlm] = useState(true);
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [activeDataUrl, setActiveDataUrl] = useState<string>("");
  const [activeSamplePath, setActiveSamplePath] = useState<string>(initialSamplePath);
  const [qualityPill, setQualityPill] = useState<{ ok: boolean; text: string } | null>(null);

  // Manual Multi-Angle State
  const [catSearch, setCatSearch] = useState("");
  const [distSearch, setDistSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState(initialDistrictHint);
  const [reverseFile, setReverseFile] = useState<File | null>(null);
  const [reverseUrl, setReverseUrl] = useState<string>("");
  const [macroFile, setMacroFile] = useState<File | null>(null);
  const [macroUrl, setMacroUrl] = useState<string>("");

  // Crop Modal State
  const [cropOpen, setCropOpen] = useState(false);
  const [cropScale, setCropScale] = useState(80);
  const cropCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cropImgRef = useRef<HTMLImageElement | null>(null);

  // Follow-up re-analysis file inputs
  const [fuReverseFile, setFuReverseFile] = useState<File | null>(null);
  const [fuMacroFile, setFuMacroFile] = useState<File | null>(null);

  // Active Analysis & History State
  const [running, setRunning] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<CraftAnalysisResult | null>(null);
  const [currentTimestamp, setCurrentTimestamp] = useState<string>("");
  const [reports, setReports] = useState<PersistedReportRow[]>(initialReports);

  // Evidence Viewer State
  const [viewerAngle, setViewerAngle] = useState<"front" | "reverse" | "macro" | "overlay">("front");
  const [zoom, setZoom] = useState(1);

  // Contextual Assistant State
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);

  const browseInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetch("/api/ai/health")
      .then((r) => r.json())
      .then((d: HealthState) => setHealth(d))
      .catch(() =>
        setHealth({
          reachable: false,
          configuredUrl: null,
          detail: "Could not reach /api/ai/health proxy.",
        })
      );

    fetch("/api/ai/taxonomy")
      .then((r) => r.json())
      .then((d: { categories: TaxonomyCategory[]; districts: TaxonomyDistrict[] }) => {
        setCategories(d.categories || []);
        setDistricts(d.districts || []);
        if (initialCraftHint && d.categories?.length) {
          const matched = d.categories.find(
            (c) =>
              c.display_name.toLowerCase().includes(initialCraftHint.toLowerCase()) ||
              c.category_id === initialCraftHint
          );
          if (matched) setSelectedCategoryId(matched.category_id);
        }
      })
      .catch(() => {});
  }, [initialCraftHint]);

  // If pre-loaded from a Product page via ?sample=/images/crafts/...
  useEffect(() => {
    if (!initialSamplePath) return;
    loadSampleSpecimen(initialSamplePath, initialDistrictHint, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSamplePath]);

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.display_name.toLowerCase().includes(q) ||
        c.category_id.toLowerCase().includes(q) ||
        c.odop_products.some((p) => p.toLowerCase().includes(q))
    );
  }, [categories, catSearch]);

  const filteredDistricts = useMemo(() => {
    const q = distSearch.trim().toLowerCase();
    if (!q) return districts;
    return districts.filter(
      (d) =>
        d.district.toLowerCase().includes(q) ||
        d.district_code.toLowerCase().includes(q) ||
        d.odop_products.some((p) => p.toLowerCase().includes(q))
    );
  }, [districts, distSearch]);

  const activeCategoryMeta = useMemo(
    () => categories.find((c) => c.category_id === selectedCategoryId) || null,
    [categories, selectedCategoryId]
  );

  function evaluateImageQuality(dataUrl: string, fileSizeBytes: number) {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      const sw = 128;
      const sh = 128;
      c.width = sw;
      c.height = sh;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, sw, sh);
      const data = ctx.getImageData(0, 0, sw, sh).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }
      const meanLuma = sum / (sw * sh);
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (Math.min(w, h) < 256) {
        setQualityPill({
          ok: false,
          text: isHi
            ? `कम रिज़ॉल्यूशन (${w}×${h}px) — स्पष्ट मैक्रो विवरण के लिए पास से फ़ोटो लें।`
            : `Low resolution (${w}×${h}px). Macro craft cues may require a closer photo.`,
        });
      } else if (meanLuma < 45 || meanLuma > 242) {
        setQualityPill({
          ok: false,
          text: `${w}×${h}px · ${meanLuma < 45 ? "Low light" : "Overexposed"}; natural diffused daylight works best.`,
        });
      } else {
        setQualityPill({
          ok: true,
          text: `Good clarity (${w}×${h}px · ${Math.round(fileSizeBytes / 1024)} KB)`,
        });
      }
    };
    img.src = dataUrl;
  }

  function handleChosenFrontFile(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG, or WEBP photograph.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image exceeds 10 MB limit.");
      return;
    }
    setError(null);
    setActiveSamplePath("");
    setOriginalFile(file);
    setActiveFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === "string" ? reader.result : "";
      setActiveDataUrl(url);
      evaluateImageQuality(url, file.size);
    };
    reader.readAsDataURL(file);
  }

  async function loadSampleSpecimen(samplePath: string, district: string, catId: string) {
    setError(null);
    setActiveSamplePath(samplePath);
    if (district) setSelectedDistrict(district);
    if (catId) setSelectedCategoryId(catId);
    try {
      const resp = await fetch(samplePath);
      const blob = await resp.blob();
      const file = new File([blob], samplePath.split("/").pop() || "specimen.jpg", {
        type: blob.type || "image/jpeg",
      });
      setOriginalFile(file);
      setActiveFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        const url = typeof reader.result === "string" ? reader.result : "";
        setActiveDataUrl(url);
        evaluateImageQuality(url, file.size);
      };
      reader.readAsDataURL(file);
    } catch {
      setError("Could not load sample specimen image.");
    }
  }

  function rotateActiveImage() {
    if (!activeDataUrl) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalHeight;
      c.height = img.naturalWidth;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      const nextUrl = c.toDataURL("image/jpeg", 0.94);
      const nextFile = dataUrlToFile(
        nextUrl,
        (originalFile?.name || "craft.jpg").replace(/\.\w+$/, ".jpg")
      );
      setActiveDataUrl(nextUrl);
      setActiveFile(nextFile);
      evaluateImageQuality(nextUrl, nextFile.size);
    };
    img.src = activeDataUrl;
  }

  function openCropModal() {
    if (!activeDataUrl) return;
    const img = new Image();
    img.onload = () => {
      cropImgRef.current = img;
      setCropScale(80);
      setCropOpen(true);
      setTimeout(() => drawCropCanvas(80), 40);
    };
    img.src = activeDataUrl;
  }

  function drawCropCanvas(scalePct: number) {
    const canvas = cropCanvasRef.current;
    const img = cropImgRef.current;
    if (!canvas || !img) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    canvas.width = Math.min(520, iw);
    canvas.height = Math.round(canvas.width * (ih / iw));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const pct = scalePct / 100;
    const cw = canvas.width * pct;
    const ch = canvas.height * pct;
    const x = (canvas.width - cw) / 2;
    const y = (canvas.height - ch) / 2;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, 0, canvas.width, y);
    ctx.fillRect(0, y + ch, canvas.width, canvas.height - (y + ch));
    ctx.fillRect(0, y, x, ch);
    ctx.fillRect(x + cw, y, canvas.width - (x + cw), ch);
    ctx.strokeStyle = "#C59B45";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, cw, ch);
  }

  function applyCrop() {
    const img = cropImgRef.current;
    if (!img) return;
    const pct = cropScale / 100;
    const sw = Math.round(img.naturalWidth * pct);
    const sh = Math.round(img.naturalHeight * pct);
    const sx = Math.round((img.naturalWidth - sw) / 2);
    const sy = Math.round((img.naturalHeight - sh) / 2);
    const out = document.createElement("canvas");
    out.width = sw;
    out.height = sh;
    out.getContext("2d")?.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    const nextUrl = out.toDataURL("image/jpeg", 0.94);
    const nextFile = dataUrlToFile(
      nextUrl,
      (originalFile?.name || "craft.jpg").replace(/\.\w+$/, ".jpg")
    );
    setActiveDataUrl(nextUrl);
    setActiveFile(nextFile);
    setCropOpen(false);
    evaluateImageQuality(nextUrl, nextFile.size);
  }

  function handleAngleFile(
    file: File | undefined,
    setterFile: (f: File | null) => void,
    setterUrl: (u: string) => void
  ) {
    if (!file) {
      setterFile(null);
      setterUrl("");
      return;
    }
    setterFile(file);
    const r = new FileReader();
    r.onload = () => setterUrl(typeof r.result === "string" ? r.result : "");
    r.readAsDataURL(file);
  }

  async function executeAnalysis(extraRev: File | null = null, extraMac: File | null = null) {
    if (!activeFile && !activeSamplePath) {
      setError("Please upload or choose a craft photograph first.");
      return;
    }

    setRunning(true);
    setError(null);
    setProgressStep(1);
    const timer = setInterval(() => {
      setProgressStep((p) => (p < 4 ? p + 1 : p));
    }, 900);

    try {
      const fd = new FormData();
      fd.append("mode", mode);
      fd.append("language", locale);
      fd.append("call_remote_vlm", String(callRemoteVlm));

      async function prepareHostSafeImage(raw: File): Promise<File> {
        if (raw.size <= 1_100_000 || typeof document === "undefined") {
          return raw;
        }
        try {
          const url = URL.createObjectURL(raw);
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error("img decode"));
            el.src = url;
          });
          URL.revokeObjectURL(url);
          const maxEdge = 1280;
          const scale = Math.min(1, maxEdge / Math.max(img.width, img.height, 1));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) return raw;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const blob = await new Promise<Blob | null>((r) =>
            canvas.toBlob((b) => r(b), "image/jpeg", 0.85)
          );
          if (!blob || blob.size >= raw.size) return raw;
          return new File([blob], raw.name.replace(/\.[^.]+$/, "") + ".jpg", {
            type: "image/jpeg",
          });
        } catch {
          return raw;
        }
      }

      if (activeFile) {
        fd.append("front_file", await prepareHostSafeImage(activeFile));
      } else if (activeSamplePath) {
        fd.append("local_sample_path", activeSamplePath);
      }

      const rev = extraRev || reverseFile;
      const mac = extraMac || macroFile;
      if (rev) fd.append("reverse_file", await prepareHostSafeImage(rev));
      if (mac) fd.append("macro_file", await prepareHostSafeImage(mac));

      if (mode === "MANUAL") {
        if (selectedCategoryId) fd.append("category_id", selectedCategoryId);
        if (selectedDistrict) fd.append("claimed_district", selectedDistrict);
      } else if (selectedDistrict) {
        fd.append("claimed_district", selectedDistrict);
      }

      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        body: fd,
      });

      const data = (await res.json()) as {
        reportId?: string;
        createdAt?: string;
        result?: CraftAnalysisResult;
        error?: string;
      };

      if (!res.ok || !data.result) {
        setError(data.error || "Analysis failed.");
        return;
      }

      setCurrentResult(data.result);
      setCurrentTimestamp(data.createdAt || new Date().toISOString());
      setViewerAngle(
        data.result.macroPayload?.cv_evidence_overlay?.data_url ? "overlay" : "front"
      );
      setZoom(1);
      setChatLog([]);

      // Refresh persisted PostgreSQL history
      fetch("/api/ai/analyze")
        .then((r) => r.json())
        .then((h: { reports?: PersistedReportRow[] }) => {
          if (h.reports) setReports(h.reports);
        })
        .catch(() => {});
    } catch {
      setError("Network error communicating with Craft Intelligence proxy.");
    } finally {
      clearInterval(timer);
      setRunning(false);
    }
  }

  async function askAssistant(question: string) {
    if (!currentResult || !question.trim()) return;
    const q = question.trim();
    setChatInput("");
    setChatLog((prev) => [...prev, { role: "user", text: q }]);
    setChatLoading(true);

    const macro = currentResult.macroPayload;
    const cvByAngle = macro?.cv_analysis_by_angle || {};
    const primaryCv = cvByAngle.macro || cvByAngle.reverse || cvByAngle.front || {};
    const vma = macro?.visual_manufacturing_assessment || macro?.authenticity_screening;

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          category_id: macro?.resolved_category_id || selectedCategoryId || "embroidery_and_zardozi",
          language: locale,
          call_remote_vlm: callRemoteVlm,
          analysis_context: {
            model_capability_tier: macro?.model_capability_tier,
            abstain_reason: vma?.abstain_reason,
            visual_cues: vma?.visual_cues,
            cv_features: primaryCv.features || {},
            suggested_districts: (macro?.associated_odop_districts || [])
              .slice(0, 3)
              .map((d) => d.district),
          },
        }),
      });
      const ans = (await res.json()) as {
        answer: string;
        source_mode: string;
        citations?: Array<{ district_code: string; district: string; odop_product: string }>;
      };
      setChatLog((prev) => [
        ...prev,
        {
          role: "ai",
          text: ans.answer,
          source: ans.source_mode,
          citations: ans.citations,
        },
      ]);
    } catch {
      setChatLog((prev) => [
        ...prev,
        { role: "ai", text: "Unable to reach Craft Assistant right now." },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  function downloadHtmlReport() {
    if (!currentResult) return;
    const m = currentResult.macroPayload;
    const pr = m?.product_recognition;
    const vma = m?.visual_manufacturing_assessment || m?.authenticity_screening;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>कलाSetu Craft Intelligence Report</title>
    <style>body{font-family:Georgia,serif;background:#FAF7EF;color:#1A2420;padding:28px;max-width:860px;margin:auto} .warn{background:#FEF5DD;border:1px solid #C59B45;padding:12px;margin:16px 0} h1{color:#163D30}</style></head>
    <body><h1>कलाSetu — Craft Intelligence Screening Report</h1>
    <p>Generated: ${new Date(currentTimestamp || Date.now()).toLocaleString()}</p>
    <div class="warn"><strong>NOTICE:</strong> Preliminary AI craft screening &amp; ODOP knowledge summary only. NOT an official handmade authenticity or Geographical Indication (GI) certificate.</div>
    <h2>${currentResult.craftPrediction || "UP Craft Screening"}</h2>
    <p><strong>Service Mode:</strong> ${currentResult.serviceStatus} (${currentResult.mode})</p>
    <p><strong>Category Recognition Confidence:</strong> ${pr?.confidence !== undefined ? `${(pr.confidence * 100).toFixed(1)}%` : "N/A"}</p>
    <p><strong>Model Capability Tier:</strong> ${m?.model_capability_tier || "experimental"}</p>
    <p><strong>Manufacturing Assessment:</strong> ${vma?.prediction || "uncertain"} (${vma?.abstain_reason || "screened"})</p>
    <p><strong>Advisory UP ODOP Districts (Not Verified Origin):</strong> ${(m?.associated_odop_districts || []).slice(0, 6).map((x) => x.district).join(", ") || currentResult.districtPrediction || "N/A"}</p>
    <p><strong>Adaption / Craft Knowledge:</strong> ${currentResult.adaptionReasoning || m?.craft_knowledge_summary?.traditional_techniques || ""}</p>
    <h3>Recommended Physical Verification Steps</h3>
    <ul>${(m?.expert_verification_recommendations || currentResult.disclaimers).map((x) => `<li>${x}</li>`).join("")}</ul>
    </body></html>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = `kalasetu-craft-report-${m?.resolved_category_id || "screening"}.html`;
    a.click();
  }

  function reopenSavedReport(row: PersistedReportRow) {
    const raw = (row.rawResponse || {}) as MacroAiRawPayload;
    setCurrentResult({
      serviceStatus: row.serviceStatus === "LIVE" ? "LIVE" : "UNAVAILABLE_FALLBACK",
      serviceUrlConfigured: true,
      mode: row.mode === "MANUAL" ? "MANUAL" : "AUTO",
      craftPrediction: row.craftPrediction,
      districtPrediction: row.districtPrediction,
      confidenceScore: row.confidenceScore,
      summary: row.summary,
      visualEvidence: Array.isArray(row.visualEvidence) ? row.visualEvidence.map(String) : [],
      qualityFeedback: Array.isArray(row.qualityFeedback) ? row.qualityFeedback.map(String) : [],
      adaptionReasoning: row.adaptionReasoning,
      experimentalSafeguards: row.disclaimers,
      disclaimers: row.disclaimers,
      macroPayload: raw,
      rawResponse: raw,
    });
    setCurrentTimestamp(row.createdAt);
    setViewerAngle(raw?.cv_evidence_overlay?.data_url ? "overlay" : "front");
    setZoom(1);
    setChatLog([]);
    setTab("analyze");
  }

  async function deleteSavedReport(id: string) {
    const res = await fetch(`/api/ai/analyze?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setReports((prev) => prev.filter((r) => r.id !== id));
    }
  }

  const macro = currentResult?.macroPayload;
  const pr = macro?.product_recognition;
  const vma = macro?.visual_manufacturing_assessment || macro?.authenticity_screening;
  const adapt = macro?.adaption_multimodal_inference;
  const parsedVlm = adapt?.parsed?.parsed_json;
  const cvByAngle = macro?.cv_analysis_by_angle || {};
  const primaryCv = cvByAngle.macro || cvByAngle.reverse || cvByAngle.front;
  const feats = primaryCv?.features || {};
  const overlayDataUrl = macro?.cv_evidence_overlay?.data_url;

  const activeViewerSrc =
    viewerAngle === "overlay"
      ? overlayDataUrl
      : viewerAngle === "reverse"
        ? reverseUrl
        : viewerAngle === "macro"
          ? macroUrl
          : activeDataUrl;

  return (
    <div className="space-y-8">
      {/* Studio Sub-Navigation & Live FastAPI Status */}
      <div className="rounded-xl border border-[#DFD5BE] bg-[#FFFDF8] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("analyze")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === "analyze" ? "bg-[#163D30] text-[#FAF7EF]" : "bg-[#FAF7EF] text-[#163D30]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C59B45]" />
            {isHi ? "शिल्प विश्लेषण" : "Analyze Craft"}
          </button>
          <button
            type="button"
            onClick={() => setTab("history")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === "history" ? "bg-[#163D30] text-[#FAF7EF]" : "bg-[#FAF7EF] text-[#163D30]"
            }`}
          >
            <History className="h-3.5 w-3.5 text-[#C59B45]" />
            {isHi ? "सहेजी गई रिपोर्ट" : "Analysis History"} ({reports.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("guide")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === "guide" ? "bg-[#163D30] text-[#FAF7EF]" : "bg-[#FAF7EF] text-[#163D30]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-[#C59B45]" />
            {isHi ? "कार्यप्रणाली एवं सुरक्षा मानक" : "How It Works & Disclosures"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => setLocale(isHi ? "en" : "hi")}
            className="rounded-md border border-[#DFD5BE] bg-[#FAF7EF] px-2.5 py-1.5 font-medium text-[#163D30] cursor-pointer"
          >
            {isHi ? "Switch to English" : "हिंदी में देखें"}
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD5BE] bg-[#FAF7EF] px-3 py-1">
            <Activity
              className={`h-3.5 w-3.5 ${health?.reachable ? "text-emerald-700" : "text-amber-700"}`}
            />
            <span className="font-medium text-[#163D30]">
              {health === null
                ? "Connecting..."
                : health.reachable
                  ? `Macro AI Live · ${health.healthPayload?.districts_loaded ?? 75} Districts`
                  : "Service Offline"}
            </span>
          </div>
        </div>
      </div>

      {/* TAB 1: ANALYZE & REPORT */}
      {tab === "analyze" && (
        <div className="space-y-8">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Left Upload & Pre-Analysis Studio */}
            <Card className="lg:col-span-5">
              <CardHeader className="border-b border-[#DFD5BE]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-2xl">
                    {isHi ? "शिल्प फोटो अपलोड करें" : "Specimen Studio"}
                  </CardTitle>
                  <div className="inline-flex rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setMode("AUTO")}
                      className={`rounded px-3 py-1 font-medium cursor-pointer ${
                        mode === "AUTO" ? "bg-[#163D30] text-[#FAF7EF]" : "text-[#52615B]"
                      }`}
                    >
                      {isHi ? "स्वचालित AI" : "Automatic AI"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("MANUAL")}
                      className={`rounded px-3 py-1 font-medium cursor-pointer ${
                        mode === "MANUAL" ? "bg-[#163D30] text-[#FAF7EF]" : "text-[#52615B]"
                      }`}
                    >
                      {isHi ? "मैनुअल मल्टी-व्यू" : "Manual Multi-Image"}
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-5">
                {/* Upload / Camera Dropzone or Active Image Editor */}
                {!activeDataUrl ? (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleChosenFrontFile(e.dataTransfer.files?.[0]);
                    }}
                    className="rounded-xl border-2 border-dashed border-[#C59B45]/60 bg-[#FAF7EF] p-6 text-center space-y-4"
                  >
                    <Upload className="h-8 w-8 text-[#C59B45] mx-auto" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#163D30]">
                        {isHi
                          ? "शिल्प की फ़ोटो खींचें या अपलोड करें"
                          : "Drop craft photograph or capture from camera"}
                      </p>
                      <p className="text-xs text-[#52615B]">
                        JPG, PNG, or WEBP up to 10 MB. Clear daylight macro shots improve clarity.
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => browseInputRef.current?.click()}
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Browse File
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => cameraInputRef.current?.click()}
                      >
                        <Camera className="h-3.5 w-3.5" />
                        Use Camera
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative overflow-hidden rounded-xl border border-[#DFD5BE] bg-[#0F2B22] aspect-[4/3]">
                      <img
                        src={activeDataUrl}
                        alt="Active craft specimen"
                        className="h-full w-full object-contain"
                      />
                    </div>

                    {qualityPill && (
                      <div
                        className={`rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-2 ${
                          qualityPill.ok
                            ? "bg-emerald-50 text-emerald-900 border border-emerald-700/25"
                            : "bg-amber-50 text-amber-950 border border-amber-700/25"
                        }`}
                      >
                        {qualityPill.ok ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                        )}
                        {qualityPill.text}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      <Button type="button" size="sm" variant="outline" onClick={rotateActiveImage}>
                        <RotateCw className="h-3.5 w-3.5" />
                        Rotate 90°
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={openCropModal}>
                        <Crop className="h-3.5 w-3.5" />
                        Crop Center
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => originalFile && handleChosenFrontFile(originalFile)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Reset
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setOriginalFile(null);
                          setActiveFile(null);
                          setActiveDataUrl("");
                          setActiveSamplePath("");
                          setQualityPill(null);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                  </div>
                )}

                <input
                  ref={browseInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleChosenFrontFile(e.target.files?.[0])}
                  className="hidden"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={(e) => handleChosenFrontFile(e.target.files?.[0])}
                  className="hidden"
                />

                {/* Quick Sample Specimens */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6D4F12]">
                    Quick Test Specimens (Local CC Photos)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_SPECIMENS.map((s) => (
                      <button
                        key={s.path}
                        type="button"
                        onClick={() => loadSampleSpecimen(s.path, s.district, s.categoryId)}
                        className="rounded-md border border-[#DFD5BE] bg-[#FAF7EF] px-2.5 py-1 text-xs font-medium text-[#163D30] hover:border-[#C59B45] cursor-pointer"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Manual Mode Multi-Angle & 22 Categories / 75 Districts */}
                {mode === "MANUAL" && (
                  <div className="space-y-3 rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 text-xs">
                    <p className="font-semibold text-[#163D30]">
                      Manual Craft &amp; Multi-Angle Evidence ({categories.length} Categories ·{" "}
                      {districts.length} Districts)
                    </p>

                    <div className="space-y-1.5">
                      <div className="relative">
                        <Search className="h-3.5 w-3.5 text-[#7A8781] absolute left-2.5 top-2.5" />
                        <Input
                          value={catSearch}
                          onChange={(e) => setCatSearch(e.target.value)}
                          placeholder="Filter 22 ODOP categories..."
                          className="h-8 pl-8 text-xs"
                        />
                      </div>
                      <select
                        value={selectedCategoryId}
                        onChange={(e) => setSelectedCategoryId(e.target.value)}
                        className="h-9 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-2.5 text-xs"
                      >
                        <option value="">Auto-resolve category (or pick manually)</option>
                        {filteredCategories.map((c) => (
                          <option key={c.category_id} value={c.category_id}>
                            {c.display_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Input
                        value={distSearch}
                        onChange={(e) => setDistSearch(e.target.value)}
                        placeholder="Filter 75 UP districts or ODOP product..."
                        className="h-8 text-xs"
                      />
                      <select
                        value={selectedDistrict}
                        onChange={(e) => setSelectedDistrict(e.target.value)}
                        className="h-9 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-2.5 text-xs"
                      >
                        <option value="">Optional claimed district</option>
                        {filteredDistricts.map((d) => (
                          <option key={d.district_code} value={d.district}>
                            {d.district} ({d.district_code}) — {d.odop_products[0]}
                          </option>
                        ))}
                      </select>
                    </div>

                    {activeCategoryMeta && (
                      <div className="rounded border border-[#C59B45]/40 bg-[#FFFDF8] p-2.5 space-y-1">
                        <p className="font-semibold text-[#6D4F12]">
                          Recommended Angles:{" "}
                          {(activeCategoryMeta.necessary_angles || []).join(", ")}
                        </p>
                        <p className="text-[#52615B]">
                          {activeCategoryMeta.traditional_techniques}
                        </p>
                      </div>
                    )}

                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="rounded border border-[#DFD5BE] bg-[#FFFDF8] p-2.5 space-y-1">
                        <p className="font-medium text-[#163D30]">Reverse / Base Photo</p>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) =>
                            handleAngleFile(e.target.files?.[0], setReverseFile, setReverseUrl)
                          }
                          className="w-full text-[11px]"
                        />
                      </div>
                      <div className="rounded border border-[#DFD5BE] bg-[#FFFDF8] p-2.5 space-y-1">
                        <p className="font-medium text-[#163D30]">Macro Close-Up Photo</p>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) =>
                            handleAngleFile(e.target.files?.[0], setMacroFile, setMacroUrl)
                          }
                          className="w-full text-[11px]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs text-[#163D30] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={callRemoteVlm}
                    onChange={(e) => setCallRemoteVlm(e.target.checked)}
                    className="accent-[#163D30]"
                  />
                  Include Adaption Multimodal VLM Reasoning (uses safe server-side key)
                </label>

                {error && <p className="text-xs font-medium text-[#8B261D]">{error}</p>}

                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  disabled={running || (!activeFile && !activeSamplePath)}
                  onClick={() => executeAnalysis()}
                >
                  <Sparkles className="h-4 w-4" />
                  {running
                    ? `Screening (${progressStep}/4)...`
                    : isHi
                      ? "मैक्रो AI विश्लेषण शुरू करें"
                      : "Run Craft Intelligence"}
                </Button>
              </CardContent>
            </Card>

            {/* Right Interactive Report, Overlay Viewer & Assistant */}
            <div className="lg:col-span-7 space-y-6">
              {currentResult ? (
                <>
                  {/* Report Header & Export */}
                  <Card className="border-[#C59B45]/55">
                    <CardHeader className="border-b border-[#DFD5BE]">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <Badge
                              variant={
                                currentResult.serviceStatus === "LIVE" ? "verified" : "demo"
                              }
                            >
                              {currentResult.serviceStatus === "LIVE"
                                ? "Live FastAPI Inference"
                                : "Service Unavailable Fallback"}
                            </Badge>
                            {macro?.model_capability_tier && (
                              <Badge variant="gold">
                                {macro.model_capability_tier.replace(/_/g, " ")}
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="text-3xl">
                            {currentResult.craftPrediction || "Craft Screening Summary"}
                          </CardTitle>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={downloadHtmlReport}>
                            <Download className="h-3.5 w-3.5" />
                            Report
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => window.print()}>
                            <Printer className="h-3.5 w-3.5" />
                            Print
                          </Button>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="p-6 space-y-6">
                      {/* Multi-Angle & CV Edge Map Viewer */}
                      {activeViewerSrc && (
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5">
                              {activeDataUrl && (
                                <button
                                  type="button"
                                  onClick={() => setViewerAngle("front")}
                                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                    viewerAngle === "front"
                                      ? "bg-[#163D30] text-[#FAF7EF]"
                                      : "bg-[#FAF7EF] text-[#163D30] border border-[#DFD5BE]"
                                  }`}
                                >
                                  Front
                                </button>
                              )}
                              {reverseUrl && (
                                <button
                                  type="button"
                                  onClick={() => setViewerAngle("reverse")}
                                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                    viewerAngle === "reverse"
                                      ? "bg-[#163D30] text-[#FAF7EF]"
                                      : "bg-[#FAF7EF] text-[#163D30] border border-[#DFD5BE]"
                                  }`}
                                >
                                  Reverse
                                </button>
                              )}
                              {macroUrl && (
                                <button
                                  type="button"
                                  onClick={() => setViewerAngle("macro")}
                                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                    viewerAngle === "macro"
                                      ? "bg-[#163D30] text-[#FAF7EF]"
                                      : "bg-[#FAF7EF] text-[#163D30] border border-[#DFD5BE]"
                                  }`}
                                >
                                  Macro
                                </button>
                              )}
                              {overlayDataUrl && (
                                <button
                                  type="button"
                                  onClick={() => setViewerAngle("overlay")}
                                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                    viewerAngle === "overlay"
                                      ? "bg-[#163D30] text-[#FAF7EF]"
                                      : "bg-[#F1EAD8] text-[#6D4F12] border border-[#C59B45]/50"
                                  }`}
                                >
                                  <Eye className="h-3 w-3 inline mr-1" />
                                  {macro?.cv_evidence_overlay?.label || "CV Edge Map Overlay"}
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))}
                              >
                                <ZoomOut className="h-3.5 w-3.5" />
                              </Button>
                              <span className="text-xs font-mono px-1.5">{zoom}x</span>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1)))}
                              >
                                <ZoomIn className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setZoom(1)}
                              >
                                Reset
                              </Button>
                            </div>
                          </div>

                          <div className="overflow-auto rounded-xl border border-[#DFD5BE] bg-[#0F2B22] max-h-80 flex items-center justify-center p-2">
                            <img
                              src={activeViewerSrc}
                              alt={`Craft ${viewerAngle} view`}
                              style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
                              className="max-h-72 object-contain transition-transform duration-200"
                            />
                          </div>
                        </div>
                      )}

                      {/* Smart Follow-Up Photo Prompt */}
                      {macro?.follow_up_photo_request?.needed && (
                        <div className="rounded-xl border border-[#C59B45] bg-[#F1EAD8] p-4 space-y-3 text-xs">
                          <div className="flex items-center justify-between">
                            <strong className="text-[#6D4F12]">
                              More Evidence Recommended (
                              {(macro.follow_up_photo_request.missing_angles || []).join(" / ")})
                            </strong>
                            <Badge variant="gold">Smart Follow-Up</Badge>
                          </div>
                          <p className="text-[#1A2420]">{macro.follow_up_photo_request.reason}</p>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {(macro.follow_up_photo_request.missing_angles || []).includes(
                              "reverse"
                            ) && (
                              <div className="rounded border border-[#DFD5BE] bg-[#FFFDF8] p-2">
                                <p className="font-semibold text-[#163D30] mb-1">
                                  Upload Reverse View
                                </p>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={(e) =>
                                    handleAngleFile(
                                      e.target.files?.[0],
                                      setFuReverseFile,
                                      setReverseUrl
                                    )
                                  }
                                />
                              </div>
                            )}
                            {(macro.follow_up_photo_request.missing_angles || []).includes(
                              "macro"
                            ) && (
                              <div className="rounded border border-[#DFD5BE] bg-[#FFFDF8] p-2">
                                <p className="font-semibold text-[#163D30] mb-1">
                                  Upload Macro Close-Up
                                </p>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={(e) =>
                                    handleAngleFile(
                                      e.target.files?.[0],
                                      setFuMacroFile,
                                      setMacroUrl
                                    )
                                  }
                                />
                              </div>
                            )}
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="gold"
                            disabled={running || (!fuReverseFile && !fuMacroFile)}
                            onClick={() => executeAnalysis(fuReverseFile, fuMacroFile)}
                          >
                            Re-Analyze Combined Photos
                          </Button>
                        </div>
                      )}

                      {/* Epistemic Pillar 1: Category Recognition Top-K */}
                      {pr && (
                        <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-semibold text-sm text-[#163D30]">
                              1. ODOP Category Recognition
                            </h3>
                            <Badge variant="heritage">
                              {pr.abstained
                                ? "Abstained / Uncertain"
                                : `${((pr.confidence || 0) * 100).toFixed(1)}% Category Confidence`}
                            </Badge>
                          </div>
                          <p className="text-xs text-[#52615B]">
                            Domain: <code>{pr.predicted_domain || "n/a"}</code> · Backbone:{" "}
                            <code>{pr.backbone_name || "v4"}</code> (Product category confidence is
                            independent of handmade vs machine screening)
                          </p>
                          <div className="space-y-2">
                            {(pr.top_k || []).map((item) => (
                              <div key={item.category_id} className="space-y-1 text-xs">
                                <div className="flex justify-between">
                                  <code>{item.category_id}</code>
                                  <strong>{(item.probability * 100).toFixed(1)}%</strong>
                                </div>
                                <div className="h-2 rounded-full bg-[#DFD5BE] overflow-hidden">
                                  <div
                                    className="h-full bg-[#163D30] rounded-full"
                                    style={{ width: `${Math.min(100, item.probability * 100)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Epistemic Pillar 2: Regional Suggestions */}
                      {(macro?.associated_odop_districts?.length || currentResult.districtPrediction) && (
                        <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-2.5 text-xs">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-sm text-[#163D30]">
                              2. Regional ODOP Associations
                            </h3>
                            <Badge variant="demo">
                              Origin Verified:{" "}
                              {String(macro?.geographical_provenance?.geographical_origin_verified ?? false)}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {(macro?.associated_odop_districts || []).slice(0, 8).map((d) => (
                              <Badge key={d.district_code} variant="outline">
                                {d.district} ({d.district_code}) · {d.odop_products[0]}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Epistemic Pillar 3 & 4: Macro Craftsmanship & CV Features */}
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-2 text-xs min-w-0">
                          <h3 className="font-semibold text-sm text-[#163D30]">
                            3. Macro Craftsmanship Assessment
                          </h3>
                          <p className="font-medium text-[#1A2420] break-words">
                            Verdict:{" "}
                            <strong>{vma?.prediction || "uncertain"}</strong>
                            {vma?.abstained && vma.abstain_reason
                              ? ` (${vma.abstain_reason.replace(/[_:]/g, " ")})`
                              : ""}
                          </p>
                          <ul className="list-disc pl-4 space-y-1 text-[#52615B]">
                            {(currentResult.visualEvidence || []).slice(0, 6).map((cue, idx) => (
                              <li key={idx}>{cue}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-2 text-xs">
                          <h3 className="font-semibold text-sm text-[#163D30]">
                            4. Surface CV Metrics
                          </h3>
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              ["Laplacian Clarity", feats.laplacian_clarity],
                              ["Orientation Entropy", feats.orientation_entropy],
                              ["Autocorr Peak", feats.autocorr_peak_strength],
                              ["Parallel Step-Over", feats.parallel_stepover_peak],
                              ["Specular Ratio", feats.specular_highlight_ratio],
                              ["Micro-Pitting", feats.micro_pitting_energy],
                            ].map(([lbl, val]) => (
                              <div
                                key={String(lbl)}
                                className="rounded border border-[#DFD5BE] bg-[#FFFDF8] p-2"
                              >
                                <span className="text-[10px] text-[#52615B] block">{lbl}</span>
                                <strong className="text-[#163D30]">
                                  {val !== undefined ? Number(val).toFixed(2) : "—"}
                                </strong>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Epistemic Pillar 5: Adaption Multimodal Reasoning & Craft Knowledge */}
                      <div className="rounded-xl border border-[#C59B45]/50 bg-[#FFFDF8] p-4 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-sm text-[#163D30]">
                            5. Adaption Multimodal Reasoning &amp; Craft Knowledge
                          </h3>
                          <Badge variant={adapt?.executed ? "verified" : "outline"}>
                            {adapt?.executed
                              ? adapt.cached
                                ? "Adaption Cached"
                                : `Adaption Live (${adapt.parsed?.model || "VLM"})`
                              : "Grounded Knowledge"}
                          </Badge>
                        </div>
                        {parsedVlm && (
                          <div className="rounded bg-[#FAF7EF] p-3 space-y-1">
                            <p>
                              <strong>Product Family:</strong> {parsedVlm.product_family}
                            </p>
                            <p>
                              <strong>Detected Material:</strong> {parsedVlm.detected_material}
                            </p>
                            <p>
                              <strong>VLM Assessment:</strong> {parsedVlm.visual_assessment} (conf{" "}
                              {parsedVlm.confidence})
                            </p>
                          </div>
                        )}
                        {macro?.craft_knowledge_summary?.traditional_techniques && (
                          <p className="text-[#1A2420]">
                            <strong>Traditional Techniques:</strong>{" "}
                            {macro.craft_knowledge_summary.traditional_techniques}
                          </p>
                        )}
                        {macro?.craft_knowledge_summary?.industrial_counterparts && (
                          <p className="text-[#52615B]">
                            <strong>Industrial Counterparts:</strong>{" "}
                            {macro.craft_knowledge_summary.industrial_counterparts}
                          </p>
                        )}
                        {currentResult.adaptionReasoning && !parsedVlm && (
                          <p className="text-[#52615B]">{currentResult.adaptionReasoning}</p>
                        )}
                      </div>

                      {/* Safeguards & Disclaimers */}
                      <div className="rounded-lg border border-amber-700/30 bg-amber-50 p-3.5 space-y-1 text-xs text-amber-950">
                        <p className="font-semibold flex items-center gap-1.5">
                          <ShieldAlert className="h-4 w-4 shrink-0" />
                          Experimental Model &amp; Geographical Disclaimers
                        </p>
                        {currentResult.disclaimers.map((d, i) => (
                          <p key={i}>• {d}</p>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Contextual Craft AI Assistant */}
                  <Card>
                    <CardHeader className="border-b border-[#DFD5BE]">
                      <CardTitle className="text-2xl flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-[#C59B45]" />
                        Contextual Craft AI Assistant
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-5 space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          isHi
                            ? "हस्तनिर्मित और मशीन निर्मित में क्या अंतर दिख रहा है?"
                            : "What handmade vs machine cues apply to this craft?",
                          isHi
                            ? "सत्यापन के लिए कौन से अतिरिक्त कोण चाहिए?"
                            : "Which follow-up photo angles should I request from the artisan?",
                          isHi
                            ? "क्या यह सामग्री प्रामाणिकता सिद्ध करती है?"
                            : "Does this material prove handmade origin or GI status?",
                        ].map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => askAssistant(prompt)}
                            className="rounded-full border border-[#DFD5BE] bg-[#FAF7EF] px-3 py-1 text-xs text-[#163D30] hover:border-[#C59B45] cursor-pointer"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>

                      {chatLog.length > 0 && (
                        <div className="space-y-2.5 max-h-72 overflow-y-auto rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3">
                          {chatLog.map((m, i) => (
                            <div
                              key={i}
                              className={`rounded-lg p-3 text-xs ${
                                m.role === "user"
                                  ? "bg-[#163D30] text-[#FAF7EF] ml-8"
                                  : "bg-[#FFFDF8] border border-[#DFD5BE] text-[#1A2420] mr-8"
                              }`}
                            >
                              <p className="whitespace-pre-line break-words">
                                {m.text.replace(/\*\*([^*]+)\*\*/g, "$1")}
                              </p>
                              {m.source && (
                                <p className="text-[10px] opacity-75 mt-1">
                                  Source: {m.source}
                                  {m.citations?.length
                                    ? ` · Citations: ${m.citations.map((c) => c.district).join(", ")}`
                                    : ""}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          askAssistant(chatInput);
                        }}
                        className="flex gap-2"
                      >
                        <Input
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder={
                            isHi
                              ? "शिल्प संकेतों, तकनीक या सत्यापन के बारे में पूछें..."
                              : "Ask follow-up questions about visual cues, techniques, or verification..."
                          }
                        />
                        <Button type="submit" disabled={chatLoading || !chatInput.trim()}>
                          <Send className="h-4 w-4" />
                          {chatLoading ? "..." : "Ask"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card className="p-8 space-y-4">
                  <h2 className="font-editorial text-3xl font-semibold text-[#163D30]">
                    Multi-Angle ODOP Craft Screening Studio
                  </h2>
                  <p className="text-sm text-[#52615B]">
                    Upload a craft photo or select a sample specimen on the left to inspect:
                  </p>
                  <ul className="grid gap-2.5 sm:grid-cols-2 text-xs text-[#1A2420]">
                    <li className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3">
                      <strong>22-Category ODOP Recognition</strong> with Top-3 probabilities &amp;
                      calibrated confidence
                    </li>
                    <li className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3">
                      <strong>CV Edge Map Overlay &amp; Clarity Gates</strong> (Laplacian, entropy,
                      autocorrelation)
                    </li>
                    <li className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3">
                      <strong>75-District Advisory Links</strong> explicitly separated from GI
                      certification
                    </li>
                    <li className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3">
                      <strong>Adaption Multimodal &amp; Follow-Up Assistant</strong> grounded in
                      UP craft knowledge
                    </li>
                  </ul>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PERSISTED HISTORY */}
      {tab === "history" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.length === 0 ? (
            <Card className="p-8 md:col-span-3 text-center text-sm text-[#52615B]">
              No screening reports saved in PostgreSQL yet. Run an analysis to persist reports here.
            </Card>
          ) : (
            reports.map((row) => (
              <Card key={row.id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={row.serviceStatus === "LIVE" ? "verified" : "demo"}>
                      {row.serviceStatus}
                    </Badge>
                    <span className="text-[11px] text-[#52615B]">
                      {new Date(row.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#163D30]">
                    {row.craftPrediction || row.mode}
                  </h3>
                  <p className="text-xs text-[#52615B] line-clamp-3">{row.summary}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => reopenSavedReport(row)}
                  >
                    Reopen Report
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteSavedReport(row.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* TAB 3: HOW IT WORKS & SAFEGUARDS */}
      {tab === "guide" && (
        <Card className="p-6 sm:p-8 space-y-5">
          <h2 className="font-editorial text-3xl font-semibold text-[#163D30]">
            Epistemic Safeguards &amp; 5-Pillar Screening Architecture
          </h2>
          <div className="grid gap-4 md:grid-cols-2 text-sm text-[#52615B]">
            <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4">
              <p className="font-semibold text-[#163D30]">1. Product Recognition ≠ Authenticity</p>
              <p className="mt-1 text-xs">
                Recognizing a Banarasi saree or Chikankari kurta classifies the product category—it
                never proves handloom or handmade fabrication on its own.
              </p>
            </div>
            <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4">
              <p className="font-semibold text-[#163D30]">2. Experimental Tier Abstention</p>
              <p className="mt-1 text-xs">
                Where specialist craft models are still experimental or macro clarity is low, the
                engine explicitly abstains (`uncertain`) rather than guessing.
              </p>
            </div>
            <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4">
              <p className="font-semibold text-[#163D30]">3. Advisory 75-District Suggestions</p>
              <p className="mt-1 text-xs">
                District suggestions map to Uttar Pradesh ODOP clusters for reference only;
                geographical origin always requires physical workshop/GI verification.
              </p>
            </div>
            <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4">
              <p className="font-semibold text-[#163D30]">4. Server-Side Credential Isolation</p>
              <p className="mt-1 text-xs">
                All uploads, Adaption VLM queries, and taxonomy calls proxy through Next.js server
                routes to <code>KALASETU_AI_API_URL</code>—keys never enter browser bundles.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Interactive Center Crop Modal */}
      {cropOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <Card className="w-full max-w-xl p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-semibold text-[#163D30]">
              Crop Craft Specimen Center
            </h3>
            <canvas
              ref={cropCanvasRef}
              className="w-full rounded-lg border border-[#DFD5BE] bg-[#0F2B22]"
            />
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#52615B]">
                Crop Area: {cropScale}%
              </label>
              <input
                type="range"
                min={45}
                max={100}
                value={cropScale}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setCropScale(val);
                  drawCropCanvas(val);
                }}
                className="w-full accent-[#163D30]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setCropOpen(false)}>
                Cancel
              </Button>
              <Button type="button" onClick={applyCrop}>
                Apply Crop
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
