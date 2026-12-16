"use client";

import React, { useState } from "react";
import {
  MessageSquareText,
  PhoneCall,
  Send,
  ShieldAlert,
  Volume2,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export interface MessagingMsgDto {
  id: string;
  direction: string;
  payloadText: string;
  dtmfKey: string | null;
  intentTag: string | null;
  createdAt: string;
}

export interface MessagingSessionDto {
  id: string;
  sessionCode: string;
  channel: string;
  artisanId: string | null;
  phoneMasked: string;
  language: string;
  transportMode: string;
  currentMenu: string;
  artisan?: {
    id: string;
    displayName: string;
    district: string;
  } | null;
  messages: MessagingMsgDto[];
}

export interface MessagingArtisanOption {
  id: string;
  displayName: string;
  district: string;
  craftSpecialization: string;
}

export function ArtisanConnectClient({
  mode,
  initialSessions,
  artisans,
}: {
  mode: string;
  initialSessions: MessagingSessionDto[];
  artisans: MessagingArtisanOption[];
}) {
  const [selectedArtisanId, setSelectedArtisanId] = useState(artisans[0]?.id || "");
  const [language, setLanguage] = useState<"hi" | "en">("hi");
  const [waInput, setWaInput] = useState("");
  const [sendingWa, setSendingWa] = useState(false);
  const [sendingIvr, setSendingIvr] = useState(false);
  const [speakIvr, setSpeakIvr] = useState(false);

  const [sessions, setSessions] = useState<MessagingSessionDto[]>(initialSessions);

  const activeWaSession = sessions.find(
    (s) => s.channel === "WHATSAPP" && (!selectedArtisanId || s.artisanId === selectedArtisanId)
  );
  const activeIvrSession = sessions.find(
    (s) =>
      s.channel === "IVR_MISSED_CALL" &&
      (!selectedArtisanId || s.artisanId === selectedArtisanId)
  );

  function upsertSession(updated: MessagingSessionDto) {
    setSessions((prev) => {
      const idx = prev.findIndex((s) => s.id === updated.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [updated, ...prev];
    });
  }

  async function sendWhatsAppTurn(text: string) {
    if (!text.trim()) return;
    setSendingWa(true);
    try {
      const res = await fetch("/api/webhooks/artisan-messaging", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "WHATSAPP",
          artisanId: selectedArtisanId || undefined,
          language,
          message: text.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.session) {
        upsertSession(data.session);
        setWaInput("");
      }
    } finally {
      setSendingWa(false);
    }
  }

  async function sendIvrTurn(dtmfKey?: string) {
    setSendingIvr(true);
    try {
      const res = await fetch("/api/webhooks/artisan-messaging", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "IVR_MISSED_CALL",
          artisanId: selectedArtisanId || undefined,
          language,
          dtmfKey,
        }),
      });
      const data = await res.json();
      if (res.ok && data.session) {
        upsertSession(data.session);
        if (
          speakIvr &&
          data.outbound?.payloadText &&
          typeof window !== "undefined" &&
          "speechSynthesis" in window
        ) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(data.outbound.payloadText);
          utter.lang = data.session.language === "hi" ? "hi-IN" : "en-IN";
          window.speechSynthesis.speak(utter);
        }
      }
    } finally {
      setSendingIvr(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Explicit Working vs Sandbox Disclosure */}
      <div className="rounded-xl border border-amber-300 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5">
        <ShieldAlert className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">
            Transport Status: {mode === "LIVE_PROVIDER_CONFIGURED" ? "Live Provider Configured" : "Sandbox Webhook Simulator"}
          </span>{" "}
          — Webhook session state, artisan order/RFQ/advance PostgreSQL lookups, and bidirectional
          message persistence are <strong>working end-to-end</strong>. External Meta WhatsApp Cloud
          API &amp; Exotel/Twilio telecom trunks are simulated locally until carrier API credentials
          are added.
        </div>
      </div>

      {/* Workshop & Language Controls */}
      <div className="rounded-xl border border-[#DFD5BE] bg-[#FFFDF8] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#52615B] mr-2">
              Workshop Endpoint
            </label>
            <select
              value={selectedArtisanId}
              onChange={(e) => setSelectedArtisanId(e.target.value)}
              className="h-9 rounded-md border border-[#DFD5BE] bg-[#FAF7EF] px-3 text-xs font-medium text-[#163D30]"
            >
              {artisans.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.displayName} ({a.district})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLanguage("hi")}
              className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                language === "hi"
                  ? "bg-[#163D30] text-[#FAF7EF]"
                  : "bg-[#FAF7EF] text-[#163D30] border border-[#DFD5BE]"
              }`}
            >
              हिंदी
            </button>
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                language === "en"
                  ? "bg-[#163D30] text-[#FAF7EF]"
                  : "bg-[#FAF7EF] text-[#163D30] border border-[#DFD5BE]"
              }`}
            >
              English
            </button>
          </div>
        </div>

        <Badge variant="demo">Webhook Simulator · Persisted in PostgreSQL</Badge>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left: WhatsApp Workshop Messaging Simulator */}
        <Card className="lg:col-span-6 overflow-hidden">
          <CardHeader className="bg-[#163D30] text-[#FAF7EF] flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="text-[#FAF7EF] flex items-center gap-2 text-lg">
                <MessageSquareText className="h-5 w-5 text-[#C59B45]" />
                WhatsApp Artisan Channel (Sandbox)
              </CardTitle>
              <p className="text-xs text-[#E6D5AD] mt-0.5">
                Low-bandwidth workshop updates, RFQ alerts &amp; instant quote replies
              </p>
            </div>
            {activeWaSession && (
              <Badge variant="gold" className="text-[10px]">
                {activeWaSession.sessionCode}
              </Badge>
            )}
          </CardHeader>

          <CardContent className="p-4 space-y-4">
            <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-3.5 h-72 overflow-y-auto space-y-2.5">
              {!activeWaSession || activeWaSession.messages.length === 0 ? (
                <p className="text-xs text-[#52615B] text-center py-12">
                  Send &ldquo;STATUS&rdquo;, &ldquo;RFQS&rdquo;, or tap a quick command below to
                  start the workshop WhatsApp thread.
                </p>
              ) : (
                activeWaSession.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[88%] rounded-xl px-3 py-2 text-xs whitespace-pre-line ${
                      m.direction === "INBOUND"
                        ? "ml-auto bg-[#163D30] text-[#FAF7EF]"
                        : "mr-auto border border-[#DFD5BE] bg-[#FFFDF8] text-[#1A2420]"
                    }`}
                  >
                    <p>{m.payloadText}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        m.direction === "INBOUND" ? "text-[#E6D5AD]" : "text-[#52615B]"
                      }`}
                    >
                      {m.direction === "INBOUND" ? "Artisan" : "कलाSetu Bot"} · {m.intentTag}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["MENU", "STATUS", "RFQS", "QUOTE 5200", "HI", "EN"].map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  disabled={sendingWa}
                  onClick={() => void sendWhatsAppTurn(cmd)}
                  className="rounded-full border border-[#DFD5BE] bg-[#FAF7EF] px-2.5 py-1 text-[11px] font-semibold text-[#163D30] hover:border-[#C59B45] cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendWhatsAppTurn(waInput);
              }}
              className="flex gap-2"
            >
              <Input
                value={waInput}
                onChange={(e) => setWaInput(e.target.value)}
                placeholder="Type WhatsApp reply (e.g. STATUS, RFQS, QUOTE 6500)..."
                required
              />
              <Button type="submit" disabled={sendingWa}>
                <Send className="h-4 w-4" />
                Send
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right: Missed-Call Feature-Phone IVR Simulator */}
        <Card className="lg:col-span-6 overflow-hidden">
          <CardHeader className="bg-[#0F2B22] text-[#FAF7EF] flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="text-[#FAF7EF] flex items-center gap-2 text-lg">
                <PhoneCall className="h-5 w-5 text-[#C59B45]" />
                Missed-Call &amp; DTMF IVR (Sandbox)
              </CardTitle>
              <p className="text-xs text-[#E6D5AD] mt-0.5">
                Toll-free callback simulation for zero-smartphone workshops
              </p>
            </div>
            {activeIvrSession && (
              <Badge variant="gold" className="text-[10px]">
                {activeIvrSession.sessionCode}
              </Badge>
            )}
          </CardHeader>

          <CardContent className="p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="gold"
                size="sm"
                disabled={sendingIvr}
                onClick={() => void sendIvrTurn(undefined)}
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Trigger Missed-Call Callback
              </Button>

              <label className="inline-flex items-center gap-1.5 text-xs text-[#52615B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={speakIvr}
                  onChange={(e) => setSpeakIvr(e.target.checked)}
                  className="accent-[#163D30]"
                />
                <Volume2 className="h-3.5 w-3.5 text-[#C59B45]" />
                Voice IVR Audio
              </label>
            </div>

            {/* Keypad */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { key: "1", label: "Press 1 · Orders & RFQs" },
                { key: "2", label: "Press 2 · Advance Ledger" },
                { key: "3", label: "Press 3 · Confirm Capacity" },
                { key: "9", label: "Press 9 · Toggle Language" },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  disabled={sendingIvr}
                  onClick={() => void sendIvrTurn(btn.key)}
                  className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-2.5 text-left hover:border-[#C59B45] transition-colors cursor-pointer"
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#163D30] text-[11px] font-bold text-[#FAF7EF]">
                    {btn.key}
                  </span>
                  <span className="block text-[11px] font-medium text-[#163D30] mt-1">
                    {btn.label.split("·")[1]}
                  </span>
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-[#DFD5BE] bg-[#FAF7EF] p-3.5 h-56 overflow-y-auto space-y-2.5">
              {!activeIvrSession || activeIvrSession.messages.length === 0 ? (
                <p className="text-xs text-[#52615B] text-center py-8">
                  Tap &ldquo;Trigger Missed-Call Callback&rdquo; or press DTMF key 1, 2, 3, or 9 to
                  hear live workshop order &amp; sandbox advance responses.
                </p>
              ) : (
                activeIvrSession.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-lg px-3 py-2 text-xs ${
                      m.direction === "INBOUND"
                        ? "bg-[#F1EAD8] text-[#163D30] font-semibold"
                        : "border border-[#DFD5BE] bg-[#FFFDF8] text-[#1A2420]"
                    }`}
                  >
                    <p>{m.payloadText}</p>
                    <p className="text-[10px] text-[#52615B] mt-0.5 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3 text-[#C59B45]" />
                      {m.direction === "INBOUND" ? "DTMF / Call Event" : "IVR Prompt"} ·{" "}
                      {m.intentTag}
                    </p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
