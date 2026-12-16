# Product Requirements Document (PRD) — कलाSetu (`KalaSetu-UP`)

**Team:** Veyronix · **Event:** Hack Uttar Pradesh  
**Vision:** *Discover the Artisan. Commission the Craft. Empower the Creator.*

---

## 1. Product Positioning & Brand Identity
- **Brand Name:** **कलाSetu** (`कला` in Devanagari, `Setu` in English across all user-facing surfaces).
- **Palette & Editorial Aesthetics:** Heritage Green (`#163D30`), Warm Ivory (`#FAF7EF`), Antique Gold (`#C59B45`), editorial serif headings, real craft photography with local attribution records, and zero generic technical clutter on buyer-facing pages.
- **Artisan-First Guarantee:** Artisans retain their own brand identity, public portfolios, consent-based business contact, direct demand access, and commercial independence. No forced exclusivity or hidden workshop identities.

---

## 2. Four-Role Commerce Ecosystem
1. **Individual Customer (`BUYER`):** Browse crafts and workshops, save wishlist items, add to cart, place ready-to-ship or made-to-order purchases, submit custom commissions, track milestones, earn Silver/Gold/Platinum loyalty perks, and verify Digital Craft Passports.
2. **Wholesaler / Business Buyer (`WHOLESALER`):** Access B2B procurement infrastructure—intelligent artisan matching, bulk requirement submission, capacity comparison, multi-artisan allocation, collective buying pools, purchase orders, reserved workshop capacity, raw material traceability, corporate contracts, repeat ordering, and B2C resale listing with mandatory artisan attribution.
3. **Artisan (`ARTISAN`):** Public workshop profile & portfolio, inventory management, Fair Price Floor calculator, incoming commissions & bulk RFQs, structured quotations, milestone & pickup updates, Hindi/regional voice-assisted product listing, AI Khaka design ideation, production planning, and commercial design licensing/royalties (kept strictly separate from craftsmanship payments).
4. **Administrator (`ADMIN`):** Workshop verification (`DEMO_SAMPLE`, `PENDING_REVIEW`, `VERIFIED`), dispute & replacement resolution, platform fee & loyalty tier governance, quality inspection oversight, and AI service monitoring.

---

## 3. Core Functional Pillars
1. **Visual Commerce & Discovery:** Photographic homepage hero, ODOP craft categories (Banarasi Silk, Lucknowi Chikankari, Moradabad Brassware, Khurja Pottery, Bhadohi Carpets, Saharanpur Woodcraft), wishlist, multi-item cart, guided multi-step custom commission & bulk RFQ flows.
2. **Wholesaler Procurement & Collective Buying:** Multi-artisan allocation across workshops, shared collective purchasing pools for small buyers/retailers, reserved capacity slots, corporate sourcing contracts, and raw material traceability logs.
3. **Retention via Positive Economic Incentives:** Silver, Gold, and Platinum tiers with volume-based platform fee reductions, repeat purchase rewards, priority collection access, optional consent-based collaborations, replacement/dispute workflows, downloadable invoices, and logistics assistance.
4. **Trust, Provenance & AI Integration:** QR-based Digital Craft Passport, GI status verification fields (distinct from official GI certification), quality inspection reports, and server-side integration with independent FastAPI Macro AI (`KALASETU_AI_API_URL=http://127.0.0.1:8008`) preserving Automatic & Manual analysis modes, visual evidence, uncertainty disclaimers, and graceful offline fallback.
5. **Financial Empowerment & Logistics (Sandbox-Only):** Fair Price Floor calculator, direct raw-material advance ledger tracking, milestone settlements, early payment eligibility, wholesaler credit/BNPL eligibility demo, raw material financing applications, and doorstep pickup workflows. All lending/escrow/financing flows are explicitly badged as sandbox demonstrations.

---

## 4. Integrity, Onboarding & Production Guardrails
- All seeded profiles and illustrative craft imagery are labeled as demonstration data and excluded automatically when `PRODUCTION_STRICT_MODE=true`.
- Admin verification explicitly blocks promoting `isDemo=true` sample profiles to `VERIFIED` status.
- Real artisan/wholesaler onboarding collects monthly capacity, serviceable locations, verification document uploads, and audited privacy/commercial consent timestamps.
- External payment, WhatsApp/IVR telecom, logistics, regulated financing, and Polygon EVM adapters stay sandbox/disabled until contracted credentials and explicit feature flags are configured.
- Verified reviews, impact metrics, and AI predictions are never fabricated.
- `~/Desktop/KalaSetu-MacroAI` is never modified or duplicated; integration happens solely via server-side HTTP proxy.
