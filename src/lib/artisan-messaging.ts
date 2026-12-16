export type MessagingChannel = "WHATSAPP" | "IVR_MISSED_CALL";

export interface ArtisanMessagingContext {
  artisanDisplayName: string;
  district: string;
  activeOrderCount: number;
  openRfqCount: number;
  sandboxAdvanceTotalInr: number;
  latestOrderNumber?: string | null;
  latestRfqNumber?: string | null;
}

export interface MessagingTurnInput {
  channel: MessagingChannel;
  language: "hi" | "en";
  message?: string;
  dtmfKey?: string;
  context: ArtisanMessagingContext;
}

export interface MessagingTurnResult {
  replyText: string;
  intentTag: string;
  nextMenu: string;
  nextLanguage: "hi" | "en";
}

export function resolveTransportMode():
  | "SANDBOX_WEBHOOK_SIMULATOR"
  | "LIVE_PROVIDER_CONFIGURED" {
  const hasWhatsapp = Boolean(process.env.WHATSAPP_CLOUD_API_TOKEN);
  const hasIvr = Boolean(process.env.IVR_PROVIDER_SECRET);
  return hasWhatsapp || hasIvr ? "LIVE_PROVIDER_CONFIGURED" : "SANDBOX_WEBHOOK_SIMULATOR";
}

export function buildArtisanMessagingReply(input: MessagingTurnInput): MessagingTurnResult {
  const raw = (input.message || "").trim();
  const upper = raw.toUpperCase();
  const dtmf = (input.dtmfKey || "").trim();
  const ctx = input.context;

  let lang: "hi" | "en" = input.language;
  if (upper === "EN" || upper === "ENGLISH") lang = "en";
  if (upper === "HI" || upper === "HINDI" || upper === "हिंदी") lang = "hi";
  if (dtmf === "9") lang = lang === "hi" ? "en" : "hi";

  const isHi = lang === "hi";

  if (input.channel === "IVR_MISSED_CALL") {
    if (dtmf === "1") {
      return {
        intentTag: "IVR_ORDERS_STATUS",
        nextMenu: "ORDERS",
        nextLanguage: lang,
        replyText: isHi
          ? `नमस्ते ${ctx.artisanDisplayName} (${ctx.district})। आपके ${ctx.activeOrderCount} सक्रिय ऑर्डर हैं${ctx.latestOrderNumber ? ` (नवीनतम: ${ctx.latestOrderNumber})` : ""} और ${ctx.openRfqCount} खुले बल्क RFQ हैं। मुख्य मेनू के लिए 0 दबाएँ।`
          : `Hello ${ctx.artisanDisplayName} (${ctx.district}). You have ${ctx.activeOrderCount} active orders${ctx.latestOrderNumber ? ` (latest: ${ctx.latestOrderNumber})` : ""} and ${ctx.openRfqCount} open bulk RFQs. Press 0 for main menu.`,
      };
    }

    if (dtmf === "2") {
      return {
        intentTag: "IVR_ADVANCE_BALANCE",
        nextMenu: "FINANCE_SANDBOX",
        nextLanguage: lang,
        replyText: isHi
          ? `कच्चा माल अग्रिम (सैंडबॉक्स रिकॉर्ड): ₹${ctx.sandboxAdvanceTotalInr.toLocaleString("en-IN")} दर्ज हैं। यह केवल डेमो सैंडबॉक्स लेज़र है—कोई वास्तविक धन अंतरण नहीं होता।`
          : `Raw material advance (Sandbox Ledger): ₹${ctx.sandboxAdvanceTotalInr.toLocaleString("en-IN")} recorded for your workshop. Sandbox tracking only—no real bank transfer occurs.`,
      };
    }

    if (dtmf === "3") {
      return {
        intentTag: "IVR_CAPACITY_CONFIRMED",
        nextMenu: "MAIN_MENU",
        nextLanguage: lang,
        replyText: isHi
          ? `धन्यवाद! ${ctx.district} कार्यशाला की उपलब्धता अगले सप्ताह के सैंपल और बल्क ऑर्डर के लिए सक्रिय दर्ज कर ली गई है।`
          : `Thank you! Workshop availability for ${ctx.artisanDisplayName} (${ctx.district}) has been logged for upcoming samples and RFQs.`,
      };
    }

    return {
      intentTag: dtmf === "9" ? "IVR_LANGUAGE_SWITCH" : "IVR_MISSED_CALL_GREETING",
      nextMenu: "MAIN_MENU",
      nextLanguage: lang,
      replyText: isHi
        ? `कलाSetu मिस्ड-कॉल सेवा में स्वागत है (${ctx.artisanDisplayName})। ऑर्डर व RFQ सुनने के लिए 1 दबाएँ, कच्चा माल अग्रिम स्थिति के लिए 2 दबाएँ, उपलब्धता पुष्टि के लिए 3 दबाएँ, या भाषा बदलने हेतु 9 दबाएँ।`
        : `Welcome to कलाSetu Missed-Call IVR (${ctx.artisanDisplayName}). Press 1 for active orders & RFQs, 2 for raw-material advance sandbox status, 3 to confirm capacity, or 9 to switch language.`,
    };
  }

  // WhatsApp channel
  if (upper.startsWith("QUOTE ")) {
    const amount = upper.replace("QUOTE ", "").replace(/[^\d]/g, "");
    return {
      intentTag: "WHATSAPP_QUOTE_INTENT",
      nextMenu: "QUOTE_DRAFTED",
      nextLanguage: lang,
      replyText: isHi
        ? `व्हाट्सऐप कोटेशन ड्राफ्ट: ₹${amount || "0"} प्रति बैच (${ctx.latestRfqNumber || "RFQ-OPEN"}) दर्ज। अंतिम सबमिशन के लिए डैशबोर्ड लिंक या 'CONFIRM' भेजें।`
        : `WhatsApp Quote Drafted: ₹${amount || "0"} against ${ctx.latestRfqNumber || "open RFQ"}. Reply CONFIRM or open your Workshop Portal to lock terms.`,
    };
  }

  if (upper === "1" || upper === "STATUS" || upper.includes("ORDER")) {
    return {
      intentTag: "WHATSAPP_ORDER_STATUS",
      nextMenu: "ORDERS",
      nextLanguage: lang,
      replyText: isHi
        ? `कार्यशाला स्थिति (${ctx.artisanDisplayName}): ${ctx.activeOrderCount} सक्रिय ऑर्डर${ctx.latestOrderNumber ? ` (${ctx.latestOrderNumber})` : ""}, सैंडबॉक्स कच्चा माल अग्रिम कुल: ₹${ctx.sandboxAdvanceTotalInr.toLocaleString("en-IN")}।`
        : `Workshop Status (${ctx.artisanDisplayName}): ${ctx.activeOrderCount} active orders${ctx.latestOrderNumber ? ` (${ctx.latestOrderNumber})` : ""}, Sandbox advance total: ₹${ctx.sandboxAdvanceTotalInr.toLocaleString("en-IN")}.`,
    };
  }

  if (upper === "2" || upper === "RFQ" || upper === "RFQS") {
    return {
      intentTag: "WHATSAPP_OPEN_RFQS",
      nextMenu: "RFQS",
      nextLanguage: lang,
      replyText: isHi
        ? `इस समय ${ctx.openRfqCount} खुले थोक RFQ उपलब्ध हैं${ctx.latestRfqNumber ? ` (उदा. ${ctx.latestRfqNumber})` : ""}। त्वरित अनुमान भेजने के लिए 'QUOTE 5200' टाइप करें।`
        : `There are ${ctx.openRfqCount} open B2B RFQs matching your queue${ctx.latestRfqNumber ? ` (e.g. ${ctx.latestRfqNumber})` : ""}. Reply 'QUOTE 5200' to draft an indicative quote.`,
    };
  }

  if (upper === "3" || upper === "CONFIRM") {
    return {
      intentTag: "WHATSAPP_ACTION_CONFIRMED",
      nextMenu: "MAIN_MENU",
      nextLanguage: lang,
      replyText: isHi
        ? `पुष्टि दर्ज: ${ctx.artisanDisplayName} (${ctx.district}) सत्र अपडेट हो गया। मुख्य मेनू के लिए STATUS या RFQS लिखें।`
        : `Confirmation logged for ${ctx.artisanDisplayName} (${ctx.district}). Reply STATUS or RFQS anytime.`,
    };
  }

  return {
    intentTag: "WHATSAPP_MAIN_MENU",
    nextMenu: "MAIN_MENU",
    nextLanguage: lang,
    replyText: isHi
      ? `कलाSetu शिल्पकार सहायक (${ctx.artisanDisplayName}):\n1️⃣ STATUS — सक्रिय ऑर्डर और अग्रिम देखें\n2️⃣ RFQS — खुले बल्क अनुरोध देखें\n3️⃣ QUOTE 5200 — कीमत भेजें\n🌐 EN — अंग्रेजी चुनें`
      : `कलाSetu Artisan Connect (${ctx.artisanDisplayName}):\n1️⃣ STATUS — Check live orders & advances\n2️⃣ RFQS — View open bulk RFQs\n3️⃣ QUOTE 5200 — Draft quote amount\n🌐 HI — Switch to Hindi`,
  };
}
