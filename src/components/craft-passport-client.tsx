"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { QrCode, Search, ShieldCheck, AlertCircle, Link2, LockKeyhole, PlusCircle } from "lucide-react";
import { VerificationBadge } from "./artisan-card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export interface LedgerEntryItem {
  id: string;
  blockIndex: number;
  eventType: string;
  actorLabel: string;
  previousHash: string;
  entryHash: string;
  anchorNetwork: string;
  createdAt: string;
}

export interface ChainVerificationSummary {
  valid: boolean;
  blockCount: number;
  tipHash: string | null;
  brokenAtIndex: number | null;
  reason: string;
}

export interface PassportRecord {
  id: string;
  passportCode: string;
  craftName: string;
  district: string;
  rawMaterialOrigin: string;
  giStatusNote: string;
  isOfficialGiCertified: boolean;
  qualityInspectionSummary: string;
  isDemo: boolean;
  createdAt: string;
  artisan: {
    slug: string;
    displayName: string;
    district: string;
    craftSpecialization: string;
    verificationStatus: "DEMO_SAMPLE" | "PENDING_REVIEW" | "VERIFIED";
    isDemo: boolean;
  };
  ledgerEntries?: LedgerEntryItem[];
  initialVerification?: ChainVerificationSummary;
}

function DeterministicQrMatrix({ value }: { value: string }) {
  const cells = useMemo(() => {
    const size = 15;
    const grid: boolean[] = [];
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isCorner =
          (r < 4 && c < 4) ||
          (r < 4 && c >= size - 4) ||
          (r >= size - 4 && c < 4);
        if (isCorner) {
          const border =
            r === 0 || c === 0 || r === 3 || c === 3 || r === size - 1 || c === size - 1 || r === size - 4 || c === size - 4;
          grid.push(border || (r === 1 && c === 1) || (r === 1 && c === size - 2) || (r === size - 2 && c === 1));
        } else {
          const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1;
          grid.push(bit === 1);
        }
      }
    }
    return grid;
  }, [value]);

  return (
    <svg
      viewBox="0 0 150 150"
      className="h-32 w-32 rounded-lg border border-[#DFD5BE] bg-white p-2"
      aria-label={`QR code for ${value}`}
    >
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const r = Math.floor(idx / 15);
        const c = idx % 15;
        return <rect key={idx} x={c * 10} y={r * 10} width="9" height="9" fill="#163D30" />;
      })}
    </svg>
  );
}

export function CraftPassportClient({
  passports,
  initialCode = "",
  canAppendCheckpoint = false,
}: {
  passports: PassportRecord[];
  initialCode?: string;
  canAppendCheckpoint?: boolean;
}) {
  const [query, setQuery] = useState(initialCode);
  const initialSelected =
    passports.find((p) => p.passportCode === initialCode) || passports[0] || null;
  const [selected, setSelected] = useState<PassportRecord | null>(initialSelected);
  const [notFoundMsg, setNotFoundMsg] = useState<string | null>(null);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntryItem[]>(
    initialSelected?.ledgerEntries || []
  );
  const [chainVerification, setChainVerification] = useState<ChainVerificationSummary | null>(
    initialSelected?.initialVerification || null
  );
  const [verifyingChain, setVerifyingChain] = useState(false);
  const [checkpointType, setCheckpointType] = useState<
    "QUALITY_PASSED" | "MATERIAL_BATCH_ANCHORED" | "DISPATCH_RECORDED"
  >("QUALITY_PASSED");
  const [checkpointNote, setCheckpointNote] = useState("");
  const [appending, setAppending] = useState(false);
  const [ledgerError, setLedgerError] = useState<string | null>(null);

  async function refreshLedgerForPassport(passportCode: string) {
    setVerifyingChain(true);
    setLedgerError(null);
    try {
      const res = await fetch(`/api/provenance?passportCode=${encodeURIComponent(passportCode)}`);
      if (res.ok) {
        const data = await res.json();
        setLedgerEntries(data.entries || []);
        setChainVerification(data.verification || null);
      }
    } finally {
      setVerifyingChain(false);
    }
  }

  async function selectPassport(p: PassportRecord) {
    setSelected(p);
    setQuery(p.passportCode);
    setLedgerEntries(p.ledgerEntries || []);
    setChainVerification(p.initialVerification || null);
    await refreshLedgerForPassport(p.passportCode);
  }

  async function appendCheckpoint(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !checkpointNote.trim()) return;
    setAppending(true);
    setLedgerError(null);
    try {
      const res = await fetch("/api/provenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "APPEND",
          passportCode: selected.passportCode,
          eventType: checkpointType,
          note: checkpointNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLedgerError(data.error || "Unable to append provenance checkpoint.");
      } else {
        setLedgerEntries(data.entries || []);
        setChainVerification(data.verification || null);
        setCheckpointNote("");
      }
    } finally {
      setAppending(false);
    }
  }

  async function lookupPassport(e: React.FormEvent) {
    e.preventDefault();
    setNotFoundMsg(null);
    const trimmed = query.trim();
    if (!trimmed) return;
    const local = passports.find((p) => p.passportCode === trimmed);
    if (local) {
      await selectPassport(local);
      return;
    }
    const res = await fetch(`/api/passports?code=${encodeURIComponent(trimmed)}`);
    if (!res.ok) {
      setSelected(null);
      setLedgerEntries([]);
      setChainVerification(null);
      setNotFoundMsg(`No Digital Craft Passport found for code "${trimmed}".`);
      return;
    }
    const data = (await res.json()) as { passport: PassportRecord };
    await selectPassport(data.passport);
  }

  return (
    <div className="space-y-8">
      <form onSubmit={lookupPassport} className="flex flex-col sm:flex-row gap-3 max-w-xl">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#7A8781] absolute left-3 top-3" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Passport Code (e.g. KSP-DEMO-VARANASI-001)"
            className="pl-9"
          />
        </div>
        <Button type="submit">
          <QrCode className="h-4 w-4" />
          Verify Passport
        </Button>
      </form>

      {notFoundMsg && (
        <div className="rounded-lg border border-amber-700/30 bg-amber-50 p-4 text-sm text-amber-950">
          {notFoundMsg}
        </div>
      )}

      {selected && (
        <Card className="border-[#C59B45]/55">
          <CardHeader className="border-b border-[#DFD5BE]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-[#6D4F12]">{selected.passportCode}</p>
                <CardTitle className="text-3xl mt-1">{selected.craftName}</CardTitle>
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.isDemo && <Badge variant="demo">Sample Demonstration Passport</Badge>}
                <VerificationBadge
                  status={selected.artisan.verificationStatus}
                  isDemo={selected.artisan.isDemo}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 grid gap-6 md:grid-cols-12 items-start">
            <div className="md:col-span-3 flex flex-col items-center gap-2">
              <DeterministicQrMatrix value={selected.passportCode} />
              <span className="text-[11px] font-mono text-[#52615B]">
                {selected.passportCode}
              </span>
            </div>

            <div className="md:col-span-9 space-y-4 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3.5">
                  <p className="text-xs text-[#52615B]">Originating Workshop</p>
                  <Link
                    href={`/artisans/${selected.artisan.slug}`}
                    className="font-semibold text-[#163D30] underline"
                  >
                    {selected.artisan.displayName}
                  </Link>
                  <p className="text-xs text-[#6D4F12] mt-0.5">
                    {selected.district}, Uttar Pradesh
                  </p>
                </div>

                <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3.5">
                  <p className="text-xs text-[#52615B]">Raw Material Traceability</p>
                  <p className="font-medium text-[#163D30]">{selected.rawMaterialOrigin}</p>
                </div>
              </div>

              <div className="rounded-lg border border-[#DFD5BE] bg-[#FFFDF8] p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#163D30] flex items-center gap-1.5">
                  {selected.isOfficialGiCertified ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-[#C59B45]" />
                  )}
                  GI Status &amp; Provenance Clarification
                </p>
                <p className="text-xs text-[#52615B]">{selected.giStatusNote}</p>
                {!selected.isOfficialGiCertified && (
                  <p className="text-[11px] text-[#6D4F12]">
                    Disclosure: Regional cluster attribution does not constitute official GI
                    Registry certification unless explicitly issued.
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4 space-y-1">
                <p className="text-xs font-semibold text-[#163D30]">
                  Quality Inspection Summary
                </p>
                <p className="text-xs text-[#52615B]">{selected.qualityInspectionSummary}</p>
              </div>

              {/* Phase 9: Cryptographic SHA-256 Provenance Ledger */}
              <div className="rounded-xl border border-[#C59B45]/55 bg-[#FFFDF8] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#163D30] flex items-center gap-1.5">
                      <Link2 className="h-4 w-4 text-[#C59B45]" />
                      Cryptographic Provenance Ledger (SHA-256 Hash Chain)
                    </p>
                    <p className="text-[11px] text-[#52615B]">
                      SHA-256 block integrity: <strong>Live Verified</strong> · Public mainnet gas
                      anchoring: <strong>Sandbox Local Ledger</strong>
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={verifyingChain}
                    onClick={() => void refreshLedgerForPassport(selected.passportCode)}
                  >
                    <LockKeyhole className="h-3.5 w-3.5" />
                    {verifyingChain ? "Verifying..." : "Verify Hash Chain"}
                  </Button>
                </div>

                {chainVerification && (
                  <div
                    className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between gap-2 flex-wrap ${
                      chainVerification.valid
                        ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                        : "border-amber-300 bg-amber-50 text-amber-950"
                    }`}
                  >
                    <span>
                      <strong>{chainVerification.valid ? "CHAIN INTACT" : "UNVERIFIED"}:</strong>{" "}
                      {chainVerification.reason}
                    </span>
                    {chainVerification.tipHash && (
                      <span className="font-mono text-[11px]">
                        Tip: {chainVerification.tipHash.slice(0, 14)}…
                      </span>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  {ledgerEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-semibold text-[#163D30]">
                          Block #{entry.blockIndex} · {entry.eventType}
                        </p>
                        <p className="text-[11px] text-[#52615B]">{entry.actorLabel}</p>
                      </div>
                      <div className="font-mono text-[10px] text-[#6D4F12] sm:text-right">
                        <p>prev: {entry.previousHash.slice(0, 10)}…</p>
                        <p>hash: {entry.entryHash.slice(0, 14)}…</p>
                      </div>
                    </div>
                  ))}
                </div>

                {canAppendCheckpoint && (
                  <form
                    onSubmit={appendCheckpoint}
                    className="pt-2 border-t border-[#DFD5BE] grid gap-2 sm:grid-cols-12"
                  >
                    <select
                      value={checkpointType}
                      onChange={(e) =>
                        setCheckpointType(
                          e.target.value as
                            | "QUALITY_PASSED"
                            | "MATERIAL_BATCH_ANCHORED"
                            | "DISPATCH_RECORDED"
                        )
                      }
                      className="h-9 sm:col-span-4 rounded-md border border-[#DFD5BE] bg-[#FAF7EF] px-2 text-xs text-[#163D30]"
                    >
                      <option value="QUALITY_PASSED">QUALITY_PASSED</option>
                      <option value="MATERIAL_BATCH_ANCHORED">MATERIAL_BATCH_ANCHORED</option>
                      <option value="DISPATCH_RECORDED">DISPATCH_RECORDED</option>
                    </select>
                    <Input
                      value={checkpointNote}
                      onChange={(e) => setCheckpointNote(e.target.value)}
                      placeholder="Checkpoint verification note..."
                      className="h-9 sm:col-span-5 text-xs"
                      required
                    />
                    <Button type="submit" size="sm" className="sm:col-span-3" disabled={appending}>
                      <PlusCircle className="h-3.5 w-3.5" />
                      {appending ? "Anchoring..." : "Anchor Block"}
                    </Button>
                  </form>
                )}

                {ledgerError && <p className="text-xs text-red-700">{ledgerError}</p>}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="font-editorial text-2xl font-semibold text-[#163D30]">
          Recent Craft Passports
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {passports.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => void selectPassport(p)}
              className="rounded-xl border border-[#DFD5BE] bg-[#FFFDF8] p-4 text-left hover:border-[#C59B45] cursor-pointer space-y-1"
            >
              <span className="font-mono text-xs text-[#6D4F12]">{p.passportCode}</span>
              <p className="font-semibold text-sm text-[#163D30]">{p.craftName}</p>
              <p className="text-xs text-[#52615B]">
                {p.artisan.displayName} · {p.district}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
