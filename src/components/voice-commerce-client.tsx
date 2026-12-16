"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mic,
  MicOff,
  Volume2,
  Send,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Info,
  PackageCheck,
  Store,
} from "lucide-react";
import { formatInr } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export interface VoiceLogItem {
  id: string;
  language: string;
  transcript: string;
  detectedIntent: string;
  actionSummary: string;
  executionMode: string;
  createdAt: string;
}

interface VoiceResponsePayload {
  parsed?: {
    intent: string;
    craftType: string | null;
    district: string | null;
    priceInr: number | null;
    quantity: number | null;
    productTitle: string | null;
    replyEn: string;
    replyHi: string;
  };
  log?: VoiceLogItem;
  artisans?: Array<{
    id: string;
    slug: string;
    displayName: string;
    craftSpecialization: string;
    district: string;
    verificationStatus: string;
  }>;
  orders?: Array<{
    id: string;
    orderNumber: string;
    title: string;
    status: string;
    quantity: number;
    totalAmountInr: number;
  }>;
  createdProduct?: {
    id: string;
    slug: string;
    title: string;
    priceInr: number;
    inventoryCount: number;
  } | null;
  actionUrl?: string | null;
  actionSummary?: string;
  error?: string;
}

const VOICE_PRESETS: Array<{ label: string; lang: "hi-IN" | "en-IN"; phrase: string }> = [
  {
    label: "Hindi · Search Varanasi Weavers",
    lang: "hi-IN",
    phrase: "वाराणसी के बनारसी सिल्क कारीगर खोजो",
  },
  {
    label: "Hindi · List Craft to Catalogue",
    lang: "hi-IN",
    phrase: "लखनऊ चिकनकारी कुर्ता जोड़ो कीमत 2800 रुपये 12 पीस स्टॉक",
  },
  {
    label: "English · Commission Request",
    lang: "en-IN",
    phrase: "Commission 40 Moradabad engraved brass lamps",
  },
  {
    label: "English · Check Live Orders",
    lang: "en-IN",
    phrase: "Show my active orders status",
  },
];

export function VoiceCommerceClient({
  initialLogs,
  userRole,
}: {
  initialLogs: VoiceLogItem[];
  userRole: string | null;
}) {
  const [language, setLanguage] = useState<"hi-IN" | "en-IN">("hi-IN");
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [speakBack, setSpeakBack] = useState(false);
  const [autoPublishProduct, setAutoPublishProduct] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [result, setResult] = useState<VoiceResponsePayload | null>(null);
  const [logs, setLogs] = useState<VoiceLogItem[]>(initialLogs);

  function speakText(text: string, lang: "hi-IN" | "en-IN") {
    if (!speakBack || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    window.speechSynthesis.speak(utter);
  }

  async function runVoiceCommand(spokenText: string, lang: "hi-IN" | "en-IN" = language) {
    if (!spokenText.trim()) return;
    setProcessing(true);
    setMicNote(null);

    try {
      const res = await fetch("/api/voice-commerce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: spokenText.trim(),
          language: lang,
          autoPublishProduct,
        }),
      });
      const data = (await res.json()) as VoiceResponsePayload;
      setResult(data);
      if (data.log) {
        setLogs((prev) => [data.log!, ...prev].slice(0, 12));
      }
      if (data.parsed) {
        speakText(lang === "hi-IN" ? data.parsed.replyHi : data.parsed.replyEn, lang);
      }
    } catch {
      setResult({ error: "Network error running voice command." });
    } finally {
      setProcessing(false);
    }
  }

  function startBrowserVoice() {
    setMicNote(null);
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setMicNote(
        "Browser SpeechRecognition API is unavailable in this environment. Use the Hindi/English command presets or type any spoken phrase below to test the server bilingual NLU & DB execution."
      );
      return;
    }

    try {
      const rec = new Rec();
      rec.lang = language;
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (ev) => {
        const text = ev.results?.[0]?.[0]?.transcript || "";
        setTranscript(text);
        if (text) void runVoiceCommand(text, language);
      };
      rec.onerror = () => {
        setListening(false);
        setMicNote("Microphone capture could not start—use preset buttons or text command input.");
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
      setMicNote("Unable to start browser microphone—use preset or text command.");
    }
  }

  return (
    <div className="space-y-8">
      {/* Architecture Boundary Disclosure */}
      <div className="rounded-xl border border-[#C59B45]/50 bg-[#F1EAD8]/75 px-4 py-3 text-xs text-[#1A2420] flex items-start gap-2.5">
        <Info className="h-4 w-4 text-[#6D4F12] shrink-0 mt-0.5" />
        <span>
          <strong>Working vs. Browser Runtime Note:</strong> Bilingual Hindi/English intent
          extraction, PostgreSQL query/catalogue actions, and voice execution history are{" "}
          <strong>live</strong> without paid external speech credits. Live microphone capture uses
          your browser&apos;s native Web Speech API where supported, with instant simulator presets
          and typed fallback.
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Zero-UI Large Tap Voice Console */}
        <Card className="lg:col-span-6 overflow-hidden">
          <CardHeader className="bg-[#163D30] text-[#FAF7EF] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-[#FAF7EF] flex items-center gap-2">
                <Mic className="h-5 w-5 text-[#C59B45]" />
                Tap-to-Speak Bilingual Console
              </CardTitle>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLanguage("hi-IN")}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                    language === "hi-IN"
                      ? "bg-[#C59B45] text-[#163D30]"
                      : "bg-[#0F2B22] text-[#FAF7EF]"
                  }`}
                >
                  हिंदी (hi-IN)
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("en-IN")}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                    language === "en-IN"
                      ? "bg-[#C59B45] text-[#163D30]"
                      : "bg-[#0F2B22] text-[#FAF7EF]"
                  }`}
                >
                  English (en-IN)
                </button>
              </div>
            </div>
            <p className="text-xs text-[#E6D5AD]">
              Speak naturally to find workshops, draft commissions, inspect orders, or publish
              products without filling multi-page forms.
            </p>
          </CardHeader>

          <CardContent className="p-5 space-y-5">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C59B45]/60 bg-[#FAF7EF] p-6 text-center space-y-3">
              <button
                type="button"
                onClick={startBrowserVoice}
                disabled={processing}
                className={`flex h-20 w-20 items-center justify-center rounded-full border-2 shadow-lg transition-transform cursor-pointer ${
                  listening
                    ? "border-red-500 bg-red-600 text-white animate-pulse scale-105"
                    : "border-[#C59B45] bg-[#163D30] text-[#FAF7EF] hover:scale-105"
                }`}
                aria-label="Start microphone voice command"
              >
                {listening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8 text-[#C59B45]" />}
              </button>
              <p className="text-sm font-semibold text-[#163D30]">
                {listening
                  ? "Listening via browser microphone..."
                  : language === "hi-IN"
                    ? "बोलने के लिए माइक दबाएँ या नीचे कमांड लिखें"
                    : "Tap microphone to speak or run a command below"}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#52615B]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={speakBack}
                    onChange={(e) => setSpeakBack(e.target.checked)}
                    className="accent-[#163D30]"
                  />
                  <Volume2 className="h-3.5 w-3.5 text-[#C59B45]" />
                  Audio Voice Readback
                </label>

                {userRole === "ARTISAN" && (
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoPublishProduct}
                      onChange={(e) => setAutoPublishProduct(e.target.checked)}
                      className="accent-[#163D30]"
                    />
                    Auto-Publish Product Listing
                  </label>
                )}
              </div>
            </div>

            {micNote && (
              <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                {micNote}
              </p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runVoiceCommand(transcript, language);
              }}
              className="flex gap-2"
            >
              <Input
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder={
                  language === "hi-IN"
                    ? "जैसे: वाराणसी के बनारसी सिल्क कारीगर खोजो"
                    : "e.g. Find Moradabad brass artisans or List kurta price 2400 qty 8"
                }
                required
              />
              <Button type="submit" disabled={processing}>
                <Send className="h-4 w-4" />
                {processing ? "Running..." : "Execute"}
              </Button>
            </form>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52615B]">
                One-Tap Voice Command Presets
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {VOICE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setLanguage(preset.lang);
                      setTranscript(preset.phrase);
                      void runVoiceCommand(preset.phrase, preset.lang);
                    }}
                    className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-2.5 text-left hover:border-[#C59B45] transition-colors cursor-pointer"
                  >
                    <p className="text-[11px] font-semibold text-[#6D4F12]">{preset.label}</p>
                    <p className="text-xs text-[#163D30] mt-0.5 line-clamp-1">{preset.phrase}</p>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Structured Result & Action Feed */}
        <div className="lg:col-span-6 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#163D30]">
                <Sparkles className="h-5 w-5 text-[#C59B45]" />
                Zero-UI Execution Output
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!result ? (
                <p className="text-sm text-[#52615B] py-4">
                  Execute a Hindi or English voice command to see parsed entities and live
                  PostgreSQL results here.
                </p>
              ) : result.error ? (
                <p className="text-sm text-red-700">{result.error}</p>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#C59B45]/50 bg-[#FAF7EF] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <Badge variant="heritage">{result.parsed?.intent}</Badge>
                      {result.log && <Badge variant="outline">{result.log.executionMode}</Badge>}
                    </div>
                    <p className="text-sm font-semibold text-[#163D30]">
                      {language === "hi-IN" ? result.parsed?.replyHi : result.parsed?.replyEn}
                    </p>
                    <p className="text-xs text-[#52615B]">{result.actionSummary}</p>

                    <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                      {result.parsed?.district && (
                        <span className="rounded bg-[#F1EAD8] px-2 py-0.5 text-[#163D30]">
                          District: {result.parsed.district}
                        </span>
                      )}
                      {result.parsed?.craftType && (
                        <span className="rounded bg-[#F1EAD8] px-2 py-0.5 text-[#163D30]">
                          Craft: {result.parsed.craftType}
                        </span>
                      )}
                      {result.parsed?.priceInr && (
                        <span className="rounded bg-[#F1EAD8] px-2 py-0.5 text-[#163D30]">
                          Price: {formatInr(result.parsed.priceInr)}
                        </span>
                      )}
                      {result.parsed?.quantity && (
                        <span className="rounded bg-[#F1EAD8] px-2 py-0.5 text-[#163D30]">
                          Qty: {result.parsed.quantity}
                        </span>
                      )}
                    </div>
                  </div>

                  {result.createdProduct && (
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs space-y-1">
                      <p className="font-semibold text-emerald-950 flex items-center gap-1.5">
                        <PackageCheck className="h-4 w-4" />
                        Published Directly to Catalog: {result.createdProduct.title}
                      </p>
                      <p className="text-emerald-900">
                        {formatInr(result.createdProduct.priceInr)} ·{" "}
                        {result.createdProduct.inventoryCount} pcs stock
                      </p>
                    </div>
                  )}

                  {result.artisans && result.artisans.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#52615B]">
                        Matched Workshops ({result.artisans.length})
                      </p>
                      {result.artisans.map((a) => (
                        <Link
                          key={a.id}
                          href={`/artisans/${a.slug}`}
                          className="flex items-center justify-between rounded-xl border border-[#DFD5BE] bg-[#FFFDF8] p-3 hover:border-[#C59B45]"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#163D30] flex items-center gap-1.5">
                              <Store className="h-3.5 w-3.5 text-[#C59B45]" />
                              {a.displayName}
                            </p>
                            <p className="text-xs text-[#52615B]">
                              {a.craftSpecialization} · {a.district}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-[#163D30]" />
                        </Link>
                      ))}
                    </div>
                  )}

                  {result.orders && result.orders.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#52615B]">
                        Active Orders ({result.orders.length})
                      </p>
                      {result.orders.map((o) => (
                        <div
                          key={o.id}
                          className="rounded-xl border border-[#DFD5BE] bg-[#FFFDF8] p-3 text-xs flex items-center justify-between"
                        >
                          <div>
                            <p className="font-semibold text-[#163D30]">
                              {o.orderNumber} · {o.title}
                            </p>
                            <p className="text-[#52615B]">
                              Qty: {o.quantity} · {formatInr(o.totalAmountInr)}
                            </p>
                          </div>
                          <Badge variant="outline">{o.status}</Badge>
                        </div>
                      ))}
                    </div>
                  )}

                  {result.actionUrl && (
                    <Button variant="gold" size="sm" asChild>
                      <Link href={result.actionUrl}>
                        Continue to Destination Workflow
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base text-[#163D30] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#C59B45]" />
                Recent Voice Execution History ({logs.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {logs.length === 0 ? (
                <p className="text-[#52615B]">No voice commands recorded yet.</p>
              ) : (
                logs.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#163D30]">{l.detectedIntent}</span>
                      <span className="text-[11px] text-[#52615B]">{l.language}</span>
                    </div>
                    <p className="text-[#1A2420]">&ldquo;{l.transcript}&rdquo;</p>
                    <p className="text-[#52615B]">{l.actionSummary}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
