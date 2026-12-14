import { PrismaClient, UserRole, VerificationStatus, StockStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding कलाSetu demonstration marketplace data...");

  const buyerHash = await bcrypt.hash("DemoBuyer@2026", 10);
  const adminHash = await bcrypt.hash("DemoAdmin@2026", 10);
  const artisanHash = await bcrypt.hash("DemoArtisan@2026", 10);

  const demoBuyer = await prisma.user.upsert({
    where: { email: "buyer.demo@kalasetu.local" },
    update: {},
    create: {
      name: "Aarav Mehta (Demo Buyer)",
      email: "buyer.demo@kalasetu.local",
      passwordHash: buyerHash,
      role: UserRole.BUYER,
      phone: "+91-90000-00001",
      organizationName: "Veyronix Hospitality Studio (Demo)",
      preferredLang: "en",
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
      bio: "Third-generation pit-loom master weaving kadhua silk brocades, tissue dupattas, and custom architectural textiles in Madanpura, Varanasi. [Sample Demonstration Profile]",
      story:
        "Operating six traditional throw-shuttle pit looms, this demonstration workshop profile illustrates how heritage Banarasi weavers document warp density, tested-zari grading, and custom motif graphing (naksha) for direct buyer commissions.",
      avatarUrl: "/images/artisan-1.svg",
      coverImageUrl: "/images/craft-banarasi.svg",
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
          title: "Jangla Kadhua Wedding Saree Study",
          craftForm: "Kadhua Brocade",
          description: "Illustrative portfolio entry demonstrating 240-hour pit-loom kadhua weaving without floating back threads.",
          imageUrl: "/images/craft-banarasi.svg",
          year: 2025,
        },
        {
          title: "Heritage Wall Tapestry Panel",
          craftForm: "Architectural Brocade",
          description: "Custom woven silk panel sized for boutique hotel lobbies.",
          imageUrl: "/images/craft-banarasi.svg",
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
          stockStatus: StockStatus.MADE_TO_ORDER,
          leadTimeDays: 14,
          materials: ["Katan Mulberry Silk", "Tested Zari"],
          customizable: true,
          imageUrl: "/images/craft-banarasi.svg",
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
          stockStatus: StockStatus.READY_TO_SHIP,
          leadTimeDays: 7,
          materials: ["Silk Blend", "Tested Zari"],
          customizable: true,
          imageUrl: "/images/craft-banarasi.svg",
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
      coverImageUrl: "/images/craft-chikankari.svg",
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
          title: "Tepchi & Bakhiya Ivory Mulmul Ensemble",
          craftForm: "Shadow-work Chikankari",
          description: "Illustrative portfolio entry showcasing fine count mulmul embroidery.",
          imageUrl: "/images/craft-chikankari.svg",
          year: 2025,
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
          stockStatus: StockStatus.READY_TO_SHIP,
          leadTimeDays: 10,
          materials: ["Cotton Mulmul", "Cotton Embroidery Thread"],
          customizable: true,
          imageUrl: "/images/craft-chikankari.svg",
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
      coverImageUrl: "/images/craft-brassware.svg",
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
          title: "Chiseled Urli & Dining Vessel Series",
          craftForm: "Nakshi Sand-Cast Brass",
          description: "Illustrative hospitality procurement study in hammered and engraved brass.",
          imageUrl: "/images/craft-brassware.svg",
          year: 2026,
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
          stockStatus: StockStatus.MADE_TO_ORDER,
          leadTimeDays: 14,
          materials: ["Solid Brass"],
          customizable: true,
          imageUrl: "/images/craft-brassware.svg",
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
      coverImageUrl: "/images/craft-khurja.svg",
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
          title: "Cobalt & Ivory Stoneware Hospitality Set",
          craftForm: "Wheel-Thrown Glazed Pottery",
          description: "Illustrative tableware commission with microwave-safe stoneware firing.",
          imageUrl: "/images/craft-khurja.svg",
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
          stockStatus: StockStatus.READY_TO_SHIP,
          leadTimeDays: 10,
          materials: ["Stoneware Clay", "Mineral Glaze"],
          customizable: true,
          imageUrl: "/images/craft-khurja.svg",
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
      coverImageUrl: "/images/craft-bhadohi.svg",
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
          title: "Emerald & Antique Gold Medallion Carpet",
          craftForm: "120-KPSI Hand-Knotted Wool",
          description: "Illustrative architectural rug woven in Bhadohi.",
          imageUrl: "/images/craft-bhadohi.svg",
          year: 2025,
        },
      ],
      products: [
        {
          slug: "bhadohi-handknotted-runner-sample",
          title: "Hand-Knotted Wool Heritage Runner 3×8 ft (Sample)",
          craftType: "Bhadohi Hand-Knotted Carpets",
          district: "Bhadohi",
          description: "Dense hand-knotted wool runner in deep heritage green and antique gold borders.",
          story: "Hand-washed and sheared for subtle luster.",
          priceInr: 24500,
          moq: 1,
          stockStatus: StockStatus.MADE_TO_ORDER,
          leadTimeDays: 28,
          materials: ["Pure Wool", "Cotton Warp"],
          customizable: true,
          imageUrl: "/images/craft-bhadohi.svg",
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
      coverImageUrl: "/images/craft-woodwork.svg",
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
          title: "Mughal Geometric Jaali Partition Panel",
          craftForm: "Hand-Carved Sheesham",
          description: "Illustrative custom architectural screen carved from kiln-seasoned timber.",
          imageUrl: "/images/craft-woodwork.svg",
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
          stockStatus: StockStatus.READY_TO_SHIP,
          leadTimeDays: 10,
          materials: ["Seasoned Sheesham", "Brass Inlay"],
          customizable: true,
          imageUrl: "/images/craft-woodwork.svg",
        },
      ],
    },
  ];

  const createdArtisans = [];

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
      update: {},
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
        portfolioItems: {
          create: seed.portfolio.map((p) => ({
            ...p,
            isDemo: true,
          })),
        },
      },
    });

    for (const prod of seed.products) {
      await prisma.product.upsert({
        where: { slug: prod.slug },
        update: {},
        create: {
          ...prod,
          artisanId: profile.id,
          isDemo: true,
        },
      });
    }

    createdArtisans.push(profile);
  }

  // Seed one sample open custom request and one sample open bulk RFQ (no fabricated completed transactions or reviews)
  if (createdArtisans[0]) {
    await prisma.customRequest.upsert({
      where: { requestNumber: "CUST-DEMO-0001" },
      update: {},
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
        referenceImageUrls: ["/images/craft-banarasi.svg"],
      },
    });
  }

  await prisma.bulkRfq.upsert({
    where: { rfqNumber: "RFQ-DEMO-0001" },
    update: {},
    create: {
      rfqNumber: "RFQ-DEMO-0001",
      buyerId: demoBuyer.id,
      artisanId: createdArtisans[2]?.id ?? null,
      organizationName: "Veyronix Hospitality Studio (Demo)",
      title: "Boutique Hotel Engraved Brass Welcome Trays — 80 Units (Sample RFQ)",
      craftCategory: "Moradabad Brass & Metalcraft",
      districtPreference: "Moradabad",
      description:
        "Sample B2B RFQ for 80 sand-cast brass trays with matte antique finish and subtle rim engraving.",
      materialPreferences: "Heavy-gauge solid brass, lacquer seal",
      quantity: 80,
      targetBudgetInr: 144000,
      deliveryLocation: "Lucknow, Uttar Pradesh",
      referenceImageUrls: ["/images/craft-brassware.svg"],
    },
  });

  console.log("Seed complete: 6 sample demonstration artisan profiles, demo buyer, and demo admin created.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
