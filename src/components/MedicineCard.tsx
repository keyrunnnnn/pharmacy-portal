"use client";

import Link from "next/link";
import { AlertTriangle, Clock, MessageCircle, ShieldAlert } from "lucide-react";
import type { PublicMedicineView } from "@/lib/types";
import {
  availabilityMeta,
  buildWhatsAppLink,
  formatDateIN,
  formatINR,
  prescriptionCategoryMeta,
} from "@/lib/utils";
import { useLanguage } from "./providers/LanguageProvider";
import { DosageFormVisual } from "./CategoryIcon";

interface MedicineCardProps {
  medicine: PublicMedicineView;
  whatsappNumber?: string;
  layout?: "grid" | "list";
}

export function MedicineCard({
  medicine,
  whatsappNumber = "",
  layout = "grid",
}: MedicineCardProps) {
  const { locale, t } = useLanguage();
  const avail = availabilityMeta(medicine.availability, locale);
  const rx = prescriptionCategoryMeta(medicine.prescription_category, locale);
  const waLink = buildWhatsAppLink(
    whatsappNumber,
    `Hello, I want to check the availability and current price of ${medicine.name}${medicine.strength ? ` (${medicine.strength})` : ""}.`
  );
  const showDiscount =
    medicine.mrp > medicine.selling_price && medicine.selling_price > 0;

  if (layout === "list") {
    return (
      <div className="group flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#E2EBE6] bg-white p-4 transition-all hover:border-[#13865B]/40 hover:shadow-sm">
        <Link
          href={`/medicines/${medicine.id}`}
          className="flex h-24 w-full sm:w-28 shrink-0 items-center justify-center rounded-xl bg-[#F4F8F6] border border-[#E6EFEA]"
        >
          {medicine.image_url ? (
            <img
              src={medicine.image_url}
              alt={medicine.name}
              className="h-full w-full rounded-xl object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-[#13865B]">
              <DosageFormVisual form={medicine.dosage_form} className="w-8 h-8" />
              <span className="text-[10px] font-medium uppercase tracking-wide text-[#4E6B5E]">
                {medicine.dosage_form || "Pack"}
              </span>
            </div>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${avail.className}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${avail.dotClass}`} />
                {avail.text}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${rx.className}`}
              >
                {rx.requiresRx && <ShieldAlert className="w-3 h-3" />}
                {rx.short}
              </span>
              {medicine.is_stale && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-medium text-[#92400E]">
                  <AlertTriangle className="w-3 h-3" />
                  &gt;7d old
                </span>
              )}
            </div>
            <Link href={`/medicines/${medicine.id}`}>
              <h3 className="text-base font-semibold text-[#1F2937] group-hover:text-[#075B43] truncate">
                {medicine.name}
              </h3>
            </Link>
            <p className="text-xs text-[#64748B] mt-0.5 truncate">
              {medicine.brand_name && <span className="font-medium text-[#374151]">{medicine.brand_name}</span>}
              {medicine.strength ? ` · ${medicine.strength}` : ""}
              {medicine.pack_size ? ` · ${medicine.pack_size}` : ""}
            </p>
            {medicine.composition && (
              <p className="text-xs text-[#64748B] mt-1 line-clamp-1">
                {medicine.composition}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-2.5 border-t border-[#F1F5F3]">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#075B43]">
                {formatINR(medicine.selling_price)}
              </span>
              {showDiscount && (
                <span className="text-xs text-[#64748B] line-through">
                  {t.common.mrp} {formatINR(medicine.mrp)}
                </span>
              )}
              <span className="text-[11px] text-[#64748B] inline-flex items-center gap-1 ml-2">
                <Clock className="w-3 h-3" />
                {formatDateIN(medicine.last_stock_updated_at)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/medicines/${medicine.id}`}
                className="rounded-lg border border-[#D4E2DA] px-3 py-1.5 text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5] transition-colors"
              >
                {t.common.viewDetails}
              </Link>
              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#13865B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#075B43] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  {t.common.whatsappEnquiry}
                </a>
              ) : (
                <Link
                  href={`/enquiry?medicine=${encodeURIComponent(medicine.name)}&id=${medicine.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#13865B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#075B43] transition-colors"
                >
                  {t.common.checkAvailability}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex h-full flex-col rounded-2xl border border-[#E2EBE6] bg-white p-4 transition-all hover:border-[#13865B]/45 hover:shadow-md hover:shadow-[#075B43]/5">
      {/* Image / Neutral Pack Visual */}
      <Link
        href={`/medicines/${medicine.id}`}
        className="relative flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-[#F4F8F6] border border-[#EBF2EE] overflow-hidden mb-3.5"
      >
        {medicine.image_url ? (
          <img
            src={medicine.image_url}
            alt={medicine.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-[#13865B]">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-[#DCEAE2] shadow-xs">
              <DosageFormVisual form={medicine.dosage_form} className="w-7 h-7" />
            </div>
            <span className="text-[11px] font-medium text-[#4B6B5E] tracking-wide">
              {medicine.dosage_form || "Medicine"}
            </span>
          </div>
        )}

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium backdrop-blur-xs ${rx.className}`}
          >
            {rx.requiresRx && <ShieldAlert className="w-3 h-3" />}
            {rx.short}
          </span>
        </div>

        {showDiscount && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-[#075B43] px-2 py-0.5 text-[10px] font-semibold text-white">
            {Math.round(medicine.discount_percent)}% {t.common.offMrp}
          </span>
        )}
      </Link>

      {/* Availability Status */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${avail.className}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${avail.dotClass}`} />
          {avail.text}
        </span>
        {medicine.is_stale && (
          <span
            title={t.common.staleWarning}
            className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 text-[10px] font-medium text-[#92400E]"
          >
            <AlertTriangle className="w-3 h-3" />
            {t.common.confirmBadge}
          </span>
        )}
      </div>

      {/* Info */}
      <Link href={`/medicines/${medicine.id}`} className="block">
        <h3 className="text-[15px] font-semibold text-[#1F2937] leading-snug group-hover:text-[#075B43] line-clamp-2 min-h-[2.6rem]">
          {medicine.name}
        </h3>
      </Link>
      <p className="text-xs text-[#64748B] mt-1 line-clamp-1">
        {medicine.brand_name}
        {medicine.strength ? ` · ${medicine.strength}` : ""}
      </p>
      <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-1">
        {medicine.pack_size || medicine.category_name}
      </p>

      {/* Pricing & CTA */}
      <div className="mt-auto pt-3 border-t border-[#F1F5F3] mt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <div className="min-w-0">
            <span className="text-lg font-bold text-[#075B43]">
              {formatINR(medicine.selling_price)}
            </span>
            {showDiscount ? (
              <span className="ml-1.5 text-xs text-[#64748B] line-through">
                {formatINR(medicine.mrp)}
              </span>
            ) : (
              <span className="ml-1.5 text-[11px] text-[#64748B]">{t.common.mrp}</span>
            )}
          </div>
          <span className="text-[10px] text-[#64748B] inline-flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3" />
            {formatDateIN(medicine.last_stock_updated_at)}
          </span>
        </div>

        {(medicine.availability === "out_of_stock" ||
          medicine.availability === "unconfirmed") && (
          <p className="mt-1.5 text-[11px] text-[#92400E] leading-tight">
            {t.common.contactToConfirm}
          </p>
        )}

        <div className="mt-3 flex gap-2">
          <Link
            href={`/medicines/${medicine.id}`}
            className="flex-1 rounded-xl border border-[#DCE7E0] py-2 text-center text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5] transition-colors"
          >
            {t.common.viewDetails}
          </Link>
          {waLink ? (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              title={t.common.whatsappEnquiry}
              className="flex items-center justify-center rounded-xl bg-[#13865B] px-3 py-2 text-xs font-medium text-white hover:bg-[#075B43] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          ) : (
            <Link
              href={`/enquiry?medicine=${encodeURIComponent(medicine.name)}&id=${medicine.id}`}
              title={t.common.checkAvailability}
              className="flex items-center justify-center rounded-xl bg-[#13865B] px-3 py-2 text-xs font-medium text-white hover:bg-[#075B43] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
