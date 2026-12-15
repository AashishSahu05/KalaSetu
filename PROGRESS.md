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
- **Phase 6 — Advanced Artisan Capabilities:**
  - Added Hindi/English voice-assisted product listing, inventory management, DB-backed demand signals, AI Khaka motif brief planner, and commercial design licensing with separate royalty tracking (`/api/licensing`).
