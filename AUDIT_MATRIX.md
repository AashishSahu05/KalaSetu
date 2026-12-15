# Feature Audit Matrix & Test Report — कलाSetu (`KalaSetu-UP`)

**Audit Date:** December 15, 2026  
**Baseline:** `f172b60` → **Verified Build:** Post-Audit Hardening

---

## 1. Feature & Business Module Audit Matrix

| Capability | Status | Persistence & API | Notes / Safeguards |
| :--- | :--- | :--- | :--- |
| Photographic Homepage, Categories & Collections | Implemented | SSR PostgreSQL + `next/image` | 12 local Wikimedia Commons CC/PD images; attributions in `IMAGE_ATTRIBUTIONS.md` |
| 4-Role Auth & RBAC (`BUYER`, `WHOLESALER`, `ARTISAN`, `ADMIN`) | Implemented | `/api/auth/*`, HTTP-only HMAC cookie | Password hashed with `bcryptjs`; HTTP/HTTPS cookie compatibility verified |
| Artisan Discovery & Profiles (`/artisans`, `/artisans/[slug]`) | Implemented | `/api/artisans`, `/api/saved-artisans` | Consent-based contact visibility (`contactConsentGiven`); GI regional disclaimers |
| Wishlist & Multi-Item Cart (`/wishlist`, `/cart`) | Implemented | `/api/wishlist`, `/api/cart` | Inventory decrement & loyalty accrual on checkout |
| Direct Purchase & Duplicate-Order Guard | Implemented | `/api/orders` | Rejects identical buyer+product+quantity within 15s (`409 Conflict`) |
| Guided 3-Step Custom Commission & Uploads | Implemented | `/api/custom-requests`, `/api/uploads` | PNG/JPEG/WEBP magic-byte validation (`400` on spoofed binaries) |
| Guided 3-Step Bulk RFQ & Wholesaler Matching | Implemented | `/api/rfqs`, `/dashboard/wholesaler` | Capacity comparison + remaining capacity check (`409` on over-allocation) |
| Multi-Artisan Allocation & Corporate Sourcing Contracts | Implemented | `/api/wholesaler/allocations`, `/api/wholesaler/contracts` | Non-exclusivity enforced (`exclusivityAllowed: false`) |
| Wholesaler B2C Attributed Resale | Implemented | `/api/wholesaler/resale` | Mandatory `artisanId` origin attribution |
| Collective Buying Pools (`/collective-buying`) | Implemented | `/api/collective-pools` | Atomic unit pooling & target-met transitions |
| Raw Material Marketplace & Batch Traceability (`/raw-materials`) | Implemented | `/api/raw-materials`, `RawMaterialSupplier/Listing/Batch` | Batch codes (`RMB-*`) link to orders & Craft Passports |
| Loyalty Tiers (Silver/Gold/Platinum) & Fee Discounts | Implemented | `src/lib/loyalty.ts`, `User.loyaltyTier` | Auto-updates on cart, direct orders & quote acceptances |
| Downloadable Invoices & Replacement Disputes | Implemented | `/api/invoices/[orderId]`, `/api/disputes` | Strict order-participant check (`403` cross-user blocked) |
| Fair Price Floor Calculator (`/fair-pricing`) | Implemented | `src/lib/fair-pricing.ts`, Artisan Quote Builder | Warns artisan if unit quote falls below Fair Price Floor |
| QR Digital Craft Passport (`/craft-passport`) | Implemented | `/api/passports` | Ownership-checked; distinguishes regional cluster from official GI certification |
| Financial Sandbox (Advances, Early Pay, BNPL Demo) | Implemented (Sandbox) | `/api/payments/sandbox`, `/api/financing` | Explicitly `isSandbox: true`; never processes real funds or credit |
| Doorstep Pickup & Packaging Logistics | Implemented | `/api/logistics/pickups` | Strict order/artisan ownership enforcement |
| Voice Listing, Inventory, AI Khaka & Design Royalties | Implemented | `/api/artisan/inventory`, `/api/licensing` | Royalties (`accruedRoyaltySandboxInr`) tracked separately from craft wages |
| Admin Verification, Wholesaler Approval & Dispute Console | Implemented | `/api/admin/artisans/[id]`, `/api/admin/wholesalers/[id]`, `/api/disputes` | Full governance over workshops, wholesalers, disputes & sandbox finance |
| Craft Intelligence (`KALASETU_AI_API_URL=http://127.0.0.1:8008`) | Implemented & Verified Live | `/api/ai/health`, `/api/ai/taxonomy`, `/api/ai/analyze`, `/api/ai/assistant`, `src/lib/ai-client.ts` | Live Auto & Manual multi-angle inference (`88.7%` Chikankari, Banarasi Silk & Zari), Sobel CV Edge Map overlay, `Adaption Live (qwen3.8-27b)`, `adaption_rag_live` assistant, crop/rotate/zoom, and PostgreSQL persistence verified with Playwright |

---

## 2. Known Limitations & Remaining Constraints
1. **Experimental Specialist Tiers:** Several craft categories in `KalaSetu-MacroAI` remain `experimental_feasibility_only`, so `visual_manufacturing_assessment` intentionally abstains (`uncertain`) rather than issuing unverified handmade claims.
2. **Paid Credit Guard:** `KalaSetu-MacroAI` runs with `allow_paid_operations: false`, protecting against unapproved paid API charges while still serving local classifiers, CV overlays, grounded ODOP knowledge, and cached/free Adaption reasoning.
3. **Browser Speech Recognition:** Hindi/English voice listing uses the Web Speech API (`SpeechRecognition`) where supported by the browser, with a text-phrase parser fallback for headless or unsupported browsers.
4. **Sandbox Financial Rails:** All advances, settlements, BNPL limits, early payment requests, and royalties are local database ledger entries only (`isSandbox: true`).
5. **Demonstration Imagery & Sample Profiles:** Seeded artisans and suppliers carry explicit `DEMO_SAMPLE` / `Sample` badges until real workshops complete verification.
