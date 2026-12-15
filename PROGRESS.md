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
