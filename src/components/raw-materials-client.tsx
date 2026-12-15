"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Boxes, CheckCircle2, PlusCircle, ShieldCheck } from "lucide-react";
import { formatInr } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export interface RawMaterialSupplierView {
  id: string;
  supplierCode: string;
  name: string;
  district: string;
  specialty: string;
  contactInfo: string;
  verifiedCluster: boolean;
  isDemo: boolean;
  listings: Array<{
    id: string;
    title: string;
    materialGrade: string;
    unit: string;
    pricePerUnitInr: number;
    availableUnits: number;
    originRegion: string;
    description: string;
  }>;
}

export interface RawMaterialBatchView {
  id: string;
  batchCode: string;
  quantityUnits: number;
  totalCostInr: number;
  qualityGrade: string;
  originTrace: string;
  status: string;
  listing: {
    title: string;
    unit: string;
    supplier: { name: string; district: string; supplierCode: string };
  };
}

export function RawMaterialsClient({
  suppliers,
  batches,
  isAuthenticated,
  canRegisterSupplier,
}: {
  suppliers: RawMaterialSupplierView[];
  batches: RawMaterialBatchView[];
  isAuthenticated: boolean;
  canRegisterSupplier: boolean;
}) {
  const router = useRouter();
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [showRegister, setShowRegister] = useState(false);

  // Supplier registration fields
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("Varanasi");
  const [specialty, setSpecialty] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [listingTitle, setListingTitle] = useState("");
  const [materialGrade, setMaterialGrade] = useState("");
  const [unit, setUnit] = useState("kg");
  const [pricePerUnitInr, setPricePerUnitInr] = useState(2400);
  const [availableUnits, setAvailableUnits] = useState(100);
  const [description, setDescription] = useState("");

  async function procureBatch(listingId: string) {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    setBusyId(listingId);
    setMsg(null);
    try {
      const quantityUnits = Math.max(1, qtyMap[listingId] || 5);
      const res = await fetch("/api/raw-materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "PROCURE_BATCH", listingId, quantityUnits }),
      });
      const json = (await res.json()) as { batch?: { batchCode: string }; error?: string };
      if (!res.ok) {
        setMsg(json.error || "Could not allocate raw material batch.");
        return;
      }
      setMsg(`Traced raw material batch ${json.batch?.batchCode} allocated in sandbox.`);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function registerSupplier(e: React.FormEvent) {
    e.preventDefault();
    setBusyId("register");
    setMsg(null);
    try {
      const res = await fetch("/api/raw-materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REGISTER_SUPPLIER",
          name,
          district,
          specialty,
          contactInfo,
          listingTitle,
          materialGrade,
          unit,
          pricePerUnitInr,
          availableUnits,
          description,
        }),
      });
      if (res.ok) {
        setShowRegister(false);
        setName("");
        setListingTitle("");
        setMsg("Raw material supplier & listing registered.");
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
          Source verified regional raw materials (silk yarn, tested zari, solid brass ingots,
          stoneware clay, seasoned sheesham) with batch-level origin codes linked into Craft
          Passports.
        </p>
        {canRegisterSupplier ? (
          <Button variant="outline" onClick={() => setShowRegister((v) => !v)}>
            <PlusCircle className="h-4 w-4" />
            {showRegister ? "Close Form" : "Register Supplier & Batch"}
          </Button>
        ) : (
          !isAuthenticated && (
            <Button variant="outline" asChild>
              <Link href="/auth">Sign In to Procure Batches</Link>
            </Button>
          )
        )}
      </div>

      {msg && (
        <div className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-950 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      {showRegister && (
        <Card className="border-[#C59B45]">
          <CardHeader>
            <CardTitle>Register Raw Material Supplier &amp; Initial Stock</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={registerSupplier} className="grid gap-3 sm:grid-cols-2 text-xs">
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Supplier Name" required />
              <Input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" required />
              <Input value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="Specialty (e.g. Mulberry Silk Yarn)" required />
              <Input value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} placeholder="Cluster Contact Info" required />
              <Input value={listingTitle} onChange={(e) => setListingTitle(e.target.value)} placeholder="Listing Title" required />
              <Input value={materialGrade} onChange={(e) => setMaterialGrade(e.target.value)} placeholder="Grade (e.g. 20/22 Denier A-Grade)" required />
              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit (kg/spool)" required />
                <Input type="number" min={10} value={pricePerUnitInr} onChange={(e) => setPricePerUnitInr(Number(e.target.value))} placeholder="Price/Unit INR" required />
                <Input type="number" min={1} value={availableUnits} onChange={(e) => setAvailableUnits(Number(e.target.value))} placeholder="Available Units" required />
              </div>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Origin traceability & testing note..."
                className="sm:col-span-2"
                required
              />
              <div>
                <Button type="submit" size="sm" disabled={busyId === "register"}>
                  Save Supplier Listing
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Supplier Directory & Listings */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {suppliers.map((sup) => (
          <Card key={sup.id} className="flex flex-col">
            <CardHeader className="border-b border-[#DFD5BE]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#6D4F12]">{sup.supplierCode}</span>
                <Badge variant={sup.isDemo ? "demo" : sup.verifiedCluster ? "verified" : "heritage"}>
                  {sup.isDemo ? "Sample Supplier" : sup.verifiedCluster ? "Verified Cluster" : "Registered"}
                </Badge>
              </div>
              <CardTitle className="text-2xl pt-1">{sup.name}</CardTitle>
              <p className="text-xs text-[#52615B]">
                {sup.district} · {sup.specialty}
              </p>
            </CardHeader>
            <CardContent className="p-5 space-y-4 flex-1">
              {sup.listings.map((item) => (
                <div key={item.id} className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between font-semibold text-[#163D30]">
                    <span>{item.title}</span>
                    <span>
                      {formatInr(item.pricePerUnitInr)}/{item.unit}
                    </span>
                  </div>
                  <p className="text-[#52615B]">
                    Grade: {item.materialGrade} · Stock: {item.availableUnits} {item.unit}
                  </p>
                  <p className="text-[#52615B]">{item.description}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <Input
                      type="number"
                      min={1}
                      max={item.availableUnits}
                      value={qtyMap[item.id] ?? 5}
                      onChange={(e) =>
                        setQtyMap((prev) => ({ ...prev, [item.id]: Number(e.target.value) }))
                      }
                      className="w-20 h-8"
                    />
                    <Button
                      size="sm"
                      disabled={busyId === item.id || item.availableUnits === 0}
                      onClick={() => procureBatch(item.id)}
                    >
                      <Boxes className="h-3.5 w-3.5" />
                      Allocate Batch
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Traced Batches Ledger */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#C59B45]" />
            Traced Raw Material Batches ({batches.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          {batches.map((b) => (
            <div
              key={b.id}
              className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="font-semibold text-[#163D30]">
                  <span className="font-mono text-[#6D4F12] mr-2">{b.batchCode}</span>
                  {b.listing.title} ({b.quantityUnits} {b.listing.unit})
                </p>
                <p className="text-[#52615B]">
                  Origin Trace: {b.originTrace} · Grade {b.qualityGrade}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#163D30]">{formatInr(b.totalCostInr)}</span>
                <Badge variant="outline">{b.status}</Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
