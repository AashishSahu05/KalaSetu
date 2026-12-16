import {
  PrismaClient,
  UserRole,
  VerificationStatus,
  StockStatus,
  LoyaltyTier,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateKhakaBlueprint } from "../src/lib/khaka-engine";
import {
  computeProvenanceHash,
  GENESIS_PREVIOUS_HASH,
  SANDBOX_ANCHOR_NETWORK,
} from "../src/lib/provenance-ledger";

const prisma = new PrismaClient();

async function main() {
  if (process.env.PRODUCTION_STRICT_MODE === "true") {
    throw new Error(
      "Refusing to run demo seed while PRODUCTION_STRICT_MODE=true. Sample data cannot be seeded in commercial production."
    );
  }
  console.log("Updating and seeding कलाSetu commercial marketplace data...");

  const buyerHash = await bcrypt.hash("DemoBuyer@2026", 10);
  const wholesalerHash = await bcrypt.hash("DemoWholesaler@2026", 10);
  const adminHash = await bcrypt.hash("DemoAdmin@2026", 10);
  const artisanHash = await bcrypt.hash("DemoArtisan@2026", 10);

  const demoBuyer = await prisma.user.upsert({
    where: { email: "buyer.demo@kalasetu.local" },
    update: {
      loyaltyTier: LoyaltyTier.SILVER,
      loyaltyPoints: 420,
      lifetimeSpendInr: 22000,
      completedOrderCount: 2,
    },
    create: {
      name: "Aarav Mehta (Demo Customer)",
      email: "buyer.demo@kalasetu.local",
      passwordHash: buyerHash,
      role: UserRole.BUYER,
      phone: "+91-90000-00001",
      organizationName: "Private Collector (Demo)",
      preferredLang: "en",
      loyaltyTier: LoyaltyTier.SILVER,
      loyaltyPoints: 420,
      lifetimeSpendInr: 22000,
      completedOrderCount: 2,
    },
  });

  const demoWholesaler = await prisma.user.upsert({
    where: { email: "wholesaler.demo@kalasetu.local" },
    update: {
      role: UserRole.WHOLESALER,
      wholesalerStatus: "APPROVED",
      loyaltyTier: LoyaltyTier.GOLD,
      loyaltyPoints: 1850,
      lifetimeSpendInr: 145000,
      completedOrderCount: 6,
      savedCreditLimitSandbox: 250000,
    },
    create: {
      name: "Veyronix Heritage Procurement (Demo Wholesaler)",
      email: "wholesaler.demo@kalasetu.local",
      passwordHash: wholesalerHash,
      role: UserRole.WHOLESALER,
      wholesalerStatus: "APPROVED",
      phone: "+91-90000-00002",
      organizationName: "Veyronix Hospitality & Craft Exports (Demo)",
      businessLicenseOrGst: "09DEMO0000A1Z5",
      preferredLang: "en",
      loyaltyTier: LoyaltyTier.GOLD,
      loyaltyPoints: 1850,
      lifetimeSpendInr: 145000,
      completedOrderCount: 6,
      savedCreditLimitSandbox: 250000,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin.demo@kalasetu.local" },
    update: {},
    create: {
      name: "Platform Steward (Demo Admin)",
      email: "admin.demo@kalasetu.local",
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      preferredLang: "en",
    },
  });

  const artisanSeeds = [
    {
      email: "weaver.varanasi@kalasetu.local",
      name: "Haji Riyazuddin Ansari (Sample)",
      slug: "haji-riyazuddin-ansari-varanasi",
      displayName: "Ansari Pitloom Brocade Guild",
      craftSpecialization: "Banarasi Silk & Zari Brocade",
      district: "Varanasi",
      experienceYears: 28,
      bio: "Third-generation pit-loom guild weaving kadhua silk brocades, tissue dupattas, and custom architectural textiles in Madanpura, Varanasi. [Sample Demonstration Profile]",
      story:
        "Operating six traditional throw-shuttle pit looms, this demonstration workshop profile illustrates how heritage Banarasi weavers document warp density, tested-zari grading, and custom motif graphing (naksha) for direct buyer commissions.",
      avatarUrl: "/images/artisan-1.svg",
      coverImageUrl: "/images/crafts/banarasi-brocade.jpg",
      giStatus: "CLUSTER_REGION_UNVERIFIED",
      giNote: "Varanasi Brocades & Sarees GI region; workshop-level official GI certificate pending field audit.",
      fairPriceFloorMinInr: 5200,
      materials: ["Katan Mulberry Silk", "Tested Zari", "Organza Silk", "Resham"],
      customizationCapabilities: [
        "Custom border motifs & family crests",
        "Bespoke dye matching (Pantone/swatch)",
        "Hospitality wall-panel brocade lengths",
      ],
      acceptsCustomOrders: true,
      acceptsBulkOrders: true,
      minOrderQuantity: 1,
      monthlyCapacityUnits: 35,
      estimatedLeadDays: 21,
      portfolio: [
        {
          title: "Jangla Kadhua Brocade Textile Study",
          craftForm: "Kadhua Brocade",
          description: "Illustrative photograph of Banarasi silk brocade craft; demonstrates 240-hour pit-loom weaving.",
          imageUrl: "/images/crafts/banarasi-brocade.jpg",
          year: 2025,
        },
        {
          title: "Katan Silk Gold Zari Collection",
          craftForm: "Traditional Silk Weave",
          description: "Illustrative Banarasi silk weave study for custom bridal and hospitality editions.",
          imageUrl: "/images/crafts/banarasi-silk.jpg",
          year: 2026,
        },
      ],
      products: [
        {
          slug: "varanasi-katan-silk-stole-sample",
          title: "Katan Silk Zari Butidar Stole (Sample)",
          craftType: "Banarasi Silk & Zari Brocade",
          district: "Varanasi",
          description: "Handwoven mulberry katan silk stole with floral butidar motif and tested gold zari border. Sample catalogue listing.",
          story: "Woven on a single-weaver pit loom over 9 working days.",
          priceInr: 6800,
          moq: 1,
          inventoryCount: 14,
          stockStatus: StockStatus.MADE_TO_ORDER,
          leadTimeDays: 14,
          materials: ["Katan Mulberry Silk", "Tested Zari"],
          customizable: true,
          imageUrl: "/images/crafts/banarasi-brocade.jpg",
          galleryUrls: ["/images/crafts/banarasi-brocade.jpg", "/images/crafts/banarasi-silk.jpg"],
          giClusterTag: "Varanasi Brocades Region (Demo)",
        },
        {
          slug: "banarasi-brocade-cushion-set-sample",
          title: "Shikargah Brocade Cushion Covers — Set of 4 (Sample)",
          craftType: "Banarasi Silk & Zari Brocade",
          district: "Varanasi",
          description: "Rich heritage-green and antique-gold brocade cushion covers for bespoke interior projects.",
          story: "Designed for hospitality and residential procurement.",
          priceInr: 9400,
          moq: 2,
          inventoryCount: 18,
          stockStatus: StockStatus.READY_TO_SHIP,
          leadTimeDays: 7,
          materials: ["Silk Blend", "Tested Zari"],
          customizable: true,
          imageUrl: "/images/crafts/banarasi-brocade.jpg",
          galleryUrls: ["/images/crafts/banarasi-brocade.jpg", "/images/crafts/hero-weaving.jpg"],
          giClusterTag: "Varanasi Brocades Region (Demo)",
        },
      ],
    },
    {
      email: "chikankari.lucknow@kalasetu.local",
      name: "Farida Begum Collective (Sample)",
      slug: "farida-begum-chikankari-lucknow",
      displayName: "Chowk Chikankari & Mukaish Collective",
      craftSpecialization: "Lucknowi Chikankari & Mukaish",
      district: "Lucknow",
      experienceYears: 22,
      bio: "Women-led hand-embroidery collective specializing in 32 traditional chikankari stitches including shadow-work bakhiya, phanda, and murri. [Sample Demonstration Profile]",
      story:
        "Rooted in Old Lucknow's Chowk cluster, this sample collective demonstrates structured stitch-time estimation, block-printed neel tracing, and small-batch custom apparel production.",
      avatarUrl: "/images/artisan-2.svg",
      coverImageUrl: "/images/crafts/chikankari-lucknow.jpg",
      giStatus: "CLUSTER_REGION_UNVERIFIED",
      giNote: "Lucknow Chikan Craft GI region; individual artisan verification pending.",
      fairPriceFloorMinInr: 3100,
      materials: ["Cotton Mulmul", "Chanderi Silk", "Organic Muslin", "Badla Wire"],
      customizationCapabilities: [
        "Custom garment silhouettes & sizing",
        "Natural indigo & ivory tonal threads",
        "Corporate & bridal gift packaging",
      ],
      acceptsCustomOrders: true,
      acceptsBulkOrders: true,
      minOrderQuantity: 5,
      monthlyCapacityUnits: 140,
      estimatedLeadDays: 16,
      portfolio: [
        {
          title: "Tepchi & Bakhiya Ivory Mulmul Embroidery",
          craftForm: "Shadow-work Chikankari",
          description: "Illustrative photograph of Lucknowi Chikankari embroidery stitch density.",
          imageUrl: "/images/crafts/chikankari-lucknow.jpg",
          year: 2025,
        },
        {
          title: "Hand-Stitched Chikankari Pallu Detail",
          craftForm: "Phanda & Jaali Stitch",
          description: "Traditional floral motif work traced prior to hand needlework.",
          imageUrl: "/images/crafts/chikankari-pallu.jpg",
          year: 2026,
        },
      ],
      products: [
        {
          slug: "lucknow-mulmul-chikankari-kurta-sample",
          title: "Hand-Embroidered Mulmul Chikankari Kurta (Sample)",
          craftType: "Lucknowi Chikankari & Mukaish",
          district: "Lucknow",
          description: "Breathable ivory cotton mulmul kurta featuring phanda, keelkangan, and jaali handwork.",
          story: "Hand-traced with wooden blocks and stitched across 12 artisan hours.",
          priceInr: 4200,
          moq: 1,
          inventoryCount: 24,
          stockStatus: StockStatus.READY_TO_SHIP,
          leadTimeDays: 10,
          materials: ["Cotton Mulmul", "Cotton Embroidery Thread"],
          customizable: true,
          imageUrl: "/images/crafts/chikankari-lucknow.jpg",
          galleryUrls: [
            "/images/crafts/chikankari-lucknow.jpg",
            "/images/crafts/chikankari-pallu.jpg",
            "/images/crafts/chikankari-market.jpg",
          ],
          giClusterTag: "Lucknow Chikan Region (Demo)",
        },
      ],
    },
    {
      email: "brass.moradabad@kalasetu.local",
      name: "Maheshwar Brass Foundry (Sample)",
      slug: "maheshwar-brass-foundry-moradabad",
      displayName: "Maheshwar Nakshi Brass Studio",
      craftSpecialization: "Moradabad Brass & Metalcraft",
      district: "Moradabad",
      experienceYears: 31,
      bio: "Sand-casting and hand-chiseled nakshi brass workshop producing hospitality tableware, ritual vessels, and custom architectural accents. [Sample Demonstration Profile]",
      story:
        "Demonstrates foundry batch capacity, food-safe tin-lining (kalai), and custom engraving specifications for B2B hospitality and corporate buyers.",
      avatarUrl: "/images/artisan-3.svg",
      coverImageUrl: "/images/crafts/brassware-vessel.jpg",
      giStatus: "CLUSTER_REGION_UNVERIFIED",
      giNote: "Moradabad Metal Craft GI region; batch assay certificate issued per export run.",
      fairPriceFloorMinInr: 4100,
      materials: ["Solid Brass", "Copper", "Food-Grade Tin Lining"],
      customizationCapabilities: [
        "Custom engraved crests & hospitality monograms",
        "Antique matte, mirror, or brushed patina",
        "Bulk uniform batch casting up to 600 units/month",
      ],
      acceptsCustomOrders: true,
      acceptsBulkOrders: true,
      minOrderQuantity: 10,
      monthlyCapacityUnits: 600,
      estimatedLeadDays: 18,
      portfolio: [
        {
          title: "Handcrafted Brass Vessel Series",
          craftForm: "Sand-Cast Brassware",
          description: "Illustrative hospitality procurement study in traditional hammered brass.",
          imageUrl: "/images/crafts/brassware-vessel.jpg",
          year: 2026,
        },
        {
          title: "Antique Patina Brassware Archive",
          craftForm: "Engraved Brass",
          description: "Heritage brass vessel contours and surface finishing.",
          imageUrl: "/images/crafts/brassware-antique.jpg",
          year: 2025,
        },
      ],
      products: [
        {
          slug: "moradabad-engraved-brass-urli-sample",
          title: "Hand-Engraved Nakshi Brass Urli Bowl (Sample)",
          craftType: "Moradabad Brass & Metalcraft",
          district: "Moradabad",
          description: "Heavy-gauge sand-cast brass urli with floral nakshi chiseling and antique finish.",
          story: "Cast, lathe-turned, and hand-chiseled by master engravers.",
          priceInr: 5600,
          moq: 2,
          inventoryCount: 30,
          stockStatus: StockStatus.MADE_TO_ORDER,
          leadTimeDays: 14,
          materials: ["Solid Brass"],
          customizable: true,
          imageUrl: "/images/crafts/brassware-vessel.jpg",
          galleryUrls: ["/images/crafts/brassware-vessel.jpg", "/images/crafts/brassware-antique.jpg"],
          giClusterTag: "Moradabad Metal Craft Region (Demo)",
        },
      ],
    },
    {
      email: "pottery.khurja@kalasetu.local",
      name: "Shyama Ceramic Atelier (Sample)",
      slug: "shyama-ceramic-atelier-khurja",
      displayName: "Khurja Mineral Glaze Atelier",
      craftSpecialization: "Khurja Glazed Pottery",
      district: "Bulandshahr (Khurja)",
      experienceYears: 19,
      bio: "High-fired stoneware studio crafting cobalt, turquoise, and ivory mineral-glazed dinnerware and planters. [Sample Demonstration Profile]",
      story:
        "Illustrates kiln batch scheduling, lead-free glaze verification, and custom café/restaurant tableware runs.",
      avatarUrl: "/images/artisan-4.svg",
      coverImageUrl: "/images/crafts/khurja-pottery.jpg",
      giStatus: "CLUSTER_REGION_UNVERIFIED",
      giNote: "Khurja Pottery GI region; kiln firing temperature & food-safe glaze logged.",
      fairPriceFloorMinInr: 2300,
      materials: ["Stoneware Clay", "Lead-Free Mineral Glaze", "Cobalt Oxide"],
      customizationCapabilities: [
        "Restaurant & café custom dinnerware sets",
        "Custom glaze palette matching",
        "Kiln-fired underside studio/brand stamps",
      ],
      acceptsCustomOrders: true,
      acceptsBulkOrders: true,
      minOrderQuantity: 12,
      monthlyCapacityUnits: 450,
      estimatedLeadDays: 15,
      portfolio: [
        {
          title: "Khurja Mineral-Glazed Ceramic Collection",
          craftForm: "Glazed Stoneware Pottery",
          description: "Authentic Khurja ceramic vessels showcasing cobalt and mineral glaze brushwork.",
          imageUrl: "/images/crafts/khurja-pottery.jpg",
          year: 2026,
        },
      ],
      products: [
        {
          slug: "khurja-cobalt-stoneware-bowl-set-sample",
          title: "Khurja Cobalt Glazed Serving Bowls — Set of 4 (Sample)",
          craftType: "Khurja Glazed Pottery",
          district: "Bulandshahr (Khurja)",
          description: "Lead-free glazed stoneware bowls inspired by traditional Khurja floral brushwork.",
          story: "Double-fired at 1200°C for chip resistance.",
          priceInr: 3100,
          moq: 4,
          inventoryCount: 40,
          stockStatus: StockStatus.READY_TO_SHIP,
          leadTimeDays: 10,
          materials: ["Stoneware Clay", "Mineral Glaze"],
          customizable: true,
          imageUrl: "/images/crafts/khurja-pottery.jpg",
          galleryUrls: ["/images/crafts/khurja-pottery.jpg", "/images/crafts/khurja-glaze.jpg"],
          giClusterTag: "Khurja Pottery Region (Demo)",
        },
      ],
    },
    {
      email: "carpet.bhadohi@kalasetu.local",
      name: "Vindhya Looms Cooperative (Sample)",
      slug: "vindhya-looms-bhadohi",
      displayName: "Vindhya Hand-Knotted Rug Guild",
      craftSpecialization: "Bhadohi Hand-Knotted Carpets",
      district: "Bhadohi",
      experienceYears: 35,
      bio: "Master carpet weavers producing Persian-knotted wool and bamboo-silk rugs from custom architect nakshas. [Sample Demonstration Profile]",
      story:
        "Showcases high-ticket bespoke architectural rug commissions with phased dyeing, knotting, washing, and finishing milestones.",
      avatarUrl: "/images/artisan-5.svg",
      coverImageUrl: "/images/crafts/bhadohi-carpet.jpg",
      giStatus: "CLUSTER_REGION_UNVERIFIED",
      giNote: "Handmade Carpet of Bhadohi GI region; loom naksha & knot density logged per order.",
      fairPriceFloorMinInr: 18500,
      materials: ["New Zealand Wool", "Bamboo Silk", "Hand-Spun Cotton Warp"],
      customizationCapabilities: [
        "Bespoke architect CAD/naksha colorways",
        "Custom room dimensions up to 18×24 ft",
        "Strike-off 1×1 ft swatch approval before full loom mounting",
      ],
      acceptsCustomOrders: true,
      acceptsBulkOrders: true,
      minOrderQuantity: 1,
      monthlyCapacityUnits: 25,
      estimatedLeadDays: 35,
      portfolio: [
        {
          title: "Hand-Knotted Carpet Loom Craft",
          craftForm: "120-KPSI Hand-Knotted Wool",
          description: "Illustrative hand-knotted carpet weaving technique for bespoke architectural commissions.",
          imageUrl: "/images/crafts/bhadohi-carpet.jpg",
          year: 2025,
        },
      ],
      products: [
        {
          slug: "bhadohi-handknotted-runner-sample",
          title: "Hand-Knotted Wool Heritage Runner 3×8 ft (Sample)",
          craftType: "Bhadohi Hand-Knotted Carpets",
          district: "Bhadohi",
          description: "Dense hand-knotted wool runner in deep heritage tones and geometric borders.",
          story: "Hand-washed and sheared for subtle luster.",
          priceInr: 24500,
          moq: 1,
          inventoryCount: 6,
          stockStatus: StockStatus.MADE_TO_ORDER,
          leadTimeDays: 28,
          materials: ["Pure Wool", "Cotton Warp"],
          customizable: true,
          imageUrl: "/images/crafts/bhadohi-carpet.jpg",
          galleryUrls: ["/images/crafts/bhadohi-carpet.jpg"],
          giClusterTag: "Bhadohi Carpet Region (Demo)",
        },
      ],
    },
    {
      email: "wood.saharanpur@kalasetu.local",
      name: "Kishanlal Woodcraft Works (Sample)",
      slug: "kishanlal-woodcraft-saharanpur",
      displayName: "Kishanlal Sheesham Carving Studio",
      craftSpecialization: "Saharanpur Sheesham Woodcraft",
      district: "Saharanpur",
      experienceYears: 26,
      bio: "Seasoned sheesham woodcarvers crafting jaali partition screens, brass-inlaid trays, and custom architectural doors. [Sample Demonstration Profile]",
      story:
        "Demonstrates timber seasoning provenance, hand-carved relief detail, and modular B2B interior woodwork execution.",
      avatarUrl: "/images/artisan-6.svg",
      coverImageUrl: "/images/crafts/saharanpur-woodcraft.jpg",
      giStatus: "CLUSTER_REGION_UNVERIFIED",
      giNote: "Saharanpur Wood Craft GI region; moisture-seasoned timber traceability logged.",
      fairPriceFloorMinInr: 2200,
      materials: ["Seasoned Sheesham", "Teak", "Brass Wire Inlay"],
      customizationCapabilities: [
        "Architectural jaali screens to exact site measurements",
        "Corporate brass-inlay desk & gifting collections",
        "Natural beeswax or matte lacquer finish",
      ],
      acceptsCustomOrders: true,
      acceptsBulkOrders: true,
      minOrderQuantity: 2,
      monthlyCapacityUnits: 120,
      estimatedLeadDays: 20,
      portfolio: [
        {
          title: "Hand-Carved Relief Woodwork Detail",
          craftForm: "Hand-Carved Timber",
          description: "Illustrative hand-carved Indian woodwork showcasing relief chisel precision.",
          imageUrl: "/images/crafts/saharanpur-woodcraft.jpg",
          year: 2026,
        },
      ],
      products: [
        {
          slug: "saharanpur-sheesham-inlay-tray-sample",
          title: "Sheesham Brass-Inlay Serving & Desk Tray (Sample)",
          craftType: "Saharanpur Sheesham Woodcraft",
          district: "Saharanpur",
          description: "Seasoned sheesham wood tray inlaid with delicate brass floral vines.",
          story: "Hand-chiseled grooves fitted with solid brass strip inlay.",
          priceInr: 2950,
          moq: 2,
          inventoryCount: 22,
          stockStatus: StockStatus.READY_TO_SHIP,
          leadTimeDays: 10,
          materials: ["Seasoned Sheesham", "Brass Inlay"],
          customizable: true,
          imageUrl: "/images/crafts/saharanpur-woodcraft.jpg",
          galleryUrls: ["/images/crafts/saharanpur-woodcraft.jpg"],
          giClusterTag: "Saharanpur Wood Craft Region (Demo)",
        },
      ],
    },
  ];

  const createdArtisans = [];
  let firstProductId: string | null = null;

  for (const seed of artisanSeeds) {
    const user = await prisma.user.upsert({
      where: { email: seed.email },
      update: {},
      create: {
        name: seed.name,
        email: seed.email,
        passwordHash: artisanHash,
        role: UserRole.ARTISAN,
        preferredLang: "en",
      },
    });

    const profile = await prisma.artisanProfile.upsert({
      where: { slug: seed.slug },
      update: {
        coverImageUrl: seed.coverImageUrl,
        giStatus: seed.giStatus,
        giNote: seed.giNote,
        fairPriceFloorMinInr: seed.fairPriceFloorMinInr,
        bio: seed.bio,
      },
      create: {
        userId: user.id,
        slug: seed.slug,
        displayName: seed.displayName,
        craftSpecialization: seed.craftSpecialization,
        district: seed.district,
        experienceYears: seed.experienceYears,
        bio: seed.bio,
        story: seed.story,
        avatarUrl: seed.avatarUrl,
        coverImageUrl: seed.coverImageUrl,
        materials: seed.materials,
        customizationCapabilities: seed.customizationCapabilities,
        acceptsCustomOrders: seed.acceptsCustomOrders,
        acceptsBulkOrders: seed.acceptsBulkOrders,
        minOrderQuantity: seed.minOrderQuantity,
        monthlyCapacityUnits: seed.monthlyCapacityUnits,
        estimatedLeadDays: seed.estimatedLeadDays,
        verificationStatus: VerificationStatus.DEMO_SAMPLE,
        isDemo: true,
        giStatus: seed.giStatus,
        giNote: seed.giNote,
        fairPriceFloorMinInr: seed.fairPriceFloorMinInr,
        portfolioItems: {
          create: seed.portfolio.map((p) => ({
            ...p,
            isDemo: true,
          })),
        },
      },
    });

    // Ensure portfolio items use updated photographic assets
    const existingPortfolio = await prisma.portfolioItem.findMany({
      where: { artisanId: profile.id },
    });
    if (existingPortfolio.length > 0 && seed.portfolio[0]) {
      await prisma.portfolioItem.update({
        where: { id: existingPortfolio[0].id },
        data: { imageUrl: seed.portfolio[0].imageUrl },
      });
    }

    for (const prod of seed.products) {
      const upsertedProduct = await prisma.product.upsert({
        where: { slug: prod.slug },
        update: {
          imageUrl: prod.imageUrl,
          galleryUrls: prod.galleryUrls,
          giClusterTag: prod.giClusterTag,
          inventoryCount: prod.inventoryCount,
        },
        create: {
          ...prod,
          artisanId: profile.id,
          isDemo: true,
        },
      });
      if (!firstProductId) firstProductId = upsertedProduct.id;
    }

    createdArtisans.push(profile);
  }

  // Seed one Wholesaler B2C attributed resale sample listing (with explicit artisan attribution!)
  if (createdArtisans[2]) {
    await prisma.product.upsert({
      where: { slug: "brass-hospitality-desk-set-wholesaler-attributed" },
      update: {
        imageUrl: "/images/crafts/brassware-antique.jpg",
        galleryUrls: ["/images/crafts/brassware-antique.jpg", "/images/crafts/brassware-vessel.jpg"],
      },
      create: {
        slug: "brass-hospitality-desk-set-wholesaler-attributed",
        artisanId: createdArtisans[2].id,
        wholesalerSellerId: demoWholesaler.id,
        isWholesaleResale: true,
        attributionNote:
          "Curated & stocked by Veyronix Heritage Procurement (Demo Wholesaler) · Handcrafted in Moradabad by Maheshwar Nakshi Brass Studio.",
        title: "Moradabad Engraved Brass Ritual & Desk Bowl (Wholesaler Curated Sample)",
        craftType: "Moradabad Brass & Metalcraft",
        district: "Moradabad",
        description:
          "Wholesaler-curated B2C edition sourced directly from Maheshwar Nakshi Brass Studio with full workshop attribution and QR Craft Passport eligibility.",
        story:
          "Demonstrates how wholesalers source bulk craft batches and retail eligible pieces directly to customers while preserving artisan identity.",
        priceInr: 4900,
        moq: 1,
        inventoryCount: 16,
        stockStatus: StockStatus.READY_TO_SHIP,
        leadTimeDays: 5,
        materials: ["Solid Brass", "Antique Patina"],
        customizable: false,
        imageUrl: "/images/crafts/brassware-antique.jpg",
        galleryUrls: ["/images/crafts/brassware-antique.jpg", "/images/crafts/brassware-vessel.jpg"],
        giClusterTag: "Moradabad Metal Craft Region (Demo)",
        isDemo: true,
      },
    });
  }

  // Seed sample Custom Request, Bulk RFQ, Collective Buying Pool, Sourcing Contract, Digital Craft Passport, Design License
  if (createdArtisans[0]) {
    await prisma.customRequest.upsert({
      where: { requestNumber: "CUST-DEMO-0001" },
      update: { referenceImageUrls: ["/images/crafts/banarasi-brocade.jpg"] },
      create: {
        requestNumber: "CUST-DEMO-0001",
        buyerId: demoBuyer.id,
        artisanId: createdArtisans[0].id,
        title: "Bespoke Heritage Green Silk Table Runners (Sample Request)",
        craftType: "Banarasi Silk & Zari Brocade",
        districtPreference: "Varanasi",
        description:
          "Sample custom commission request for 12 handwoven silk table runners with subtle antique-gold geometric borders for a boutique dining room.",
        materialPreferences: "Katan Silk with Tested Zari border",
        dimensionsOrSpecs: "14 in x 72 in, hand-hemmed",
        quantity: 12,
        budgetInr: 42000,
        referenceImageUrls: ["/images/crafts/banarasi-brocade.jpg"],
      },
    });
  }

  await prisma.bulkRfq.upsert({
    where: { rfqNumber: "RFQ-DEMO-0001" },
    update: { referenceImageUrls: ["/images/crafts/brassware-vessel.jpg"] },
    create: {
      rfqNumber: "RFQ-DEMO-0001",
      buyerId: demoWholesaler.id,
      artisanId: createdArtisans[2]?.id ?? null,
      organizationName: "Veyronix Hospitality & Craft Exports (Demo)",
      title: "Boutique Hotel Engraved Brass Welcome Trays — 80 Units (Sample RFQ)",
      craftCategory: "Moradabad Brass & Metalcraft",
      districtPreference: "Moradabad",
      description:
        "Sample B2B RFQ for 80 sand-cast brass trays with matte antique finish and subtle rim engraving.",
      materialPreferences: "Heavy-gauge solid brass, lacquer seal",
      rawMaterialSource: "Moradabad certified brass ingot batch",
      quantity: 80,
      targetBudgetInr: 144000,
      deliveryLocation: "Lucknow, Uttar Pradesh",
      referenceImageUrls: ["/images/crafts/brassware-vessel.jpg"],
    },
  });

  if (createdArtisans[3]) {
    await prisma.collectivePool.upsert({
      where: { poolCode: "POOL-DEMO-0001" },
      update: {},
      create: {
        poolCode: "POOL-DEMO-0001",
        title: "Khurja Glazed Café Dinnerware Collective Batch (Sample Pool)",
        craftCategory: "Khurja Glazed Pottery",
        district: "Bulandshahr (Khurja)",
        artisanId: createdArtisans[3].id,
        targetUnits: 120,
        committedUnits: 48,
        unitPriceTargetInr: 720,
        description:
          "Independent cafés and boutique buyers pool together to reach a 120-unit kiln batch for cobalt stoneware bowls at workshop wholesale rates.",
        status: "OPEN",
        isDemo: true,
      },
    });
  }

  if (createdArtisans[1]) {
    await prisma.sourcingContract.upsert({
      where: { contractNumber: "CON-DEMO-0001" },
      update: {},
      create: {
        contractNumber: "CON-DEMO-0001",
        wholesalerId: demoWholesaler.id,
        artisanId: createdArtisans[1].id,
        title: "Seasonal Lucknowi Chikankari Mulmul Capsule Contract (Sample)",
        craftCategory: "Lucknowi Chikankari & Mukaish",
        committedMonthlyUnits: 40,
        agreedUnitPriceInr: 3400,
        platformFeePercent: 3.0,
        exclusivityAllowed: false,
        consentConfirmed: true,
        termsSummary:
          "Non-exclusive monthly capsule supply with direct 30% raw-material advance and full Chowk collective attribution.",
        status: "ACTIVE_SANDBOX",
      },
    });
  }

  if (createdArtisans[0] && firstProductId) {
    await prisma.digitalCraftPassport.upsert({
      where: { passportCode: "KSP-DEMO-VARANASI-001" },
      update: {},
      create: {
        passportCode: "KSP-DEMO-VARANASI-001",
        productId: firstProductId,
        artisanId: createdArtisans[0].id,
        craftName: "Katan Silk Zari Butidar Stole (Sample)",
        district: "Varanasi",
        rawMaterialOrigin: "Mulberry katan silk warp + tested zari spools (Demo provenance)",
        giStatusNote:
          "Cluster Region: Varanasi Brocades & Sarees (Demonstration record — not an official GI Registry certificate).",
        isOfficialGiCertified: false,
        qualityInspectionSummary:
          "Sample workshop loom inspection checklist logged; awaiting physical verification.",
        isDemo: true,
      },
    });

    // Ensure every DigitalCraftPassport has a valid genesis + inspection SHA-256 chain
    const allPassports = await prisma.digitalCraftPassport.findMany({
      include: { artisan: { select: { displayName: true } }, ledgerEntries: true },
    });
    for (const pp of allPassports) {
      if (pp.ledgerEntries.length === 0) {
        const t0 = new Date("2026-12-01T10:00:00.000Z");
        const payload0 = {
          craftName: pp.craftName,
          district: pp.district,
          rawMaterialOrigin: pp.rawMaterialOrigin,
          isDemo: pp.isDemo,
        };
        const hash0 = computeProvenanceHash({
          blockIndex: 0,
          passportCode: pp.passportCode,
          eventType: "PASSPORT_MINTED",
          actorLabel: `${pp.artisan.displayName} (GENESIS)`,
          payloadJson: payload0,
          previousHash: GENESIS_PREVIOUS_HASH,
          createdAtIso: t0.toISOString(),
        });

        await prisma.provenanceLedgerEntry.create({
          data: {
            passportId: pp.id,
            blockIndex: 0,
            eventType: "PASSPORT_MINTED",
            actorLabel: `${pp.artisan.displayName} (GENESIS)`,
            payloadJson: payload0,
            previousHash: GENESIS_PREVIOUS_HASH,
            entryHash: hash0,
            anchorNetwork: SANDBOX_ANCHOR_NETWORK,
            createdAt: t0,
          },
        });

        const t1 = new Date("2026-12-02T14:30:00.000Z");
        const payload1 = {
          craftName: pp.craftName,
          district: pp.district,
          note: pp.qualityInspectionSummary,
        };
        const hash1 = computeProvenanceHash({
          blockIndex: 1,
          passportCode: pp.passportCode,
          eventType: "QUALITY_PASSED",
          actorLabel: "Workshop QA Checkpoint (DEMO)",
          payloadJson: payload1,
          previousHash: hash0,
          createdAtIso: t1.toISOString(),
        });

        await prisma.provenanceLedgerEntry.create({
          data: {
            passportId: pp.id,
            blockIndex: 1,
            eventType: "QUALITY_PASSED",
            actorLabel: "Workshop QA Checkpoint (DEMO)",
            payloadJson: payload1,
            previousHash: hash0,
            entryHash: hash1,
            anchorNetwork: SANDBOX_ANCHOR_NETWORK,
            createdAt: t1,
          },
        });
      }
    }

    await prisma.designLicense.upsert({
      where: { licenseNumber: "LIC-DEMO-0001" },
      update: {},
      create: {
        licenseNumber: "LIC-DEMO-0001",
        artisanId: createdArtisans[0].id,
        licenseeId: demoWholesaler.id,
        designTitle: "Shikargah Heritage Geometric Border Naksha (Sample License)",
        craftForm: "Banarasi Silk & Zari Brocade",
        royaltyPercent: 6.5,
        fixedLicenseFeeInr: 18000,
        accruedRoyaltySandboxInr: 0,
        termsSummary:
          "Non-exclusive commercial motif license; design royalties tracked separately from loom craftsmanship wages.",
        status: "ACTIVE_SANDBOX",
      },
    });
  }

  await seedRawMaterials(demoWholesaler.id);
  console.log("Seed complete: real craft photography, wholesaler demo, raw materials, collective pool, passport & license ready.");
}

async function seedRawMaterials(demoWholesalerId: string) {
  const sup1 = await prisma.rawMaterialSupplier.upsert({
    where: { supplierCode: "SUP-DEMO-VNS-01" },
    update: {},
    create: {
      supplierCode: "SUP-DEMO-VNS-01",
      name: "Kashi Silk & Zari Yarn Depot (Sample Supplier)",
      district: "Varanasi",
      specialty: "Mulberry Katan Silk & Tested Zari",
      contactInfo: "Madanpura Yarn Cluster, Varanasi (Demo)",
      verifiedCluster: true,
      isDemo: true,
      listings: {
        create: {
          title: "20/22 Denier Mulberry Katan Silk Warp Yarn",
          materialGrade: "Grade-A Twisted Silk",
          unit: "kg",
          pricePerUnitInr: 5800,
          availableUnits: 120,
          originRegion: "Varanasi Silk Cluster, UP",
          description: "Degummed mulberry warp yarn suitable for kadhua and jangla pit-loom weaving.",
          isDemo: true,
        },
      },
    },
    include: { listings: true },
  });

  await prisma.rawMaterialSupplier.upsert({
    where: { supplierCode: "SUP-DEMO-MRD-02" },
    update: {},
    create: {
      supplierCode: "SUP-DEMO-MRD-02",
      name: "Ramganga Brass Ingot & Tin Collective (Sample Supplier)",
      district: "Moradabad",
      specialty: "70/30 Cartridge Brass & Food-Safe Kalai Tin",
      contactInfo: "Peetal Nagri Foundry Zone, Moradabad (Demo)",
      verifiedCluster: true,
      isDemo: true,
      listings: {
        create: {
          title: "Lead-Free 70/30 Brass Casting Ingots",
          materialGrade: "IS-410 Brass Assay",
          unit: "kg",
          pricePerUnitInr: 680,
          availableUnits: 850,
          originRegion: "Moradabad Metal Cluster, UP",
          description: "Spectrometer-checked brass ingots for sand-cast hospitality tableware.",
          isDemo: true,
        },
      },
    },
  });

  if (sup1.listings[0]) {
    await prisma.rawMaterialBatch.upsert({
      where: { batchCode: "RMB-DEMO-0001" },
      update: {},
      create: {
        batchCode: "RMB-DEMO-0001",
        listingId: sup1.listings[0].id,
        buyerUserId: demoWholesalerId,
        quantityUnits: 10,
        totalCostInr: 58000,
        qualityGrade: "Grade-A Twisted Silk",
        originTrace: "Varanasi Silk Cluster, UP · Kashi Silk & Zari Yarn Depot (SUP-DEMO-VNS-01)",
        status: "ALLOCATED_SANDBOX",
      },
    });
  }

  // Seed Sample AI Khaka Blueprints (Phase 9)
  const khakaSeeds = [
    {
      designCode: "KHK-DEMO-VNS-01",
      title: "Kadhua Jangla Lotus Pallu (Sample)",
      craftTradition: "Banarasi Silk & Zari Brocade",
      district: "Varanasi",
      motifTheme: "Lotus Creeper with Tested Zari Selvedge",
      symmetryType: "jangla-repeat" as const,
      repeatInches: 4,
      primaryColor: "#163D30",
      accentColor: "#C59B45",
      artisanSlug: "haji-riyazuddin-ansari-varanasi",
    },
    {
      designCode: "KHK-DEMO-LKO-02",
      title: "Awadhi Shadow-Work Kairi Boota (Sample)",
      craftTradition: "Lucknowi Chikankari Embroidery",
      district: "Lucknow",
      motifTheme: "Bakhiya Paisley & Tepchi Border",
      symmetryType: "paisley-buti" as const,
      repeatInches: 3,
      primaryColor: "#1E3A5F",
      accentColor: "#8FA8BE",
      artisanSlug: "shabana-begum-lucknow-chikankari",
    },
    {
      designCode: "KHK-DEMO-MRD-03",
      title: "Peetal Nagri Chikan Nakshi Platter (Sample)",
      craftTradition: "Moradabad Engraved Brassware",
      district: "Moradabad",
      motifTheme: "Mughal Star Medallion & Corner Spandrel",
      symmetryType: "medallion-sym" as const,
      repeatInches: 6,
      primaryColor: "#262626",
      accentColor: "#C6922E",
      artisanSlug: "saleem-saifi-moradabad-brass",
    },
  ];

  for (const ks of khakaSeeds) {
    const bp = generateKhakaBlueprint(ks);
    const linkedArtisan = await prisma.artisanProfile.findUnique({
      where: { slug: ks.artisanSlug },
      select: { id: true },
    });
    await prisma.khakaDesign.upsert({
      where: { designCode: ks.designCode },
      update: {},
      create: {
        designCode: ks.designCode,
        artisanId: linkedArtisan?.id ?? null,
        title: ks.title,
        craftTradition: ks.craftTradition,
        district: ks.district,
        motifTheme: ks.motifTheme,
        symmetryType: ks.symmetryType,
        repeatInches: ks.repeatInches,
        primaryColor: ks.primaryColor,
        accentColor: ks.accentColor,
        loomOrToolSpec: bp.loomOrToolSpec,
        notes: `${bp.stitchOrPickGuidance} · Sample reference blueprint`,
        svgBlueprint: bp.svgBlueprint,
        aiAdvice: `Sample Blueprint Reference: ${bp.stitchOrPickGuidance} (~${bp.estimatedSamplingHours} sampling hrs).`,
        aiSourceStatus: "LOCAL_BLUEPRINT",
        isDemo: true,
      },
    });
  }
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
