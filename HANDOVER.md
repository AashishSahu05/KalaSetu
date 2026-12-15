# Agent Handover — कलाSetu (`KalaSetu-UP`)

## Repository & Isolation Rules
- **Marketplace Repo:** `~/Desktop/KalaSetu-UP` (continue from latest commit on `main`).
- **AI Microservice Repo:** `~/Desktop/KalaSetu-MacroAI` (do **not** modify; connect strictly via `KALASETU_AI_API_URL=http://127.0.0.1:8008`).
- **Database:** PostgreSQL database `kalasetu_up` on `localhost:5432` (additive migrations via `npx prisma db push`).

## Exact Local Commands
```bash
cd ~/Desktop/KalaSetu-UP

# Sync schema & idempotent demonstration seed
npx prisma generate
npx prisma db push
npm run db:seed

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

## Key Safeguards Preserved
- Craft photographs in `public/images/crafts/` carry Wikimedia Commons licenses in `IMAGE_ATTRIBUTIONS.md` and are never attached as personal portraits of named demo artisans.
- Sandbox financing, BNPL, raw material advances, and design royalties are explicitly labeled sandbox demonstrations—no real financial transfers occur.
- GI status fields explicitly distinguish regional cluster context from official GI Registry certification.
