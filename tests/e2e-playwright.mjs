import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.E2E_BASE_URL || "http://127.0.0.1:3102";
const SHOT_DIR =
  process.env.E2E_SHOT_DIR || path.join(os.tmpdir(), "kalasetu-e2e-shots");
fs.mkdirSync(SHOT_DIR, { recursive: true });

// Minimal valid 1x1 PNG buffer for upload & AI screening tests
const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64"
);

async function checkLayout(page, route, viewportName, shotName) {
  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("response", (res) => {
    if (res.status() >= 400) httpErrors.push(`${res.status()} ${res.url()}`);
  });

  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  // Scroll down step-by-step and wait for all lazy-loaded images to finish loading
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 350) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 150));
    }
    window.scrollTo(0, 0);
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.addEventListener("load", resolve, { once: true });
              img.addEventListener("error", resolve, { once: true });
              setTimeout(resolve, 6000);
            })
      )
    );
  });
  await page.waitForTimeout(300);

  const metrics = await page.evaluate(() => {
    const docOverflow =
      document.documentElement.scrollWidth > window.innerWidth + 2;
    const imgs = Array.from(document.querySelectorAll("img"));
    const brokenImgs = imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute("src"));
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      docOverflow,
      imgCount: imgs.length,
      brokenImgs,
    };
  });

  if (shotName) {
    await page.screenshot({
      path: path.join(SHOT_DIR, `${shotName}.png`),
      fullPage: true,
    });
  }

  console.log(
    `[UI ${viewportName}] ${route} -> imgs=${metrics.imgCount}, broken=${metrics.brokenImgs.length}, overflow=${metrics.docOverflow} (${metrics.scrollWidth}/${metrics.innerWidth}), errors=${consoleErrors.length + pageErrors.length}`
  );
  if (consoleErrors.length + pageErrors.length + httpErrors.length > 0) {
    console.log("  Errors:", [...consoleErrors, ...pageErrors, ...httpErrors]);
  }
  assert.equal(metrics.brokenImgs.length, 0, `Broken images on ${route}: ${metrics.brokenImgs}`);
  assert.equal(
    metrics.docOverflow,
    false,
    `Horizontal overflow on ${route} (${viewportName}): ${metrics.scrollWidth} > ${metrics.innerWidth}`
  );
  assert.equal(
    consoleErrors.length + pageErrors.length,
    0,
    `Console/page errors on ${route}: ${[...consoleErrors, ...pageErrors].join("; ")}`
  );
}

async function apiReq(ctx, method, urlPath, body) {
  const res = await ctx.request.fetch(`${BASE}${urlPath}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    data: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  return { status: res.status(), json };
}

async function run() {
  const executablePath =
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    (process.platform === "win32"
      ? [
          "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
        ].find((p) => fs.existsSync(p))
      : process.platform === "darwin"
        ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
        : undefined);
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
  });

  try {
    // 1. Desktop Visual & Layout Audit (1440x900)
    const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const dPage = await desktopCtx.newPage();

    await checkLayout(dPage, "/", "Desktop", "desktop-home");
    await checkLayout(dPage, "/artisans", "Desktop", "desktop-artisans");
    await checkLayout(
      dPage,
      "/artisans/haji-riyazuddin-ansari-varanasi",
      "Desktop",
      "desktop-artisan-profile"
    );
    await checkLayout(
      dPage,
      "/products/varanasi-katan-silk-stole-sample",
      "Desktop",
      "desktop-product-detail"
    );
    await checkLayout(dPage, "/collective-buying", "Desktop", "desktop-collective-buying");
    await checkLayout(dPage, "/raw-materials", "Desktop", "desktop-raw-materials");
    await checkLayout(dPage, "/craft-passport", "Desktop", "desktop-craft-passport");
    await checkLayout(dPage, "/fair-pricing", "Desktop", "desktop-fair-pricing");
    await checkLayout(dPage, "/craft-intelligence", "Desktop", "desktop-craft-intelligence");
    await checkLayout(dPage, "/commission", "Desktop", "desktop-commission");
    await checkLayout(dPage, "/rfq", "Desktop", "desktop-rfq");

    // 2. Mobile Visual & Layout Audit (390x844)
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mobileCtx.newPage();
    await checkLayout(mPage, "/", "Mobile", "mobile-home");
    await checkLayout(mPage, "/artisans", "Mobile", "mobile-artisans");
    await checkLayout(
      mPage,
      "/products/varanasi-katan-silk-stole-sample",
      "Mobile",
      "mobile-product-detail"
    );
    // Test mobile drawer toggle
    await mPage.click('button[aria-label="Toggle navigation menu"]');
    await mPage.locator('a[href="/wishlist"]').last().waitFor({ state: "visible" });

    // 3. End-to-End 4-Role Commercial Journeys + Security Negative Tests
    const ts = Date.now().toString(36);
    const customerCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const artisanCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const wholesalerCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });

    // Security check: unauthenticated access rejected
    const unauth = await apiReq(customerCtx, "POST", "/api/orders", {
      productId: "x",
      quantity: 1,
      shippingAddress: "Lucknow",
    });
    assert.equal(unauth.status, 401);

    // A. Customer Journey
    const custReg = await apiReq(customerCtx, "POST", "/api/auth/register", {
      name: `Riya Customer ${ts}`,
      email: `customer.${ts}@kalasetu.local`,
      password: "Password123!",
      role: "BUYER",
    });
    assert.equal(custReg.status, 201);

    const prodsRes = await apiReq(customerCtx, "GET", "/api/products");
    assert.equal(prodsRes.status, 200);
    const sampleProduct = prodsRes.json.products[0];
    assert.ok(sampleProduct);

    // Wishlist & Cart & Checkout
    const wishRes = await apiReq(customerCtx, "POST", "/api/wishlist", {
      productId: sampleProduct.id,
    });
    assert.equal(wishRes.json.wishlisted, true);

    const cartAdd = await apiReq(customerCtx, "POST", "/api/cart", {
      productId: sampleProduct.id,
      quantity: sampleProduct.moq,
    });
    assert.equal(cartAdd.status, 201);

    const checkout = await apiReq(customerCtx, "POST", "/api/cart", {
      action: "CHECKOUT",
      shippingAddress: "Gomti Nagar, Lucknow, UP 226010",
    });
    assert.equal(checkout.status, 201);
    const cartOrder = checkout.json.orders[0];
    assert.ok(cartOrder.orderNumber);

    // Direct order (different product/quantity) + duplicate-order protection
    const sampleProduct2 = prodsRes.json.products[1] || sampleProduct;
    const directQty = sampleProduct2.moq + 1;
    const direct1 = await apiReq(customerCtx, "POST", "/api/orders", {
      productId: sampleProduct2.id,
      quantity: directQty,
      shippingAddress: "Hazratganj, Lucknow, UP 226001",
    });
    assert.equal(direct1.status, 201);
    const directDup = await apiReq(customerCtx, "POST", "/api/orders", {
      productId: sampleProduct2.id,
      quantity: directQty,
      shippingAddress: "Hazratganj, Lucknow, UP 226001",
    });
    assert.equal(directDup.status, 409, "Duplicate order protection must return 409");

    // Invoice download
    const invRes = await customerCtx.request.fetch(`${BASE}/api/invoices/${cartOrder.id}`);
    assert.equal(invRes.status(), 200);
    assert.match(await invRes.text(), /VERIFIED SOURCING/);

    // B. Artisan Journey
    const artReg = await apiReq(artisanCtx, "POST", "/api/auth/register", {
      name: `Awadh Loom ${ts}`,
      email: `artisan.${ts}@kalasetu.local`,
      password: "Password123!",
      role: "ARTISAN",
      craftSpecialization: "Banarasi Silk & Zari Brocade",
      district: "Varanasi",
      experienceYears: 14,
      bio: "E2E test pit-loom studio crafting silk textiles.",
    });
    assert.equal(artReg.status, 201);

    const artMe = await apiReq(artisanCtx, "GET", "/api/auth/me");
    const newArtisanId = artMe.json.user.artisanProfile.id;

    const artPatch = await apiReq(artisanCtx, "PATCH", "/api/artisans", {
      monthlyCapacityUnits: 60,
      fairPriceFloorMinInr: 4500,
      contactConsentGiven: true,
      businessContactEmail: `guild.${ts}@kalasetu.local`,
    });
    assert.equal(artPatch.status, 200);

    const artProd = await apiReq(artisanCtx, "POST", "/api/products", {
      title: `E2E Katan Silk Dupatta ${ts}`,
      craftType: "Banarasi Silk & Zari Brocade",
      district: "Varanasi",
      description: "Handwoven dupatta created in E2E artisan journey test.",
      story: "Woven over 8 days in Varanasi.",
      priceInr: 5500,
      moq: 1,
      stockStatus: "READY_TO_SHIP",
      leadTimeDays: 12,
      materials: ["Katan Silk", "Tested Zari"],
      customizable: true,
    });
    assert.equal(artProd.status, 201);

    // Customer submits targeted custom request to newArtisanId
    const customReq = await apiReq(customerCtx, "POST", "/api/custom-requests", {
      artisanId: newArtisanId,
      title: `Bespoke Silk Stole ${ts}`,
      craftType: "Banarasi Silk & Zari Brocade",
      districtPreference: "Varanasi",
      description: "Custom emerald border with antique gold motif.",
      materialPreferences: "Katan mulberry silk",
      quantity: 3,
      budgetInr: 18000,
    });
    assert.equal(customReq.status, 201);

    // Security check: another artisan cannot quote a request targeted specifically to newArtisanId
    const otherArtCtx = await browser.newContext();
    await apiReq(otherArtCtx, "POST", "/api/auth/login", {
      email: "brass.moradabad@kalasetu.local",
      password: "DemoArtisan@2026",
    });
    const hijackQuote = await apiReq(otherArtCtx, "POST", "/api/quotations", {
      customRequestId: customReq.json.request.id,
      unitPriceInr: 5000,
      totalPriceInr: 15000,
      materialAdvancePercent: 30,
      estimatedLeadDays: 14,
      materialsBreakdown: "Silk yarn",
      productionPlan: "Loom setup",
    });
    assert.equal(hijackQuote.status, 403, "Cross-artisan quote hijack must be blocked");

    // Assigned artisan submits quotation -> Customer accepts -> Sandbox Advance -> Milestones -> QC -> Final Settlement -> Passport
    const quoteRes = await apiReq(artisanCtx, "POST", "/api/quotations", {
      customRequestId: customReq.json.request.id,
      unitPriceInr: 5500,
      totalPriceInr: 16500,
      materialAdvancePercent: 30,
      estimatedLeadDays: 14,
      materialsBreakdown: "Katan mulberry silk + tested zari",
      productionPlan: "Dyeing, warp mounting, weaving, and inspection",
    });
    assert.equal(quoteRes.status, 201);

    const acceptRes = await apiReq(
      customerCtx,
      "POST",
      `/api/quotations/${quoteRes.json.quotation.id}/accept`,
      { shippingAddress: "Varanasi Road, Lucknow" }
    );
    assert.equal(acceptRes.status, 201);
    const customOrder = acceptRes.json.order;
    assert.equal(customOrder.milestones.length, 5);

    const advRes = await apiReq(customerCtx, "POST", "/api/payments/sandbox", {
      orderId: customOrder.id,
      kind: "MATERIAL_ADVANCE",
    });
    assert.equal(advRes.status, 201);

    const msRes = await apiReq(
      artisanCtx,
      "PATCH",
      `/api/milestones/${customOrder.milestones[0].id}`,
      { status: "COMPLETED", artisanNote: "Silk yarn batch sourced" }
    );
    assert.equal(msRes.status, 200);

    const qcRes = await apiReq(customerCtx, "PATCH", `/api/orders/${customOrder.id}`, {
      qualityInspectionStatus: "PASSED",
      status: "DELIVERED",
    });
    assert.equal(qcRes.status, 200);

    const finalPay = await apiReq(customerCtx, "POST", "/api/payments/sandbox", {
      orderId: customOrder.id,
      kind: "FINAL_SETTLEMENT",
    });
    assert.equal(finalPay.status, 201);

    const passportRes = await apiReq(artisanCtx, "POST", "/api/passports", {
      orderId: customOrder.id,
      craftName: customOrder.title,
      rawMaterialOrigin: "Varanasi Silk Cluster",
      giStatusNote: "Varanasi Brocade Region (E2E Demo)",
      qualityInspectionSummary: "Buyer quality inspection passed",
    });
    assert.equal(passportRes.status, 201);

    // C. Wholesaler + Admin Journey
    const wholeReg = await apiReq(wholesalerCtx, "POST", "/api/auth/register", {
      name: `Awadh Wholesaler ${ts}`,
      email: `wholesaler.${ts}@kalasetu.local`,
      password: "Password123!",
      role: "WHOLESALER",
      organizationName: `Awadh Heritage Exports ${ts}`,
      businessLicenseOrGst: "09TEST0000A1Z9",
    });
    assert.equal(wholeReg.status, 201);
    const wholeMe = await apiReq(wholesalerCtx, "GET", "/api/auth/me");
    assert.equal(wholeMe.json.user.wholesalerStatus, "PENDING_APPROVAL");

    // Admin signs in, verifies Artisan and approves Wholesaler
    const admLogin = await apiReq(adminCtx, "POST", "/api/auth/login", {
      email: "admin.demo@kalasetu.local",
      password: "DemoAdmin@2026",
    });
    assert.equal(admLogin.status, 200);

    const admVerifyArt = await apiReq(
      adminCtx,
      "PATCH",
      `/api/admin/artisans/${newArtisanId}`,
      { verificationStatus: "VERIFIED", isDemo: false }
    );
    assert.equal(admVerifyArt.status, 200);

    const admApproveWhole = await apiReq(
      adminCtx,
      "PATCH",
      `/api/admin/wholesalers/${wholeMe.json.user.id}`,
      { wholesalerStatus: "APPROVED" }
    );
    assert.equal(admApproveWhole.status, 200);
    assert.equal(admApproveWhole.json.wholesaler.wholesalerStatus, "APPROVED");

    // Wholesaler submits Bulk RFQ -> Reserves capacity allocation -> B2C Resale -> Design License
    const rfqRes = await apiReq(wholesalerCtx, "POST", "/api/rfqs", {
      organizationName: `Awadh Heritage Exports ${ts}`,
      title: `Bulk Silk Scarves ${ts}`,
      craftCategory: "Banarasi Silk & Zari Brocade",
      description: "50 handwoven scarves for hospitality retail.",
      materialPreferences: "Katan silk",
      quantity: 50,
      targetBudgetInr: 220000,
      deliveryLocation: "New Delhi",
    });
    assert.equal(rfqRes.status, 201);

    const overCapAlloc = await apiReq(wholesalerCtx, "POST", "/api/wholesaler/allocations", {
      bulkRfqId: rfqRes.json.rfq.id,
      artisanId: newArtisanId,
      allocatedUnits: 90,
      reservedCapacityUnits: 90,
      agreedUnitPriceInr: 4500,
    });
    assert.equal(overCapAlloc.status, 409, "Over-capacity allocation must be rejected");

    const okAlloc = await apiReq(wholesalerCtx, "POST", "/api/wholesaler/allocations", {
      bulkRfqId: rfqRes.json.rfq.id,
      artisanId: newArtisanId,
      allocatedUnits: 25,
      reservedCapacityUnits: 25,
      agreedUnitPriceInr: 4500,
      rawMaterialBatchNote: "RMB-DEMO-0001",
    });
    assert.equal(okAlloc.status, 201);

    const resaleRes = await apiReq(wholesalerCtx, "POST", "/api/wholesaler/resale", {
      artisanId: newArtisanId,
      title: `Curated Varanasi Scarf ${ts}`,
      description: "Wholesaler curated B2C piece with mandatory workshop attribution.",
      priceInr: 5900,
      inventoryCount: 15,
      imageUrl: "/images/crafts/banarasi-brocade.jpg",
    });
    assert.equal(resaleRes.status, 201);
    assert.equal(resaleRes.json.product.isWholesaleResale, true);

    // Raw material procurement + traceability
    const rmList = await apiReq(artisanCtx, "GET", "/api/raw-materials");
    const firstListing = rmList.json.suppliers[0].listings[0];
    const rmProcure = await apiReq(artisanCtx, "POST", "/api/raw-materials", {
      action: "PROCURE_BATCH",
      listingId: firstListing.id,
      quantityUnits: 2,
      orderId: customOrder.id,
    });
    assert.equal(rmProcure.status, 201);

    // Security test: cross-user dispute blocked
    const crossDispute = await apiReq(wholesalerCtx, "POST", "/api/disputes", {
      orderId: customOrder.id,
      reason: "Unauthorized dispute probe",
      requestedResolution: "None",
    });
    assert.equal(crossDispute.status, 403, "Non-participant dispute must return 403");

    // Legitimate buyer dispute + Admin resolution
    const validDispute = await apiReq(customerCtx, "POST", "/api/disputes", {
      orderId: customOrder.id,
      reason: "Minor fringe thread pull noticed on arrival",
      requestedResolution: "Replacement or finishing fix",
    });
    assert.equal(validDispute.status, 201);

    const resolveDispute = await apiReq(adminCtx, "PATCH", "/api/disputes", {
      disputeId: validDispute.json.dispute.id,
      status: "REPLACEMENT_APPROVED",
      adminResolutionNote: "Approved replacement support under patron guarantee.",
    });
    assert.equal(resolveDispute.status, 200);

    // Upload security test: reject spoofed non-PNG file
    const badUpload = await customerCtx.request.fetch(`${BASE}/api/uploads`, {
      method: "POST",
      multipart: {
        file: {
          name: "evil.png",
          mimeType: "image/png",
          buffer: Buffer.from("not-a-real-png-binary"),
        },
      },
    });
    assert.equal(badUpload.status(), 400, "Spoofed image signature must be rejected");

    // Valid PNG upload
    const goodUpload = await customerCtx.request.fetch(`${BASE}/api/uploads`, {
      method: "POST",
      multipart: {
        file: {
          name: "valid-ref.png",
          mimeType: "image/png",
          buffer: PNG_1X1,
        },
      },
    });
    assert.equal(goodUpload.status(), 201);

    // Macro AI Integration check (Auto & Manual image modes -> LIVE when 8008 running, UNAVAILABLE_FALLBACK otherwise)
    const aiAuto = await apiReq(customerCtx, "POST", "/api/ai/analyze", {
      mode: "AUTO",
      imageBase64: PNG_1X1.toString("base64"),
      imageName: "test-brocade.png",
      mimeType: "image/png",
      callRemoteVlm: false,
    });
    assert.equal(aiAuto.status, 200);
    assert.ok(
      ["LIVE", "UNAVAILABLE_FALLBACK"].includes(aiAuto.json.result.serviceStatus),
      `Unexpected AI serviceStatus: ${aiAuto.json.result.serviceStatus}`
    );

    const aiManual = await apiReq(customerCtx, "POST", "/api/ai/analyze", {
      mode: "MANUAL",
      craftHint: "Banarasi Silk & Zari Brocade",
      districtHint: "Varanasi",
      materialNotes: "Katan silk with tested zari",
    });
    assert.equal(aiManual.status, 200);
    assert.equal(aiManual.json.result.mode, "MANUAL");

    // Capture screenshots of authenticated Buyer, Artisan, Wholesaler, and Admin portals
    const portalPage = await wholesalerCtx.newPage();
    await checkLayout(portalPage, "/dashboard/wholesaler", "Desktop", "desktop-wholesaler-portal");

    const artPortalPage = await artisanCtx.newPage();
    await checkLayout(artPortalPage, "/dashboard/artisan", "Desktop", "desktop-artisan-portal");

    const admPortalPage = await adminCtx.newPage();
    await checkLayout(admPortalPage, "/dashboard/admin", "Desktop", "desktop-admin-portal");

    console.log("ALL E2E COMMERCIAL JOURNEYS, SECURITY TESTS & VISUAL CHECKS PASSED!");
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("E2E FAILURE:", err);
  process.exit(1);
});
