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
- **Execution, Trust & Sandbox Finance:** `Order` (with 5 `ProductionMilestone` steps), `PaymentRecord` (`isSandbox: true`), `DigitalCraftPassport`, `DisputeCase`, `FinancingApplication` (`isSandbox: true`), `PickupRequest`, `DesignLicense` (separate royalty ledger), `CraftIntelligenceReport`.

---

## API Surface (`src/app/api/*`)
- **Auth:** `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
- **Discovery & Commerce:** `/api/artisans`, `/api/products`, `/api/artisan/inventory`, `/api/wishlist`, `/api/cart`, `/api/saved-artisans`, `/api/uploads`
- **Custom & Bulk Workflows:** `/api/custom-requests`, `/api/rfqs`, `/api/quotations`, `/api/quotations/[id]/accept`, `/api/orders`, `/api/orders/[id]`, `/api/milestones/[id]`, `/api/payments/sandbox`, `/api/reviews`
- **Wholesaler, Collective, Trust & Sandbox Finance:** `/api/wholesaler/allocations`, `/api/wholesaler/contracts`, `/api/wholesaler/resale`, `/api/collective-pools`, `/api/passports`, `/api/disputes`, `/api/invoices/[orderId]`, `/api/financing`, `/api/logistics/pickups`, `/api/licensing`
- **Craft Intelligence Proxy (Live `KalaSetu-MacroAI` on `http://127.0.0.1:8008`):**
  - `GET /api/ai/health` → FastAPI `/health` (75 districts, 22 ODOP categories, specialist & Adaption status)
  - `GET /api/ai/taxonomy` → FastAPI `/taxonomy/categories` + `/taxonomy/districts`
  - `GET/POST/DELETE /api/ai/analyze` → FastAPI `POST /analyze-multi` (`multipart/form-data`: `front_file`, `reverse_file`, `macro_file`, `claimed_district`, `category_id`, `call_remote_vlm`, `blind_vlm`) + PostgreSQL `CraftIntelligenceReport` persistence
  - `POST /api/ai/assistant` → FastAPI `POST /assistant` (contextual craft assistant grounded in `analysis_context` + Adaption RAG)
