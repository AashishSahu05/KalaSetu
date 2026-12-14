export type Locale = "en" | "hi";

export interface Dictionary {
  brandSuffix: string;
  tagline: string;
  nav: {
    discoverArtisans: string;
    exploreCrafts: string;
    commission: string;
    businessOrders: string;
    craftIntelligence: string;
    dashboard: string;
    login: string;
    logout: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    demoBanner: string;
  };
  sections: {
    exploreCraftsTitle: string;
    exploreCraftsSubtitle: string;
    featuredArtisansTitle: string;
    featuredArtisansSubtitle: string;
    customManufacturingTitle: string;
    customManufacturingSubtitle: string;
    businessProcurementTitle: string;
    businessProcurementSubtitle: string;
    craftIntelligenceTitle: string;
    craftIntelligenceSubtitle: string;
    howItWorksTitle: string;
    trustTitle: string;
  };
  labels: {
    demoProfile: string;
    verifiedProfile: string;
    pendingReview: string;
    district: string;
    experience: string;
    moq: string;
    capacity: string;
    leadTime: string;
    customOrdersYes: string;
    bulkOrdersYes: string;
    viewProfile: string;
    commissionCraft: string;
    submitRfq: string;
    sandboxNotice: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    brandSuffix: "Setu",
    tagline: "Discover the Artisan. Commission the Craft. Empower the Creator.",
    nav: {
      discoverArtisans: "Discover Artisans",
      exploreCrafts: "Explore Crafts",
      commission: "Custom Commission",
      businessOrders: "Business & Bulk",
      craftIntelligence: "Craft Intelligence",
      dashboard: "Dashboard",
      login: "Sign In",
      logout: "Sign Out",
    },
    hero: {
      eyebrow: "Uttar Pradesh ODOP Artisan-First Marketplace",
      title: "Discover the Hands Behind Every Living Craft",
      subtitle:
        "Connect directly with master workshops across Uttar Pradesh. Commission bespoke editions, procure verified regional craft batches, and track transparent raw-material advances.",
      primaryCta: "Discover Artisans",
      secondaryCta: "Commission Your Craft",
      demoBanner:
        "Demonstration environment: Seeded artisan profiles and portfolios below are clearly marked as Sample Demonstration Data until field verification.",
    },
    sections: {
      exploreCraftsTitle: "Regional Craft Heritage",
      exploreCraftsSubtitle:
        "Explore distinct One District One Product (ODOP) traditions rooted in Uttar Pradesh craft clusters.",
      featuredArtisansTitle: "Artisan Workshops & Portfolios",
      featuredArtisansSubtitle:
        "Artisans are the primary discoverable entities—each profile links heritage mastery, production capacity, and customization capabilities.",
      customManufacturingTitle: "Custom Commission & Bespoke Manufacturing",
      customManufacturingSubtitle:
        "Share reference imagery, material preferences, quantity, and timelines directly with a workshop for tailored quotes and milestone-tracked crafting.",
      businessProcurementTitle: "B2B Procurement & Bulk RFQs",
      businessProcurementSubtitle:
        "Hospitality, corporate gifting, and retail buyers can submit structured Requests for Quotation with transparent material advances and quality checkpoints.",
      craftIntelligenceTitle: "Craft Intelligence Engine",
      craftIntelligenceSubtitle:
        "Connected via server-side API to our independent FastAPI ODOP recognition & Adaption multimodal reasoning service.",
      howItWorksTitle: "How कलाSetu Works",
      trustTitle: "Artisan Empowerment & Transparent Safeguards",
    },
    labels: {
      demoProfile: "Sample Demonstration Profile",
      verifiedProfile: "Field Verified Artisan",
      pendingReview: "Verification Pending",
      district: "District",
      experience: "Experience",
      moq: "Min. Order",
      capacity: "Monthly Capacity",
      leadTime: "Est. Lead Time",
      customOrdersYes: "Accepts Custom Commissions",
      bulkOrdersYes: "B2B Bulk Ready",
      viewProfile: "View Workshop Profile",
      commissionCraft: "Commission This Artisan",
      submitRfq: "Submit Bulk RFQ",
      sandboxNotice:
        "Sandbox Payment Mode: All advances and settlements are simulated ledger entries for demonstration—no real money is transferred.",
    },
  },
  hi: {
    brandSuffix: "Setu",
    tagline: "कारीगर को खोजें। शिल्प का निर्माण कराएं। सृजनकर्ता को सशक्त बनाएं।",
    nav: {
      discoverArtisans: "कारीगर खोजें",
      exploreCrafts: "शिल्प देखें",
      commission: "कस्टम ऑर्डर",
      businessOrders: "बी2बी एवं थोक ऑर्डर",
      craftIntelligence: "शिल्प बुद्धिमत्ता (AI)",
      dashboard: "डैशबोर्ड",
      login: "लॉग इन",
      logout: "लॉग आउट",
    },
    hero: {
      eyebrow: "उत्तर प्रदेश ODOP कारीगर-प्रथम मार्केटप्लेस",
      title: "हर जीवंत शिल्प के पीछे के कारीगरों से सीधे जुड़ें",
      subtitle:
        "उत्तर प्रदेश के पारंपरिक शिल्पकारों से सीधे जुड़ें। कस्टम कृतियाँ बनवाएं, थोक खरीद हेतु कोटेशन लें और पारदर्शी कच्चे माल की अग्रिम राशि व उत्पादन चरणों को ट्रैक करें।",
      primaryCta: "कारीगर खोजें",
      secondaryCta: "कस्टम शिल्प बनवाएं",
      demoBanner:
        "प्रदर्शन वातावरण: नीचे दिखाए गए सैंपल कारीगर प्रोफ़ाइल क्षेत्रीय सत्यापन पूर्ण होने तक 'प्रदर्शन डेटा' के रूप में चिह्नित हैं।",
    },
    sections: {
      exploreCraftsTitle: "क्षेत्रीय शिल्प विरासत",
      exploreCraftsSubtitle:
        "उत्तर प्रदेश के 'एक जनपद एक उत्पाद' (ODOP) शिल्प समूहों की विशिष्ट परंपराओं को जानें।",
      featuredArtisansTitle: "कारीगर कार्यशालाएँ और पोर्टफोलियो",
      featuredArtisansSubtitle:
        "यहाँ कारीगर मुख्य पहचान हैं — हर प्रोफ़ाइल में कौशल, उत्पादन क्षमता और कस्टम निर्माण की जानकारी शामिल है।",
      customManufacturingTitle: "कस्टम कमीशन और विशेष निर्माण",
      customManufacturingSubtitle:
        "संदर्भ चित्र, सामग्री की पसंद, मात्रा और समय-सीमा साझा कर सीधे कारीगर से कोटेशन और चरणबद्ध निर्माण प्राप्त करें।",
      businessProcurementTitle: "बी2बी खरीद और थोक RFQ",
      businessProcurementSubtitle:
        "होटल, कॉर्पोरेट उपहार और रिटेल खरीदार स्पष्ट कच्चे माल अग्रिम और गुणवत्ता जांच के साथ थोक RFQ भेज सकते हैं।",
      craftIntelligenceTitle: "शिल्प बुद्धिमत्ता (Craft Intelligence)",
      craftIntelligenceSubtitle:
        "हमारे स्वतंत्र FastAPI ODOP पहचान और Adaption मल्टीमॉडल विश्लेषण इंजन से सर्वर-साइड API द्वारा जुड़ा।",
      howItWorksTitle: "कलाSetu कैसे काम करता है",
      trustTitle: "कारीगर सशक्तिकरण और पारदर्शी सुरक्षा मानक",
    },
    labels: {
      demoProfile: "सैंपल प्रदर्शन प्रोफ़ाइल",
      verifiedProfile: "सत्यापित कारीगर",
      pendingReview: "सत्यापन प्रक्रियाधीन",
      district: "जनपद",
      experience: "अनुभव",
      moq: "न्यूनतम ऑर्डर",
      capacity: "मासिक क्षमता",
      leadTime: "अनुमानित समय",
      customOrdersYes: "कस्टम ऑर्डर उपलब्ध",
      bulkOrdersYes: "थोक बी2बी सक्षम",
      viewProfile: "कार्यशाला देखें",
      commissionCraft: "कस्टम ऑर्डर दें",
      submitRfq: "थोक RFQ भेजें",
      sandboxNotice:
        "सैंडबॉक्स भुगतान मोड: सभी अग्रिम और निपटान प्रविष्टियाँ केवल प्रदर्शन हेतु हैं — कोई वास्तविक धन अंतरण नहीं होता।",
    },
  },
};

export function getDictionary(lang?: string | null): Dictionary {
  return lang === "hi" ? dictionaries.hi : dictionaries.en;
}
