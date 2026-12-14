import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { LanguageProvider } from "@/components/language-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "कलाSetu — Artisan-First Heritage & Custom Craft Marketplace",
  description:
    "Discover Uttar Pradesh master artisans, commission bespoke crafts, submit B2B bulk RFQs, and explore ODOP Craft Intelligence.",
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
                  }
                : null
            }
          />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}
