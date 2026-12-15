import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://127.0.0.1:3103";
const SHOT_DIR =
  "/Users/palaksingh/.gemini/antigravity/brain/c6dbd209-7886-479f-bda0-53b130b314eb/screenshots";
fs.mkdirSync(SHOT_DIR, { recursive: true });

async function run() {
  const browser = await chromium.launch({
    executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
  });

  try {
    // 1. Desktop Live Automatic & Manual Multi-Image Inference
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto(`${BASE}/craft-intelligence`, { waitUntil: "networkidle" });
    await page.waitForSelector('text=Macro AI Live');
    console.log("1. Connected live to Macro AI status pill (75 Districts).");

    // Automatic AI Mode with real Chikankari photo
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles(
      path.resolve("public/images/crafts/chikankari-lucknow.jpg")
    );
    await page.waitForSelector("text=Good clarity");
    await page.click("button:has-text('Rotate 90°')");
    await page.waitForTimeout(300);

    await page.click("button:has-text('Run Craft Intelligence')");
    await page.waitForSelector("text=Live FastAPI Inference", { timeout: 45000 });
    const autoReportText = await page.locator("main").innerText();
    assert.match(autoReportText, /Chikankari/i);
    assert.match(autoReportText, /Category Confidence/i);
    assert.match(autoReportText, /Laplacian Clarity/i);
    console.log("2. Automatic AI live inference passed:", autoReportText.match(/(\d+\.\d+)% Category Confidence/)?.[0]);

    // Check CV Edge Map image loaded
    const overlayBroken = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      return imgs.filter((i) => !i.complete || i.naturalWidth === 0).length;
    });
    assert.equal(overlayBroken, 0, "All report and overlay images must render");

    // Contextual AI Assistant follow-up
    await page.click("button:has-text('What handmade vs machine cues apply to this craft?')");
    await page.waitForSelector("text=Source:", { timeout: 25000 });
    const assistantText = await page.locator("main").innerText();
    assert.match(assistantText, /Source:/);
    console.log("3. Contextual AI Assistant live grounded reply verified.");

    await page.screenshot({
      path: path.join(SHOT_DIR, "live-ai-auto-desktop.png"),
      fullPage: true,
    });

    // Manual Multi-Image Mode with Banarasi Brocade (Front) + Silk (Macro)
    await page.click("button:has-text('Manual Multi-Image')");
    const selects = page.locator("select");
    await selects.nth(0).selectOption("silk_and_zari_sarees");
    await selects.nth(1).selectOption("Varanasi");

    // Reset front image to Banarasi brocade & add macro image
    await page.click("button:has-text('Remove')");
    await page.locator('input[type="file"]').first().setInputFiles(
      path.resolve("public/images/crafts/banarasi-brocade.jpg")
    );
    await page.waitForSelector("text=Good clarity");

    // Upload macro photo in Manual section
    const manualFileInputs = page.locator('input[type="file"]');
    const countInputs = await manualFileInputs.count();
    await manualFileInputs.nth(countInputs - 1).setInputFiles(
      path.resolve("public/images/crafts/banarasi-silk.jpg")
    );

    await page.click("button:has-text('Run Craft Intelligence')");
    await page.locator("h3", { hasText: "Silk & Zari Sarees" }).waitFor({ state: "visible", timeout: 45000 });
    const manualText = await page.locator("main").innerText();
    assert.match(manualText, /Varanasi/);
    console.log("4. Manual Multi-Image live inference passed (Silk & Zari Sarees · Varanasi).");

    await page.screenshot({
      path: path.join(SHOT_DIR, "live-ai-manual-desktop.png"),
      fullPage: true,
    });

    // Verify PostgreSQL Persisted History tab + Reopen
    await page.click("button:has-text('Analysis History')");
    await page.waitForSelector("button:has-text('Reopen Report')");
    const historyCount = await page.locator("button:has-text('Reopen Report')").count();
    assert.ok(historyCount >= 2, "Persisted PostgreSQL history must hold >= 2 live reports");
    await page.locator("button:has-text('Reopen Report')").first().click();
    await page.waitForSelector("text=Live FastAPI Inference");
    console.log(`5. Persisted PostgreSQL Analysis History verified (${historyCount} reports).`);

    // Verify Product Page -> Craft Intelligence Pre-Load link
    await page.goto(`${BASE}/products/varanasi-katan-silk-stole-sample`, {
      waitUntil: "networkidle",
    });
    await page.click("a:has-text('Screen Piece')");
    await page.waitForSelector("text=Macro AI Live");
    await page.waitForSelector("text=Good clarity", { timeout: 10000 });
    console.log("6. Product detail -> Craft Intelligence sample pre-load verified.");

    // 2. Mobile (390x844) Layout & Overflow Check
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mCtx.newPage();
    await mPage.goto(`${BASE}/craft-intelligence`, { waitUntil: "networkidle" });
    await mPage.waitForSelector("text=Macro AI Live");
    const mMetrics = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.equal(
      mMetrics.scrollWidth <= mMetrics.innerWidth + 2,
      true,
      `Mobile horizontal overflow: ${mMetrics.scrollWidth} > ${mMetrics.innerWidth}`
    );
    await mPage.screenshot({
      path: path.join(SHOT_DIR, "live-ai-mobile.png"),
      fullPage: true,
    });
    console.log(`7. Mobile /craft-intelligence verified (${mMetrics.scrollWidth}/${mMetrics.innerWidth}, 0 overflow).`);

    assert.equal(errors.length, 0, `Browser errors encountered: ${errors.join("; ")}`);
    console.log("ALL LIVE MACRO AI 8008 INTEGRATION TESTS PASSED!");
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("LIVE AI E2E FAILURE:", err);
  process.exit(1);
});
