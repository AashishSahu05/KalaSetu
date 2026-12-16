import React from "react";
import Link from "next/link";
import { BrandName } from "./brand-mark";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#DFD5BE] bg-[#163D30] text-[#FAF7EF]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C59B45]/50 bg-[#0F2B22] font-editorial font-bold text-[#C59B45]">
                क
              </div>
              <BrandName className="text-2xl text-[#FAF7EF]" />
            </div>
            <p className="max-w-md text-sm text-[#FAF7EF]/85">
              Discover the Artisan. Commission the Craft. Empower the Creator. Built for Hack
              Uttar Pradesh by Team Veyronix as a three-sided artisan, wholesaler, and collector
              marketplace.
            </p>
            <p className="text-xs text-[#E6D5AD]">
              Craft photography sourced under Creative Commons / Public Domain licenses from
              Wikimedia Commons (saved locally with attributions). Demo workshop profiles and
              sandbox lending/payments are clearly marked as demonstrations.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-[#C59B45] uppercase tracking-wider text-xs">
              Commerce &amp; Sourcing
            </p>
            <ul className="space-y-2 text-[#FAF7EF]/85">
              <li>
                <Link href="/artisans" className="hover:text-[#C59B45]">
                  Discover Artisans
                </Link>
              </li>
              <li>
                <Link href="/crafts" className="hover:text-[#C59B45]">
                  Explore UP Crafts
                </Link>
              </li>
              <li>
                <Link href="/commission" className="hover:text-[#C59B45]">
                  Custom Commission
                </Link>
              </li>
              <li>
                <Link href="/business-orders" className="hover:text-[#C59B45]">
                  Wholesaler &amp; B2B Sourcing
                </Link>
              </li>
              <li>
                <Link href="/collective-buying" className="hover:text-[#C59B45]">
                  Collective Buying Pools
                </Link>
              </li>
              <li>
                <Link href="/raw-materials" className="hover:text-[#C59B45]">
                  Raw Material Marketplace
                </Link>
              </li>
              <li>
                <Link href="/rfq" className="hover:text-[#C59B45]">
                  Request for Quotation
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-[#C59B45] uppercase tracking-wider text-xs">
              Trust &amp; Portals
            </p>
            <ul className="space-y-2 text-[#FAF7EF]/85">
              <li>
                <Link href="/craft-passport" className="hover:text-[#C59B45]">
                  Digital Craft Passport
                </Link>
              </li>
              <li>
                <Link href="/fair-pricing" className="hover:text-[#C59B45]">
                  Fair Price Floor Calculator
                </Link>
              </li>
              <li>
                <Link href="/craft-intelligence" className="hover:text-[#C59B45]">
                  Craft Intelligence
                </Link>
              </li>
              <li>
                <Link href="/khaka-studio" className="hover:text-[#C59B45]">
                  AI Khaka Studio
                </Link>
              </li>
              <li>
                <Link href="/demand-intelligence" className="hover:text-[#C59B45]">
                  Demand Intelligence
                </Link>
              </li>
              <li>
                <Link href="/voice-commerce" className="hover:text-[#C59B45]">
                  Zero-UI Voice Commerce
                </Link>
              </li>
              <li>
                <Link href="/artisan-connect" className="hover:text-[#C59B45]">
                  WhatsApp &amp; IVR Sandbox
                </Link>
              </li>
              <li>
                <Link href="/dashboard/buyer" className="hover:text-[#C59B45]">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard/wholesaler" className="hover:text-[#C59B45]">
                  Wholesaler Portal
                </Link>
              </li>
              <li>
                <Link href="/dashboard/artisan" className="hover:text-[#C59B45]">
                  Artisan Workshop Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#FAF7EF]/15 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#FAF7EF]/70">
          <span>
            © {new Date().getFullYear()} <BrandName className="text-sm text-[#FAF7EF]" /> · Hack
            Uttar Pradesh · Team Veyronix
          </span>
          <span>Artisan-First Commerce · Direct Workshop Attribution</span>
        </div>
      </div>
    </footer>
  );
}
