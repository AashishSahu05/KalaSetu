# Development Progress — कलाSetu (`KalaSetu-UP`)

## Completed Phases

- **Audit & Documentation:** Audited `bfd5e10`, updated `PRD.md`, `ARCHITECTURE.md`, `PROGRESS.md`, `HANDOVER.md`, and `IMAGE_ATTRIBUTIONS.md`.
- **Phase 1 — Complete Photographic UI Redesign & Shopping Flows:**
  - Sourced 12 CC-licensed / Public Domain UP craft photographs locally (`public/images/crafts/`) with Next.js `<Image>` delivery and attribution metadata.
  - Built immersive photographic homepage hero, craft category showcase, curated collections, product galleries, persistent Wishlist (`/wishlist`), persistent multi-item Cart (`/cart`), and guided 3-step Custom Commission (`/commission`) and Bulk RFQ (`/rfq`) wizards.
- **Phase 2 — Three-Sided Ecosystem & Wholesaler Procurement:**
  - Added `WHOLESALER` role (`wholesaler.demo@kalasetu.local`), Intelligent Matching & Capacity Comparison, Multi-Artisan Allocation & Reserved Capacity, Corporate Sourcing Contracts, and B2C resale listing with mandatory artisan attribution (`/dashboard/wholesaler`).
- **Phase 3 — Collective Buying & Positive Retention:**
  - Implemented Collective Buying Pools (`/collective-buying`), Silver/Gold/Platinum loyalty tiers with volume fee reductions (`src/lib/loyalty.ts`), repeat ordering, downloadable sourcing records (`/api/invoices/[orderId]`), and dispute/replacement assistance (`/api/disputes`).
- **Phase 4 — Trust Infrastructure & Fair Pricing:**
  - Implemented Fair Price Floor Calculator (`/fair-pricing`), QR Digital Craft Passport (`/craft-passport`) with regional GI disclosures distinct from official certification, and updated Craft Intelligence proxy to `KALASETU_AI_API_URL=http://127.0.0.1:8008`.
- **Phase 5 — Financial Sandbox & Logistics:**
  - Implemented sandbox financing workflows (raw material assistance, early payment eligibility, wholesaler BNPL demo) and doorstep pickup/packaging scheduling (`/api/logistics/pickups`).
- **Priority Phase — Live Macro AI (`http://127.0.0.1:8008`) & Full Studio Integration:**
  - Inspected `KalaSetu-MacroAI` OpenAPI schema (`/health`, `/taxonomy/categories`, `/taxonomy/districts`, `/analyze-multi`, `/assistant`) without modifying that repository.
  - Built `/api/ai/taxonomy`, `/api/ai/assistant`, and upgraded `/api/ai/analyze` + `src/lib/ai-client.ts` to proxy multipart multi-angle images (`front_file`, `reverse_file`, `macro_file`), Adaption multimodal VLM reasoning, CV evidence overlays, and PostgreSQL report history.
  - Built the full `/craft-intelligence` Studio (`src/components/craft-intelligence-client.tsx`) with Automatic AI & Manual Multi-Image modes, camera capture, rotate/center-crop/quality tools, zoomable CV Edge Map viewer, Smart Follow-Up photo prompts, 5 Epistemic Output cards, Contextual AI Assistant, downloadable HTML screening reports, and English/Hindi UI.
  - Added prominent Craft Intelligence access on the homepage, header navigation, product detail pages (with specimen pre-load), and wholesaler portal.
  - Verified live inference on `http://127.0.0.1:8008` via headless Chrome Playwright across desktop & mobile (`88.7%` Chikankari recognition, `Silk & Zari Sarees · Varanasi` multi-angle screening, `Adaption Live qwen3.8-27b`, `adaption_rag_live` assistant, and 7 persisted PostgreSQL reports).
- **Floating कलाSaathi Smart Helper Launcher (`0575055`):**
  - Added fixed bottom-right pill launcher (`24px` inset, Heritage Green/Warm Ivory/Antique Gold) opening a compact 5-action panel across all pages without exposing `MacroAI` to ordinary customers.
- **Phase 9 — Advanced AI, Voice, Low-Bandwidth Connect & Provenance:**
  - **Module 1 — AI Khaka (`f3b5728`):** Vector SVG Khaka & motif grid studio (`/khaka-studio`, `/api/khaka`, `KhakaDesign` model + seeded samples) with optional Macro AI craft advisor enrichment.
  - **Module 2 — Demand Intelligence (`c5020bd`):** Live PostgreSQL cluster demand-vs-capacity analytics (`/demand-intelligence`, `/api/demand-intelligence`) with UP seasonal sourcing calendar and explicit data-scope disclosures.
  - **Module 3 — Zero-UI Voice Commerce (`7530c6d`):** Bilingual Hindi/Devanagari & English voice NLU engine (`/voice-commerce`, `/api/voice-commerce`, `VoiceCommerceLog`) executing real artisan search, order status, commission drafting, and catalogue publishing.
  - **Module 4 — WhatsApp & Missed-Call IVR Sandbox (`7731771`):** Stateful webhook & DTMF/WhatsApp dual simulator (`/artisan-connect`, `/api/webhooks/artisan-messaging`, `MessagingSession`/`MessagingMessage`) querying real PostgreSQL artisan records while keeping telecom/Meta trunks explicitly sandbox-only.
  - **Module 5 — Cryptographic Blockchain Provenance (`8200550`):** Deterministic SHA-256 hash-chained `ProvenanceLedgerEntry` ledger on `DigitalCraftPassport` (`/api/provenance`, `/craft-passport`), live chain integrity verification + tamper detection, clearly scoped to sandbox local hash ledger rather than live public mainnet gas spend.
- **Phase 10 — Production Readiness & Deployment Preparation:**
  - **Security Hardening:** Added `src/middleware.ts` (security headers + Same-Origin CSRF defense), `src/lib/security.ts` (sliding-window rate limiting on auth/AI/uploads, 6 MB AI upload cap + magic-byte checks), `Order.idempotencyKey` + atomic stock check, and `PRODUCTION_STRICT_MODE` guardrails blocking `isDemo` verification or public display in production.
  - **Version-Controlled Migrations & Packaging:** Generated baseline `prisma/migrations/0001_init/migration.sql`, `.env.production.example`, `.env.test.example`, `Dockerfile`, and `docker-compose.production.yml`.
  - **Real Onboarding & External Adapters:** Enhanced `/auth`, `/dashboard/artisan`, and `/dashboard/admin` with monthly capacity, serviceable locations, verification document upload, and consent timestamps; added modular external adapter registry (`src/lib/integrations/index.ts`) keeping uncontracted gateways disabled/sandbox-only.
  - **Deliverables:** Created `DEPLOYMENT.md`, `SECURITY.md`, `HOSTING_COSTS.md`, `PRODUCTION_CHECKLIST.md`, and updated `PRD.md`, `ARCHITECTURE.md`, `PROGRESS.md`, `HANDOVER.md`, and `README.md`.
- **Phase 11 — Cloud Demo & MacroAI Container Preparation (No Cloud Spend Provisioned Yet):**
  - Cleaned up `~/Desktop/KalaSetu-MacroAI` local Git repo (`052aed4`: excluded `data/cache/`, scraped contact-sheet/sample grids, kept `models/` & `data/raw`/`data/processed` gitignored; zero secrets in commit history).
  - Created & empirically benchmarked CPU-only `KalaSetu-MacroAI/Dockerfile.inference` (`6.86 MB` context without `3.7 GB` datasets, `2.13 GB` image / `505 MB` compressed, `325.8 MiB` idle, `408.2 MiB` under 4 parallel `/analyze-multi` requests, all `200 OK` in `0.84–2.98s`).
  - Implemented persistent private upload storage (`StoredAsset`, migration `0002_private_storage`, `src/lib/private-storage.ts`, access-controlled `GET /api/uploads/[key]` isolating `VERIFICATION_DOC` to owner/`ADMIN`), client-side AI image compression (`<= 1.1 MB`/angle, `4.4 MB` multipart guard), `.env.cloud-demo.example`, and Azure for Students Container Apps deployment blueprint (`deploy/azure-container-apps-demo.sh`).
