export interface CraftCluster {
  slug: string;
  name: string;
  hindiName: string;
  district: string;
  category: string;
  description: string;
  typicalMaterials: string[];
  typicalLeadDays: string;
  imageUrl: string;
  giReferenceNote: string;
}

export const UP_CRAFT_CLUSTERS: CraftCluster[] = [
  {
    slug: "banarasi-silk-weaving",
    name: "Banarasi Silk & Zari Brocade",
    hindiName: "बनारसी रेशम एवं ज़री",
    district: "Varanasi",
    category: "Textiles & Handloom",
    description:
      "Handwoven silk brocades crafted on pit looms using kadhua, jangla, and shikargah motifs with tested zari threads.",
    typicalMaterials: ["Mulberry Silk", "Katan Silk", "Tested Zari", "Resham"],
    typicalLeadDays: "18–35 days",
    imageUrl: "/images/crafts/banarasi-brocade.jpg",
    giReferenceNote: "Varanasi Brocades & Sarees GI Registry Region (cluster verification required per workshop).",
  },
  {
    slug: "lucknowi-chikankari",
    name: "Lucknowi Chikankari & Mukaish",
    hindiName: "लखनवी चिकनकारी",
    district: "Lucknow",
    category: "Hand Embroidery",
    description:
      "Intricate shadow-work, tepchi, murri, and phanda embroidery stitched by hand onto fine muslin, mulmul, and chanderi.",
    typicalMaterials: ["Cotton Mulmul", "Muslin", "Georgette", "Cotton Thread"],
    typicalLeadDays: "12–25 days",
    imageUrl: "/images/crafts/chikankari-lucknow.jpg",
    giReferenceNote: "Lucknow Chikan Craft GI Region (workshop-level certificate tracked separately).",
  },
  {
    slug: "moradabad-brassware",
    name: "Moradabad Brass & Metalcraft",
    hindiName: "मुरादाबाद पीतल शिल्प",
    district: "Moradabad",
    category: "Metal & Architectural",
    description:
      "Sand-cast and spun brassware featuring nakshi hand-engraving, meenakari enamel infill, and architectural hardware.",
    typicalMaterials: ["Solid Brass", "Copper Alloy", "Natural Lacquer"],
    typicalLeadDays: "10–21 days",
    imageUrl: "/images/crafts/brassware-vessel.jpg",
    giReferenceNote: "Moradabad Metal Craft GI Region (cluster provenance checked per batch).",
  },
  {
    slug: "khurja-ceramic-pottery",
    name: "Khurja Glazed Pottery",
    hindiName: "खुर्जा सिरेमिक पॉटरी",
    district: "Bulandshahr (Khurja)",
    category: "Ceramics & Tableware",
    description:
      "Wheel-thrown and slip-cast stoneware finished in signature cobalt blue, turquoise, and celadon mineral glazes.",
    typicalMaterials: ["Stoneware Clay", "Feldspar Glaze", "Mineral Oxides"],
    typicalLeadDays: "14–28 days",
    imageUrl: "/images/crafts/khurja-pottery.jpg",
    giReferenceNote: "Khurja Pottery GI Region (lead-free glaze tested at kiln batch level).",
  },
  {
    slug: "bhadohi-handknotted-carpets",
    name: "Bhadohi Hand-Knotted Carpets",
    hindiName: "भदोही हस्तनिर्मित कालीन",
    district: "Bhadohi",
    category: "Floor Coverings & Rugs",
    description:
      "Persian-knotted and tufted wool-and-silk rugs woven from custom graph naksha patterns for residential and hospitality spaces.",
    typicalMaterials: ["New Zealand Wool", "Bamboo Silk", "Cotton Warp"],
    typicalLeadDays: "25–60 days",
    imageUrl: "/images/crafts/bhadohi-carpet.jpg",
    giReferenceNote: "Handmade Carpet of Bhadohi GI Region (loom card & knot density logged).",
  },
  {
    slug: "saharanpur-wood-carving",
    name: "Saharanpur Sheesham Woodcraft",
    hindiName: "सहारनपुर काष्ठ नक्काशी",
    district: "Saharanpur",
    category: "Woodwork & Furniture",
    description:
      "Seasoned sheesham and teak panels with traditional jaali latticework, floral relief carving, and brass inlay.",
    typicalMaterials: ["Seasoned Sheesham", "Teak", "Brass Inlay"],
    typicalLeadDays: "15–30 days",
    imageUrl: "/images/crafts/saharanpur-woodcraft.jpg",
    giReferenceNote: "Saharanpur Wood Craft GI Region (timber seasoning provenance tracked).",
  },
];

export const UP_DISTRICTS = [
  "Varanasi",
  "Lucknow",
  "Moradabad",
  "Bulandshahr (Khurja)",
  "Bhadohi",
  "Saharanpur",
  "Agra",
  "Firozabad",
  "Aligarh",
  "Kannauj",
  "Gorakhpur",
  "Azamgarh",
  "Mirzapur",
  "Bareilly",
  "Chitrakoot",
];
