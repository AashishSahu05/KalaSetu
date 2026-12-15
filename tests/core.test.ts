import test from "node:test";
import assert from "node:assert/strict";
import { signSessionToken, verifySessionToken } from "../src/lib/auth";
import { getDictionary } from "../src/lib/i18n";
import { runCraftIntelligenceAnalysis } from "../src/lib/ai-client";
import { formatInr, generateReferenceCode } from "../src/lib/utils";
import { calculateFairPriceFloor } from "../src/lib/fair-pricing";
import { computeLoyaltyTier, getLoyaltyBenefits } from "../src/lib/loyalty";
import { IMAGE_ATTRIBUTIONS } from "../src/lib/image-attributions";

test("session tokens sign and verify accurately and reject tampering", () => {
  const token = signSessionToken({ userId: "user_123", role: "WHOLESALER" });
  const verified = verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.userId, "user_123");
  assert.equal(verified.role, "WHOLESALER");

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

test("Fair Price Floor calculator covers materials, labor, overhead, and artisan profit", () => {
  const breakdown = calculateFairPriceFloor({
    materialCostInr: 1000,
    laborHours: 10,
    hourlyCraftWageInr: 200,
    skillComplexityMultiplier: 1.5,
    workshopOverheadPercent: 10,
    artisanMarginPercent: 20,
  });
  assert.equal(breakdown.materialCostInr, 1000);
  assert.equal(breakdown.laborCostInr, 3000);
  assert.equal(breakdown.overheadInr, 400);
  assert.equal(breakdown.artisanProfitInr, 880);
  assert.equal(breakdown.fairPriceFloorInr, 5280);
  assert.ok(breakdown.recommendedWholesaleInr > breakdown.fairPriceFloorInr);
});

test("Loyalty tiers compute Silver, Gold, and Platinum fee reductions accurately", () => {
  assert.equal(computeLoyaltyTier(5000, 1), "STANDARD");
  assert.equal(computeLoyaltyTier(20000, 2), "SILVER");
  assert.equal(computeLoyaltyTier(80000, 5), "GOLD");
  assert.equal(computeLoyaltyTier(300000, 12), "PLATINUM");

  assert.equal(getLoyaltyBenefits("STANDARD").platformFeePercent, 5.0);
  assert.equal(getLoyaltyBenefits("SILVER").platformFeePercent, 4.0);
  assert.equal(getLoyaltyBenefits("GOLD").platformFeePercent, 3.0);
  assert.equal(getLoyaltyBenefits("PLATINUM").platformFeePercent, 2.0);
});

test("Image attributions record all local CC-licensed craft photographs", () => {
  assert.equal(IMAGE_ATTRIBUTIONS.length, 12);
  for (const img of IMAGE_ATTRIBUTIONS) {
    assert.ok(img.localPath.startsWith("/images/crafts/"));
    assert.ok(img.license.length > 0);
    assert.ok(img.artist.length > 0);
  }
});

test("INR currency formatting and reference code generation work", () => {
  assert.match(formatInr(12500), /12,500/);
  const code = generateReferenceCode("CUST");
  assert.match(code, /^CUST-\d{4}-/);
});
