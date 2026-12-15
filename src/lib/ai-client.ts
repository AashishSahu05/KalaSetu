export interface CraftAnalysisInput {
  mode: "AUTO" | "MANUAL";
  imageBase64?: string;
  imageName?: string;
  mimeType?: string;
  craftHint?: string;
  districtHint?: string;
  materialNotes?: string;
  visualNotes?: string;
  language?: "en" | "hi";
}

export interface CraftAnalysisResult {
  serviceStatus: "LIVE" | "UNAVAILABLE_FALLBACK";
  serviceUrlConfigured: boolean;
  mode: "AUTO" | "MANUAL";
  craftPrediction: string | null;
  districtPrediction: string | null;
  confidenceScore: number | null;
  summary: string;
  visualEvidence: string[];
  qualityFeedback: string[];
  adaptionReasoning: string | null;
  experimentalSafeguards: string[];
  disclaimers: string[];
  rawResponse?: unknown;
}

const DEFAULT_SAFEGUARDS = [
  "Experimental AI Safeguard: Craft predictions from ODOP vision models and specialist modules are decision-support signals, not definitive provenance certification.",
  "Geographical Verification Disclaimer: District attribution (75-district Uttar Pradesh ODOP knowledge) must be corroborated with artisan workshop records and physical GI/cluster inspection.",
  "Uncertainty Notice: Lighting, background clutter, or low-resolution photography can reduce visual confidence.",
];

function getBaseUrl(): string | null {
  const url = process.env.KALASETU_AI_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

function getHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  const apiKey = process.env.KALASETU_AI_API_KEY?.trim();
  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
    headers["X-API-Key"] = apiKey;
  }
  return headers;
}

export async function checkAiServiceHealth(): Promise<{
  reachable: boolean;
  configuredUrl: string | null;
  statusCode?: number;
  detail: string;
}> {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    return {
      reachable: false,
      configuredUrl: null,
      detail: "KALASETU_AI_API_URL is not configured.",
    };
  }

  for (const path of ["/health", "/api/health", "/docs", "/"]) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${baseUrl}${path}`, {
        method: "GET",
        headers: getHeaders(),
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timeout);

      if (res.ok) {
        return {
          reachable: true,
          configuredUrl: baseUrl,
          statusCode: res.status,
          detail: `Connected to KalaSetu-MacroAI FastAPI service (${path}).`,
        };
      }
    } catch {
      // Try next candidate health path
    }
  }

  return {
    reachable: false,
    configuredUrl: baseUrl,
    detail: `KalaSetu-MacroAI FastAPI service at ${baseUrl} is currently unreachable.`,
  };
}

export async function runCraftIntelligenceAnalysis(
  input: CraftAnalysisInput
): Promise<CraftAnalysisResult> {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    return buildUnavailableResult(input, false, "KALASETU_AI_API_URL is not configured.");
  }

  const candidatePaths =
    input.mode === "MANUAL"
      ? ["/api/analyze/manual", "/analyze/manual", "/api/manual-analysis", "/analyze"]
      : ["/api/analyze", "/analyze", "/api/predict", "/predict"];

  const jsonPayload = {
    mode: input.mode.toLowerCase(),
    image_base64: input.imageBase64 ?? null,
    image_name: input.imageName ?? null,
    mime_type: input.mimeType ?? null,
    craft_hint: input.craftHint ?? null,
    district_hint: input.districtHint ?? null,
    material_notes: input.materialNotes ?? null,
    visual_notes: input.visualNotes ?? null,
    language: input.language ?? "en",
    include_adaption: true,
    include_visual_evidence: true,
    include_quality_feedback: true,
  };

  for (const path of candidatePaths) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);

      // Try JSON endpoint first
      let res = await fetch(`${baseUrl}${path}`, {
        method: "POST",
        headers: {
          ...getHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jsonPayload),
        signal: controller.signal,
        cache: "no-store",
      });

      // If FastAPI expects multipart UploadFile (422 Unprocessable Entity on JSON), retry with FormData
      if (res.status === 422 && input.imageBase64) {
        const fd = new FormData();
        const bin = Buffer.from(input.imageBase64, "base64");
        const blob = new Blob([bin], { type: input.mimeType || "image/jpeg" });
        fd.append("file", blob, input.imageName || "specimen.jpg");
        fd.append("mode", input.mode.toLowerCase());
        if (input.craftHint) fd.append("craft_hint", input.craftHint);
        if (input.districtHint) fd.append("district_hint", input.districtHint);
        if (input.materialNotes) fd.append("material_notes", input.materialNotes);
        if (input.visualNotes) fd.append("visual_notes", input.visualNotes);
        fd.append("language", input.language ?? "en");

        res = await fetch(`${baseUrl}${path}`, {
          method: "POST",
          headers: getHeaders(),
          body: fd,
          signal: controller.signal,
          cache: "no-store",
        });
      }

      clearTimeout(timeout);

      if (!res.ok) {
        continue;
      }

      const data = (await res.json()) as Record<string, unknown>;
      return normalizeLiveResponse(input, data);
    } catch {
      // Try next endpoint shape or fall back gracefully
    }
  }

  return buildUnavailableResult(
    input,
    true,
    `The independent FastAPI service at ${baseUrl} did not respond on analysis endpoints. Start KalaSetu-MacroAI FastAPI on port 8008 or verify KALASETU_AI_API_URL.`
  );
}

function normalizeLiveResponse(
  input: CraftAnalysisInput,
  data: Record<string, unknown>
): CraftAnalysisResult {
  const craftPrediction =
    (typeof data.craft === "string" && data.craft) ||
    (typeof data.craft_prediction === "string" && data.craft_prediction) ||
    (typeof data.predicted_craft === "string" && data.predicted_craft) ||
    null;

  const districtPrediction =
    (typeof data.district === "string" && data.district) ||
    (typeof data.district_prediction === "string" && data.district_prediction) ||
    (typeof data.predicted_district === "string" && data.predicted_district) ||
    null;

  const confidenceRaw =
    typeof data.confidence === "number"
      ? data.confidence
      : typeof data.confidence_score === "number"
        ? data.confidence_score
        : null;

  const visualEvidence = Array.isArray(data.visual_evidence)
    ? data.visual_evidence.map(String)
    : typeof data.visual_evidence === "string"
      ? [data.visual_evidence]
      : [];

  const qualityFeedback = Array.isArray(data.image_quality_feedback)
    ? data.image_quality_feedback.map(String)
    : Array.isArray(data.quality_feedback)
      ? data.quality_feedback.map(String)
      : typeof data.quality_feedback === "string"
        ? [data.quality_feedback]
        : [];

  const adaptionReasoning =
    (typeof data.adaption_reasoning === "string" && data.adaption_reasoning) ||
    (typeof data.multimodal_reasoning === "string" && data.multimodal_reasoning) ||
    (typeof data.reasoning === "string" && data.reasoning) ||
    null;

  const disclaimers = Array.isArray(data.disclaimers)
    ? data.disclaimers.map(String)
    : DEFAULT_SAFEGUARDS;

  const summary =
    (typeof data.summary === "string" && data.summary) ||
    `Live FastAPI analysis completed in ${input.mode} mode.`;

  return {
    serviceStatus: "LIVE",
    serviceUrlConfigured: true,
    mode: input.mode,
    craftPrediction,
    districtPrediction,
    confidenceScore: confidenceRaw,
    summary,
    visualEvidence,
    qualityFeedback,
    adaptionReasoning,
    experimentalSafeguards: DEFAULT_SAFEGUARDS,
    disclaimers,
    rawResponse: data,
  };
}

function buildUnavailableResult(
  input: CraftAnalysisInput,
  serviceUrlConfigured: boolean,
  reason: string
): CraftAnalysisResult {
  const imageQualityHints = input.imageName
    ? [
        `Submitted image: ${input.imageName}. Ensure daylight illumination, sharp focus on surface motifs/weave/glaze, and minimal background clutter when re-running against the live FastAPI engine.`,
      ]
    : [
        "No image uploaded. For Automatic AI analysis, upload a clear photograph of the craft surface, joinery, weave, or hallmark.",
      ];

  const manualNotes =
    input.mode === "MANUAL"
      ? [
          `Manual attributes recorded — Craft hint: ${input.craftHint || "Not specified"}; District hint: ${input.districtHint || "Not specified"}; Material notes: ${input.materialNotes || "Not specified"}.`,
        ]
      : [];

  return {
    serviceStatus: "UNAVAILABLE_FALLBACK",
    serviceUrlConfigured,
    mode: input.mode,
    craftPrediction: null,
    districtPrediction: null,
    confidenceScore: null,
    summary: `${reason} No fabricated prediction was generated; your request metadata was safely captured with safeguards preserved.`,
    visualEvidence: manualNotes,
    qualityFeedback: imageQualityHints,
    adaptionReasoning:
      "Adaption multimodal reasoning requires the independent KalaSetu-MacroAI FastAPI service to be reachable from the server. Credentials remain isolated server-side.",
    experimentalSafeguards: DEFAULT_SAFEGUARDS,
    disclaimers: DEFAULT_SAFEGUARDS,
  };
}
