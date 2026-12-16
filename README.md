# कलाSetu — Artisan-First Marketplace (Uttar Pradesh)

**Discover the Artisan. Commission the Craft. Empower the Creator.**

Built for **Hack Uttar Pradesh** by **Team Veyronix**, **कलाSetu** is an artisan-first heritage craft marketplace and B2B procurement platform. Unlike generic product-first e-commerce marketplaces, every craft piece, portfolio study, customization capability, and production capacity metric is anchored to a named Uttar Pradesh artisan workshop.

---

## Core Capabilities Implemented

- **Artisan-First Discovery (`/artisans`, `/artisans/[slug]`):** Filter workshops by craft specialization, UP district, customization acceptance, monthly production capacity, and verification status (`Sample Demonstration Profile`, `Verification Pending`, `Field Verified Artisan`).
- **Three Purchase Pathways:**
  1. **Direct Craft Purchase (`/crafts`, `/products/[slug]`):** Purchase ready or made-to-order workshop pieces with sandbox order recording.
  2. **Custom Commission (`/commission`):** Submit bespoke craft specifications, reference image uploads (`/api/uploads`), material preferences, dimensions, quantity, budget, and target deadline.
  3. **B2B Bulk Procurement (`/business-orders`, `/rfq`):** Issue structured Requests for Quotation (RFQs) for hospitality, retail, or institutional batches.
- **Persistent Quote-to-Milestone Workflow:** Artisans submit itemized quotations (unit price, total, raw-material advance %, lead time, materials breakdown, production plan). Accepting a quotation atomically generates an order with 5 production milestones (`Raw Material Procurement` → `Primary Craft Production` → `Finishing & Detailing` → `Quality Inspection` → `Packaging & Dispatch`).
- **Role-Based Portals (`/dashboard/buyer`, `/dashboard/artisan`, `/dashboard/admin`):** Database-backed dashboards with HMAC-signed HTTP-only cookie sessions.
- **Independent Craft Intelligence Integration (`/craft-intelligence`):** Server-side proxy (`src/lib/ai-client.ts`) connecting to the standalone `KalaSetu-MacroAI` FastAPI microservice via `KALASETU_AI_API_URL`, preserving Automatic AI Analysis, Manual Analysis, Adaption multimodal reasoning, visual evidence, image quality feedback, experimental safeguards, and graceful offline fallback.
- **Progressive Bilingual UI:** Switch between English and हिंदी while keeping the brand **कलाSetu** (`कला` in Devanagari, `Setu` in English).

---

## Transparency & Sandbox Safeguards

- **Demonstration Data:** Seeded artisan profiles, craft listings, and SVG studio visuals are explicitly badged as **Sample Demonstration Profiles** and **Illustrative Imagery**. No fabricated customer reviews, verified badges, or impact statistics are seeded.
- **Sandbox Payments Only:** Raw-material advances and final settlements record simulated ledger entries (`isSandbox: true`) for workflow demonstration—no real money is transferred.

---

## Local Setup & Execution

### 1. Prerequisites
- Node.js 20+ (verified with Node v24.22.3)
- PostgreSQL 15+ running locally

### 2. Configure Environment
Copy `.env.example` to `.env` and set your PostgreSQL `DATABASE_URL`, `AUTH_SECRET`, and `KALASETU_AI_API_URL`:

```bash
cp .env.example .env
```

### 3. Install, Migrate, and Seed
```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed   # Local dev/demo only; blocked automatically when PRODUCTION_STRICT_MODE=true
```

### Phase 9 & Phase 10 Documentation
- **Phase 9 Routes:** `/khaka-studio`, `/demand-intelligence`, `/voice-commerce`, `/artisan-connect`, `/craft-passport` (with SHA-256 hash chain), and floating **कलाSaathi** quick-action launcher.
- **Production Architecture & Costs:** [DEPLOYMENT.md](file:///Users/palaksingh/Desktop/KalaSetu-UP/DEPLOYMENT.md) & [HOSTING_COSTS.md](file:///Users/palaksingh/Desktop/KalaSetu-UP/HOSTING_COSTS.md)
- **Security & Release Checklist:** [SECURITY.md](file:///Users/palaksingh/Desktop/KalaSetu-UP/SECURITY.md) & [PRODUCTION_CHECKLIST.md](file:///Users/palaksingh/Desktop/KalaSetu-UP/PRODUCTION_CHECKLIST.md)

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000`.

### 5. Run Tests & Production Build
```bash
npm test
npm run test:e2e   # Requires local server running on port 3102 or update BASE in script
npx tsc --noEmit
npm run build
```

### Seeded Local Demo Accounts
- **Customer (Silver):** `buyer.demo@kalasetu.local` / `DemoBuyer@2026`
- **Wholesaler (Gold, Approved):** `wholesaler.demo@kalasetu.local` / `DemoWholesaler@2026`
- **Artisan (Varanasi):** `weaver.varanasi@kalasetu.local` / `DemoArtisan@2026`
- **Artisan (Moradabad):** `brass.moradabad@kalasetu.local` / `DemoArtisan@2026`
- **Admin:** `admin.demo@kalasetu.local` / `DemoAdmin@2026`
