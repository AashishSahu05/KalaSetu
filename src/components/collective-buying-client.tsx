"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, PlusCircle, CheckCircle2 } from "lucide-react";
import { formatInr } from "@/lib/utils";
import { UP_CRAFT_CLUSTERS } from "@/lib/craft-catalog";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export interface CollectivePoolView {
  id: string;
  poolCode: string;
  title: string;
  craftCategory: string;
  district: string;
  targetUnits: number;
  committedUnits: number;
  unitPriceTargetInr: number;
  description: string;
  status: string;
  isDemo: boolean;
  artisan: {
    slug: string;
    displayName: string;
    district: string;
    craftSpecialization: string;
  };
  _count: { participants: number };
}

export function CollectiveBuyingClient({
  pools,
  artisans,
  isAuthenticated,
}: {
  pools: CollectivePoolView[];
  artisans: Array<{ id: string; displayName: string; district: string; craftSpecialization: string }>;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [joinQty, setJoinQty] = useState<Record<string, number>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Create pool state
  const [showCreate, setShowCreate] = useState(false);
  const [artisanId, setArtisanId] = useState(artisans[0]?.id || "");
  const [title, setTitle] = useState("");
  const [targetUnits, setTargetUnits] = useState(100);
  const [unitPriceTargetInr, setUnitPriceTargetInr] = useState(950);
  const [description, setDescription] = useState("");

  async function joinPool(poolId: string) {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    setBusyId(poolId);
    setMessage(null);
    try {
      const units = Math.max(1, joinQty[poolId] || 10);
      const res = await fetch("/api/collective-pools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "JOIN", poolId, unitsBooked: units }),
      });
      if (res.ok) {
        setMessage(`Booked ${units} units into collective batch pool.`);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function createPool(e: React.FormEvent) {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    const art = artisans.find((a) => a.id === artisanId);
    setBusyId("create");
    try {
      const res = await fetch("/api/collective-pools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE",
          artisanId,
          title,
          craftCategory: art?.craftSpecialization || UP_CRAFT_CLUSTERS[0].name,
          district: art?.district || "Varanasi",
          targetUnits,
          unitPriceTargetInr,
          description,
        }),
      });
      if (res.ok) {
        setShowCreate(false);
        setTitle("");
        setDescription("");
        setMessage("Collective buying pool created.");
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#52615B] max-w-2xl">
          Aggregate demand across multiple buyers or boutiques to meet workshop minimum batch
          thresholds while preserving full artisan attribution and fair wages.
        </p>
        <Button variant="outline" onClick={() => setShowCreate((v) => !v)}>
          <PlusCircle className="h-4 w-4" />
          {showCreate ? "Close Form" : "Start a Collective Pool"}
        </Button>
      </div>

      {message && (
        <div className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {message}
        </div>
      )}

      {showCreate && (
        <Card className="border-[#C59B45]">
          <CardHeader>
            <CardTitle>Launch a Collective Purchasing Pool</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createPool} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Partner Artisan Workshop
                  </label>
                  <select
                    value={artisanId}
                    onChange={(e) => setArtisanId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-3 text-sm"
                  >
                    {artisans.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.displayName} ({a.district})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">Pool Title</label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Moradabad Engraved Brass Coasters Collective Run"
                    className="mt-1"
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Target Batch Units (min 10)
                  </label>
                  <Input
                    type="number"
                    min={10}
                    value={targetUnits}
                    onChange={(e) => setTargetUnits(Number(e.target.value))}
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#163D30]">
                    Target Unit Price (INR)
                  </label>
                  <Input
                    type="number"
                    min={50}
                    value={unitPriceTargetInr}
                    onChange={(e) => setUnitPriceTargetInr(Number(e.target.value))}
                    className="mt-1"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#163D30]">Batch Description</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe specs, finish, and collective delivery timeline..."
                  className="mt-1"
                  required
                />
              </div>
              <Button type="submit" disabled={busyId === "create"}>
                Publish Collective Pool
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {pools.map((pool) => {
          const pct = Math.min(100, Math.round((pool.committedUnits / pool.targetUnits) * 100));
          return (
            <Card key={pool.id} className="flex flex-col">
              <CardContent className="p-6 space-y-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#6D4F12]">{pool.poolCode}</span>
                  <div className="flex gap-1.5">
                    {pool.isDemo && <Badge variant="demo">Sample Pool</Badge>}
                    <Badge variant={pool.status === "TARGET_MET" ? "verified" : "heritage"}>
                      {pool.status}
                    </Badge>
                  </div>
                </div>

                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#163D30]">
                    {pool.title}
                  </h2>
                  <p className="text-xs text-[#6D4F12] mt-0.5">
                    Crafted by{" "}
                    <Link href={`/artisans/${pool.artisan.slug}`} className="underline font-medium">
                      {pool.artisan.displayName}
                    </Link>{" "}
                    · {pool.district}
                  </p>
                </div>

                <p className="text-sm text-[#52615B]">{pool.description}</p>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-[#163D30]">
                    <span>
                      {pool.committedUnits} / {pool.targetUnits} units committed ({pct}%)
                    </span>
                    <span>{pool._count.participants} buyer(s)</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1EAD8]">
                    <div
                      className="h-full rounded-full bg-[#163D30] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-auto pt-3 border-t border-[#DFD5BE] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#52615B]">Target Unit Rate</p>
                    <p className="text-lg font-bold text-[#163D30]">
                      {formatInr(pool.unitPriceTargetInr)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={1}
                      value={joinQty[pool.id] ?? 10}
                      onChange={(e) =>
                        setJoinQty((prev) => ({
                          ...prev,
                          [pool.id]: Number(e.target.value),
                        }))
                      }
                      className="w-20"
                    />
                    <Button
                      size="sm"
                      disabled={busyId === pool.id}
                      onClick={() => joinPool(pool.id)}
                    >
                      <Users className="h-3.5 w-3.5" />
                      Join Batch
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
