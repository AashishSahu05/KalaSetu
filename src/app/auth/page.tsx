"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, UserPlus, FlaskConical } from "lucide-react";
import { UP_CRAFT_CLUSTERS, UP_DISTRICTS } from "@/lib/craft-catalog";
import { BrandName } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<"BUYER" | "WHOLESALER" | "ARTISAN">("BUYER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessLicenseOrGst, setBusinessLicenseOrGst] = useState("");
  const [craftSpecialization, setCraftSpecialization] = useState(UP_CRAFT_CLUSTERS[0].name);
  const [district, setDistrict] = useState(UP_DISTRICTS[0]);
  const [experienceYears, setExperienceYears] = useState(8);
  const [monthlyCapacityUnits, setMonthlyCapacityUnits] = useState(50);
  const [serviceableRegionsInput, setServiceableRegionsInput] = useState("Uttar Pradesh, Pan-India");
  const [bio, setBio] = useState("");
  const [contactConsentGiven, setContactConsentGiven] = useState(true);
  const [commercialConsentAccepted, setCommercialConsentAccepted] = useState(true);
  const [privacyConsentAccepted, setPrivacyConsentAccepted] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const showDemoHelpers = process.env.NEXT_PUBLIC_PRODUCTION_STRICT !== "true";

  async function submitLogin(loginEmail: string, loginPass: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = (await res.json()) as {
        user?: { role: "BUYER" | "WHOLESALER" | "ARTISAN" | "ADMIN" };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Sign in failed.");
        return;
      }
      const target =
        data.user.role === "ARTISAN"
          ? "/dashboard/artisan"
          : data.user.role === "WHOLESALER"
            ? "/dashboard/wholesaler"
            : data.user.role === "ADMIN"
              ? "/dashboard/admin"
              : "/dashboard/buyer";
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error during sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "login") {
      await submitLogin(email, password);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const serviceableRegions = serviceableRegionsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          phone: phone || undefined,
          organizationName: organizationName || undefined,
          businessLicenseOrGst: role === "WHOLESALER" ? businessLicenseOrGst || undefined : undefined,
          craftSpecialization: role === "ARTISAN" ? craftSpecialization : undefined,
          district: role === "ARTISAN" ? district : undefined,
          experienceYears: role === "ARTISAN" ? experienceYears : undefined,
          monthlyCapacityUnits: role === "ARTISAN" ? monthlyCapacityUnits : undefined,
          serviceableRegions: role === "ARTISAN" ? serviceableRegions : undefined,
          bio: role === "ARTISAN" ? bio : undefined,
          contactConsentGiven: role === "ARTISAN" ? contactConsentGiven : undefined,
          commercialConsentAccepted,
          privacyConsentAccepted,
        }),
      });
      const data = (await res.json()) as {
        user?: { role: "BUYER" | "WHOLESALER" | "ARTISAN" };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Registration failed.");
        return;
      }
      const target =
        data.user.role === "ARTISAN"
          ? "/dashboard/artisan"
          : data.user.role === "WHOLESALER"
            ? "/dashboard/wholesaler"
            : "/dashboard/buyer";
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error during registration.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-12 items-start">
      <div className="lg:col-span-7">
        <Card>
          <CardHeader className="border-b border-[#DFD5BE]">
            <div className="flex items-center justify-between">
              <CardTitle>
                {mode === "login" ? "Sign In to " : "Create Account on "}
                <BrandName className="text-2xl text-[#163D30]" />
              </CardTitle>
              <div className="inline-flex rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={`rounded-md px-3 py-1 font-medium cursor-pointer ${
                    mode === "login" ? "bg-[#163D30] text-[#FAF7EF]" : "text-[#52615B]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className={`rounded-md px-3 py-1 font-medium cursor-pointer ${
                    mode === "register" ? "bg-[#163D30] text-[#FAF7EF]" : "text-[#52615B]"
                  }`}
                >
                  Register
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  <div>
                    <label className="text-xs font-semibold text-[#163D30]">Account Role</label>
                    <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRole("BUYER")}
                        className={`rounded-lg border p-3 text-left text-xs cursor-pointer ${
                          role === "BUYER"
                            ? "border-[#163D30] bg-[#163D30]/5 font-semibold text-[#163D30]"
                            : "border-[#DFD5BE] text-[#52615B]"
                        }`}
                      >
                        Individual Customer
                        <span className="block text-[11px] font-normal text-[#52615B] mt-0.5">
                          Shop, wishlist &amp; commission
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole("WHOLESALER")}
                        className={`rounded-lg border p-3 text-left text-xs cursor-pointer ${
                          role === "WHOLESALER"
                            ? "border-[#163D30] bg-[#163D30]/5 font-semibold text-[#163D30]"
                            : "border-[#DFD5BE] text-[#52615B]"
                        }`}
                      >
                        Wholesaler / Business
                        <span className="block text-[11px] font-normal text-[#52615B] mt-0.5">
                          Bulk RFQs, contracts &amp; B2C resale
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole("ARTISAN")}
                        className={`rounded-lg border p-3 text-left text-xs cursor-pointer ${
                          role === "ARTISAN"
                            ? "border-[#163D30] bg-[#163D30]/5 font-semibold text-[#163D30]"
                            : "border-[#DFD5BE] text-[#52615B]"
                        }`}
                      >
                        Artisan Workshop
                        <span className="block text-[11px] font-normal text-[#52615B] mt-0.5">
                          Direct demand &amp; independence
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-[#163D30]">
                        {role === "ARTISAN" ? "Workshop / Master Name" : "Full Name"}
                      </label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={role === "ARTISAN" ? "e.g. Kabir Handloom Guild" : "Your name"}
                        className="mt-1"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#163D30]">
                        Organization / Brand {role === "WHOLESALER" ? "(Required)" : "(Optional)"}
                      </label>
                      <Input
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        placeholder="Studio, Hotel, or Retail Brand"
                        className="mt-1"
                        required={role === "WHOLESALER"}
                      />
                    </div>
                  </div>

                  {role === "WHOLESALER" && (
                    <div>
                      <label className="text-xs font-semibold text-[#163D30]">
                        GST / Business Registration (Optional)
                      </label>
                      <Input
                        value={businessLicenseOrGst}
                        onChange={(e) => setBusinessLicenseOrGst(e.target.value)}
                        placeholder="e.g. 09XXXXX1234X1Z5"
                        className="mt-1"
                      />
                    </div>
                  )}

                  {role === "ARTISAN" && (
                    <div className="space-y-3 rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-4">
                      <p className="text-xs font-semibold text-[#6D4F12]">
                        Workshop Onboarding Details (Verification Pending until review)
                      </p>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className="text-xs text-[#52615B]">Craft Specialization</label>
                          <select
                            value={craftSpecialization}
                            onChange={(e) => setCraftSpecialization(e.target.value)}
                            className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-2.5 text-sm"
                          >
                            {UP_CRAFT_CLUSTERS.map((c) => (
                              <option key={c.slug} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-[#52615B]">Years Exp.</label>
                          <Input
                            type="number"
                            min={0}
                            value={experienceYears}
                            onChange={(e) => setExperienceYears(Number(e.target.value))}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="text-xs text-[#52615B]">UP District</label>
                          <select
                            value={district}
                            onChange={(e) => setDistrict(e.target.value)}
                            className="mt-1 h-10 w-full rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-2.5 text-sm"
                          >
                            {UP_DISTRICTS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-[#52615B]">Monthly Capacity (Units)</label>
                          <Input
                            type="number"
                            min={1}
                            value={monthlyCapacityUnits}
                            onChange={(e) => setMonthlyCapacityUnits(Number(e.target.value))}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="text-xs text-[#52615B]">Serviceable Locations</label>
                          <Input
                            value={serviceableRegionsInput}
                            onChange={(e) => setServiceableRegionsInput(e.target.value)}
                            placeholder="Uttar Pradesh, Delhi NCR, Pan-India"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-[#52615B]">Business Phone</label>
                          <Input
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91-98XXX-XXXXX"
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-[#52615B]">Short Workshop Bio</label>
                        <Textarea
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          placeholder="Describe your craft techniques, looms/tools, and custom capabilities..."
                          className="mt-1 min-h-[70px]"
                        />
                      </div>
                      <label className="flex items-start gap-2 text-xs text-[#163D30] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={contactConsentGiven}
                          onChange={(e) => setContactConsentGiven(e.target.checked)}
                          className="mt-0.5 accent-[#163D30]"
                        />
                        <span>
                          Display workshop business contact to buyers/wholesalers (consent-based;
                          update anytime from Artisan Dashboard).
                        </span>
                      </label>
                    </div>
                  )}

                  <div className="space-y-2 rounded-lg border border-[#DFD5BE] bg-[#FFFDF8] p-3 text-xs text-[#52615B]">
                    <label className="flex items-start gap-2 cursor-pointer text-[#163D30]">
                      <input
                        type="checkbox"
                        checked={commercialConsentAccepted}
                        onChange={(e) => setCommercialConsentAccepted(e.target.checked)}
                        required
                        className="mt-0.5 accent-[#163D30]"
                      />
                      <span>
                        I agree to कलाSetu artisan-attribution commercial terms &amp; sandbox demo
                        safeguards.
                      </span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer text-[#163D30]">
                      <input
                        type="checkbox"
                        checked={privacyConsentAccepted}
                        onChange={(e) => setPrivacyConsentAccepted(e.target.checked)}
                        required
                        className="mt-0.5 accent-[#163D30]"
                      />
                      <span>
                        I consent to identity &amp; workshop verification review for onboarding
                        approval.
                      </span>
                    </label>
                  </div>
                </>
              )}

              <div>
                <label className="text-xs font-semibold text-[#163D30]">Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#163D30]">Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="mt-1"
                  required
                />
              </div>

              {error && <p className="text-sm font-medium text-[#8B261D]">{error}</p>}

              <Button type="submit" className="w-full" size="lg" disabled={busy}>
                {mode === "login" ? (
                  <>
                    <KeyRound className="h-4 w-4" />
                    {busy ? "Signing In..." : "Sign In"}
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    {busy ? "Creating Account..." : "Create Account"}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Seeded Demo Accounts Helper (Hidden in Strict Production Mode) */}
      {showDemoHelpers && (
      <div className="lg:col-span-5 space-y-4">
        <Card className="border-[#C59B45]/50 bg-[#FFFDF8]">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <FlaskConical className="h-5 w-5 text-[#C59B45]" />
              Four-Role Demo Accounts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[#52615B]">
            <p>
              Sign in with one click to test each role across the three-sided commerce ecosystem:
            </p>

            <div className="space-y-2">
              <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#163D30]">Individual Customer (Silver)</p>
                  <p>buyer.demo@kalasetu.local</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => submitLogin("buyer.demo@kalasetu.local", "DemoBuyer@2026")}
                >
                  Use Customer
                </Button>
              </div>

              <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#163D30]">Wholesaler / Business (Gold)</p>
                  <p>wholesaler.demo@kalasetu.local</p>
                </div>
                <Button
                  size="sm"
                  variant="gold"
                  disabled={busy}
                  onClick={() => submitLogin("wholesaler.demo@kalasetu.local", "DemoWholesaler@2026")}
                >
                  Use Wholesaler
                </Button>
              </div>

              <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#163D30]">Artisan (Varanasi Silk)</p>
                  <p>weaver.varanasi@kalasetu.local</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => submitLogin("weaver.varanasi@kalasetu.local", "DemoArtisan@2026")}
                >
                  Use Artisan
                </Button>
              </div>

              <div className="rounded-lg border border-[#DFD5BE] bg-[#FAF7EF] p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#163D30]">Admin (Verification)</p>
                  <p>admin.demo@kalasetu.local</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => submitLogin("admin.demo@kalasetu.local", "DemoAdmin@2026")}
                >
                  Use Admin
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      )}
    </div>
  );
}
