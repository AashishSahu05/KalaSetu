import test from "node:test";
import assert from "node:assert/strict";
import { signSessionToken, verifySessionToken } from "../src/lib/auth";
import { getDictionary } from "../src/lib/i18n";
import { checkAiServiceHealth, runCraftIntelligenceAnalysis, askMacroAssistant } from "../src/lib/ai-client";
import { formatInr, generateReferenceCode } from "../src/lib/utils";
import { calculateFairPriceFloor } from "../src/lib/fair-pricing";
import { computeLoyaltyTier, getLoyaltyBenefits } from "../src/lib/loyalty";
import { IMAGE_ATTRIBUTIONS } from "../src/lib/image-attributions";
import { generateKhakaBlueprint } from "../src/lib/khaka-engine";
import { computeClusterDemandMetrics } from "../src/lib/demand-intelligence";
import { parseVoiceCommand } from "../src/lib/voice-nlu";
import { buildArtisanMessagingReply, resolveTransportMode } from "../src/lib/artisan-messaging";
import {
  computeProvenanceHash,
  GENESIS_PREVIOUS_HASH,
  verifyProvenanceChain,
} from "../src/lib/provenance-ledger";
import {
  checkRateLimit,
  hasValidImageMagicBytes,
  validateSameOrigin,
} from "../src/lib/security";
import { getExternalIntegrationStatuses } from "../src/lib/integrations";
import { canUserAccessAsset } from "../src/lib/private-storage";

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
      categoryId: "silk_and_zari_sarees",
      claimedDistrict: "Varanasi",
      imageBase64: "iVBORw0KGgo=",
      imageName: "test.png",
      mimeType: "image/png",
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

test("AI client connects to FastAPI /analyze-multi and /assistant endpoints", async () => {
  const originalFetch = globalThis.fetch;
  const previousUrl = process.env.KALASETU_AI_API_URL;
  process.env.KALASETU_AI_API_URL = "http://127.0.0.1:8008";
  let sawAnalyzeMulti = false;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.endsWith("/health")) {
      return new Response(JSON.stringify({ status: "ok", districts_loaded: 75 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (url.endsWith("/analyze-multi")) {
      sawAnalyzeMulti = init?.body instanceof FormData;
      return new Response(
        JSON.stringify({
          resolved_category_id: "silk_and_zari_sarees",
          category_display_name: "Silk & Zari Sarees (Banarasi, Lalitpur)",
          model_capability_tier: "experimental_feasibility_only",
          product_recognition: {
            prediction: "silk_and_zari_sarees",
            confidence: 0.91,
            top_k: [{ category_id: "silk_and_zari_sarees", probability: 0.91 }],
          },
          associated_odop_districts: [
            { district_code: "UP-75", district: "Varanasi", odop_products: ["Banarasi Silk Sarees"] },
          ],
          visual_manufacturing_assessment: {
            prediction: "uncertain",
            abstained: true,
            visual_cues: ["Dense silk warp", "Metallic zari weft"],
          },
          cv_analysis_by_angle: {
            front: { sufficient_clarity: true, features: { laplacian_clarity: 2800 } },
          },
          adaption_multimodal_inference: {
            executed: true,
            parsed: {
              model: "qwen3.8-27b",
              parsed_json: {
                product_family: "Banarasi silk brocade",
                detected_material: "Mulberry silk with zari",
                visual_assessment: "abstain",
                confidence: 0.55,
              },
            },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url.endsWith("/assistant")) {
      return new Response(
        JSON.stringify({
          answer: "Check reverse zari floats for kadhua interlock.",
          source_mode: "local_grounded_knowledge",
          citations: [{ district_code: "UP-75", district: "Varanasi", odop_product: "Banarasi Silk" }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response("Not Found", { status: 404 });
  }) as typeof fetch;

  try {
    const health = await checkAiServiceHealth();
    assert.equal(health.reachable, true);

    const analysis = await runCraftIntelligenceAnalysis({
      mode: "AUTO",
      imageBase64: "iVBORw0KGgo=",
      imageName: "brocade.png",
      mimeType: "image/png",
    });
    assert.equal(sawAnalyzeMulti, true);
    assert.equal(analysis.serviceStatus, "LIVE");
    assert.equal(analysis.craftPrediction, "Silk & Zari Sarees (Banarasi, Lalitpur)");
    assert.equal(analysis.districtPrediction, "Varanasi");
    assert.equal(analysis.confidenceScore, 0.91);
    assert.equal(analysis.visualEvidence.length, 2);

    const assistantReply = await askMacroAssistant({
      question: "What should I check on the reverse?",
      category_id: "silk_and_zari_sarees",
      language: "en",
    });
    assert.equal(assistantReply.ok, true);
    assert.match(assistantReply.answer, /kadhua/);
  } finally {
    globalThis.fetch = originalFetch;
    if (previousUrl === undefined) delete process.env.KALASETU_AI_API_URL;
    else process.env.KALASETU_AI_API_URL = previousUrl;
  }
});

test("AI Khaka engine generates sanitized vector SVG blueprints with craft specs", () => {
  const result = generateKhakaBlueprint({
    title: "Test <script> & Zari Pallu",
    craftTradition: "Banarasi Silk & Zari Brocade",
    district: "Varanasi",
    motifTheme: "Floral Kairi",
    symmetryType: "jangla-repeat",
    repeatInches: 4,
    primaryColor: "#163D30",
    accentColor: "not-a-color",
  });
  assert.ok(result.svgBlueprint.startsWith("<svg"));
  assert.ok(!result.svgBlueprint.includes("<script>"));
  assert.match(result.svgBlueprint, /&lt;script&gt;/);
  assert.match(result.svgBlueprint, /#C59B45/);
  assert.match(result.loomOrToolSpec, /Pit-loom/i);
  assert.ok(result.estimatedSamplingHours >= 4);
});

test("Demand intelligence aggregates cluster utilization and pressure accurately", () => {
  const clusters = computeClusterDemandMetrics({
    artisans: [
      {
        id: "a1",
        craftSpecialization: "Banarasi Silk & Zari Brocade",
        district: "Varanasi",
        monthlyCapacityUnits: 100,
        estimatedLeadDays: 14,
        verificationStatus: "DEMO_SAMPLE",
      },
      {
        id: "a2",
        craftSpecialization: "Moradabad Engraved Brassware",
        district: "Moradabad",
        monthlyCapacityUnits: 200,
        estimatedLeadDays: 10,
        verificationStatus: "VERIFIED",
      },
    ],
    customRequests: [{ craftType: "Banarasi Silk & Zari Brocade", district: "Varanasi", quantity: 30, unitBudgetInr: 5000 }],
    rfqs: [{ craftType: "Banarasi Silk & Zari Brocade", district: "Varanasi", quantity: 70, unitBudgetInr: 4500 }],
    orders: [{ craftType: "Moradabad Engraved Brassware", district: "Moradabad", quantity: 20, totalAmountInr: 20000 }],
    pools: [],
  });
  const banarasi = clusters.find((c) => c.district === "Varanasi");
  const moradabad = clusters.find((c) => c.district === "Moradabad");
  assert.ok(banarasi && moradabad);
  assert.equal(banarasi.totalDemandUnits, 100);
  assert.equal(banarasi.utilizationRatio, 1);
  assert.equal(banarasi.pressure, "HIGH_DEMAND");
  assert.equal(moradabad.utilizationRatio, 0.1);
  assert.equal(moradabad.pressure, "SURPLUS_CAPACITY");
});

test("Voice NLU extracts Hindi Devanagari listing, artisan search, and commission intents", () => {
  const listCmd = parseVoiceCommand(
    "लखनऊ चिकनकारी कुर्ता जोड़ो कीमत २८०० रुपये १२ पीस स्टॉक",
    "hi-IN"
  );
  assert.equal(listCmd.intent, "LIST_PRODUCT");
  assert.equal(listCmd.district, "Lucknow");
  assert.equal(listCmd.priceInr, 2800);
  assert.equal(listCmd.quantity, 12);

  const searchCmd = parseVoiceCommand("वाराणसी के बनारसी सिल्क कारीगर खोजो", "hi-IN");
  assert.equal(searchCmd.intent, "SEARCH_ARTISAN");
  assert.equal(searchCmd.district, "Varanasi");

  const commissionCmd = parseVoiceCommand("Commission 40 Moradabad brass lamps", "en-IN");
  assert.equal(commissionCmd.intent, "DRAFT_COMMISSION");
  assert.equal(commissionCmd.quantity, 40);
  assert.equal(commissionCmd.district, "Moradabad");
});

test("WhatsApp and Missed-Call IVR state machine handles live workshop context cleanly", () => {
  const ctx = {
    artisanDisplayName: "Ansari Pitloom Brocade Guild",
    district: "Varanasi",
    activeOrderCount: 3,
    openRfqCount: 2,
    sandboxAdvanceTotalInr: 45000,
    latestOrderNumber: "ORD-2026-001",
    latestRfqNumber: "RFQ-2026-009",
  };

  const waStatus = buildArtisanMessagingReply({
    channel: "WHATSAPP",
    language: "en",
    message: "STATUS",
    context: ctx,
  });
  assert.equal(waStatus.intentTag, "WHATSAPP_ORDER_STATUS");
  assert.match(waStatus.replyText, /3 active orders/);
  assert.match(waStatus.replyText, /ORD-2026-001/);

  const ivrAdvance = buildArtisanMessagingReply({
    channel: "IVR_MISSED_CALL",
    language: "en",
    dtmfKey: "2",
    context: ctx,
  });
  assert.equal(ivrAdvance.intentTag, "IVR_ADVANCE_BALANCE");
  assert.match(ivrAdvance.replyText, /45,000/);
  assert.match(ivrAdvance.replyText, /Sandbox/i);

  assert.equal(resolveTransportMode(), "SANDBOX_WEBHOOK_SIMULATOR");
});

test("Provenance ledger SHA-256 hash chain verifies integrity and detects tampering", () => {
  const ts0 = "2026-12-01T10:00:00.000Z";
  const payload0 = { craftName: "Banarasi Silk Stole", district: "Varanasi" };
  const hash0 = computeProvenanceHash({
    blockIndex: 0,
    passportCode: "KSP-TEST-01",
    eventType: "PASSPORT_MINTED",
    actorLabel: "Weaver Guild",
    payloadJson: payload0,
    previousHash: GENESIS_PREVIOUS_HASH,
    createdAtIso: ts0,
  });

  const ts1 = "2026-12-02T12:00:00.000Z";
  const payload1 = { note: "Zari inspected", district: "Varanasi" };
  const hash1 = computeProvenanceHash({
    blockIndex: 1,
    passportCode: "KSP-TEST-01",
    eventType: "QUALITY_PASSED",
    actorLabel: "QA Check",
    payloadJson: payload1,
    previousHash: hash0,
    createdAtIso: ts1,
  });

  const validResult = verifyProvenanceChain("KSP-TEST-01", [
    {
      blockIndex: 0,
      eventType: "PASSPORT_MINTED",
      actorLabel: "Weaver Guild",
      payloadJson: payload0,
      previousHash: GENESIS_PREVIOUS_HASH,
      entryHash: hash0,
      createdAtIso: ts0,
    },
    {
      blockIndex: 1,
      eventType: "QUALITY_PASSED",
      actorLabel: "QA Check",
      payloadJson: { district: "Varanasi", note: "Zari inspected" }, // intentionally reordered keys (jsonb check)
      previousHash: hash0,
      entryHash: hash1,
      createdAtIso: ts1,
    },
  ]);
  assert.equal(validResult.valid, true);
  assert.equal(validResult.blockCount, 2);

  const tampered = verifyProvenanceChain("KSP-TEST-01", [
    {
      blockIndex: 0,
      eventType: "PASSPORT_MINTED",
      actorLabel: "Weaver Guild",
      payloadJson: payload0,
      previousHash: GENESIS_PREVIOUS_HASH,
      entryHash: hash0,
      createdAtIso: ts0,
    },
    {
      blockIndex: 1,
      eventType: "QUALITY_PASSED",
      actorLabel: "QA Check",
      payloadJson: { district: "Lucknow", note: "Zari inspected" }, // tampered district!
      previousHash: hash0,
      entryHash: hash1,
      createdAtIso: ts1,
    },
  ]);
  assert.equal(tampered.valid, false);
  assert.equal(tampered.brokenAtIndex, 1);
});

test("Security helpers enforce rate limits, image magic bytes, same-origin CSRF, and sandbox adapter defaults", () => {
  const key = `test-rl-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
  const blocked = checkRateLimit(key, 2, 60_000);
  assert.equal(blocked.allowed, false);

  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 1]);
  assert.equal(hasValidImageMagicBytes(validPng, "image/png"), true);
  assert.equal(hasValidImageMagicBytes(Buffer.from("<svg><script/></svg>"), "image/png"), false);

  const goodReq = new Request("https://kalasetu.example.in/api/orders", {
    method: "POST",
    headers: {
      origin: "https://kalasetu.example.in",
      host: "kalasetu.example.in",
    },
  });
  assert.equal(validateSameOrigin(goodReq), true);

  const evilReq = new Request("https://kalasetu.example.in/api/orders", {
    method: "POST",
    headers: {
      origin: "https://evil.attacker.test",
      host: "kalasetu.example.in",
    },
  });
  assert.equal(validateSameOrigin(evilReq), false);

  const adapters = getExternalIntegrationStatuses();
  assert.ok(adapters.length >= 6);
  assert.ok(adapters.every((a) => a.mode === "SANDBOX_ONLY" || a.mode === "DISABLED"));

  // Private storage access checks
  assert.equal(
    canUserAccessAsset(
      { id: "buyer_1", role: "BUYER" },
      { ownerId: "artisan_1", purpose: "VERIFICATION_DOC" }
    ),
    false
  );
  assert.equal(
    canUserAccessAsset(
      { id: "artisan_1", role: "ARTISAN" },
      { ownerId: "artisan_1", purpose: "VERIFICATION_DOC" }
    ),
    true
  );
  assert.equal(
    canUserAccessAsset(
      { id: "admin_1", role: "ADMIN" },
      { ownerId: "artisan_1", purpose: "VERIFICATION_DOC" }
    ),
    true
  );
});
