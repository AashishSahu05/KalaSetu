# Agent Handover — कलाSetu (`KalaSetu-UP`)

## Repository & Isolation Rules
- **Marketplace Repo:** `~/Desktop/KalaSetu-UP` (continue from latest commit on `main`).
- **AI Microservice Repo:** `~/Desktop/KalaSetu-MacroAI` (do **not** modify; connect strictly via `KALASETU_AI_API_URL=http://127.0.0.1:8008`).
- **Database:** PostgreSQL database `kalasetu_up` on `localhost:5432` (additive migrations via `npx prisma db push`).

## Exact Local Commands
```bash
cd ~/Desktop/KalaSetu-UP

# Sync schema & idempotent demonstration seed (development/testing only)
npx prisma generate
npx prisma migrate deploy
npm run db:seed

# Production release schema check (do NOT run db:seed when PRODUCTION_STRICT_MODE=true)
npx prisma migrate status
npx prisma migrate deploy

# Run unit tests, typecheck, and production build
npm test
npx tsc --noEmit
npm run build

# Run full Playwright visual + 4-role E2E test suite (against running server on 3102)
npx next start -p 3102 &
npm run test:e2e

# Run live Macro AI 8008 Playwright verification (requires KalaSetu-MacroAI running on 127.0.0.1:8008)
npx next start -p 3103 &
node tests/e2e-live-ai.mjs

# Start marketplace locally (port 3000)
npm run dev
```

## Demo Accounts (Local Development Only)
- **Individual Customer (Silver):** `buyer.demo@kalasetu.local` / `DemoBuyer@2026`
- **Wholesaler / Business (Gold):** `wholesaler.demo@kalasetu.local` / `DemoWholesaler@2026`
- **Artisan (Varanasi Silk):** `weaver.varanasi@kalasetu.local` / `DemoArtisan@2026`
- **Admin:** `admin.demo@kalasetu.local` / `DemoAdmin@2026`

## Key Safeguards & Module Boundaries
- Craft photographs in `public/images/crafts/` carry Wikimedia Commons licenses in `IMAGE_ATTRIBUTIONS.md` and are never attached as personal portraits of named demo artisans.
- **Working vs. Sandbox Clear Boundary (Phase 9–11):**
  - **Working PostgreSQL-backed:** AI Khaka Blueprints (`/khaka-studio`), Demand Intelligence (`/demand-intelligence`), Zero-UI Voice Commerce (`/voice-commerce`), SHA-256 Craft Provenance (`/craft-passport`), floating `कलाSaathi` quick-action launcher, and persistent private asset storage (`StoredAsset` via `/api/uploads` -> `/api/uploads/[key]`).
  - **Sandbox-Only External Transports:** Financing/BNPL/Material Advance payments, WhatsApp/IVR carrier trunks, and EVM public mainnet anchoring.
- **Cloud Preparation (Unprovisioned):** `.env.cloud-demo.example`, `deploy/azure-container-apps-demo.sh`, and `KalaSetu-MacroAI/Dockerfile.inference` (`052aed4`) are verified locally and ready for Azure for Students (cardless `$100` credit + 12-month free `B1ms` Postgres) once approved.
- GI status fields explicitly distinguish regional cluster context from official GI Registry certification.
