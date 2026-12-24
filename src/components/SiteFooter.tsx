"use client";

import Link from "next/link";
import { Cross, Mail, MapPin, MessageCircle, Phone, QrCode, ShieldCheck } from "lucide-react";
import type { PharmacyBundle } from "@/lib/types";
import { buildWhatsAppLink, formatFullAddress, getDisplayPharmacyName } from "@/lib/utils";
import { useLanguage } from "./providers/LanguageProvider";

export function SiteFooter({ bundle }: { bundle: PharmacyBundle }) {
  const { locale, t } = useLanguage();
  const profile = bundle.profile;
  const licence = bundle.licences[0];
  const pharmacist = bundle.pharmacists[0];
  const displayName = getDisplayPharmacyName(
    profile.pharmacy_name,
    locale,
    profile.pharmacy_name_hi
  );
  const fullAddress = formatFullAddress(profile);
  const waLink = buildWhatsAppLink(
    profile.whatsapp_number,
    "Hello, I would like to enquire about your pharmacy services."
  );

  return (
    <footer className="bg-[#053D2D] text-[#E6F2EC] no-print mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Pharmacy identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#13865B] text-white">
                <Cross className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <span className="text-base font-bold text-white">{displayName}</span>
            </div>
            <p className="text-xs leading-relaxed text-[#BBD7CB]">
              {locale === "hi"
                ? profile.short_description_hi || profile.short_description
                : profile.short_description}
            </p>
            <div className="rounded-xl bg-[#075B43]/60 border border-[#13865B]/40 p-3 text-xs space-y-1">
              <p className="font-semibold text-[#DDF4EC]">
                {t.footer.drugLicenceLabel}{" "}
                <span className="font-normal text-white">
                  {licence?.licence_number || t.common.pendingOwner}
                </span>
              </p>
              <p className="font-semibold text-[#DDF4EC]">
                {t.footer.pharmacistLabel}{" "}
                <span className="font-normal text-white">
                  {pharmacist?.full_name || t.common.pendingOwner}
                </span>
              </p>
              {pharmacist?.registration?.registration_number && (
                <p className="text-[#BBD7CB]">
                  {t.footer.regNoLabel} {pharmacist.registration.registration_number}
                </p>
              )}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2 text-xs text-[#C4DDD2]">
              <li><Link href="/" className="hover:text-white transition-colors">{t.nav.home}</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">{t.nav.about}</Link></li>
              <li><Link href="/medicines" className="hover:text-white transition-colors">{t.nav.medicines}</Link></li>
              <li><Link href="/enquiry" className="hover:text-white transition-colors">{t.nav.enquiry}</Link></li>
              <li><Link href="/health-info" className="hover:text-white transition-colors">{t.nav.health}</Link></li>
              <li>
                <Link href="/qr-access" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
                  <QrCode className="w-3.5 h-3.5" />
                  {t.footer.counterQrLink}
                </Link>
              </li>
            </ul>
          </div>

          {/* Regulatory & Legal */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">
              {t.footer.regulatory}
            </h3>
            <ul className="space-y-2 text-xs text-[#C4DDD2]">
              <li><Link href="/licence" className="hover:text-white transition-colors">{t.nav.licence}</Link></li>
              <li><Link href="/pharmacist" className="hover:text-white transition-colors">{t.nav.pharmacist}</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">{t.footer.privacy}</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">{t.footer.terms}</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">{t.nav.admin}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">
              {t.footer.contact}
            </h3>
            <ul className="space-y-2.5 text-xs text-[#C4DDD2]">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#6ED1AC] shrink-0 mt-0.5" />
                <span>{fullAddress || "Store address awaiting owner configuration."}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#6ED1AC] shrink-0" />
                {profile.phone_number ? (
                  <a href={`tel:${profile.phone_number}`} className="hover:text-white">
                    {profile.phone_number}
                  </a>
                ) : (
                  <span>Phone number pending</span>
                )}
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#6ED1AC] shrink-0" />
                {waLink ? (
                  <a href={waLink} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    {profile.whatsapp_number} (WhatsApp)
                  </a>
                ) : (
                  <span>WhatsApp number pending</span>
                )}
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#6ED1AC] shrink-0" />
                {profile.email ? (
                  <a href={`mailto:${profile.email}`} className="hover:text-white">
                    {profile.email}
                  </a>
                ) : (
                  <span>Email address pending</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-10 rounded-xl bg-[#042E22] border border-[#13865B]/30 p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#6ED1AC] shrink-0 mt-0.5" />
          <div className="text-[11.5px] leading-relaxed text-[#C4DDD2]">
            <strong className="text-white block mb-0.5">
              {t.footer.disclaimerTitle}
            </strong>
            {t.footer.disclaimerText}
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-[#13865B]/25 pt-5 text-[11px] text-[#9DC1B2]">
          <p>© {new Date().getFullYear()} {displayName}. {t.footer.rights}</p>
          <p>{t.footer.complianceLine}</p>
        </div>
      </div>
    </footer>
  );
}
