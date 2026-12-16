"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sparkles,
  ScanSearch,
  Upload,
  BookOpenCheck,
  Compass,
  FileCheck2,
  X,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { useLanguage } from "./language-provider";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface LatestReportSummary {
  id: string;
  craftPrediction: string | null;
  districtPrediction: string | null;
  serviceStatus: string;
  summary: string;
  createdAt: string;
}

const CRAFT_TOPICS = [
  { id: "silk_and_zari_sarees", label: "Banarasi Silk & Zari" },
  { id: "embroidery_and_zardozi", label: "Lucknowi Chikankari" },
  { id: "brassware_and_metalcraft", label: "Moradabad Brassware" },
  { id: "pottery_and_ceramics", label: "Khurja Pottery" },
  { id: "carpets_and_durries", label: "Bhadohi Carpets" },
  { id: "woodcraft_and_carving", label: "Saharanpur Woodcraft" },
];

export function KalaSaathiLauncher() {
  const pathname = usePathname();
  const router = useRouter();
  const { locale } = useLanguage();
  const isHi = locale === "hi";

  const [open, setOpen] = useState(false);
  const [panelMode, setPanelMode] = useState<"actions" | "ask" | "report">("actions");
  const [latestReport, setLatestReport] = useState<LatestReportSummary | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);

  // Single-turn craft lookup state (not a chat window)
  const [selectedTopic, setSelectedTopic] = useState("silk_and_zari_sarees");
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [answerText, setAnswerText] = useState<string | null>(null);

  // Detect craft context from page URL when on product or artisan pages
  const pageContext = React.useMemo(() => {
    const p = pathname.toLowerCase();
    if (p.includes("chikankari") || p.includes("lucknow")) {
      return { craft: "Lucknowi Chikankari & Mukaish", categoryId: "embroidery_and_zardozi", district: "Lucknow" };
    }
    if (p.includes("brass") || p.includes("moradabad")) {
      return { craft: "Moradabad Brass & Metalcraft", categoryId: "brassware_and_metalcraft", district: "Moradabad" };
    }
    if (p.includes("khurja") || p.includes("pottery")) {
      return { craft: "Khurja Glazed Pottery", categoryId: "pottery_and_ceramics", district: "Bulandshahr (Khurja)" };
    }
    if (p.includes("bhadohi") || p.includes("carpet")) {
      return { craft: "Bhadohi Hand-Knotted Carpets", categoryId: "carpets_and_durries", district: "Bhadohi" };
    }
    if (p.includes("saharanpur") || p.includes("wood")) {
      return { craft: "Saharanpur Sheesham Woodcraft", categoryId: "woodcraft_and_carving", district: "Saharanpur" };
    }
    if (p.includes("banarasi") || p.includes("varanasi") || p.includes("silk")) {
      return { craft: "Banarasi Silk & Zari Brocade", categoryId: "silk_and_zari_sarees", district: "Varanasi" };
    }
    return null;
  }, [pathname]);

  useEffect(() => {
    if (pageContext?.categoryId) {
      setSelectedTopic(pageContext.categoryId);
    }
  }, [pageContext]);

  async function loadLatestReport() {
    setLoadingReport(true);
    try {
      const res = await fetch("/api/ai/analyze");
      if (res.ok) {
        const data = (await res.json()) as { reports?: LatestReportSummary[] };
        setLatestReport(data.reports?.[0] || null);
      }
    } finally {
      setLoadingReport(false);
    }
  }

  function handleOpenToggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      setPanelMode("actions");
      setAnswerText(null);
    }
  }

  function handleAnalyzeProduct() {
    setOpen(false);
    if (pageContext) {
      router.push(
        `/craft-intelligence?craft=${encodeURIComponent(pageContext.craft)}&district=${encodeURIComponent(pageContext.district)}`
      );
      return;
    }
    router.push("/craft-intelligence");
  }

  function handleUploadPhoto() {
    setOpen(false);
    router.push("/craft-intelligence?action=upload");
  }

  function handleFindArtisan() {
    setOpen(false);
    if (pageContext) {
      router.push(`/artisans?craft=${encodeURIComponent(pageContext.craft)}`);
      return;
    }
    router.push("/artisans");
  }

  async function handleViewLastReport() {
    setPanelMode("report");
    await loadLatestReport();
  }

  async function submitQuickQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (question.trim().length < 2) return;
    setAsking(true);
    setAnswerText(null);
    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          category_id: selectedTopic,
          language: isHi ? "hi" : "en",
          call_remote_vlm: false,
          analysis_context: pageContext
            ? { suggested_districts: [pageContext.district] }
            : {},
        }),
      });
      const data = (await res.json()) as { answer?: string };
      setAnswerText(
        data.answer || "Open the full Craft Intelligence Studio for multi-angle analysis."
      );
    } catch {
      setAnswerText("Craft guidance is temporarily unavailable. Open Craft Intelligence Studio.");
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-[70] flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="कलाSaathi Smart Helper"
          className="w-[calc(100vw-3rem)] max-w-[340px] rounded-2xl border border-[#C59B45]/60 bg-[#FFFDF8] shadow-[0_20px_48px_rgba(22,61,48,0.28)] overflow-hidden"
        >
          {/* Compact Heritage Green Header */}
          <div className="bg-[#163D30] px-4 py-3.5 text-[#FAF7EF] flex items-center justify-between border-b border-[#C59B45]/40">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F2B22] border border-[#C59B45]/60">
                <Sparkles className="h-3.5 w-3.5 text-[#C59B45]" />
              </span>
              <div className="leading-tight">
                <p className="font-editorial text-lg font-semibold tracking-tight">
                  <span lang="hi" className="text-[#C59B45]">
                    कला
                  </span>
                  <span>Saathi</span>
                </p>
                <p className="text-[11px] text-[#E6D5AD]">
                  {isHi ? "शिल्प पहचान और कार्यशाला सहायक" : "Craft & Sourcing Helper"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close कलाSaathi panel"
              className="rounded-md p-1 text-[#FAF7EF]/80 hover:bg-[#FAF7EF]/10 hover:text-[#FAF7EF] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Panel Body */}
          <div className="p-4">
            {panelMode === "actions" && (
              <div className="space-y-2">
                {pageContext && (
                  <p className="text-[11px] text-[#6D4F12] bg-[#F1EAD8] rounded-md px-2.5 py-1.5 font-medium">
                    Context detected: {pageContext.craft} ({pageContext.district})
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleAnalyzeProduct}
                  className="w-full flex items-center justify-between rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] px-3.5 py-2.5 text-left text-sm font-medium text-[#163D30] hover:border-[#C59B45] hover:bg-[#F1EAD8]/60 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <ScanSearch className="h-4 w-4 text-[#C59B45] shrink-0" />
                    <span>{isHi ? "उत्पाद का विश्लेषण करें" : "Analyze Product"}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#52615B]" />
                </button>

                <button
                  type="button"
                  onClick={handleUploadPhoto}
                  className="w-full flex items-center justify-between rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] px-3.5 py-2.5 text-left text-sm font-medium text-[#163D30] hover:border-[#C59B45] hover:bg-[#F1EAD8]/60 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Upload className="h-4 w-4 text-[#C59B45] shrink-0" />
                    <span>{isHi ? "फ़ोटो अपलोड करें" : "Upload Photo"}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#52615B]" />
                </button>

                <button
                  type="button"
                  onClick={() => setPanelMode("ask")}
                  className="w-full flex items-center justify-between rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] px-3.5 py-2.5 text-left text-sm font-medium text-[#163D30] hover:border-[#C59B45] hover:bg-[#F1EAD8]/60 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <BookOpenCheck className="h-4 w-4 text-[#C59B45] shrink-0" />
                    <span>{isHi ? "इस शिल्प के बारे में पूछें" : "Ask About This Craft"}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#52615B]" />
                </button>

                <button
                  type="button"
                  onClick={handleFindArtisan}
                  className="w-full flex items-center justify-between rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] px-3.5 py-2.5 text-left text-sm font-medium text-[#163D30] hover:border-[#C59B45] hover:bg-[#F1EAD8]/60 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Compass className="h-4 w-4 text-[#C59B45] shrink-0" />
                    <span>{isHi ? "उपयुक्त कारीगर खोजें" : "Find Suitable Artisan"}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#52615B]" />
                </button>

                <button
                  type="button"
                  onClick={handleViewLastReport}
                  className="w-full flex items-center justify-between rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] px-3.5 py-2.5 text-left text-sm font-medium text-[#163D30] hover:border-[#C59B45] hover:bg-[#F1EAD8]/60 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <FileCheck2 className="h-4 w-4 text-[#C59B45] shrink-0" />
                    <span>{isHi ? "पिछली AI रिपोर्ट देखें" : "View Last AI Report"}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#52615B]" />
                </button>
              </div>
            )}

            {panelMode === "ask" && (
              <div className="space-y-3 text-xs">
                <button
                  type="button"
                  onClick={() => setPanelMode("actions")}
                  className="inline-flex items-center gap-1 text-[#163D30] font-medium hover:underline cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Quick Actions
                </button>

                <form onSubmit={submitQuickQuestion} className="space-y-2.5">
                  <select
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#DFD5BE] bg-[#FAF7EF] px-2.5 text-xs text-[#163D30]"
                  >
                    {CRAFT_TOPICS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>

                  <Input
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g. How to check genuine handwork cues?"
                    className="h-9 text-xs"
                    required
                  />

                  <Button type="submit" size="sm" className="w-full" disabled={asking}>
                    <Sparkles className="h-3.5 w-3.5" />
                    {asking ? "Checking Craft Knowledge..." : "Get Craft Guidance"}
                  </Button>
                </form>

                {answerText && (
                  <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 text-xs text-[#1A2420] space-y-2 max-h-44 overflow-y-auto">
                    <p>{answerText.replace(/\*\*([^*]+)\*\*/g, "$1")}</p>
                    <Link
                      href="/craft-intelligence"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 font-semibold text-[#163D30] underline"
                    >
                      Open Full Screening Studio
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                )}
              </div>
            )}

            {panelMode === "report" && (
              <div className="space-y-3 text-xs">
                <button
                  type="button"
                  onClick={() => setPanelMode("actions")}
                  className="inline-flex items-center gap-1 text-[#163D30] font-medium hover:underline cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Quick Actions
                </button>

                {loadingReport ? (
                  <p className="text-[#52615B] py-3">Loading latest screening record...</p>
                ) : latestReport ? (
                  <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#163D30]">
                        {latestReport.craftPrediction || "Craft Screening"}
                      </span>
                      <span className="rounded-full bg-[#163D30] px-2 py-0.5 text-[10px] text-[#E6D5AD]">
                        {latestReport.serviceStatus}
                      </span>
                    </div>
                    <p className="text-[#52615B] line-clamp-3">{latestReport.summary}</p>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        setOpen(false);
                        router.push("/craft-intelligence?tab=history");
                      }}
                    >
                      Open Full Report History
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-3.5 space-y-2">
                    <p className="text-[#52615B]">No saved AI screening reports yet.</p>
                    <Button size="sm" className="w-full" onClick={handleUploadPhoto}>
                      Run Your First Craft Check
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fixed Floating Pill Trigger (24px from bottom & right) */}
      <button
        type="button"
        onClick={handleOpenToggle}
        aria-expanded={open}
        aria-label="Open कलाSaathi quick actions"
        className="group inline-flex items-center gap-2 rounded-full border border-[#C59B45]/70 bg-[#163D30] px-5 py-3 text-sm font-semibold text-[#FAF7EF] shadow-[0_10px_28px_rgba(22,61,48,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0F2B22] hover:shadow-[0_14px_34px_rgba(22,61,48,0.36)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B45] focus-visible:ring-offset-2 cursor-pointer"
      >
        <Sparkles className="h-4 w-4 text-[#C59B45] transition-transform duration-300 group-hover:rotate-12" />
        <span className="font-editorial text-base tracking-tight">
          <span lang="hi" className="text-[#C59B45]">
            कला
          </span>
          <span>Saathi</span>
        </span>
      </button>
    </div>
  );
}
