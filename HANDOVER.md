# Agent Handover — कलाSetu (`KalaSetu-UP`)

## Repository & Isolation Rules
- **Marketplace Repo:** `~/Desktop/KalaSetu-UP` (all marketplace changes belong here).
- **AI Microservice Repo:** `~/Desktop/KalaSetu-MacroAI` (do **not** modify; connect only over HTTP via `KALASETU_AI_API_URL` in `.env`).
- **Database:** PostgreSQL database `kalasetu_up` on `localhost:5432`.

## Exact Local Commands
```bash
cd ~/Desktop/KalaSetu-UP

# Verify database schema & seed
npx prisma generate
npx prisma db push
npm run db:seed

# Run unit tests, typecheck, and production build
npm test
npx tsc --noEmit
npm run build

# Start marketplace dev server (port 3000)
npm run dev
```

## Connecting to Live `KalaSetu-MacroAI` FastAPI
1. Start the existing FastAPI service from `~/Desktop/KalaSetu-MacroAI` on port `8000` (or update `KALASETU_AI_API_URL` in `~/Desktop/KalaSetu-UP/.env`).
2. Visit `http://localhost:3000/craft-intelligence`.
3. `src/lib/ai-client.ts` probes `/health`, `/api/health`, `/` and sends analysis requests to `/api/analyze`, `/analyze`, `/api/analyze/manual`, etc. Adjust endpoint field mappings in `normalizeLiveResponse` inside `src/lib/ai-client.ts` if `KalaSetu-MacroAI`'s OpenAPI schema uses custom response keys.

## Important Constraints to Preserve
- Keep `कला` in Devanagari and `Setu` in English (`<BrandName />`).
- Do **not** fabricate verified artisans, customer reviews, completed transactions, or impact metrics. Keep seeded items badged as `DEMO_SAMPLE`.
- Keep all payments strictly in sandbox ledger mode (`isSandbox: true`) until a regulated payout rail is integrated.
- Never expose `KALASETU_AI_API_KEY` or Adaption credentials to client components.

## Suggested Next Enhancements
1. Map exact FastAPI OpenAPI request/response fields from a running `KalaSetu-MacroAI` instance into `src/lib/ai-client.ts`.
2. Replace illustrative SVG placeholders in `public/images/` with licensed artisan/craft photography (keeping illustrative vs real workshop captions explicit).
3. Implement end-to-end Playwright browser tests covering Buyer → Artisan → Quotation → Sandbox Advance → Milestone completion.
4. Build out Phase 7 modules starting with Fair Pricing Engine or Hindi-First Artisan Assistant inside `src/lib/future-modules/`.
