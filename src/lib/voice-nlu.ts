export type VoiceIntent =
  | "LIST_PRODUCT"
  | "SEARCH_ARTISAN"
  | "CHECK_ORDERS"
  | "DRAFT_COMMISSION";

export interface ParsedVoiceCommand {
  intent: VoiceIntent;
  language: "hi-IN" | "en-IN";
  normalizedText: string;
  craftType: string | null;
  district: string | null;
  priceInr: number | null;
  quantity: number | null;
  productTitle: string | null;
  replyEn: string;
  replyHi: string;
}

const DEVANAGARI_DIGITS: Record<string, string> = {
  "०": "0",
  "१": "1",
  "२": "2",
  "३": "3",
  "४": "4",
  "५": "5",
  "६": "6",
  "७": "7",
  "८": "8",
  "९": "9",
};

export function normalizeDigits(input: string): string {
  return input.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);
}

const DISTRICT_MAP: Array<{ patterns: string[]; district: string }> = [
  { patterns: ["varanasi", "banaras", "kashi", "वाराणसी", "बनारस", "काशी"], district: "Varanasi" },
  { patterns: ["lucknow", "awadh", "लखनऊ", "अवध"], district: "Lucknow" },
  { patterns: ["moradabad", "peetal", "मुरादाबाद"], district: "Moradabad" },
  { patterns: ["bhadohi", "mirzapur", "भदोही", "मिर्जापुर"], district: "Bhadohi" },
  { patterns: ["khurja", "bulandshahr", "खुर्जा", "बुलंदशहर"], district: "Bulandshahr" },
  { patterns: ["saharanpur", "सहारनपुर"], district: "Saharanpur" },
];

const CRAFT_MAP: Array<{ patterns: string[]; craft: string }> = [
  {
    patterns: ["banarasi", "silk", "saree", "stole", "zari", "brocade", "बनारसी", "रेशम", "साड़ी", "सिल्क"],
    craft: "Banarasi Silk & Zari Brocade",
  },
  {
    patterns: ["chikan", "chikankari", "kurta", "embroidery", "चिकनकारी", "कुर्ता"],
    craft: "Lucknowi Chikankari Embroidery",
  },
  {
    patterns: ["brass", "metal", "urli", "lamp", "engraved", "पीतल", "दीपक", "बर्तन"],
    craft: "Moradabad Brass & Metalcraft",
  },
  {
    patterns: ["carpet", "rug", "durrie", "knotted", "कालीन", "दरी"],
    craft: "Bhadohi Hand-Knotted Carpets",
  },
  {
    patterns: ["pottery", "ceramic", "clay", "vase", "मिट्टी", "पॉटरी", "बर्तन"],
    craft: "Khurja Glazed Pottery",
  },
  {
    patterns: ["wood", "carving", "sheesham", "screen", "लकड़ी", "काष्ठ"],
    craft: "Saharanpur Wood Carving",
  },
];

export function parseVoiceCommand(
  rawTranscript: string,
  language: "hi-IN" | "en-IN" = "hi-IN"
): ParsedVoiceCommand {
  const normalizedText = normalizeDigits(rawTranscript).trim();
  const lower = normalizedText.toLowerCase();

  let district: string | null = null;
  for (const d of DISTRICT_MAP) {
    if (d.patterns.some((p) => lower.includes(p))) {
      district = d.district;
      break;
    }
  }

  let craftType: string | null = null;
  for (const c of CRAFT_MAP) {
    if (c.patterns.some((p) => lower.includes(p))) {
      craftType = c.craft;
      break;
    }
  }

  const priceMatch = lower.match(/(?:price|rs|inr|rupees|कीमत|दाम|रुपये|₹)\s*[:\-]?\s*(\d{2,7})/) ||
    lower.match(/(\d{3,7})\s*(?:rs|inr|rupees|रुपये)/);
  const priceInr = priceMatch ? Number(priceMatch[1]) : null;

  const qtyMatch =
    lower.match(/(?:qty|quantity|pieces|pcs|units|स्टॉक|पीस|नग|यूनिट)\s*[:\-]?\s*(\d{1,5})/) ||
    lower.match(/(\d{1,5})\s*(?:pieces|pcs|units|पीस|नग|यूनिट|साड़ी|कुर्ते|दीपक|स्टॉक)/) ||
    lower.match(/(?:commission|custom|order|make)\s+(\d{1,5})\b/);
  const quantity = qtyMatch ? Number(qtyMatch[1]) : null;

  const isOrderStatus =
    /(?:order\s*status|my\s*orders|track\s*order|ऑर्डर|स्टेटस|स्थिति|डिलीवरी)/.test(lower) &&
    !/(?:custom|commission|कस्टम|जोड़ो|लिस्ट|list|add)/.test(lower);

  const isCommission =
    /(?:custom|commission|bespoke|कस्टम|बनवा|ऑर्डर\s*बनाओ)/.test(lower);

  const isListProduct =
    /(?:list|add\s*product|publish|catalogue|catalog|जोड़ो|लिस्ट|सूची|बनाओ)/.test(lower) &&
    !isCommission &&
    (priceInr !== null || quantity !== null);

  let intent: VoiceIntent = "SEARCH_ARTISAN";
  if (isOrderStatus) {
    intent = "CHECK_ORDERS";
  } else if (isListProduct) {
    intent = "LIST_PRODUCT";
  } else if (isCommission) {
    intent = "DRAFT_COMMISSION";
  }

  const productTitle =
    intent === "LIST_PRODUCT"
      ? `${craftType || "Artisan Craft"} ${district ? `(${district})` : ""}`.trim()
      : null;

  if (intent === "LIST_PRODUCT") {
    return {
      intent,
      language,
      normalizedText,
      craftType,
      district,
      priceInr,
      quantity,
      productTitle,
      replyEn: `Prepared catalogue item "${productTitle}" at ${priceInr ? `₹${priceInr}` : "draft price"} (${quantity ?? 1} units).`,
      replyHi: `कैटलॉग ड्राफ्ट तैयार: "${productTitle}" — कीमत ${priceInr ? `₹${priceInr}` : "तय करें"}, मात्रा ${quantity ?? 1} पीस।`,
    };
  }

  if (intent === "CHECK_ORDERS") {
    return {
      intent,
      language,
      normalizedText,
      craftType,
      district,
      priceInr,
      quantity,
      productTitle: null,
      replyEn: "Checking live marketplace orders in PostgreSQL for your active account.",
      replyHi: "आपके सक्रिय खाते के लिए लाइव ऑर्डर स्थिति डेटाबेस से जाँची जा रही है।",
    };
  }

  if (intent === "DRAFT_COMMISSION") {
    return {
      intent,
      language,
      normalizedText,
      craftType,
      district,
      priceInr,
      quantity,
      productTitle: null,
      replyEn: `Prepared custom commission link for ${quantity ?? 10} units of ${craftType || "UP handcraft"}${district ? ` in ${district}` : ""}.`,
      replyHi: `${craftType || "यूपी हस्तशिल्प"} के ${quantity ?? 10} पीस के लिए कस्टम ऑर्डर लिंक तैयार है।`,
    };
  }

  return {
    intent: "SEARCH_ARTISAN",
    language,
    normalizedText,
    craftType,
    district,
    priceInr,
    quantity,
    productTitle: null,
    replyEn: `Searching UP artisan workshops${district ? ` in ${district}` : ""}${craftType ? ` for ${craftType}` : ""}.`,
    replyHi: `${district ? `${district} के ` : ""}${craftType || "सत्यापित यूपी"} कारीगर खोजे जा रहे हैं।`,
  };
}
