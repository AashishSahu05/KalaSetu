import { NextResponse } from "next/server";
import { z } from "zod";
import { UserRole, VerificationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(128),
  role: z.enum(["BUYER", "WHOLESALER", "ARTISAN"]),
  phone: z.string().max(30).optional(),
  organizationName: z.string().max(120).optional(),
  businessLicenseOrGst: z.string().max(40).optional(),
  preferredLang: z.enum(["en", "hi"]).optional(),
  craftSpecialization: z.string().max(120).optional(),
  district: z.string().max(80).optional(),
  experienceYears: z.coerce.number().int().min(0).max(80).optional(),
  bio: z.string().max(1000).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid registration fields", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedEmail = data.email.trim().toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(data.password);
    const mappedRole =
      data.role === "ARTISAN"
        ? UserRole.ARTISAN
        : data.role === "WHOLESALER"
          ? UserRole.WHOLESALER
          : UserRole.BUYER;

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name: data.name.trim(),
          email: normalizedEmail,
          passwordHash,
          role: mappedRole,
          phone: data.phone?.trim() || null,
          organizationName: data.organizationName?.trim() || null,
          businessLicenseOrGst: data.businessLicenseOrGst?.trim() || null,
          wholesalerStatus: mappedRole === UserRole.WHOLESALER ? "PENDING_APPROVAL" : null,
          preferredLang: data.preferredLang ?? "en",
          savedCreditLimitSandbox: mappedRole === UserRole.WHOLESALER ? 150000 : 0,
        },
      });

      if (mappedRole === UserRole.ARTISAN) {
        const baseSlug = data.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const uniqueSlug = `${baseSlug || "workshop"}-${Date.now().toString(36)}`;

        await tx.artisanProfile.create({
          data: {
            userId: createdUser.id,
            slug: uniqueSlug,
            displayName: data.name.trim(),
            craftSpecialization: data.craftSpecialization?.trim() || "Uttar Pradesh Handcraft",
            district: data.district?.trim() || "Varanasi",
            experienceYears: data.experienceYears ?? 5,
            bio:
              data.bio?.trim() ||
              "Independent artisan workshop registered on कलाSetu awaiting field verification.",
            story:
              "Newly onboarded workshop profile. Complete your craft story and portfolio from the Artisan Dashboard.",
            avatarUrl: "/images/artisan-1.svg",
            coverImageUrl: "/images/crafts/banarasi-brocade.jpg",
            materials: ["Natural Fibers", "Traditional Craft Media"],
            customizationCapabilities: ["Made-to-order sizing & motifs"],
            verificationStatus: VerificationStatus.PENDING_REVIEW,
            isDemo: false,
          },
        });
      }

      return createdUser;
    });

    await setSessionCookie(user.id, user.role);

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
