import path from "path";
import { readFile } from "fs/promises";

export interface CraftAnalysisUploadInput {
  mode: "AUTO" | "MANUAL";
  frontFile?: { buffer: Buffer; filename: string; mimeType: string };
  reverseFile?: { buffer: Buffer; filename: string; mimeType: string };
  macroFile?: { buffer: Buffer; filename: string; mimeType: string };
  localSamplePath?: string;
  imageBase64?: string;
  imageName?: string;
  mimeType?: string;
  categoryId?: string;
  claimedDistrict?: string;
  callRemoteVlm?: boolean;
  blindVlm?: boolean;
  language?: "en" | "hi";
}

export interface MacroAiRawPayload {
  resolved_category_id?: string;
  category_display_name?: string;
  macro_screening_feasible?: boolean;
  model_capability_tier?: string;
  specialist_used?: string | null;
  product_recognition?: {
    prediction?: string;
    predicted_domain?: string;
    domain_confidence?: number;
    abstained?: boolean;
    abstain_reason?: string | null;
    confidence?: number;
    top2_margin?: number;
    top_k?: Array<{ category_id: string; probability: number }>;
    backbone_name?: string;
  };
  associated_odop_districts?: Array<{
    district_code: string;
    district: string;
    odop_products: string[];
    match_strength?: string;
  }>;
  authenticity_screening?: {
    prediction?: string;
    abstained?: boolean;
    abstain_reason?: string | null;
    confidence?: number;
    model_tier?: string;
    visual_cues?: string[];
    label_tier?: string;
  };
  visual_manufacturing_assessment?: {
    prediction?: string;
    abstained?: boolean;
    abstain_reason?: string | null;
    confidence?: number;
    model_tier?: string;
    visual_cues?: string[];
    label_tier?: string;
  };
  follow_up_photo_request?: {
    needed?: boolean;
    missing_angles?: string[];
    sufficient_clarity?: boolean;
    recommended_angles_protocol?: string[];
    reason?: string;
  };
  material_identification?: {
    material_distinction_rule?: string;
    [key: string]: unknown;
  };
  geographical_provenance?: {
    geographical_origin_verified?: boolean;
    [key: string]: unknown;
  };
  independently_verified_authenticity?: {
    status?: string;
    [key: string]: unknown;
  };
  cv_analysis_by_angle?: Record<
    string,
    {
      sufficient_clarity?: boolean;
      features?: Record<string, number>;
    }
  >;
  cv_evidence_overlay?: {
    data_url?: string;
    roi_fraction?: number;
    label?: string;
  } | null;
  craft_knowledge_summary?: {
    traditional_techniques?: string;
    industrial_counterparts?: string;
    necessary_angles?: string[];
    measurable_evidence?: string;
    verification_limitations?: string;
  };
  expert_verification_recommendations?: string[];
  adaption_multimodal_inference?: {
    executed?: boolean;
    cached?: boolean;
    parsed?: {
      model?: string;
      status?: string;
      parsed_json?: {
        product_family?: string;
        detected_material?: string;
        visual_assessment?: string;
        confidence?: number;
        visible_cues?: string[];
        [key: string]: unknown;
      };
      message_text?: string;
    };
    [key: string]: unknown;
  } | null;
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
  macroPayload?: MacroAiRawPayload;
  rawResponse?: unknown;
}

const DEFAULT_SAFEGUARDS = [
  "Experimental AI Safeguard: Craft predictions from ODOP vision models and experimental specialist tiers are decision-support signals, not definitive authenticity certificates.",
  "Geographical Verification Disclaimer: Regional ODOP suggestions across 75 Uttar Pradesh districts are advisory only (geographical_origin_verified is false unless independently audited).",
  "Uncertainty & Lighting Notice: Low resolution, motion blur, or harsh glare reduces macro surface clarity and triggers abstention.",
];

export function getAiBaseUrl(): string | null {
  const url = process.env.KALASETU_AI_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

export function getAiHeaders(): HeadersInit {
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
  healthPayload?: Record<string, unknown>;
}> {
  const baseUrl = getAiBaseUrl();
  if (!baseUrl) {
    return {
      reachable: false,
      configuredUrl: null,
      detail: "KALASETU_AI_API_URL is not configured.",
    };
  }

  for (const healthPath of ["/health", "/api/health", "/"]) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(`${baseUrl}${healthPath}`, {
        method: "GET",
        headers: getAiHeaders(),
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timeout);

      if (res.ok) {
        let healthPayload: Record<string, unknown> | undefined;
        try {
          const ct = res.headers.get("content-type") || "";
          if (ct.includes("application/json")) {
            healthPayload = (await res.json()) as Record<string, unknown>;
          }
        } catch {
          // ignore non-json
        }
        return {
          reachable: true,
          configuredUrl: baseUrl,
          statusCode: res.status,
          detail: `Connected to KalaSetu-MacroAI FastAPI service (${healthPath}).`,
          healthPayload,
        };
      }
    } catch {
      // try next path
    }
  }

  return {
    reachable: false,
    configuredUrl: baseUrl,
    detail: `KalaSetu-MacroAI FastAPI service at ${baseUrl} is currently unreachable.`,
  };
}

export async function fetchMacroTaxonomy(): Promise<{
  live: boolean;
  categories: Array<{
    category_id: string;
    display_name: string;
    domain_id: string;
    odop_products: string[];
    macro_cues_handmade?: string[];
    macro_cues_machine_made?: string[];
    macro_screening_feasible?: boolean;
    necessary_angles?: string[];
    traditional_techniques?: string;
    material_distinctions?: string;
    expert_recommendations?: string[];
  }>;
  districts: Array<{
    district_code: string;
    district: string;
    odop_products: string[];
    taxonomy_category_id: string;
  }>;
}> {
  const baseUrl = getAiBaseUrl();
  if (!baseUrl) {
    return { live: false, categories: [], districts: [] };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const [catRes, distRes] = await Promise.all([
      fetch(`${baseUrl}/taxonomy/categories`, { headers: getAiHeaders(), signal: controller.signal, cache: "no-store" }),
      fetch(`${baseUrl}/taxonomy/districts`, { headers: getAiHeaders(), signal: controller.signal, cache: "no-store" }),
    ]);
    clearTimeout(timeout);

    if (!catRes.ok || !distRes.ok) {
      return { live: false, categories: [], districts: [] };
    }

    const catJson = (await catRes.json()) as { categories?: unknown[] } | unknown[];
    const distJson = (await distRes.json()) as { districts?: unknown[] } | unknown[];
    const categories = Array.isArray(catJson) ? catJson : catJson.categories || [];
    const districts = Array.isArray(distJson) ? distJson : distJson.districts || [];

    return {
      live: true,
      categories: categories as never,
      districts: districts as never,
    };
  } catch {
    return { live: false, categories: [], districts: [] };
  }
}

async function resolveFrontBuffer(
  input: CraftAnalysisUploadInput
): Promise<{ buffer: Buffer; filename: string; mimeType: string } | null> {
  if (input.frontFile) return input.frontFile;
  if (input.imageBase64) {
    return {
      buffer: Buffer.from(input.imageBase64, "base64"),
      filename: input.imageName || "specimen.jpg",
      mimeType: input.mimeType || "image/jpeg",
    };
  }
  if (input.localSamplePath && input.localSamplePath.startsWith("/images/")) {
    const safeRel = path.normalize(input.localSamplePath).replace(/^(\.\.(\/|\\|$))+/, "");
    const abs = path.join(process.cwd(), "public", safeRel);
    const buf = await readFile(abs);
    const ext = path.extname(abs).toLowerCase();
    return {
      buffer: buf,
      filename: path.basename(abs),
      mimeType: ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg",
    };
  }
  return null;
}

export async function runCraftIntelligenceAnalysis(
  input: CraftAnalysisUploadInput
): Promise<CraftAnalysisResult> {
  const baseUrl = getAiBaseUrl();
  if (!baseUrl) {
    return buildUnavailableResult(input, false, "KALASETU_AI_API_URL is not configured.");
  }

  let resolvedFront: { buffer: Buffer; filename: string; mimeType: string } | null = null;
  try {
    resolvedFront = await resolveFrontBuffer(input);
  } catch {
    resolvedFront = null;
  }

  if (!resolvedFront) {
    return buildUnavailableResult(
      input,
      true,
      "Please upload or select a valid craft photograph before running Macro AI analysis."
    );
  }

  // Primary live integration: KalaSetu-MacroAI POST /analyze-multi (supports front, reverse, macro + Adaption VLM)
  try {
    const fd = new FormData();
    fd.append(
      "front_file",
      new Blob([new Uint8Array(resolvedFront.buffer)], { type: resolvedFront.mimeType }),
      resolvedFront.filename
    );
    if (input.reverseFile) {
      fd.append(
        "reverse_file",
        new Blob([new Uint8Array(input.reverseFile.buffer)], { type: input.reverseFile.mimeType }),
        input.reverseFile.filename
      );
    }
    if (input.macroFile) {
      fd.append(
        "macro_file",
        new Blob([new Uint8Array(input.macroFile.buffer)], { type: input.macroFile.mimeType }),
        input.macroFile.filename
      );
    }
    if (input.claimedDistrict) fd.append("claimed_district", input.claimedDistrict);
    if (input.categoryId) fd.append("category_id", input.categoryId);
    fd.append("call_remote_vlm", String(input.callRemoteVlm ?? true));
    fd.append("blind_vlm", String(input.blindVlm ?? true));

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    const res = await fetch(`${baseUrl}/analyze-multi`, {
      method: "POST",
      headers: getAiHeaders(),
      body: fd,
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = (await res.json()) as MacroAiRawPayload & Record<string, unknown>;
      return normalizeLiveMacroResponse(input, data);
    }
  } catch {
    // Fall through to legacy /api/analyze candidate paths if needed
  }

  // Compatibility fallback for older /api/analyze endpoint shape
  for (const candidatePath of ["/api/analyze", "/predict"]) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const fd = new FormData();
      fd.append(
        "file",
        new Blob([new Uint8Array(resolvedFront.buffer)], { type: resolvedFront.mimeType }),
        resolvedFront.filename
      );
      if (input.claimedDistrict) fd.append("claimed_district", input.claimedDistrict);
      if (input.categoryId) fd.append("category_id", input.categoryId);
      fd.append("call_remote_vlm", String(input.callRemoteVlm ?? false));

      const res = await fetch(`${baseUrl}${candidatePath}`, {
        method: "POST",
        headers: getAiHeaders(),
        body: fd,
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timeout);
      if (res.ok) {
        const data = (await res.json()) as MacroAiRawPayload & Record<string, unknown>;
        return normalizeLiveMacroResponse(input, data);
      }
    } catch {
      // continue
    }
  }

  return buildUnavailableResult(
    input,
    true,
    `The independent FastAPI service at ${baseUrl} did not respond on /analyze-multi. Verify KalaSetu-MacroAI is running on port 8008.`
  );
}

function normalizeLiveMacroResponse(
  input: CraftAnalysisUploadInput,
  data: MacroAiRawPayload & Record<string, unknown>
): CraftAnalysisResult {
  const pr = data.product_recognition;
  const vma = data.visual_manufacturing_assessment || data.authenticity_screening;
  const adapt = data.adaption_multimodal_inference;
  const parsedVlm = adapt?.parsed?.parsed_json;
  const assoc = data.associated_odop_districts || [];

  const craftPrediction =
    data.category_display_name ||
    (typeof data.craft_prediction === "string" ? data.craft_prediction : null) ||
    pr?.prediction ||
    null;

  const districtPrediction =
    input.claimedDistrict ||
    (assoc.length > 0 ? assoc.slice(0, 3).map((d) => d.district).join(", ") : null) ||
    (typeof data.district_prediction === "string" ? data.district_prediction : null);

  const confidenceScore =
    typeof pr?.confidence === "number"
      ? pr.confidence
      : typeof data.confidence_score === "number"
        ? data.confidence_score
        : null;

  const visualEvidence: string[] = [
    ...(vma?.visual_cues || []),
    ...(parsedVlm?.visible_cues || []),
    ...(Array.isArray(data.visual_evidence) ? data.visual_evidence.map(String) : []),
  ];

  const cvAngles = data.cv_analysis_by_angle || {};
  const qualityFeedback: string[] = [];
  for (const [angle, info] of Object.entries(cvAngles)) {
    const clarity = info.features?.laplacian_clarity;
    qualityFeedback.push(
      `${angle.toUpperCase()} view: ${info.sufficient_clarity ? "Sharpness sufficient" : "Low macro clarity"}${clarity !== undefined ? ` (Laplacian clarity ${clarity})` : ""}.`
    );
  }
  if (qualityFeedback.length === 0 && Array.isArray(data.image_quality_feedback)) {
    qualityFeedback.push(...data.image_quality_feedback.map(String));
  }

  const adaptionReasoning =
    (parsedVlm
      ? `${parsedVlm.product_family || ""} — Material: ${parsedVlm.detected_material || "Unconfirmed"} (VLM confidence ${parsedVlm.confidence ?? "n/a"}, assessment: ${parsedVlm.visual_assessment || "abstain"}).`
      : null) ||
    (typeof data.adaption_reasoning === "string" ? data.adaption_reasoning : null) ||
    (data.craft_knowledge_summary?.traditional_techniques
      ? `Grounded Craft Knowledge: ${data.craft_knowledge_summary.traditional_techniques}`
      : null);

  const summary =
    (typeof data.summary === "string" && data.summary) ||
    `Screened as ${craftPrediction || "UP Craft"} (${confidenceScore !== null ? `${(confidenceScore * 100).toFixed(1)}% category confidence` : "confidence n/a"}). Manufacturing tier: ${data.model_capability_tier || "experimental"}; status: ${vma?.prediction || "uncertain"}.`;

  return {
    serviceStatus: "LIVE",
    serviceUrlConfigured: true,
    mode: input.mode,
    craftPrediction,
    districtPrediction,
    confidenceScore,
    summary,
    visualEvidence,
    qualityFeedback,
    adaptionReasoning,
    experimentalSafeguards: DEFAULT_SAFEGUARDS,
    disclaimers: [
      ...DEFAULT_SAFEGUARDS,
      ...(data.craft_knowledge_summary?.verification_limitations
        ? [data.craft_knowledge_summary.verification_limitations]
        : []),
    ],
    macroPayload: data,
    rawResponse: data,
  };
}

export async function askMacroAssistant(payload: {
  question: string;
  category_id: string;
  language: "en" | "hi";
  call_remote_vlm?: boolean;
  analysis_context?: Record<string, unknown>;
}) {
  const baseUrl = getAiBaseUrl();
  if (!baseUrl) {
    return {
      ok: false,
      answer: "KALASETU_AI_API_URL is not configured.",
      source_mode: "offline_fallback",
      citations: [],
      adaption_executed: false,
    };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18000);
    const res = await fetch(`${baseUrl}/assistant`, {
      method: "POST",
      headers: {
        ...getAiHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question: payload.question,
        category_id: payload.category_id || "embroidery_and_zardozi",
        language: payload.language,
        call_remote_vlm: payload.call_remote_vlm ?? true,
        analysis_context: payload.analysis_context || {},
      }),
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as {
      answer: string;
      source_mode: string;
      citations?: Array<{ district_code: string; district: string; odop_product: string }>;
      adaption_executed?: boolean;
      cached?: boolean;
    };
    return { ok: true, ...data };
  } catch {
    return {
      ok: false,
      answer:
        payload.language === "hi"
          ? "फ़ास्टएपीआई क्राफ्ट असिस्टेंट वर्तमान में उपलब्ध नहीं है। कृपया सेवा पोर्ट 8008 की जाँच करें।"
          : "Craft Assistant service at KALASETU_AI_API_URL is currently unreachable. Verify KalaSetu-MacroAI is running on port 8008.",
      source_mode: "offline_fallback",
      citations: [],
      adaption_executed: false,
    };
  }
}

function buildUnavailableResult(
  input: CraftAnalysisUploadInput,
  serviceUrlConfigured: boolean,
  reason: string
): CraftAnalysisResult {
  const imageQualityHints = input.imageName
    ? [
        `Submitted image: ${input.imageName}. Ensure daylight illumination, sharp focus on surface motifs/weave/glaze, and minimal background clutter when re-running against the live FastAPI engine.`,
      ]
    : ["Upload a clear craft photograph (JPG, PNG, or WEBP) to run live recognition."];

  return {
    serviceStatus: "UNAVAILABLE_FALLBACK",
    serviceUrlConfigured,
    mode: input.mode,
    craftPrediction: null,
    districtPrediction: null,
    confidenceScore: null,
    summary: `${reason} No fabricated prediction was generated; your request metadata was safely captured with safeguards preserved.`,
    visualEvidence:
      input.mode === "MANUAL"
        ? [`Manual selection — Category: ${input.categoryId || "Auto"}; District: ${input.claimedDistrict || "Unselected"}.`]
        : [],
    qualityFeedback: imageQualityHints,
    adaptionReasoning:
      "Adaption multimodal reasoning requires the independent KalaSetu-MacroAI FastAPI service to be reachable from the server. Credentials remain isolated server-side.",
    experimentalSafeguards: DEFAULT_SAFEGUARDS,
    disclaimers: DEFAULT_SAFEGUARDS,
  };
}
