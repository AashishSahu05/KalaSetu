# Security Architecture & Hardening — कलाSetu (`KalaSetu-UP`)

## 1. Authentication & Session Security
- **Password Hashing:** `bcryptjs` with salt cost 10 (`src/lib/auth.ts`).
- **Session Cookies:** HMAC-SHA256 signed payload (`userId`, `role`, `exp`) stored in `HTTP-only`, `SameSite=Lax` cookie (`kalasetu_session`), verified via constant-time `crypto.timingSafeEqual`.
- **Cookie `Secure` Flag:** Automatically enforced when `NEXT_PUBLIC_APP_URL` uses `https://`.
- **Production Secret Requirement:** `getAuthSecret()` throws in `NODE_ENV=production` unless `AUTH_SECRET` is configured with `>= 16` chars (`>= 64` hex chars recommended).
- **Demo Account Protection:** One-click Demo Account helpers on `/auth` automatically hide when `NEXT_PUBLIC_PRODUCTION_STRICT=true`, and `prisma/seed.ts` refuses execution when `PRODUCTION_STRICT_MODE=true`.

## 2. Role-Based Authorization & Resource Ownership
Four roles (`BUYER`, `WHOLESALER`, `ARTISAN`, `ADMIN`) are verified server-side on every protected handler via `requireAuth(...)`:
- Cross-artisan quotation hijacking blocked (`403 Forbidden` verified in Playwright E2E).
- Wholesaler over-capacity allocations rejected (`409 Conflict`).
- Review submission restricted to delivered orders belonging to the buyer.
- Provenance checkpoint anchoring (`POST /api/provenance` `APPEND`) restricted to `ADMIN`, `WHOLESALER`, or the `ARTISAN` owning that passport (`403` otherwise).
- **Demo Isolation Guardrail (`PATCH /api/admin/artisans/[id]`):** Admin API explicitly rejects elevating any `isDemo: true` sample workshop to `VERIFIED` commercial status (`400 Bad Request`).
- Public catalog/directory queries automatically filter out `isDemo: true` profiles and products when `PRODUCTION_STRICT_MODE=true`.

## 3. CSRF, HTTP Headers & Rate Limiting
- **Central Middleware (`src/middleware.ts`):**
  - Attaches `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-DNS-Prefetch-Control: off`, and `Strict-Transport-Security` on HTTPS.
  - Enforces **Same-Origin CSRF Verification** (`validateSameOrigin`) on mutating `/api/*` calls (`POST`, `PUT`, `PATCH`, `DELETE`), comparing `Origin` against `Host` / `X-Forwarded-Host` / `NEXT_PUBLIC_APP_URL`.
- **Webhook Authentication:** `/api/webhooks/artisan-messaging` checks `x-kalasetu-webhook-secret` whenever `WEBHOOK_SHARED_SECRET` is configured.
- **Sliding-Window Rate Limiting (`src/lib/security.ts`):**
  - `/api/auth/login`: 25 req/min per IP+email (`429 Retry-After`)
  - `/api/auth/register`: 20 req/min per IP
  - `/api/ai/analyze`: 20 req/min per IP
  - `/api/ai/assistant`: 35 req/min per IP
  - `/api/uploads`: 30 req/min per authenticated user
  - *Scaling Note:* In-memory sliding window protects single-instance deployments; multi-replica clusters should swap `checkRateLimit` to Redis/Upstash.

## 4. File Upload, Private Access Control & AI Payload Limits
- **Private Uploads (`POST /api/uploads` -> `GET /api/uploads/[key]`):** Authenticated only, max `4.2 MB`, strict MIME allowlist (`image/png`, `image/jpeg`, `image/webp` — SVG blocked against XSS), binary **magic-byte signature inspection**, persisted privately in PostgreSQL `StoredAsset` (`STORAGE_DRIVER=DATABASE`) or `.storage/uploads/` (never inside world-public `public/`).
- **Document Access Control:** Verification documents (`purpose="VERIFICATION_DOC"`) are served strictly to the uploading workshop owner or an `ADMIN` (`403` for all other accounts), with `Cache-Control: private, no-store`.
- **AI Screening Proxy (`/api/ai/analyze`):** Enforces `MAX_AI_IMAGE_BYTES = 6 MB` per angle, `4.4 MB` combined multipart limit, magic-byte signature verification, JSON base64 payload limit (`8.5 MB`), and an 18–25s request abort timeout so an overloaded AI backend cannot hang Node workers.
- **Server-Side Secret Proxy:** External `KALASETU_AI_API_KEY` and any Adaption keys remain strictly server-side; never bundled in client code.

## 5. Transaction Integrity & Idempotency
- **Direct Checkout (`POST /api/orders`):**
  - Supports `x-idempotency-key` / `idempotencyKey` (`@unique` DB column on `Order`) returning deduplicated orders on network retries.
  - Preserves 15-second identical buyer+product+quantity duplicate guard (`409 Conflict`).
  - Wraps ready-to-ship stock decrement (`inventoryCount >= quantity`), payment ledger entry, milestones, and buyer loyalty update inside a single `prisma.$transaction`, returning `409 Conflict` if concurrent buyers exhaust stock.

## 6. Personal Data & Consent Protection
- Artisan direct business contact (`businessContactEmail`, `businessContactPhone`) is cleared/withheld from public registration unless `contactConsentGiven` is explicitly checked.
- Onboarding records `commercialConsentAccepted`, `privacyConsentAccepted`, and `consentTimestamp` in PostgreSQL for auditability.
- Public provenance API returns artisan display names & craft hashes without leaking buyer email/phone/shipping PII.

## 7. Secret Management
- `.env` and `.env.local` are gitignored and must never be committed.
- Rotate `AUTH_SECRET`, `KALASETU_AI_API_KEY`, `WEBHOOK_SHARED_SECRET`, and DB credentials immediately if exposed; rotating `AUTH_SECRET` cleanly invalidates all existing session cookies requiring re-login.
