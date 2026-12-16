export type FutureModuleStatus =
  | "ACTIVE_DB_BACKED"
  | "SANDBOX_SIMULATOR"
  | "PLANNED_EXTENSION";

export interface FutureIntelligenceModule {
  id: string;
  name: string;
  hindiName: string;
  status: FutureModuleStatus;
  summary: string;
  integrationBoundary: string;
}

/**
 * Extension & Phase 9 registry distinguishing live PostgreSQL-backed capabilities
 * from explicit sandbox transport/ledger simulations.
 */
export const FUTURE_INTELLIGENCE_MODULES: FutureIntelligenceModule[] = [
  {
    id: "voice-to-catalogue",
    name: "Zero-UI Voice Commerce & Catalogue",
    hindiName: "आवाज़ से कैटलॉग और वाणिज्य",
    status: "ACTIVE_DB_BACKED",
    summary:
      "Bilingual Hindi/English NLU parses Devanagari numerals & craft terms to search artisans, inspect orders, draft commissions, or publish listings in PostgreSQL.",
    integrationBoundary: "/voice-commerce · /api/voice-commerce · src/lib/voice-nlu.ts",
  },
  {
    id: "hindi-artisan-assistant",
    name: "कलाSaathi Quick Launcher & Craft Assistant",
    hindiName: "कलाSaathi त्वरित सहायक",
    status: "ACTIVE_DB_BACKED",
    summary:
      "Fixed bottom-right smart helper offering 5 quick actions connected to Craft Intelligence screening, advisor Q&A, artisan discovery, and report history.",
    integrationBoundary: "src/components/kalasaathi-launcher.tsx · /api/ai/assistant",
  },
  {
    id: "fair-pricing-engine",
    name: "Fair Price Floor Engine",
    hindiName: "न्यायसंगत मूल्य निर्धारण इंजन",
    status: "ACTIVE_DB_BACKED",
    summary:
      "Transparent breakdown of raw materials, artisan labor hours, complexity, overhead, and margin benchmarks before quoting.",
    integrationBoundary: "/fair-pricing · src/lib/fair-pricing.ts",
  },
  {
    id: "intelligent-production-network",
    name: "Intelligent Production Network & Allocations",
    hindiName: "स्मार्ट उत्पादन नेटवर्क",
    status: "ACTIVE_DB_BACKED",
    summary:
      "Matches multi-workshop capacity across UP districts for institutional bulk RFQs and collective buying pools.",
    integrationBoundary: "/api/wholesaler/allocations · /collective-buying",
  },
  {
    id: "digital-craft-passport-provenance",
    name: "Digital Craft Passport & SHA-256 Provenance Ledger",
    hindiName: "डिजिटल शिल्प पासपोर्ट एवं हैश लेज़र",
    status: "SANDBOX_SIMULATOR",
    summary:
      "Real PostgreSQL SHA-256 hash-chained audit trail with live tamper detection; public EVM mainnet anchoring stays sandbox-local without external gas spend.",
    integrationBoundary: "/craft-passport · /api/provenance · src/lib/provenance-ledger.ts",
  },
  {
    id: "demand-intelligence",
    name: "Demand Intelligence & Cluster Capacity",
    hindiName: "मांग बुद्धिमत्ता एवं क्लस्टर क्षमता",
    status: "ACTIVE_DB_BACKED",
    summary:
      "Aggregates open custom commissions, bulk RFQs, collective pools, and active orders against registered workshop capacity with transparent scope disclosures.",
    integrationBoundary: "/demand-intelligence · /api/demand-intelligence · src/lib/demand-intelligence.ts",
  },
  {
    id: "ai-khaka-studio",
    name: "AI Khaka & Motif Blueprint Studio",
    hindiName: "एआई खाका एवं डिज़ाइन स्टूडियो",
    status: "ACTIVE_DB_BACKED",
    summary:
      "Generates printable SVG repeat-grid khaka sheets with UP craft tooling notes, persisted blueprints, and optional local Macro AI Craft Advisor enrichment.",
    integrationBoundary: "/khaka-studio · /api/khaka · src/lib/khaka-engine.ts",
  },
  {
    id: "material-advance-settlement",
    name: "Material Advance & Milestone Settlement",
    hindiName: "कच्चा माल अग्रिम एवं चरणबद्ध निपटान",
    status: "SANDBOX_SIMULATOR",
    summary:
      "Tracks sandbox advances, milestone progress, and royalties in PostgreSQL without transferring real funds.",
    integrationBoundary: "/api/payments/sandbox (Sandbox Ledger only)",
  },
  {
    id: "whatsapp-missed-call",
    name: "WhatsApp & Missed-Call IVR Assisted Commerce",
    hindiName: "व्हाट्सऐप एवं मिस्ड-कॉल आईवीआर सहायता",
    status: "SANDBOX_SIMULATOR",
    summary:
      "Stateful PostgreSQL webhook simulator answering WhatsApp commands & DTMF IVR keys using live artisan order/RFQ records; carrier trunks simulated locally.",
    integrationBoundary: "/artisan-connect · /api/webhooks/artisan-messaging · src/lib/artisan-messaging.ts",
  },
];
