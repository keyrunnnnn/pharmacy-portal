"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  FileUp,
  Info,
  MessageCircle,
  Phone,
  ShieldAlert,
  Thermometer,
} from "lucide-react";
import type { PublicMedicineView } from "@/lib/types";
import {
  availabilityMeta,
  buildWhatsAppLink,
  formatDateIN,
  formatINR,
  prescriptionCategoryMeta,
} from "@/lib/utils";
import { DosageFormVisual } from "./CategoryIcon";
import { MedicineCard } from "./MedicineCard";
import { useLanguage } from "./providers/LanguageProvider";

export function MedicineDetailClient({
  medicine,
  related,
  whatsappNumber,
  phoneNumber,
  staleThresholdDays,
}: {
  medicine: PublicMedicineView;
  related: PublicMedicineView[];
  whatsappNumber: string;
  phoneNumber: string;
  staleThresholdDays: number;
}) {
  const { locale, t } = useLanguage();
  const hi = locale === "hi";
  const avail = availabilityMeta(medicine.availability, locale);
  const rx = prescriptionCategoryMeta(medicine.prescription_category, locale);
  const waLink = buildWhatsAppLink(
    whatsappNumber,
    hi
      ? `नमस्ते, मैं ${medicine.name}${medicine.strength ? ` (${medicine.strength})` : ""} की उपलब्धता और सही दाम जानना चाहता/चाहती हूँ।`
      : `Hello, I want to check the availability and current price of ${medicine.name}${medicine.strength ? ` (${medicine.strength})` : ""}.`
  );
  const showDiscount =
    medicine.mrp > medicine.selling_price && medicine.selling_price > 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <div>
        <Link
          href="/medicines"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#075B43] hover:underline mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {hi ? "सभी दवाइयों की लिस्ट पर वापस जाएँ" : "Back to Medicine Stock"}
        </Link>

        <div className="rounded-3xl border border-[#E2EBE6] bg-white overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Image / Visual */}
            <div className="md:col-span-5 bg-[#F4F8F6] border-b md:border-b-0 md:border-r border-[#E2EBE6] p-8 flex flex-col items-center justify-center">
              {medicine.image_url ? (
                <img
                  src={medicine.image_url}
                  alt={medicine.name}
                  className="max-h-72 w-full rounded-2xl object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-white border border-[#DCEAE2] shadow-xs">
                    <DosageFormVisual
                      form={medicine.dosage_form}
                      className="w-12 h-12 text-[#13865B]"
                    />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#4B6B5E]">
                    {medicine.dosage_form || "Medicine Pack"}
                  </span>
                </div>
              )}
              <span className="text-[11px] text-[#64748B] mt-3">
                ID: {medicine.medicine_code}
              </span>
            </div>

            {/* Details */}
            <div className="md:col-span-7 p-6 sm:p-8 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${avail.className}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${avail.dotClass}`} />
                    {avail.text}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${rx.className}`}
                  >
                    {rx.requiresRx && <ShieldAlert className="w-3.5 h-3.5" />}
                    {rx.label}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2937]">
                  {medicine.name}
                </h1>
                <p className="text-sm text-[#64748B] mt-1">
                  {medicine.brand_name && (
                    <span className="font-medium text-[#374151]">
                      {medicine.brand_name}
                    </span>
                  )}
                  {medicine.manufacturer ? ` · ${medicine.manufacturer}` : ""}
                </p>
              </div>

              {/* Pricing Card */}
              <div className="rounded-2xl border border-[#DCEAE2] bg-[#F8FAF9] p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">
                    {hi ? "अनुमानित बिक्री मूल्य" : "Indicative Selling Price"}
                  </p>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <span className="text-3xl font-bold text-[#075B43]">
                      {formatINR(medicine.selling_price)}
                    </span>
                    {showDiscount ? (
                      <>
                        <span className="text-sm text-[#64748B] line-through">
                          MRP {formatINR(medicine.mrp)}
                        </span>
                        <span className="rounded-full bg-[#DDF4EC] px-2 py-0.5 text-[11px] font-semibold text-[#075B43]">
                          {Math.round(medicine.discount_percent)}% {t.common.offMrp}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-[#64748B]">
                        (MRP {formatINR(medicine.mrp)})
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#374151]">
                    <Clock className="w-3.5 h-3.5 text-[#13865B]" />
                    {t.common.updated}
                  </span>
                  <p className="mt-0.5">
                    {formatDateIN(medicine.last_stock_updated_at, true)}
                  </p>
                </div>
              </div>

              {medicine.is_stale && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FEF3C7] p-3 text-xs text-[#92400E]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {hi
                      ? `यह स्टॉक ${staleThresholdDays} दिन से ज़्यादा से अपडेट नहीं हुआ है — कृपया आने से पहले दुकान पर पुष्टि कर लें।`
                      : `This record has not been updated in over ${staleThresholdDays} days. Please confirm current stock and price with the pharmacy before visiting.`}
                  </span>
                </div>
              )}

              {rx.requiresRx && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#78350F] leading-relaxed">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
                  <span>
                    {hi ? (
                      <>
                        <strong>पर्चा और फ़ार्मासिस्ट जाँच ज़रूरी:</strong> यह दवाई बिना डॉक्टर के पर्चे ऑनलाइन ऑर्डर या सीधे नहीं दी जा सकती। काउंटर पर वैध पर्चा दिखाना आवश्यक है।
                      </>
                    ) : (
                      <>
                        <strong>Prescription &amp; Pharmacist Verification Notice:</strong>{" "}
                        Unrestricted online purchase or automated dispensing is not enabled for this medicine. A valid doctor&apos;s prescription and registered pharmacist verification may be required at the pharmacy counter.
                      </>
                    )}
                  </span>
                </div>
              )}

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-[#EEF3F0] p-3">
                  <dt className="text-[#64748B]">{hi ? "जेनेरिक नाम" : "Generic Name"}</dt>
                  <dd className="font-semibold text-[#1F2937] mt-0.5">
                    {medicine.generic_name || "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#EEF3F0] p-3">
                  <dt className="text-[#64748B]">{hi ? "पावर / स्ट्रेंथ" : "Strength"}</dt>
                  <dd className="font-semibold text-[#1F2937] mt-0.5">
                    {medicine.strength || "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#EEF3F0] p-3">
                  <dt className="text-[#64748B]">{hi ? "पैक साइज़" : "Pack Size"}</dt>
                  <dd className="font-semibold text-[#1F2937] mt-0.5">
                    {medicine.pack_size || "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#EEF3F0] p-3">
                  <dt className="text-[#64748B]">{hi ? "कैटेगरी" : "Category"}</dt>
                  <dd className="font-semibold text-[#1F2937] mt-0.5">
                    {hi && medicine.category_name_hi
                      ? medicine.category_name_hi
                      : medicine.category_name}
                  </dd>
                </div>
                <div className="sm:col-span-2 rounded-xl border border-[#EEF3F0] p-3">
                  <dt className="text-[#64748B]">{hi ? "कंपोज़िशन / सॉल्ट" : "Composition"}</dt>
                  <dd className="font-medium text-[#1F2937] mt-0.5">
                    {medicine.composition ||
                      (hi ? "स्ट्रिप पर जाँचें या फ़ार्मासिस्ट से पूछें।" : "Confirm composition details on strip or with pharmacist.")}
                  </dd>
                </div>
                {medicine.storage_instructions && (
                  <div className="sm:col-span-2 rounded-xl border border-[#EEF3F0] bg-[#F8FAF9] p-3 flex items-start gap-2">
                    <Thermometer className="w-4 h-4 text-[#13865B] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-[#64748B]">{hi ? "कैसे रखें (स्टोरेज)" : "Storage Instructions"}</dt>
                      <dd className="text-[#1F2937] mt-0.5">
                        {medicine.storage_instructions}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link
                  href={`/enquiry?medicine=${encodeURIComponent(medicine.name)}&id=${medicine.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#075B43] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#13865B] transition-colors"
                >
                  <FileUp className="w-4 h-4" />
                  {hi ? "उपलब्धता पूछें / पर्चा भेजें" : "Check Availability / Upload Rx"}
                </Link>

                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#13865B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075B43] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t.common.whatsappEnquiry}
                  </a>
                )}

                {phoneNumber && (
                  <a
                    href={`tel:${phoneNumber}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7E0] px-4 py-2.5 text-sm font-medium text-[#1F2937] hover:bg-[#F3F8F5]"
                  >
                    <Phone className="w-4 h-4 text-[#13865B]" />
                    {t.common.callPharmacy}
                  </a>
                )}
              </div>

              <div className="flex items-start gap-2 text-[11px] text-[#64748B] pt-2 border-t border-[#F1F5F3]">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <p>
                  {hi
                    ? "यह जानकारी केवल सुविधा के लिए है। अपने आप दवाई न लें — हमेशा डॉक्टर या फ़ार्मासिस्ट से सलाह लें।"
                    : "This listing is informational only and does not provide self-medication recommendations or replace professional medical advice from a qualified doctor or registered pharmacist."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related / Alternative Category Items */}
      {related.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#1F2937]">
              {hi
                ? "इस कैटेगरी की अन्य दवाइयाँ"
                : "Other Medicines in This Category"}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {hi
                ? "कोई भी विकल्प लेने से पहले अपने डॉक्टर या फ़ार्मासिस्ट से ज़रूर पूछें।"
                : "Always confirm any substitute or alternative with your doctor or registered pharmacist."}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((item) => (
              <MedicineCard
                key={item.id}
                medicine={item}
                whatsappNumber={whatsappNumber}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
