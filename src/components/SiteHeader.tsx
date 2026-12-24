"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  Cross,
  FileBadge2,
  Globe,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import type { PharmacyBundle } from "@/lib/types";
import {
  buildWhatsAppLink,
  cn,
  formatDateIN,
  formatFullAddress,
  getDisplayPharmacyName,
} from "@/lib/utils";
import { useLanguage } from "./providers/LanguageProvider";

export function SiteHeader({ bundle }: { bundle: PharmacyBundle }) {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const profile = bundle.profile;
  const licence = bundle.licences[0];
  const pharmacist = bundle.pharmacists[0];
  const displayName = getDisplayPharmacyName(
    profile.pharmacy_name,
    locale,
    profile.pharmacy_name_hi
  );
  const addressLine = formatFullAddress(profile);
  const waLink = buildWhatsAppLink(
    profile.whatsapp_number,
    "Hello, I would like to enquire about your pharmacy services."
  );

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/about", label: t.nav.about },
    { href: "/medicines", label: t.nav.medicines },
    { href: "/pharmacist", label: t.nav.pharmacist },
    { href: "/licence", label: t.nav.licence },
    { href: "/health-info", label: t.nav.health },
    { href: "/contact", label: t.nav.contact },
  ];

  const isLicenceVerified =
    licence?.verification_status === "verified" && Boolean(licence?.licence_number);
  const isPharmacistVerified =
    pharmacist?.registration?.verification_status === "verified" &&
    Boolean(pharmacist?.registration?.registration_number);

  return (
    <header className="sticky top-0 z-40 no-print">
      {/* Main Header */}
      <div className="border-b border-[#E2EBE6] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 min-w-0 shrink focus:outline-none"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#075B43] text-white shadow-xs">
              <Cross className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div className="leading-tight min-w-0">
              <span className="block text-[14px] sm:text-[15px] font-bold text-[#075B43] tracking-tight truncate max-w-[165px] sm:max-w-none">
                {displayName}
              </span>
              <span className="hidden sm:block text-[11px] text-[#64748B] truncate">
                {profile.city
                  ? `${profile.city}${profile.state ? `, ${profile.state}` : ""}`
                  : t.nav.subtitleFallback}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-0.5">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap",
                    active
                      ? "bg-[#DDF4EC] text-[#075B43]"
                      : "text-[#374151] hover:bg-[#F3F8F5] hover:text-[#075B43]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              title="Switch English / Hindi"
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5] transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#13865B]" />
              <span>{locale === "en" ? "हिंदी" : "EN"}</span>
            </button>

            <Link
              href="/medicines"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-1.5 text-xs font-medium text-[#1F2937] hover:border-[#13865B] hover:text-[#075B43] transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.nav.searchBtn}</span>
            </Link>

            {waLink ? (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#13865B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#075B43] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{t.nav.whatsappBtn}</span>
              </a>
            ) : (
              <Link
                href="/enquiry"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#13865B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#075B43] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{t.nav.enquiry}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="xl:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE7E0] text-[#1F2937] hover:bg-[#F3F8F5]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Trust Strip (strictly from real admin-managed data) */}
      <div className="border-b border-[#D5E7DE] bg-[#F1F8F4]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-x-4 px-4 py-1.5 text-[11px] sm:text-[11.5px] sm:px-6 lg:px-8 overflow-x-auto whitespace-nowrap">
          <div className="flex items-center gap-x-4 shrink-0">
            <Link
              href="/licence"
              className="inline-flex items-center gap-1.5 text-[#075B43] hover:underline"
            >
              <FileBadge2 className="w-3.5 h-3.5 text-[#13865B] shrink-0" />
              <span className="font-medium">
                {isLicenceVerified
                  ? `${t.trustStrip.licensed}: ${licence.licence_number}`
                  : licence?.licence_number
                    ? `${t.trustStrip.licensed}: ${licence.licence_number}`
                    : t.trustStrip.licensedPending}
              </span>
            </Link>

            <Link
              href="/pharmacist"
              className="inline-flex items-center gap-1.5 text-[#075B43] hover:underline"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#13865B] shrink-0" />
              <span className="font-medium">
                {isPharmacistVerified
                  ? `${t.trustStrip.pharmacist}: ${pharmacist.full_name}`
                  : pharmacist?.full_name
                    ? `${t.trustStrip.pharmacist}: ${pharmacist.full_name}`
                    : t.trustStrip.pharmacistPending}
              </span>
            </Link>

            <span className="inline-flex items-center gap-1.5 text-[#374151]">
              <CalendarClock className="w-3.5 h-3.5 text-[#13865B] shrink-0" />
              <span>
                {t.trustStrip.stockUpdated}:{" "}
                <strong className="font-semibold text-[#1F2937]">
                  {formatDateIN(profile.last_inventory_update_at)}
                </strong>
              </span>
            </span>
          </div>

          <Link
            href="/contact"
            className="hidden md:inline-flex items-center gap-1.5 text-[#475569] hover:text-[#075B43] truncate max-w-sm"
          >
            <MapPin className="w-3.5 h-3.5 text-[#13865B] shrink-0" />
            <span className="truncate">
              {addressLine || t.trustStrip.addressPending}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-b border-[#DCE7E0] bg-white shadow-lg">
          <div className="mx-auto max-w-7xl space-y-1 px-4 py-3">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block rounded-xl px-3.5 py-2.5 text-sm font-medium",
                    active
                      ? "bg-[#DDF4EC] text-[#075B43]"
                      : "text-[#1F2937] hover:bg-[#F3F8F5]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E6EFEA]">
              <Link
                href="/enquiry"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-[#13865B] px-3 py-2.5 text-center text-xs font-semibold text-white"
              >
                {t.nav.enquiry}
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[#DCE7E0] px-3 py-2.5 text-center text-xs font-medium text-[#1F2937]"
              >
                {t.nav.admin}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
