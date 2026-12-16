import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LanguageProvider } from "@/components/language-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { KalaSaathiLauncher } from "@/components/kalasaathi-launcher";
import { Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "कलाSetu — Artisan-First Indian Craft Marketplace & B2B Guild",
  description:
    "Discover Uttar Pradesh master artisans, commission bespoke crafts, collaborate via wholesaler procurement and collective pools, and verify provenance with Digital Craft Passports.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("kalasetu_locale")?.value;
  const initialLocale: Locale = cookieLocale === "hi" ? "hi" : "en";

  const [cartCount, wishlistCount] = user
    ? await Promise.all([
        prisma.cartItem.count({ where: { userId: user.id } }),
        prisma.wishlistItem.count({ where: { userId: user.id } }),
      ])
    : [0, 0];

  return (
    <html lang={initialLocale}>
      <body className="min-h-screen flex flex-col bg-[#FAF7EF] text-[#1A2420]">
        <LanguageProvider initialLocale={initialLocale}>
          <SiteHeader
            user={
              user
                ? {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    loyaltyTier: user.loyaltyTier,
                  }
                : null
            }
            cartCount={cartCount}
            wishlistCount={wishlistCount}
          />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <KalaSaathiLauncher />
        </LanguageProvider>
      </body>
    </html>
  );
}
