"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  CalendarCheck,
  Clock,
  FileBadge2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldAlert,
  ShieldCheck,
  User,
  UserCheck,
} from "lucide-react";
import type { HealthArticle, PharmacyBundle } from "@/lib/types";
import {
  buildWhatsAppLink,
  formatDateIN,
  formatFullAddress,
  getDisplayPharmacyName,
  verificationStatusMeta,
} from "@/lib/utils";
import { useLanguage } from "./providers/LanguageProvider";
import { ContactFormClient } from "./ContactFormClient";

export function AboutView({ bundle }: { bundle: PharmacyBundle }) {
  const { locale } = useLanguage();
  const hi = locale === "hi";
  const p = bundle.profile;
  const name = getDisplayPharmacyName(p.pharmacy_name, locale, p.pharmacy_name_hi);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <span className="inline-block rounded-full bg-[#DDF4EC] px-3 py-1 text-xs font-semibold text-[#075B43]">
          {hi ? "हमारे बारे में" : "About Our Pharmacy"}
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1F2937]">{name}</h1>
        <p className="text-base text-[#64748B] max-w-2xl leading-relaxed">
          {hi ? p.short_description_hi || p.short_description : p.short_description}
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E2EBE6] bg-white">
        <img
          src={p.hero_image_url || "/images/hero-pharmacy.jpg"}
          alt={name}
          className="w-full h-72 sm:h-96 object-cover"
        />
        <div className="p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-[#374151] whitespace-pre-line">
          {hi ? p.about_content_hi || p.about_content : p.about_content}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/licence" className="rounded-2xl border border-[#E2EBE6] bg-white p-5 hover:border-[#13865B]/50 transition-colors">
          <FileBadge2 className="w-6 h-6 text-[#13865B] mb-3" />
          <h2 className="font-semibold text-[#1F2937]">{hi ? "ड्रग लाइसेंस जानकारी" : "Drug Licence Info"}</h2>
          <p className="text-xs text-[#64748B] mt-1">
            {hi ? "दुकान के लाइसेंस और पते का विवरण देखें।" : "View pharmacy registration and licensing details supplied by the owner."}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#075B43]">
            {hi ? "लाइसेंस देखें" : "Inspect Licence"} <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link href="/pharmacist" className="rounded-2xl border border-[#E2EBE6] bg-white p-5 hover:border-[#13865B]/50 transition-colors">
          <UserCheck className="w-6 h-6 text-[#13865B] mb-3" />
          <h2 className="font-semibold text-[#1F2937]">{hi ? "पंजीकृत फ़ार्मासिस्ट" : "Registered Pharmacist"}</h2>
          <p className="text-xs text-[#64748B] mt-1">
            {hi ? "हमारे फ़ार्मासिस्ट का परिचय और रजिस्ट्रेशन स्थिति।" : "Review the pharmacist profile and State Pharmacy Council registration status."}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#075B43]">
            {hi ? "प्रोफ़ाइल देखें" : "Meet Pharmacist"} <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link href="/medicines" className="rounded-2xl border border-[#E2EBE6] bg-white p-5 hover:border-[#13865B]/50 transition-colors">
          <ShieldCheck className="w-6 h-6 text-[#13865B] mb-3" />
          <h2 className="font-semibold text-[#1F2937]">{hi ? "लाइव स्टॉक पोर्टल" : "Live Stock Portal"}</h2>
          <p className="text-xs text-[#64748B] mt-1">
            {hi ? "आने से पहले दवाई की उपलब्धता और दाम देखें।" : "Check indicative pricing and availability before visiting the counter."}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#075B43]">
            {hi ? "स्टॉक देखें" : "Browse Stock"} <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>
    </div>
  );
}

export function LicenceView({
  bundle,
  isAdmin,
}: {
  bundle: PharmacyBundle;
  isAdmin: boolean;
}) {
  const { locale, t } = useLanguage();
  const hi = locale === "hi";
  const profile = bundle.profile;
  const licence = bundle.licences[0];
  const fullAddress = formatFullAddress(profile);
  const vMeta = verificationStatusMeta(licence?.verification_status || "pending_owner_details");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF4EC] px-3 py-1 text-xs font-semibold text-[#075B43]">
          <FileBadge2 className="w-3.5 h-3.5" />
          {hi ? "पारदर्शिता और लाइसेंस" : "Regulatory Transparency"}
        </span>
        <h1 className="text-3xl font-bold text-[#1F2937] mt-3">
          {hi ? "फ़ार्मेसी रजिस्ट्रेशन और लाइसेंस जानकारी" : "Pharmacy Registration & Licence Information"}
        </h1>
        <p className="text-sm text-[#64748B] mt-2 max-w-2xl">
          {hi
            ? "इस पेज पर दी गई लाइसेंस जानकारी स्टोर मालिक द्वारा अपडेट की जाती है।"
            : "Drug licence information on this page is strictly supplied and managed by the pharmacy owner. No fabricated or unverified licence numbers are displayed as verified."}
        </p>
      </div>

      <div className="rounded-3xl border border-[#E2EBE6] bg-white overflow-hidden shadow-xs">
        <div className="bg-[#075B43] px-6 py-5 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {hi ? "ड्रग लाइसेंस रिकॉर्ड" : "Drug Licence Verification Record"}
              </h2>
              <p className="text-xs text-[#D3ECE2]">
                {licence?.licence_type || "Retail Drug Licence (Form 20 / 21)"}
              </p>
            </div>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${vMeta.className}`}>
            {vMeta.label}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {licence?.verification_status !== "verified" && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#FDE68A] bg-[#FEF3C7] p-4 text-xs text-[#92400E]">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong className="block mb-0.5">{hi ? "सत्यापन लंबित" : "Owner Action Required"}</strong>
                {hi
                  ? "लॉन्च से पहले असली लाइसेंस नंबर और स्कैन कॉपी एडमिन पैनल से अपलोड करें।"
                  : vMeta.description}
              </div>
            </div>
          )}

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {[
              { label: hi ? "रजिस्टर्ड फर्म / स्टोर नाम" : "Registered Pharmacy / Firm Name", value: licence?.firm_name || profile.pharmacy_name },
              { label: hi ? "ड्रग लाइसेंस नंबर" : "Drug Licence Number(s)", value: licence?.licence_number },
              { label: hi ? "लाइसेंस धारक का नाम" : "Licence Holder Full Name", value: licence?.licence_holder_name },
              { label: hi ? "जारी करने वाला विभाग / राज्य" : "Issuing Authority / State", value: [licence?.issuing_authority, licence?.issuing_state].filter(Boolean).join(", ") },
              { label: hi ? "जारी होने की तारीख़" : "Issue Date", value: licence?.issue_date ? formatDateIN(licence.issue_date) : "" },
              { label: hi ? "वैधता तारीख़" : "Validity / Renewal Date", value: licence?.valid_until ? formatDateIN(licence.valid_until) : "" },
              { label: hi ? "लाइसेंस प्राप्त दुकान का पता" : "Licensed Premises Address", value: licence?.licensed_premises_address || fullAddress, full: true },
            ].map((item) => (
              <div key={item.label} className={`rounded-2xl border border-[#EEF3F0] bg-[#F8FAF9] p-4 ${item.full ? "sm:col-span-2" : ""}`}>
                <dt className="text-xs font-medium text-[#64748B]">{item.label}</dt>
                <dd className="mt-1 font-semibold text-[#1F2937]">
                  {item.value || <span className="text-[#94A3B8] font-normal italic">{t.common.pendingOwner}</span>}
                </dd>
              </div>
            ))}
          </dl>

          <div className="rounded-2xl border border-[#DCE7E0] bg-white p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F8F4] text-[#075B43]">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#1F2937]">
                  {hi ? "अपलोड किया गया लाइसेंस सर्टिफ़िकेट" : "Uploaded Licence Certificate"}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {licence?.document_storage_path
                    ? `${licence.document_original_name || "licence-certificate"}`
                    : hi ? "अभी कोई स्कैन कॉपी अपलोड नहीं हुई है।" : "No licence certificate uploaded yet by the pharmacy owner."}
                </p>
              </div>
            </div>
            {licence?.document_storage_path && isAdmin ? (
              <a href={`/api/files/${licence.document_storage_path}`} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#075B43] px-4 py-2 text-xs font-semibold text-white">
                {hi ? "दस्तावेज़ खोलें" : "Open Document (Admin)"}
              </a>
            ) : (
              <Link href="/admin/pharmacy" className="rounded-xl border border-[#DCE7E0] px-4 py-2 text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5]">
                {hi ? "एडमिन में अपलोड करें" : "Manage in Admin Portal"}
              </Link>
            )}
          </div>
        </div>
      </div>

      <section className="rounded-3xl border border-[#E2EBE6] bg-white overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-6 bg-[#EEF3F0]">
            <img src={profile.storefront_image_url || "/images/storefront-sample.jpg"} alt="Storefront" className="h-full w-full object-cover min-h-[260px]" />
          </div>
          <div className="md:col-span-6 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-[#075B43]">
              <Building2 className="w-5 h-5" />
              <h2 className="text-xl font-bold text-[#1F2937]">
                {hi ? "हमारी दुकान के बारे में" : "About Our Licensed Premises"}
              </h2>
            </div>
            <div className="space-y-3 text-sm text-[#374151]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#13865B] mt-1 shrink-0" />
                <span>{fullAddress || t.home.addressFallback}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#13865B] shrink-0" />
                <span>{profile.phone_number || t.home.phoneFallback}</span>
              </div>
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#F1F5F3]">
                <Clock className="w-4 h-4 text-[#13865B] mt-1 shrink-0" />
                <div className="text-xs space-y-1 flex-1">
                  {bundle.hours.map((h) => (
                    <div key={h.id} className="flex justify-between">
                      <span className="font-medium text-[#1F2937]">
                        {t.days[h.day_label as keyof typeof t.days] || h.day_label}
                      </span>
                      <span className="text-[#475569]">
                        {h.is_closed ? t.home.closed : `${h.open_time || "—"} – ${h.close_time || "—"}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function PharmacistView({
  bundle,
  isAdmin,
}: {
  bundle: PharmacyBundle;
  isAdmin: boolean;
}) {
  const { locale, t } = useLanguage();
  const hi = locale === "hi";
  const pharmacist = bundle.pharmacists[0];
  const reg = pharmacist?.registration;
  const vMeta = verificationStatusMeta(reg?.verification_status || "pending_owner_details");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF4EC] px-3 py-1 text-xs font-semibold text-[#075B43]">
          <UserCheck className="w-3.5 h-3.5" />
          {hi ? "हमारे पंजीकृत फ़ार्मासिस्ट" : "Meet Our Registered Pharmacist"}
        </span>
        <h1 className="text-3xl font-bold text-[#1F2937] mt-3">
          {hi ? "भरोसेमंद मार्गदर्शन, सही सलाह" : "Professional Guidance You Can Trust"}
        </h1>
        <p className="text-sm text-[#64748B] mt-2 max-w-2xl">
          {hi
            ? "हमारी फ़ार्मेसी ज़िम्मेदार दवाई वितरण और मरीज़ की सुरक्षा के लिए पंजीकृत फ़ार्मासिस्ट की देखरेख में चलती है।"
            : "Our pharmacy operates with the support of a registered pharmacist committed to responsible medicine dispensing and patient safety."}
        </p>
      </div>

      <div className="rounded-3xl border border-[#E2EBE6] bg-white overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-[#EEF3F0] flex flex-col">
            <div className="aspect-[3/4] w-full overflow-hidden">
              <img src={pharmacist?.photo_url || "/images/pharmacist-sample.jpg"} alt="Pharmacist" className="h-full w-full object-cover object-top" />
            </div>
            <p className="px-4 py-2.5 text-[11px] text-[#64748B] bg-[#F8FAF9] border-t border-[#E2EBE6]">
              {hi ? "यह डेमो फ़ोटो है — एडमिन पैनल से असली तस्वीर बदलें।" : "Illustrative portrait — replace with verified pharmacist photograph in Admin → Pharmacy & Licence."}
            </p>
          </div>
          <div className="md:col-span-7 p-6 sm:p-8 space-y-6">
            <div>
              <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold mb-3 ${vMeta.className}`}>
                {vMeta.label}
              </span>
              <h2 className="text-2xl font-bold text-[#1F2937]">
                {pharmacist?.full_name || t.common.pendingOwner}
              </h2>
              <p className="text-sm font-medium text-[#13865B] mt-0.5">
                {pharmacist?.designation || "Registered Pharmacist"}
                {pharmacist?.qualification ? ` · ${pharmacist.qualification}` : ""}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#374151]">
              {hi ? pharmacist?.bio_hi || pharmacist?.bio : pharmacist?.bio}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-[#EEF3F0] bg-[#F8FAF9] p-3.5">
                <div className="flex items-center gap-1.5 text-[#64748B]">
                  <Award className="w-3.5 h-3.5 text-[#13865B]" />
                  {hi ? "योग्यता" : "Qualification"}
                </div>
                <p className="font-semibold text-[#1F2937] mt-1">{pharmacist?.qualification || t.common.pendingOwner}</p>
              </div>
              <div className="rounded-xl border border-[#EEF3F0] bg-[#F8FAF9] p-3.5">
                <div className="flex items-center gap-1.5 text-[#64748B]">
                  <CalendarCheck className="w-3.5 h-3.5 text-[#13865B]" />
                  {hi ? "अनुभव" : "Experience"}
                </div>
                <p className="font-semibold text-[#1F2937] mt-1">
                  {pharmacist?.years_experience !== null && pharmacist?.years_experience !== undefined
                    ? `${pharmacist.years_experience} ${hi ? "साल" : "years"}`
                    : t.common.pendingOwner}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#B6E6D4] bg-[#F1F8F4] p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#075B43]">
                {hi ? "रजिस्ट्रेशन विवरण" : "Registration Verification Summary"}
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-[#4B6B5E]">{hi ? "रजिस्ट्रेशन नंबर" : "Registration Number"}</dt>
                  <dd className="font-semibold text-[#1F2937] mt-0.5">{reg?.registration_number || t.common.pendingOwner}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6B5E]">{hi ? "स्टेट फ़ार्मेसी काउंसिल" : "Registering Council"}</dt>
                  <dd className="font-semibold text-[#1F2937] mt-0.5">{reg?.state_pharmacy_council || t.common.pendingOwner}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6B5E]">{hi ? "स्थिति" : "Verification Status"}</dt>
                  <dd className="font-semibold text-[#1F2937] mt-0.5">{vMeta.label}</dd>
                </div>
                <div>
                  <dt className="text-[#4B6B5E]">{hi ? "आख़िरी अपडेट" : "Last Updated"}</dt>
                  <dd className="font-semibold text-[#1F2937] mt-0.5">{formatDateIN(reg?.updated_at || pharmacist?.updated_at)}</dd>
                </div>
              </dl>
              {reg?.document_storage_path && isAdmin && (
                <a href={`/api/files/${reg.document_storage_path}`} target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-semibold text-[#075B43] underline">
                  {hi ? "सर्टिफ़िकेट देखें" : "View Certificate (Admin)"}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HealthListView({
  articles,
  categories,
  selectedCategory,
}: {
  articles: HealthArticle[];
  categories: string[];
  selectedCategory?: string;
}) {
  const { locale } = useLanguage();
  const hi = locale === "hi";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF4EC] px-3 py-1 text-xs font-semibold text-[#075B43]">
          <BookOpen className="w-3.5 h-3.5" />
          {hi ? "हेल्थ टिप्स और जानकारी" : "Health Information"}
        </span>
        <h1 className="text-3xl font-bold text-[#1F2937] mt-3">
          {hi ? "दवाई सुरक्षा और सेहत से जुड़ी ज़रूरी बातें" : "Educational Guides & Medicine Safety"}
        </h1>
        <p className="text-sm text-[#64748B] mt-2 max-w-2xl">
          {hi
            ? "यहाँ दी गई जानकारी केवल जागरूकता के लिए है — किसी भी बीमारी का इलाज अपने आप शुरू न करें।"
            : "General wellness and safe medicine-handling information. Articles do not encourage self-diagnosis or unsupervised treatment."}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/health-info" className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${!selectedCategory ? "border-[#075B43] bg-[#075B43] text-white" : "border-[#DCE7E0] bg-white text-[#374151]"}`}>
          {hi ? "सभी विषय" : "All Topics"}
        </Link>
        {categories.map((cat) => (
          <Link key={cat} href={`/health-info?category=${encodeURIComponent(cat)}`} className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${selectedCategory === cat ? "border-[#075B43] bg-[#075B43] text-white" : "border-[#DCE7E0] bg-white text-[#374151]"}`}>
            {cat}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {articles.map((art) => (
          <Link key={art.id} href={`/health-info/${art.slug}`} className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2EBE6] bg-white transition-all hover:border-[#13865B]/45 hover:shadow-sm">
            <div className="aspect-[16/9] bg-[#EEF3F0] overflow-hidden">
              <img src={art.featured_image_url || "/images/health-safety.jpg"} alt={art.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
            </div>
            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-center justify-between gap-2 text-xs mb-2">
                <span className="rounded-full bg-[#DDF4EC] px-2.5 py-0.5 font-semibold text-[#075B43]">{art.category}</span>
                <span className="text-[#64748B]">{formatDateIN(art.published_at)}</span>
              </div>
              <h2 className="text-lg font-bold text-[#1F2937] group-hover:text-[#075B43]">
                {hi && art.title_hi ? art.title_hi : art.title}
              </h2>
              <p className="text-xs text-[#64748B] mt-2 leading-relaxed line-clamp-2">
                {hi && art.excerpt_hi ? art.excerpt_hi : art.excerpt}
              </p>
              <div className="mt-auto pt-4 flex items-center justify-between text-xs">
                <span className="text-[#64748B]">{art.reviewer_name || art.reviewer_status}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#13865B]">
                  {hi ? "पूरा पढ़ें" : "Read"} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function HealthArticleView({ article }: { article: HealthArticle }) {
  const { locale } = useLanguage();
  const hi = locale === "hi";
  const bodyText = hi && article.content_hi ? article.content_hi : article.content;
  const blocks = bodyText.split(/\n\n+/).map((b) => b.trim()).filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link href="/health-info" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#075B43] hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" />
        {hi ? "सभी लेखों पर वापस जाएँ" : "Back to Health Information"}
      </Link>

      <div className="space-y-3">
        <span className="inline-block rounded-full bg-[#DDF4EC] px-3 py-1 text-xs font-semibold text-[#075B43]">{article.category}</span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1F2937] leading-tight">
          {hi && article.title_hi ? article.title_hi : article.title}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-[#13865B]" />{article.author_name}</span>
          <span className="inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#13865B]" />{formatDateIN(article.published_at)}</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E2EBE6] bg-white">
        <img src={article.featured_image_url || "/images/health-safety.jpg"} alt={article.title} className="w-full h-64 sm:h-80 object-cover" />
        <div className="p-6 sm:p-10 space-y-5 text-[15px] leading-relaxed text-[#374151]">
          {blocks.map((block, idx) => {
            if (block.startsWith("## ")) return <h2 key={idx} className="text-xl font-bold text-[#075B43] pt-2">{block.replace(/^##\s+/, "")}</h2>;
            if (block.startsWith("- ")) {
              return (
                <ul key={idx} className="list-disc pl-5 space-y-1.5">
                  {block.split("\n").map((l, i) => <li key={i}>{l.replace(/^-\s+/, "").trim()}</li>)}
                </ul>
              );
            }
            return <p key={idx}>{block}</p>;
          })}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-[#FDE68A] bg-[#FEF3C7] p-4 text-xs text-[#92400E] leading-relaxed">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <strong className="block mb-0.5">{hi ? "स्वास्थ्य सूचना" : "Medical Disclaimer"}</strong>
          {article.medical_disclaimer}
        </div>
      </div>
    </article>
  );
}

export function ContactView({ bundle }: { bundle: PharmacyBundle }) {
  const { locale, t } = useLanguage();
  const hi = locale === "hi";
  const profile = bundle.profile;
  const fullAddress = formatFullAddress(profile);
  const displayName = getDisplayPharmacyName(profile.pharmacy_name, locale, profile.pharmacy_name_hi);
  const waLink = buildWhatsAppLink(
    profile.whatsapp_number,
    hi ? "नमस्ते, मुझे आपकी फ़ार्मेसी से जुड़ी जानकारी चाहिए।" : "Hello, I would like to enquire about your pharmacy services."
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <span className="inline-block rounded-full bg-[#DDF4EC] px-3 py-1 text-xs font-semibold text-[#075B43]">
          {hi ? "संपर्क और लोकेशन" : "Contact & Store Location"}
        </span>
        <h1 className="text-3xl font-bold text-[#1F2937] mt-3">
          {hi ? `${displayName} से संपर्क करें` : `Visit or Contact ${displayName}`}
        </h1>
        <p className="text-sm text-[#64748B] mt-2">
          {hi ? "स्टॉक पूछने, समय जानने या रास्ता देखने के लिए नीचे दी गई जानकारी उपयोग करें।" : "Reach our counter directly for stock confirmation, opening hours, and directions."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-3xl border border-[#E2EBE6] bg-white p-6 sm:p-8 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#13865B] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">{hi ? "दुकान का पता" : "Store Address"}</p>
                <p className="text-sm font-medium text-[#1F2937] mt-0.5">{fullAddress || t.home.addressFallback}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#F1F5F3]">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#13865B] mt-0.5" />
                <div className="text-xs">
                  <p className="text-[#64748B]">{hi ? "फ़ोन" : "Phone"}</p>
                  <p className="font-semibold text-[#075B43]">{profile.phone_number || t.home.phoneFallback}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#13865B] mt-0.5" />
                <div className="text-xs">
                  <p className="text-[#64748B]">{hi ? "ईमेल" : "Email"}</p>
                  <p className="font-semibold text-[#075B43]">{profile.email || t.home.emailFallback}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-2">
              {profile.phone_number && (
                <a href={`tel:${profile.phone_number}`} className="inline-flex items-center gap-1.5 rounded-xl bg-[#075B43] px-4 py-2 text-xs font-semibold text-white">
                  <Phone className="w-3.5 h-3.5" />{t.common.callPharmacy}
                </a>
              )}
              {waLink && (
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-[#13865B] px-4 py-2 text-xs font-semibold text-white">
                  <MessageCircle className="w-3.5 h-3.5" />{t.nav.whatsappBtn}
                </a>
              )}
              {profile.google_maps_directions_url && (
                <a href={profile.google_maps_directions_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E0] px-4 py-2 text-xs font-medium text-[#1F2937]">
                  <Navigation className="w-3.5 h-3.5 text-[#13865B]" />{hi ? "रास्ता देखें" : "Get Directions"}
                </a>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E2EBE6] bg-white p-6">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-[#13865B]" />
              <h2 className="text-sm font-bold text-[#1F2937]">{hi ? "खुलने का समय" : "Opening Hours & Weekly Holiday"}</h2>
            </div>
            <div className="divide-y divide-[#F1F5F3] text-xs">
              {bundle.hours.map((h) => (
                <div key={h.id} className="flex items-center justify-between py-2">
                  <span className="font-medium text-[#1F2937]">{t.days[h.day_label as keyof typeof t.days] || h.day_label}</span>
                  <span className={h.is_closed ? "text-[#991B1B] font-medium" : "text-[#475569]"}>
                    {h.is_closed ? t.home.closed : `${h.open_time || "—"} – ${h.close_time || "—"}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="lg:col-span-6"><ContactFormClient /></div>
      </div>

      <div className="rounded-3xl border border-[#E2EBE6] bg-white overflow-hidden">
        {profile.google_maps_embed_url && profile.google_maps_embed_url.startsWith("https://www.google.com/maps") ? (
          <iframe src={profile.google_maps_embed_url} title="Pharmacy Map" className="w-full h-80 border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        ) : (
          <div className="p-10 text-center bg-[#F4F8F6] text-xs text-[#64748B]">
            {hi ? "Google Maps लिंक एडमिन पैनल से जोड़ें।" : "Add Google Maps embed URL in Admin → Pharmacy Profile."}
          </div>
        )}
      </div>
    </div>
  );
}
