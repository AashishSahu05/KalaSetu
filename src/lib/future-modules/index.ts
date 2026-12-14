export type FutureModuleStatus = "PLANNED_EXTENSION";

export interface FutureIntelligenceModule {
  id: string;
  name: string;
  hindiName: string;
  status: FutureModuleStatus;
  summary: string;
  integrationBoundary: string;
}

/**
 * Extension point registry for Phase 7 intelligence modules.
 * These are explicit architectural hooks only — none are claimed live until implemented.
 */
export const FUTURE_INTELLIGENCE_MODULES: FutureIntelligenceModule[] = [
  {
    id: "voice-to-catalogue",
    name: "Voice-to-Catalogue Commerce",
    hindiName: "आवाज़ से कैटलॉग निर्माण",
    status: "PLANNED_EXTENSION",
    summary:
      "Allows artisans to speak craft descriptions, dimensions, and pricing in Hindi/regional dialects to draft structured catalogue entries.",
    integrationBoundary: "src/lib/future-modules/voice-catalogue.ts (hook pending)",
  },
  {
    id: "hindi-artisan-assistant",
    name: "Hindi-First Artisan Assistant",
    hindiName: "हिंदी शिल्पकार सहायक",
    status: "PLANNED_EXTENSION",
    summary:
      "Conversational guidance for quotation preparation, material estimation, and milestone updates in simple Hindi.",
    integrationBoundary: "Connected via server-side FastAPI / Adaption orchestration",
  },
  {
    id: "fair-pricing-engine",
    name: "Fair Pricing Engine",
    hindiName: "न्यायसंगत मूल्य निर्धारण इंजन",
    status: "PLANNED_EXTENSION",
    summary:
      "Transparent breakdown of raw materials, artisan labor hours, complexity, and margin benchmarks before quoting.",
    integrationBoundary: "Quotation workflow hook on /api/quotations",
  },
  {
    id: "intelligent-production-network",
    name: "Intelligent Production Network",
    hindiName: "स्मार्ट उत्पादन नेटवर्क",
    status: "PLANNED_EXTENSION",
    summary:
      "Matches multi-workshop capacity across UP districts for large hospitality and institutional bulk RFQs.",
    integrationBoundary: "BulkRfq capacity matching hook on /api/rfqs",
  },
  {
    id: "digital-craft-passport",
    name: "Digital Craft Passport",
    hindiName: "डिजिटल शिल्प पासपोर्ट",
    status: "PLANNED_EXTENSION",
    summary:
      "Verifiable workshop origin, craft lineage, and milestone inspection record attached to commissioned pieces.",
    integrationBoundary: "Order & QualityInspection completion hook",
  },
  {
    id: "demand-intelligence-ai-khaka",
    name: "Demand Intelligence & AI Khaka",
    hindiName: "मांग बुद्धिमत्ता एवं एआई खाका",
    status: "PLANNED_EXTENSION",
    summary:
      "Seasonal buyer demand signals and motif/khaka ideation assistance without replacing human master-designers.",
    integrationBoundary: "Craft Intelligence / FastAPI future endpoint",
  },
  {
    id: "material-advance-settlement",
    name: "Material Advance & Milestone Settlement",
    hindiName: "कच्चा माल अग्रिम एवं चरणबद्ध निपटान",
    status: "PLANNED_EXTENSION",
    summary:
      "Upgrades today's sandbox ledger tracking into regulated escrow/direct-to-artisan raw-material payout rails.",
    integrationBoundary: "PaymentRecord settlement adapter (currently Sandbox only)",
  },
  {
    id: "whatsapp-missed-call",
    name: "WhatsApp & Missed-Call Assisted Commerce",
    hindiName: "व्हाट्सऐप एवं मिस्ड-कॉल सहायता",
    status: "PLANNED_EXTENSION",
    summary:
      "Low-bandwidth order alerts, quotation confirmations, and milestone photo uploads via WhatsApp/voice callbacks.",
    integrationBoundary: "Webhook adapter /api/webhooks/artisan-messaging (pending)",
  },
];
