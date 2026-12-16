/**
 * Modular External Integration Adapter Registry (Phase 10).
 * All external payment, telecom, logistics, financial, storage, and blockchain
 * adapters remain explicitly SANDBOX_ONLY or DISABLED until valid partner
 * credentials and explicit enablement flags are provided.
 */

export type AdapterMode = "SANDBOX_ONLY" | "DISABLED" | "CONFIGURED_LIVE";

export interface IntegrationDescriptor {
  id:
    | "payment-gateway"
    | "whatsapp-business"
    | "telephony-ivr"
    | "logistics-pickup"
    | "regulated-financing"
    | "polygon-provenance"
    | "object-storage";
  name: string;
  targetProviders: string;
  mode: AdapterMode;
  requiredEnvVars: string[];
  enablementFlag: string;
  notes: string;
}

function isLiveConfigured(flagName: string, requiredKeys: string[]): boolean {
  if (process.env[flagName] !== "true") return false;
  return requiredKeys.every((key) => Boolean(process.env[key]?.trim()));
}

export interface PaymentIntentInput {
  orderNumber: string;
  amountInr: number;
  purpose: "MATERIAL_ADVANCE" | "FINAL_SETTLEMENT" | "DIRECT_PURCHASE";
}

export interface PaymentGatewayAdapter {
  readonly mode: AdapterMode;
  createSandboxOrLiveOrder(input: PaymentIntentInput): Promise<{
    provider: string;
    referenceId: string;
    mode: AdapterMode;
  }>;
}

export const paymentGatewayAdapter: PaymentGatewayAdapter = {
  get mode(): AdapterMode {
    return isLiveConfigured("ENABLE_LIVE_PAYMENTS", [
      "RAZORPAY_KEY_ID",
      "RAZORPAY_KEY_SECRET",
    ])
      ? "CONFIGURED_LIVE"
      : "SANDBOX_ONLY";
  },
  async createSandboxOrLiveOrder(input: PaymentIntentInput) {
    if (this.mode === "CONFIGURED_LIVE") {
      throw new Error(
        "Live payment gateway adapter requires approved merchant onboarding & webhook verification wiring before activation."
      );
    }
    return {
      provider: "SANDBOX_LEDGER_INTERNAL",
      referenceId: `SBX-PAY-${input.orderNumber}`,
      mode: "SANDBOX_ONLY",
    };
  },
};

export interface ProvenanceAnchorAdapter {
  readonly mode: AdapterMode;
  anchorTipHash(passportCode: string, tipSha256: string): Promise<{
    network: string;
    receiptId: string;
    mode: AdapterMode;
  }>;
}

export const polygonProvenanceAdapter: ProvenanceAnchorAdapter = {
  get mode(): AdapterMode {
    return isLiveConfigured("ENABLE_LIVE_CHAIN_ANCHOR", [
      "PROVENANCE_RPC_URL",
      "PROVENANCE_CONTRACT_ADDRESS",
    ])
      ? "CONFIGURED_LIVE"
      : "SANDBOX_ONLY";
  },
  async anchorTipHash(passportCode: string, tipSha256: string) {
    if (this.mode === "CONFIGURED_LIVE") {
      throw new Error(
        "Live Polygon RPC signing requires funded deployer key configuration outside this sandbox."
      );
    }
    return {
      network: "SHA256_HASH_LEDGER_SANDBOX",
      receiptId: `sbx-${passportCode}-${tipSha256.slice(0, 12)}`,
      mode: "SANDBOX_ONLY",
    };
  },
};

export function getExternalIntegrationStatuses(): IntegrationDescriptor[] {
  return [
    {
      id: "payment-gateway",
      name: "Payment Gateway & Escrow Advances",
      targetProviders: "Razorpay Route / Cashfree Split Payments",
      mode: paymentGatewayAdapter.mode,
      requiredEnvVars: ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET"],
      enablementFlag: "ENABLE_LIVE_PAYMENTS=true",
      notes: "Currently runs strictly via PostgreSQL sandbox ledger (/api/payments/sandbox). Zero real money moves.",
    },
    {
      id: "whatsapp-business",
      name: "WhatsApp Business Messaging",
      targetProviders: "Meta WhatsApp Cloud API",
      mode: isLiveConfigured("ENABLE_LIVE_WHATSAPP", [
        "WHATSAPP_CLOUD_API_TOKEN",
        "WHATSAPP_PHONE_NUMBER_ID",
      ])
        ? "CONFIGURED_LIVE"
        : "SANDBOX_ONLY",
      requiredEnvVars: ["WHATSAPP_CLOUD_API_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WEBHOOK_SHARED_SECRET"],
      enablementFlag: "ENABLE_LIVE_WHATSAPP=true",
      notes: "Active webhook & PostgreSQL thread state simulated at /api/webhooks/artisan-messaging.",
    },
    {
      id: "telephony-ivr",
      name: "Missed-Call & Vernacular DTMF IVR",
      targetProviders: "Exotel / Twilio India",
      mode: isLiveConfigured("ENABLE_LIVE_IVR", ["IVR_PROVIDER_SECRET"])
        ? "CONFIGURED_LIVE"
        : "SANDBOX_ONLY",
      requiredEnvVars: ["IVR_PROVIDER_SECRET", "WEBHOOK_SHARED_SECRET"],
      enablementFlag: "ENABLE_LIVE_IVR=true",
      notes: "DTMF menu flow & DB lookups operational in sandbox workbench (/artisan-connect).",
    },
    {
      id: "logistics-pickup",
      name: "Artisan Doorstep Pickup & Courier Tracking",
      targetProviders: "Delhivery / Shiprocket / India Post Parcel",
      mode: isLiveConfigured("ENABLE_LIVE_LOGISTICS", ["LOGISTICS_API_TOKEN"])
        ? "CONFIGURED_LIVE"
        : "SANDBOX_ONLY",
      requiredEnvVars: ["LOGISTICS_API_TOKEN"],
      enablementFlag: "ENABLE_LIVE_LOGISTICS=true",
      notes: "Pickup scheduling & packaging requests recorded in PickupRequest table without external AWB booking.",
    },
    {
      id: "regulated-financing",
      name: "Artisan Working Capital & Wholesaler BNPL",
      targetProviders: "RBI-Licensed NBFC / OCEN / SIDBI Partners",
      mode: "DISABLED",
      requiredEnvVars: ["NBFC_PARTNER_CLIENT_ID", "NBFC_PARTNER_SECRET"],
      enablementFlag: "Contractual RBI/NBFC partnership required",
      notes: "Explicitly sandbox demonstration only (/api/financing); never originates regulated credit.",
    },
    {
      id: "polygon-provenance",
      name: "Polygon-Compatible Craft Provenance Anchor",
      targetProviders: "Polygon PoS / Ethereum L2 JSON-RPC",
      mode: polygonProvenanceAdapter.mode,
      requiredEnvVars: ["PROVENANCE_RPC_URL", "PROVENANCE_CONTRACT_ADDRESS"],
      enablementFlag: "ENABLE_LIVE_CHAIN_ANCHOR=true",
      notes: "SHA-256 hash chain & tamper verification are live in PostgreSQL; EVM public chain tx anchoring is sandbox-only.",
    },
    {
      id: "object-storage",
      name: "Persistent Craft & Verification Image Storage",
      targetProviders: "Cloudflare R2 / AWS S3",
      mode: isLiveConfigured("STORAGE_BUCKET", [
        "STORAGE_ENDPOINT",
        "STORAGE_ACCESS_KEY_ID",
        "STORAGE_SECRET_ACCESS_KEY",
      ])
        ? "CONFIGURED_LIVE"
        : "SANDBOX_ONLY",
      requiredEnvVars: [
        "STORAGE_ENDPOINT",
        "STORAGE_BUCKET",
        "STORAGE_ACCESS_KEY_ID",
        "STORAGE_SECRET_ACCESS_KEY",
      ],
      enablementFlag: "STORAGE_BUCKET non-empty",
      notes: "Local development stores validated images in public/uploads/; ephemeral containers require S3/R2.",
    },
  ];
}
