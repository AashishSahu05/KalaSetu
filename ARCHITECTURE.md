# Architecture — कलाSetu (`KalaSetu-UP`)

## Repository Isolation
- `~/Desktop/KalaSetu-UP` is an independent Next.js + PostgreSQL + Prisma application with its own Git repository.
- `~/Desktop/KalaSetu-MacroAI` remains completely untouched and runs as an independent FastAPI microservice connected strictly over HTTP via `KALASETU_AI_API_URL=http://127.0.0.1:8008`.

---

## Tech Stack & Visual Delivery
- **Frontend & SSR:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Photography & Assets:** Local CC-licensed / Public Domain craft photography under `public/images/crafts/` delivered via Next.js `<Image>` optimization, with full credits in `IMAGE_ATTRIBUTIONS.md` and `src/lib/image-attributions.ts`.
- **Database & ORM:** PostgreSQL + Prisma (`prisma/schema.prisma`) with additive migrations preserving existing records.
- **Authentication:** `bcryptjs` + HMAC-SHA256 signed HTTP-only cookies (`src/lib/auth.ts`) supporting `BUYER`, `WHOLESALER`, `ARTISAN`, and `ADMIN`.

---

## Domain Model Summary (`prisma/schema.prisma`)
- **Core Commerce & Roles:** `User` (with `loyaltyTier`, `loyaltyPoints`, `lifetimeSpendInr`, `savedCreditLimitSandbox`), `ArtisanProfile` (with consent-based business contact, `giStatus`, `fairPriceFloorMinInr`), `PortfolioItem`, `Product` (with `galleryUrls`, `inventoryCount`, and optional `wholesalerSellerId` + mandatory `artisanId` attribution), `WishlistItem`, `CartItem`, `SavedArtisan`, `Review` (allowed only for delivered orders).
- **Procurement & Collective Demand:** `CustomRequest`, `BulkRfq`, `Quotation`, `WholesalerAllocation`, `CollectivePool` + `CollectivePoolParticipant`, `SourcingContract`.
- **Execution, Trust & Sandbox Finance:** `Order` (with 5 `ProductionMilestone` steps), `PaymentRecord` (`isSandbox: true`), `DigitalCraftPassport`, `ProvenanceLedgerEntry` (SHA-256 hash chain), `DisputeCase`, `FinancingApplication` (`isSandbox: true`), `PickupRequest`, `DesignLicense` (separate royalty ledger), `CraftIntelligenceReport`.
- **Phase 9 AI, Voice & Messaging Modules:** `KhakaDesign`, `VoiceCommerceLog`, `MessagingSession`, `MessagingMessage`.

---

## API Surface (`src/app/api/*`)
- **Auth:** `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
- **Discovery & Commerce:** `/api/artisans`, `/api/products`, `/api/artisan/inventory`, `/api/wishlist`, `/api/cart`, `/api/saved-artisans`, `/api/uploads`
- **Custom & Bulk Workflows:** `/api/custom-requests`, `/api/rfqs`, `/api/quotations`, `/api/quotations/[id]/accept`, `/api/orders`, `/api/orders/[id]`, `/api/milestones/[id]`, `/api/payments/sandbox`, `/api/reviews`
- **Wholesaler, Collective, Trust & Sandbox Finance:** `/api/wholesaler/allocations`, `/api/wholesaler/contracts`, `/api/wholesaler/resale`, `/api/collective-pools`, `/api/passports`, `/api/disputes`, `/api/invoices/[orderId]`, `/api/financing`, `/api/logistics/pickups`, `/api/licensing`
- **Phase 9 Modules:**
  - `/api/khaka` → Vector SVG blueprint engine + Macro AI enrichment + `KhakaDesign` persistence (`/khaka-studio`)
  - `/api/demand-intelligence` → PostgreSQL cluster demand vs. workshop capacity aggregator (`/demand-intelligence`)
  - `/api/voice-commerce` → Bilingual Hindi/English NLU + live PostgreSQL execution & `VoiceCommerceLog` (`/voice-commerce`)
  - `/api/webhooks/artisan-messaging` → Sandbox WhatsApp & DTMF IVR state machine querying artisan orders/RFQs (`/artisan-connect`)
  - `/api/provenance` → SHA-256 hash-chain verification & authenticated checkpoint anchoring (`/craft-passport`)
- **Craft Intelligence Proxy (Live `KalaSetu-MacroAI` on `http://127.0.0.1:8008`):**
  - `GET /api/ai/health` → FastAPI `/health` (75 districts, 22 ODOP categories, specialist & Adaption status)
  - `GET /api/ai/taxonomy` → FastAPI `/taxonomy/categories` + `/taxonomy/districts`
  - `GET/POST/DELETE /api/ai/analyze` → FastAPI `POST /analyze-multi` (`multipart/form-data`: `front_file`, `reverse_file`, `macro_file`, `claimed_district`, `category_id`, `call_remote_vlm`, `blind_vlm`) + PostgreSQL `CraftIntelligenceReport` persistence
  - `POST /api/ai/assistant` → FastAPI `POST /assistant` (contextual craft assistant grounded in `analysis_context` + Adaption RAG)

---

## Security, Migrations & Production Readiness (`Phase 10`)
- **Middleware (`src/middleware.ts`):** Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` on HTTPS) + Same-Origin CSRF check on mutating `/api/*` endpoints.
- **Rate Limits & Upload Safeguards (`src/lib/security.ts`):** Sliding-window limits on auth, AI screening, assistant, and upload endpoints; magic-byte validation (`5 MB` uploads / `6 MB` AI images).
- **Database Migrations (`prisma/migrations/0001_init`):** Version-controlled SQL migrations (`npx prisma migrate deploy`) replacing dev `db push` for production, with `Order.idempotencyKey` and atomic stock decrements.
- **External Adapters (`src/lib/integrations/index.ts`):** Modular interfaces for Razorpay/Cashfree, Meta WhatsApp Cloud API, Exotel/Twilio IVR, Delhivery/India Post, NBFC financing, S3/R2 storage, and Polygon RPC anchoring (`SANDBOX_ONLY` / `DISABLED` until approved).
- **Documentation:** See [DEPLOYMENT.md](file:///Users/palaksingh/Desktop/KalaSetu-UP/DEPLOYMENT.md), [SECURITY.md](file:///Users/palaksingh/Desktop/KalaSetu-UP/SECURITY.md), [HOSTING_COSTS.md](file:///Users/palaksingh/Desktop/KalaSetu-UP/HOSTING_COSTS.md), and [PRODUCTION_CHECKLIST.md](file:///Users/palaksingh/Desktop/KalaSetu-UP/PRODUCTION_CHECKLIST.md).
