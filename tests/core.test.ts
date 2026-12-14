import test from "node:test";
import assert from "node:assert/strict";
import { signSessionToken, verifySessionToken } from "../src/lib/auth";
import { getDictionary } from "../src/lib/i18n";
import { runCraftIntelligenceAnalysis } from "../src/lib/ai-client";
import { formatInr, generateReferenceCode } from "../src/lib/utils";
import { FUTURE_INTELLIGENCE_MODULES } from "../src/lib/future-modules";

test("session tokens sign and verify accurately and reject tampering", () => {
  const token = signSessionToken({ userId: "user_123", role: "ARTISAN" });
  const verified = verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.userId, "user_123");
  assert.equal(verified.role, "ARTISAN");

  const tampered = `${token.slice(0, -4)}xxxx`;
  assert.equal(verifySessionToken(tampered), null);
});

test("bilingual dictionaries keep brand suffix Setu and provide English/Hindi copy", () => {
  const en = getDictionary("en");
  const hi = getDictionary("hi");
  assert.equal(en.brandSuffix, "Setu");
  assert.equal(hi.brandSuffix, "Setu");
  assert.ok(en.hero.primaryCta.length > 0);
  assert.ok(hi.hero.primaryCta.length > 0);
  assert.notEqual(en.hero.title, hi.hero.title);
});

test("AI client handles unreachable FastAPI service gracefully without fabricating predictions", async () => {
  const previousUrl = process.env.KALASETU_AI_API_URL;
  process.env.KALASETU_AI_API_URL = "http://127.0.0.1:59999";
  try {
    const res = await runCraftIntelligenceAnalysis({
      mode: "MANUAL",
      craftHint: "Banarasi Silk & Zari Brocade",
      districtHint: "Varanasi",
      materialNotes: "Katan silk",
    });
    assert.equal(res.serviceStatus, "UNAVAILABLE_FALLBACK");
    assert.equal(res.craftPrediction, null);
    assert.equal(res.districtPrediction, null);
    assert.ok(res.disclaimers.length >= 2);
  } finally {
    if (previousUrl === undefined) {
      delete process.env.KALASETU_AI_API_URL;
    } else {
      process.env.KALASETU_AI_API_URL = previousUrl;
    }
  }
});

test("INR currency formatting and reference code generation work", () => {
  assert.match(formatInr(12500), /12,500/);
  const code = generateReferenceCode("CUST");
  assert.match(code, /^CUST-\d{4}-/);
});

test("future intelligence modules stay explicitly marked as PLANNED_EXTENSION", () => {
  assert.equal(FUTURE_INTELLIGENCE_MODULES.length, 8);
  for (const mod of FUTURE_INTELLIGENCE_MODULES) {
    assert.equal(mod.status, "PLANNED_EXTENSION");
  }
});
