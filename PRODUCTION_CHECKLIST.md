# Production Release Checklist & Known Limitations — कलाSetu (`KalaSetu-UP`)

Use this gate list before switching DNS and `PRODUCTION_STRICT_MODE="true"` for live commercial buyers and artisans.

---

## 1. Pre-Deployment Verification Gates

### Environment & Secrets
- [ ] `NODE_ENV="production"` and `PRODUCTION_STRICT_MODE="true"` + `NEXT_PUBLIC_PRODUCTION_STRICT="true"` set in production secret store.
- [ ] `AUTH_SECRET` generated fresh (`openssl rand -hex 32`) — never reuse local dev secret.
- [ ] `DATABASE_URL` uses SSL (`sslmode=require`) and dedicated non-superuser DB credentials.
- [ ] `KALASETU_AI_API_URL` points to private/HTTPS `KalaSetu-MacroAI` endpoint with `KALASETU_AI_API_KEY` set on both services.
- [ ] `.env`, `.env.local`, `.env.production` verified untracked in `git status`.

### Database & Demo Data Isolation
- [ ] Run `npx prisma migrate deploy` (do **not** run `prisma db push --force-reset` or `npm run db:seed`).
- [ ] Verify zero `DEMO_SAMPLE` or `isDemo=true` artisans/products appear on `/artisans`, `/crafts`, `/craft-passport`, or `/api/products` when `PRODUCTION_STRICT_MODE="true"`.
- [ ] Verify `/api/admin/artisans/[id]` rejects promoting any `isDemo=true` profile to `VERIFIED`.
- [ ] Take baseline backup snapshot and confirm `pg_restore` succeeds on a scratch database.

### Security & Media Storage
- [ ] Reverse proxy / platform terminates TLS 1.3 and sets `X-Forwarded-Proto: https` & `X-Forwarded-Host`.
- [ ] Private asset storage uses `STORAGE_DRIVER="DATABASE"` (PostgreSQL `StoredAsset` via `/api/uploads/[key]`) or private S3/Azure Blob bucket (`VERIFICATION_DOC` restricted strictly to owner/`ADMIN`).
- [ ] Verify `AUTH` cookies carry `HttpOnly; SameSite=Lax; Secure` over HTTPS.
- [ ] Confirm `WEBHOOK_SHARED_SECRET` set before pointing any WhatsApp/IVR webhook URLs.

### Build, Tests & Accessibility
- [ ] `npm test` (`tests/*.test.ts`) passes 100%.
- [ ] `npx tsc --noEmit && npm run build` passes cleanly.
- [ ] `npm run test:e2e` + live Macro AI E2E + Phase 9 + `कलाSaathi` Playwright checks pass on target staging environment.

---

## 2. Sandbox vs. Production Readiness Matrix & Known Limitations

| Area | Current Status | Production Gap / Prerequisite Before Live Launch |
|---|---|---|
| **Marketplace Core (Discovery, Cart, Commission, Bulk RFQ, Milestones, Dashboards)** | **Working (PostgreSQL)** | Ready once production DB backups + S3/R2 image storage are attached. |
| **AI Craft Screening (`/craft-intelligence`, Macro AI 8008)** | **Working Proxy** | Experimental craft classifier; must preserve uncertainty disclaimers; requires running `KalaSetu-MacroAI` container (`>=2 GB RAM`). |
| **कलाSaathi Floating Helper, AI Khaka Studio, Demand Intelligence** | **Working (PostgreSQL)** | No paid external credit spend in default mode; Khaka outputs remain decision aids for master artisans. |
| **Zero-UI Voice Commerce (`/voice-commerce`)** | **Working NLU + DB** | Live mic relies on browser Web Speech API (Chrome/Edge desktop/Android); iOS/Safari & headless environments fall back cleanly to typed/preset commands. |
| **WhatsApp & Missed-Call IVR (`/artisan-connect`)** | **Sandbox Simulator** | Needs Meta WhatsApp Business verification & Exotel/Twilio India account + approved DLT templates (`ENABLE_LIVE_WHATSAPP` / `ENABLE_LIVE_IVR`). |
| **Payments, Raw-Material Advance, Financing / BNPL** | **Sandbox Ledger Only** | Needs Razorpay Route / Cashfree split escrow onboarding & RBI-licensed NBFC partnership agreements (`ENABLE_LIVE_PAYMENTS=true`). |
| **Digital Craft Passport + SHA-256 Provenance (`/craft-passport`)** | **Live SHA-256 + Sandbox Anchor** | Internal SHA-256 chain & tamper detection are live; public Polygon PoS tx anchoring requires funded gas wallet + deployed contract (`ENABLE_LIVE_CHAIN_ANCHOR`). |
| **Rate Limiting (`src/lib/security.ts`)** | **Single-Node Memory** | In-memory sliding window resets on restart and is per-instance; adopt Redis/Upstash if horizontally scaling >1 Next.js replica. |
| **Upload Storage (`/api/uploads`)** | **Local Disk (`public/uploads`)** | Replace filesystem write in `uploads/route.ts` with S3/R2 signed PUT before scaling to stateless/multi-instance PaaS. |
| **GI Status Verification** | **Cluster Attribution Field** | Clearly distinguishes regional GI cluster context from official GI Registry certificate verification. |
