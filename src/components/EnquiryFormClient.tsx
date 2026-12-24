"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  FileText,
  FileUp,
  Lock,
  MessageCircle,
  ShieldAlert,
  X,
} from "lucide-react";
import { buildWhatsAppLink } from "@/lib/utils";
import { useLanguage } from "./providers/LanguageProvider";

export function EnquiryFormClient({
  whatsappNumber,
}: {
  whatsappNumber: string;
}) {
  const { locale } = useLanguage();
  const hi = locale === "hi";
  const searchParams = useSearchParams();
  const initialMed = searchParams.get("medicine") || "";
  const initialId = searchParams.get("id") || "";

  const [customerName, setCustomerName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [medicineName, setMedicineName] = useState(initialMed);
  const [enquiryType, setEnquiryType] = useState<"prescription" | "medicine" | "general">(
    initialMed ? "medicine" : "prescription"
  );
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    if (file && file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [file]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    enquiry_code: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append("enquiry_type", file ? "prescription" : enquiryType);
      form.append("customer_name", customerName);
      form.append("mobile_number", mobileNumber);
      form.append("medicine_name", medicineName);
      if (initialId) form.append("medicine_id", initialId);
      form.append("message", message);
      form.append("website", honeypot);
      form.append("consent_given", String(consent));
      if (file) form.append("prescription", file);

      const res = await fetch("/api/enquiries", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit your enquiry.");
      }
      setResult({
        enquiry_code: data.enquiry_code,
        message: data.message,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    const waLink = buildWhatsAppLink(
      whatsappNumber,
      `Hello, I have submitted a prescription enquiry (Ref: ${result.enquiry_code}). Please assist me.`
    );
    return (
      <div className="rounded-3xl border border-[#B6E6D4] bg-white p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF4EC] text-[#075B43]">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-[#1F2937]">
          Enquiry Received
        </h2>
        <div className="inline-block rounded-xl bg-[#F1F8F4] border border-[#CFE6DB] px-5 py-2.5">
          <p className="text-[11px] text-[#4B6B5E] uppercase tracking-wider font-semibold">
            Reference Enquiry ID
          </p>
          <p className="text-xl font-bold text-[#075B43] font-mono">
            {result.enquiry_code}
          </p>
        </div>
        <p className="text-sm text-[#475569] max-w-lg mx-auto leading-relaxed">
          {result.message}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {waLink && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#13865B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075B43]"
            >
              <MessageCircle className="w-4 h-4" />
              Follow Up on WhatsApp
            </a>
          )}
          <Link
            href="/medicines"
            className="rounded-xl border border-[#DCE7E0] px-5 py-2.5 text-sm font-medium text-[#1F2937] hover:bg-[#F3F8F5]"
          >
            Back to Medicine Stock
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#E2EBE6] bg-white p-6 sm:p-8 space-y-5 shadow-xs"
    >
      {error && (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3.5 text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
            Customer Name *
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="10-digit Indian mobile number"
            className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
            Enquiry Type
          </label>
          <select
            value={enquiryType}
            onChange={(e) =>
              setEnquiryType(e.target.value as "prescription" | "medicine" | "general")
            }
            className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
          >
            <option value="prescription">Prescription Verification Enquiry</option>
            <option value="medicine">Medicine Availability &amp; Price</option>
            <option value="general">General Pharmacy Enquiry</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
            Medicine Name (optional)
          </label>
          <input
            type="text"
            value={medicineName}
            onChange={(e) => setMedicineName(e.target.value)}
            placeholder="e.g., Glycomet 500 SR"
            className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Hidden anti-spam honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {/* Private Prescription Upload with Thumbnail Preview */}
      <div>
        <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
          {hi
            ? "डॉक्टर का पर्चा अपलोड करें (फ़ोटो या PDF, अधिकतम 10 MB)"
            : "Upload Prescription (Image or PDF, max 10 MB)"}
        </label>
        {!file ? (
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBE0D5] bg-[#F6FAF8] p-6 text-center cursor-pointer hover:border-[#13865B] transition-colors">
            <FileUp className="w-7 h-7 text-[#13865B] mb-2" />
            <span className="text-sm font-medium text-[#1F2937]">
              {hi
                ? "पर्चे की फ़ोटो या PDF चुनने के लिए टैप करें"
                : "Tap to select prescription image or PDF"}
            </span>
            <span className="text-[11px] text-[#64748B] mt-1">
              {hi
                ? "JPG, PNG, WebP या PDF · सिर्फ़ अधिकृत स्टाफ को दिखेगा"
                : "JPG, PNG, WebP, or PDF · Stored privately for authorised pharmacy staff only"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="sr-only"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#B6E6D4] bg-[#F1F8F4] p-3.5">
            <div className="flex items-center gap-3 min-w-0">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Selected prescription preview"
                  className="h-14 w-14 rounded-xl object-cover border border-[#CBE4D8] shrink-0"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white border border-[#CBE4D8] text-[#075B43] shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1F2937] truncate">
                  {file.name}
                </p>
                <p className="text-[11px] text-[#4B6B5E]">
                  {Math.round(file.size / 1024)} KB · {hi ? "अपलोड के लिए तैयार" : "Ready to upload securely"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFile(null)}
              aria-label="Remove file"
              className="rounded-lg border border-[#CBE4D8] bg-white p-1.5 text-[#991B1B] hover:bg-[#FEE2E2] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
          Additional Message
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Mention preferred pickup timing, quantity to confirm, or any note for the pharmacist..."
          className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
        />
      </div>

      {/* Privacy & Compliance Notice */}
      <div className="rounded-2xl border border-[#D5E7DE] bg-[#F1F8F4] p-4 space-y-2 text-xs text-[#374151]">
        <div className="flex items-start gap-2">
          <Lock className="w-4 h-4 text-[#075B43] shrink-0 mt-0.5" />
          <p>
            <strong>Privacy &amp; Retention:</strong> Uploaded prescriptions are stored in private non-public storage accessible only to authorised pharmacy staff and are scheduled for retention review after 90 days (aligned with DPDP Act 2023 principles).
          </p>
        </div>
        <div className="flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-[#92400E] shrink-0 mt-0.5" />
          <p>
            Submitting a prescription enquiry does <strong>not</strong> constitute medicine approval, order confirmation, sale, or dispensing. All dispensing requires verification by a registered pharmacist.
          </p>
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#374151] cursor-pointer">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#13865B] focus:ring-[#13865B]"
        />
        <span>
          I consent to the pharmacy processing my contact details and uploaded document solely to respond to this enquiry, as described in the{" "}
          <Link href="/privacy-policy" className="text-[#13865B] font-semibold underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-[#075B43] px-6 py-3 text-sm font-semibold text-white hover:bg-[#13865B] disabled:opacity-60 transition-colors"
      >
        {submitting ? "Submitting securely..." : "Submit Secure Enquiry"}
      </button>
    </form>
  );
}
