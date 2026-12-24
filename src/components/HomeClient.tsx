"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileBadge2,
  FileUp,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { PharmacyBundle, PublicMedicineView } from "@/lib/types";
import {
  buildWhatsAppLink,
  formatDateIN,
  formatFullAddress,
  getDisplayPharmacyName,
} from "@/lib/utils";
import { useLanguage } from "./providers/LanguageProvider";
import { CategoryIcon } from "./CategoryIcon";
import { MedicineCard } from "./MedicineCard";

export function HomeClient({
  bundle,
  featuredMedicines,
  totalMedicines,
}: {
  bundle: PharmacyBundle;
  featuredMedicines: PublicMedicineView[];
  totalMedicines: number;
}) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");

  const profile = bundle.profile;
  const licence = bundle.licences[0];
  const pharmacist = bundle.pharmacists[0];
  const fullAddress = formatFullAddress(profile);
  const displayName = getDisplayPharmacyName(
    profile.pharmacy_name,
    locale,
    profile.pharmacy_name_hi
  );
  const waLink = buildWhatsAppLink(
    profile.whatsapp_number,
    "Hello, I would like to enquire about your pharmacy services."
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/medicines?q=${encodeURIComponent(q)}` : "/medicines");
  };

  const licenceVerified =
    licence?.verification_status === "verified" && Boolean(licence?.licence_number);
  const pharmacistVerified =
    pharmacist?.registration?.verification_status === "verified" &&
    Boolean(pharmacist?.registration?.registration_number);

  return (
    <div>
      {/* Hero Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#075B43] text-white shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            {/* Left Copy + Search */}
            <div className="lg:col-span-7 p-5 sm:p-10 lg:p-12 space-y-4 sm:space-y-5 relative z-10 min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-3 py-1 text-[11px] sm:text-xs font-medium text-[#DDF4EC] max-w-full">
                <ShieldCheck className="w-3.5 h-3.5 text-[#7DE0BA] shrink-0" />
                <span className="truncate">
                  {profile.city
                    ? `${displayName} · ${profile.city}`
                    : t.home.heroBadgeFallback}
                </span>
              </div>

              <h1 className="text-[26px] sm:text-4xl lg:text-[44px] font-bold leading-[1.15] tracking-tight text-white">
                {t.home.heroHeadline}
              </h1>

              <p className="text-sm sm:text-base text-[#D3ECE2] leading-relaxed max-w-xl">
                {t.home.heroSubtitle}
              </p>

              {/* Hero Medicine Search Bar */}
              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-2 rounded-2xl bg-white p-1.5 shadow-lg shadow-black/10 max-w-xl"
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-[#64748B] ml-3 shrink-0" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t.home.searchPlaceholder}
                    aria-label={t.home.searchPlaceholder}
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-[#1F2937] placeholder:text-[#64748B] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#13865B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075B43] transition-colors shrink-0"
                >
                  <span>{t.home.searchCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  {t.home.contactCta}
                </Link>
                <Link
                  href="/enquiry"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#7DE0BA]/40 bg-[#DDF4EC] px-4 py-2.5 text-sm font-semibold text-[#075B43] hover:bg-white transition-colors"
                >
                  <FileUp className="w-4 h-4" />
                  {t.home.uploadRxCta}
                </Link>
              </div>
            </div>

            {/* Right Authentic Pharmacy Photo */}
            <div className="lg:col-span-5 relative p-4 pt-0 lg:p-6 lg:pl-0">
              <div className="relative aspect-[4/3] lg:aspect-[4/4.2] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#053D2D]">
                <img
                  src={profile.hero_image_url || "/images/hero-pharmacy.jpg"}
                  alt="Modern Indian retail pharmacy interior"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-xl bg-white/95 backdrop-blur-xs p-3 text-[#1F2937] shadow-md flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#64748B]">
                      {t.home.catalogCaption}
                    </p>
                    <p className="text-sm font-bold text-[#075B43] truncate">
                      {totalMedicines} {t.home.medicinesListedSuffix}
                    </p>
                  </div>
                  <Link
                    href="/qr-access"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#DDF4EC] px-2.5 py-1.5 text-[11px] font-semibold text-[#075B43] shrink-0 hover:bg-[#c8ede0]"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    {t.home.counterQr}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Trust Indicator Cards */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/licence"
            className="group rounded-2xl border border-[#E2EBE6] bg-white p-5 transition-all hover:border-[#13865B]/45 hover:shadow-xs"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF4EC] text-[#075B43] mb-3">
              <FileBadge2 className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-[#1F2937] group-hover:text-[#075B43]">
              {t.home.trustCards.licenceTitle}
            </h2>
            <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
              {licenceVerified
                ? `DL No: ${licence.licence_number} ${t.home.trustCards.licenceVerifiedSuffix}`
                : licence?.licence_number
                  ? `DL No: ${licence.licence_number} ${t.home.trustCards.licenceDemoSuffix}`
                  : t.home.trustCards.licencePending}
            </p>
          </Link>

          <Link
            href="/pharmacist"
            className="group rounded-2xl border border-[#E2EBE6] bg-white p-5 transition-all hover:border-[#13865B]/45 hover:shadow-xs"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF4EC] text-[#075B43] mb-3">
              <UserCheck className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-[#1F2937] group-hover:text-[#075B43]">
              {t.home.trustCards.pharmacistTitle}
            </h2>
            <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
              {pharmacistVerified
                ? `${pharmacist.full_name} · ${pharmacist.registration?.state_pharmacy_council}`
                : pharmacist?.full_name
                  ? `${pharmacist.full_name} · ${pharmacist.registration?.registration_number || ""}`
                  : t.home.trustCards.pharmacistPending}
            </p>
          </Link>

          <Link
            href="/medicines"
            className="group rounded-2xl border border-[#E2EBE6] bg-white p-5 transition-all hover:border-[#13865B]/45 hover:shadow-xs"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF4EC] text-[#075B43] mb-3">
              <CalendarClock className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-[#1F2937] group-hover:text-[#075B43]">
              {t.home.trustCards.stockTitle}
            </h2>
            <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
              {t.home.trustCards.stockDescPrefix} {formatDateIN(profile.last_inventory_update_at)}.{" "}
              {t.home.trustCards.stockDescMid} {profile.stale_threshold_days}{" "}
              {t.home.trustCards.stockDescSuffix}
            </p>
          </Link>

          <Link
            href="/enquiry"
            className="group rounded-2xl border border-[#E2EBE6] bg-white p-5 transition-all hover:border-[#13865B]/45 hover:shadow-xs"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF4EC] text-[#075B43] mb-3">
              <Headphones className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-[#1F2937] group-hover:text-[#075B43]">
              {t.home.trustCards.assistTitle}
            </h2>
            <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
              {t.home.trustCards.assistDesc}
            </p>
          </Link>
        </div>
      </section>

      {/* Popular Medicine Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#1F2937]">
              {t.home.categoriesTitle}
            </h2>
            <p className="text-sm text-[#64748B] mt-1 max-w-2xl">
              {t.home.categoriesSub}
            </p>
          </div>
          <Link
            href="/medicines"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#13865B] hover:text-[#075B43] shrink-0"
          >
            {t.home.viewAllMedicines}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {bundle.categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/medicines?category=${cat.slug}`}
              className="group flex flex-col items-center text-center rounded-2xl border border-[#E2EBE6] bg-white p-4 transition-all hover:border-[#13865B]/50 hover:shadow-xs"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1F8F4] text-[#075B43] group-hover:bg-[#DDF4EC] transition-colors mb-3">
                <CategoryIcon name={cat.icon_name} className="w-5 h-5" />
              </div>
              <span className="text-[13px] font-semibold text-[#1F2937] group-hover:text-[#075B43]">
                {locale === "hi" && cat.name_hi ? cat.name_hi : cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Stock Section */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#1F2937]">
              {t.home.featuredTitle}
            </h2>
            <p className="text-sm text-[#64748B] mt-1 max-w-2xl">
              {t.home.featuredSub}
            </p>
          </div>
          <Link
            href="/medicines"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#075B43] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#13865B] transition-colors shrink-0"
          >
            {t.home.viewAllMedicines}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredMedicines.map((med) => (
            <MedicineCard
              key={med.id}
              medicine={med}
              whatsappNumber={profile.whatsapp_number}
            />
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E2EBE6] bg-white p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <span className="inline-block rounded-full bg-[#DDF4EC] px-3 py-1 text-xs font-semibold text-[#075B43] mb-3">
              {t.home.whyBadge}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2937]">
              {t.home.whyTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: ShieldCheck, ...t.home.whyItems[0] },
              { icon: ClipboardCheck, ...t.home.whyItems[1] },
              { icon: UserCheck, ...t.home.whyItems[2] },
              { icon: Search, ...t.home.whyItems[3] },
              { icon: MessageCircle, ...t.home.whyItems[4] },
              { icon: FileBadge2, ...t.home.whyItems[5] },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-[#EEF3F0] bg-[#F8FAF9] p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF4EC] text-[#075B43]">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#1F2937]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pharmacy Information & Storefront */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 overflow-hidden rounded-3xl border border-[#E2EBE6] bg-white">
            <div className="aspect-[16/10] w-full bg-[#EEF3F0]">
              <img
                src={profile.storefront_image_url || "/images/storefront-sample.jpg"}
                alt="Pharmacy storefront photograph"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5 flex items-center justify-between gap-3 border-t border-[#EEF3F0]">
              <p className="text-xs text-[#64748B]">
                {t.home.storePhotoNote}
              </p>
              <Link
                href="/licence"
                className="text-xs font-semibold text-[#13865B] hover:underline shrink-0"
              >
                {t.home.viewLicenceLink}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-3xl border border-[#E2EBE6] bg-white p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#1F2937]">
                {t.home.storeInfoTitle}
              </h2>
              <p className="text-sm font-semibold text-[#075B43]">{displayName}</p>

              <div className="space-y-3 text-sm text-[#374151]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#13865B] mt-1 shrink-0" />
                  <span>
                    {fullAddress || t.home.addressFallback}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#13865B] mt-1 shrink-0" />
                  <div className="text-xs space-y-1 text-[#475569]">
                    {bundle.hours.slice(0, 7).map((h) => {
                      const dayName =
                        t.days[h.day_label as keyof typeof t.days] || h.day_label;
                      return (
                        <div key={h.id} className="flex justify-between gap-6">
                          <span className="font-medium text-[#1F2937]">{dayName}</span>
                          <span>
                            {h.is_closed
                              ? t.home.closed
                              : `${h.open_time || "—"} – ${h.close_time || "—"}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 pt-2">
                  <span className="inline-flex items-center gap-2 text-xs text-[#374151]">
                    <Phone className="w-4 h-4 text-[#13865B]" />
                    {profile.phone_number || t.home.phoneFallback}
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs text-[#374151]">
                    <Mail className="w-4 h-4 text-[#13865B]" />
                    {profile.email || t.home.emailFallback}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5 pt-4 border-t border-[#EEF3F0]">
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#13865B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#075B43]"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t.home.whatsappStore}
                </a>
              )}
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7E0] px-4 py-2.5 text-sm font-medium text-[#1F2937] hover:bg-[#F3F8F5]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#13865B]" />
                {t.home.directionsBtn}
              </Link>
              {profile.google_maps_directions_url && (
                <a
                  href={profile.google_maps_directions_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7E0] px-4 py-2.5 text-sm font-medium text-[#075B43] hover:bg-[#DDF4EC]"
                >
                  {t.home.openMapsBtn}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
