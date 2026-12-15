"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Globe,
  Sparkles,
  UserCheck,
  Heart,
  ShoppingBag,
  Search,
  Users,
} from "lucide-react";
import { BrandName } from "./brand-mark";
import { Button } from "./ui/button";
import { useLanguage } from "./language-provider";
import { cn } from "@/lib/utils";

export interface HeaderUser {
  id: string;
  name: string;
  email: string;
  role: "BUYER" | "WHOLESALER" | "ARTISAN" | "ADMIN";
  loyaltyTier?: string;
}

export function SiteHeader({
  user,
  cartCount = 0,
  wishlistCount = 0,
}: {
  user: HeaderUser | null;
  cartCount?: number;
  wishlistCount?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const dashboardHref =
    user?.role === "ARTISAN"
      ? "/dashboard/artisan"
      : user?.role === "WHOLESALER"
        ? "/dashboard/wholesaler"
        : user?.role === "ADMIN"
          ? "/dashboard/admin"
          : "/dashboard/buyer";

  const navLinks = [
    { href: "/artisans", label: t.nav.discoverArtisans },
    { href: "/crafts", label: t.nav.exploreCrafts },
    { href: "/commission", label: "Custom" },
    { href: "/business-orders", label: "Wholesale" },
    { href: "/collective-buying", label: "Pools", icon: Users },
    { href: "/raw-materials", label: "Materials" },
    { href: "/craft-intelligence", label: "Craft AI", icon: Sparkles },
  ];

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
    setLoggingOut(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#DFD5BE] bg-[#FAF7EF]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#163D30] text-[#C59B45] border border-[#C59B45]/40 font-editorial text-lg font-bold shadow-sm">
            क
          </div>
          <div className="flex flex-col leading-none">
            <BrandName className="text-xl text-[#163D30]" />
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#52615B]">
              Uttar Pradesh Craft Guild
            </span>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-0.5">
          {navLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-[#163D30] text-[#FAF7EF]"
                    : "text-[#1A2420] hover:bg-[#163D30]/8 hover:text-[#163D30]"
                )}
              >
                {Icon && <Icon className="h-3.5 w-3.5 text-[#C59B45]" />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <Link
            href="/artisans"
            aria-label="Search artisans and crafts"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD5BE] bg-[#FFFDF8] text-[#163D30] hover:bg-[#F1EAD8]"
          >
            <Search className="h-4 w-4" />
          </Link>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD5BE] bg-[#FFFDF8] text-[#163D30] hover:bg-[#F1EAD8]"
          >
            <Heart className="h-4 w-4" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C59B45] px-1 text-[10px] font-bold text-[#163D30]">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD5BE] bg-[#FFFDF8] text-[#163D30] hover:bg-[#F1EAD8]"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#163D30] px-1 text-[10px] font-bold text-[#FAF7EF]">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "hi" : "en")}
            className="inline-flex items-center gap-1 rounded-md border border-[#DFD5BE] bg-[#FFFDF8] px-2.5 py-1.5 text-xs font-medium text-[#163D30] hover:bg-[#F1EAD8] cursor-pointer"
            aria-label="Toggle language between English and Hindi"
          >
            <Globe className="h-3.5 w-3.5 text-[#C59B45]" />
            {locale === "en" ? "हिंदी" : "EN"}
          </button>

          {user ? (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href={dashboardHref}>
                  <UserCheck className="h-3.5 w-3.5" />
                  {user.role === "WHOLESALER" ? "Wholesaler" : t.nav.dashboard}
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout} disabled={loggingOut}>
                {t.nav.logout}
              </Button>
            </>
          ) : (
            <Button size="sm" asChild>
              <Link href="/auth">{t.nav.login}</Link>
            </Button>
          )}
        </div>

        <div className="flex xl:hidden items-center gap-2">
          <Link
            href="/cart"
            aria-label="Cart"
            className="lg:hidden relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD5BE] bg-[#FFFDF8] text-[#163D30]"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#163D30] px-1 text-[10px] font-bold text-[#FAF7EF]">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFD5BE] bg-[#FFFDF8] text-[#163D30]"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="xl:hidden border-t border-[#DFD5BE] bg-[#FFFDF8] px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-[#163D30] hover:bg-[#F1EAD8]"
            >
              {item.label}
            </Link>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              href="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="rounded-md border border-[#DFD5BE] px-3 py-2 text-xs font-medium text-[#163D30]"
            >
              Wishlist ({wishlistCount})
            </Link>
            <Link
              href="/cart"
              onClick={() => setMobileOpen(false)}
              className="rounded-md border border-[#DFD5BE] px-3 py-2 text-xs font-medium text-[#163D30]"
            >
              Cart ({cartCount})
            </Link>
          </div>
          <div className="pt-2 border-t border-[#DFD5BE] flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "hi" : "en")}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD5BE] px-3 py-1.5 text-xs font-medium text-[#163D30]"
            >
              <Globe className="h-3.5 w-3.5 text-[#C59B45]" />
              {locale === "en" ? "हिंदी" : "English"}
            </button>
            {user ? (
              <>
                <Button size="sm" asChild onClick={() => setMobileOpen(false)}>
                  <Link href={dashboardHref}>{t.nav.dashboard}</Link>
                </Button>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  {t.nav.logout}
                </Button>
              </>
            ) : (
              <Button size="sm" asChild onClick={() => setMobileOpen(false)}>
                <Link href="/auth">{t.nav.login}</Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
