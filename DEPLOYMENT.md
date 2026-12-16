# Production Deployment Architecture — कलाSetu (`KalaSetu-UP`)

## 1. Service Topology Overview

```
                    HTTPS (Custom Domain + TLS 1.3 via Cloudflare / Nginx / PaaS)
                                              │
                 ┌────────────────────────────┴────────────────────────────┐
                 ▼                                                         ▼
   Next.js 15 Marketplace Web & API                         S3 / Cloudflare R2 Object Storage
   (~/Desktop/KalaSetu-UP, Port 3000)                      (Craft Photos, Portfolio, Docs)
                 │
    ┌────────────┴────────────────────────┐
    ▼                                     ▼
Managed PostgreSQL 16           Independent Python FastAPI Microservice
(kalasetu_prod, SSL)            (~/Desktop/KalaSetu-MacroAI, Port 8008)
  - Prisma Migrate (`deploy`)     - Pre-trained ODOP vision & RAG models
  - Automated PITR / pg_dump      - Internal private network / key protected
```

### Architectural Rules
1. **Strict Repository & Service Isolation:** `~/Desktop/KalaSetu-UP` communicates with `~/Desktop/KalaSetu-MacroAI` strictly via `KALASETU_AI_API_URL` (+ optional `KALASETU_AI_API_KEY` header) on the server side (`src/lib/ai-client.ts`). Never bundle Python model weights into the Next.js container or expose Adaption keys to the browser.
2. **Environment Separation:**
   - **Development (`.env.example`):** `PRODUCTION_STRICT_MODE="false"`, local PostgreSQL, local `public/uploads/`, demo quick-login enabled.
   - **Test (`.env.test.example`):** `kalasetu_test` DB, isolated port (`3102`), ephemeral test runs.
   - **Production (`.env.production.example`):** `PRODUCTION_STRICT_MODE="true"`, `NEXT_PUBLIC_PRODUCTION_STRICT="true"`, `AUTH_SECRET` >= 32 random bytes, `sslmode=require` PostgreSQL, persistent S3/R2 storage configured, and demo seed explicitly disabled (`prisma/seed.ts` aborts if `PRODUCTION_STRICT_MODE=true`).

---

## 2. Database & Version-Controlled Migrations

Development `prisma db push` has been superseded for production deployments by version-controlled Prisma SQL migrations in `prisma/migrations/0001_init/migration.sql`.

### Production Release Database Commands
```bash
# 1. Verify migration status (read-only check)
npx prisma migrate status

# 2. Apply pending version-controlled migrations atomically
npx prisma migrate deploy

# 3. Ensure Prisma client matches deployed schema (included in Docker build)
npx prisma generate
```

> Never run `npm run db:seed` against production. `prisma/seed.ts` enforces `if (process.env.PRODUCTION_STRICT_MODE === "true") throw ...` as a hard stop.

---

## 3. Persistent Image & Report Storage

- **Structured AI Reports:** Persisted in PostgreSQL (`CraftIntelligenceReport` + JSON evidence).
- **Uploaded Portfolio / Reference / Verification Images:**
  - Local dev saves magic-byte validated PNG/JPG/WEBP files to `public/uploads/`.
  - **Container / Serverless Production:** Ephemeral disks reset on redeploy. Configure S3-compatible persistent object storage (`STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, `STORAGE_PUBLIC_BASE_URL` for Cloudflare R2 or AWS S3) or mount a persistent block volume at `/app/public/uploads` when running single-node Docker Compose (`docker-compose.production.yml`).

---

## 4. Independent Python Macro AI Deployment (`KalaSetu-MacroAI`)

Run `KalaSetu-MacroAI` on a dedicated Python 3.11+ container/VM with at least **2 GB RAM** (4 GB recommended if running concurrent CV + multimodal inference):

```bash
cd ~/Desktop/KalaSetu-MacroAI
uvicorn app.main:app --host 0.0.0.0 --port 8008 --workers 1
```
- Bind behind private VPC networking or require `X-API-Key` matching `KALASETU_AI_API_KEY`.
- If the AI service restarts or experiences load, `/craft-intelligence`, `कलाSaathi`, and `/khaka-studio` degrade gracefully without breaking checkout, discovery, or dashboards.

---

## 5. Docker Compose & Reverse Proxy Reference

See [Dockerfile](file:///Users/palaksingh/Desktop/KalaSetu-UP/Dockerfile) and [docker-compose.production.yml](file:///Users/palaksingh/Desktop/KalaSetu-UP/docker-compose.production.yml).

For HTTPS & custom domains on a single VPS (e.g., Caddy):
```caddyfile
kalasetu.example.in {
  encode zstd gzip
  reverse_proxy 127.0.0.1:3000
}
```
Caddy automatically provisions Let's Encrypt TLS certificates and forwards `X-Forwarded-Proto: https` and `X-Forwarded-Host`, enabling HSTS (`Strict-Transport-Security`) and Same-Origin CSRF matching cleanly inside `src/middleware.ts`.

---

## 6. Database Backups & Disaster Recovery

1. **Automated Daily Snapshots + PITR:** Enable managed PostgreSQL daily snapshots + 7-day Point-in-Time Recovery (Neon/Supabase/RDS) or scheduled compressed `pg_dump`:
   ```bash
   pg_dump "$DATABASE_URL" --format=custom --no-owner --file="kalasetu_$(date +%F_%H%M).dump"
   ```
2. **Restore Verification (Test Monthly):**
   ```bash
   pg_restore --clean --if-exists --dbname="$RESTORE_TARGET_DB_URL" kalasetu_YYYY-MM-DD.dump
   npx prisma migrate status
   ```
3. **Upload Assets Backup:** Enable bucket versioning / daily sync for R2/S3 or tarball snapshot of `/app/public/uploads`.
