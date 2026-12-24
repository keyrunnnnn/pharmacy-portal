import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { AvailabilityStatus, PrescriptionCategory, VerificationStatus } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDateIN(iso: string | null | undefined, includeTime = false): string {
  if (!iso) return "Not updated yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not updated yet";
  if (includeTime) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(d);
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function daysSince(iso: string | null | undefined): number {
  if (!iso) return 9999;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 9999;
  return Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
}

export function isStockStale(iso: string | null | undefined, thresholdDays = 7): boolean {
  return daysSince(iso) > thresholdDays;
}

export function sanitizeWhatsAppNumber(phone: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppLink(phone: string, message: string): string | null {
  const cleaned = sanitizeWhatsAppNumber(phone);
  if (!cleaned) return null;
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function availabilityMeta(status: AvailabilityStatus, locale: "en" | "hi" = "en") {
  const map: Record<
    AvailabilityStatus,
    { label: string; labelHi: string; className: string; dotClass: string }
  > = {
    in_stock: {
      label: "In Stock",
      labelHi: "उपलब्ध है",
      className: "bg-[#DDF4EC] text-[#075B43] border-[#B6E6D4]",
      dotClass: "bg-[#13865B]",
    },
    limited_stock: {
      label: "Limited Stock",
      labelHi: "कम स्टॉक",
      className: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
      dotClass: "bg-[#D97706]",
    },
    out_of_stock: {
      label: "Out of Stock",
      labelHi: "अभी ख़त्म",
      className: "bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]",
      dotClass: "bg-[#DC2626]",
    },
    unconfirmed: {
      label: "Contact to Confirm",
      labelHi: "फ़ोन पर पूछें",
      className: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
      dotClass: "bg-[#64748B]",
    },
  };
  const item = map[status] || map.unconfirmed;
  return {
    ...item,
    text: locale === "hi" ? item.labelHi : item.label,
  };
}

export function prescriptionCategoryMeta(
  cat: PrescriptionCategory,
  locale: "en" | "hi" = "en"
) {
  const map: Record<
    PrescriptionCategory,
    {
      label: string;
      labelHi: string;
      short: string;
      shortHi: string;
      requiresRx: boolean;
      className: string;
    }
  > = {
    otc: {
      label: "OTC / Non-Prescription",
      labelHi: "बिना पर्चे वाली (OTC)",
      short: "OTC",
      shortHi: "OTC",
      requiresRx: false,
      className: "bg-[#DDF4EC] text-[#075B43] border-[#B6E6D4]",
    },
    general_wellness: {
      label: "General Wellness / Care",
      labelHi: "हेल्थ और केयर",
      short: "Wellness",
      shortHi: "केयर",
      requiresRx: false,
      className: "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]",
    },
    rx_schedule_h: {
      label: "Prescription Required (Schedule H)",
      labelHi: "पर्चा ज़रूरी (Schedule H)",
      short: "Rx · Sch H",
      shortHi: "पर्चा · Sch H",
      requiresRx: true,
      className: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
    },
    rx_schedule_h1: {
      label: "Strict Prescription (Schedule H1)",
      labelHi: "सख़्त पर्चा ज़रूरी (Schedule H1)",
      short: "Rx · Sch H1",
      shortHi: "पर्चा · Sch H1",
      requiresRx: true,
      className: "bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]",
    },
    check_with_pharmacist: {
      label: "Confirm Rx Status with Pharmacist",
      labelHi: "फ़ार्मासिस्ट से पूछें",
      short: "Ask Pharmacist",
      shortHi: "फ़ार्मासिस्ट से पूछें",
      requiresRx: true,
      className: "bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]",
    },
  };
  const item = map[cat] || map.check_with_pharmacist;
  return {
    ...item,
    label: locale === "hi" ? item.labelHi : item.label,
    short: locale === "hi" ? item.shortHi : item.short,
  };
}

export function verificationStatusMeta(status: VerificationStatus) {
  const map: Record<VerificationStatus, { label: string; className: string; description: string }> = {
    verified: {
      label: "Owner Verified",
      className: "bg-[#DDF4EC] text-[#075B43] border-[#B6E6D4]",
      description: "Details marked verified by the authorised pharmacy administrator.",
    },
    pending_verification: {
      label: "Pending Verification",
      className: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
      description: "Details submitted and awaiting final verification.",
    },
    pending_owner_details: {
      label: "Awaiting Owner Details",
      className: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
      description: "To be filled by the pharmacy owner in the Admin Dashboard before going live.",
    },
    expired: {
      label: "Renewal Required",
      className: "bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]",
      description: "Validity date has passed. Update with renewed documentation.",
    },
  };
  return map[status] || map.pending_owner_details;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function generateEnquiryCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ENQ-${y}${m}${d}-${rand}`;
}

export function getDisplayPharmacyName(name: string, locale: "en" | "hi" = "en", nameHi?: string): string {
  if (locale === "hi" && nameHi && nameHi.trim()) return nameHi.trim();
  if (name && name.trim()) return name.trim();
  return locale === "hi" ? "आपकी फ़ार्मेसी (नाम अपडेट करें)" : "Neighbourhood Pharmacy";
}

export function formatFullAddress(p: {
  address_line1: string;
  address_line2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
}): string {
  const parts = [p.address_line1, p.address_line2, p.landmark, p.city, p.state]
    .map((s) => (s || "").trim())
    .filter(Boolean);
  const line = parts.join(", ");
  if (p.pincode && p.pincode.trim()) {
    return line ? `${line} - ${p.pincode.trim()}` : p.pincode.trim();
  }
  return line;
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}
