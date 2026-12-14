# Architecture — कलाSetu (`KalaSetu-UP`)

## Repository Isolation
- `~/Desktop/KalaSetu-UP` is an independent Next.js + PostgreSQL + Prisma application with its own Git repository.
- `~/Desktop/KalaSetu-MacroAI` remains completely untouched and runs as an independent FastAPI microservice connected strictly over HTTP via `KALASETU_AI_API_URL`.

---

## Tech Stack
- **Frontend & SSR:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Design System:** Heritage Green (`#163D30`), Warm Ivory (`#FAF7EF`), Antique Gold (`#C59B45`), editorial serif headings + Devanagari support (`src/app/globals.css`, `src/components/ui/*`)
- **Database & ORM:** PostgreSQL + Prisma (`prisma/schema.prisma`)
- **Authentication:** `bcryptjs` password hashing + HMAC-SHA256 signed HTTP-only session cookies (`src/lib/auth.ts`) with `BUYER`, `ARTISAN`, and `ADMIN` RBAC

---

## Domain Model (`prisma/schema.prisma`)

```
User (BUYER | ARTISAN | ADMIN)
 └── ArtisanProfile (primary discoverable entity; verificationStatus, capacity, MOQ, leadDays)
      ├── PortfolioItem
      ├── Product (Ready-to-Ship / Made-to-Order listings)
      ├── Review (allowed ONLY for buyers with DELIVERED orders)
      ├── CustomRequest ──┐
      └── BulkRfq ────────┼── Quotation ──► Order (5 ProductionMilestones + PaymentRecords)
```

---

## API Surface (`src/app/api/*`)
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Discovery & Workshops:** `GET/PATCH /api/artisans`, `GET/POST /api/products`, `POST /api/saved-artisans`, `PATCH /api/admin/artisans/[id]`
- **Uploads:** `POST /api/uploads` (saves validated PNG/JPG/WEBP files to `public/uploads/`)
- **Commissions, RFQs, Quotes & Orders:**
  - `GET/POST /api/custom-requests`
  - `GET/POST /api/rfqs`
  - `POST /api/quotations`, `POST /api/quotations/[id]/accept`
  - `GET/POST /api/orders`, `PATCH /api/orders/[id]`
  - `PATCH /api/milestones/[id]`
  - `POST /api/payments/sandbox`
  - `POST /api/reviews`
- **Craft Intelligence Proxy (Server-Side Only):**
  - `GET /api/ai/health`
  - `POST /api/ai/analyze` → calls `src/lib/ai-client.ts` and persists `CraftIntelligenceReport`

---

## FastAPI AI Integration Boundary (`src/lib/ai-client.ts`)
- Never exposes `KALASETU_AI_API_KEY` or Adaption Labs credentials to browser clients.
- Probes `KALASETU_AI_API_URL` on `/health`, `/api/health`, `/` and submits analysis payloads in `AUTO` or `MANUAL` mode.
- When `KalaSetu-MacroAI` is offline or unconfigured, returns `serviceStatus: "UNAVAILABLE_FALLBACK"` with preserved experimental model safeguards, image quality hints, and 75-district geographical verification disclaimers—never generating fake craft predictions.

---

## Phase 7 Extension Points (`src/lib/future-modules/index.ts`)
Defined as explicit `PLANNED_EXTENSION` hooks:
1. Voice-to-Catalogue Commerce
2. Hindi-First Artisan Assistant
3. Fair Pricing Engine
4. Intelligent Production Network
5. Digital Craft Passport
6. Demand Intelligence & AI Khaka
7. Material Advance & Milestone Settlement
8. WhatsApp & Missed-Call Assisted Commerce
