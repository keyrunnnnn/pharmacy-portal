"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { useLanguage } from "./providers/LanguageProvider";

export function ContactFormClient() {
  const { locale } = useLanguage();
  const hi = locale === "hi";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refCode, setRefCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiry_type: "general",
          customer_name: name,
          mobile_number: phone,
          message,
          website: honeypot,
          consent_given: consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message.");
      setRefCode(data.enquiry_code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  if (refCode) {
    return (
      <div className="rounded-3xl border border-[#B6E6D4] bg-white p-8 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-[#13865B] mx-auto" />
        <h3 className="text-xl font-bold text-[#1F2937]">Message Sent</h3>
        <p className="text-sm text-[#475569]">
          Reference ID: <strong className="font-mono text-[#075B43]">{refCode}</strong>
        </p>
        <p className="text-xs text-[#64748B]">
          Our pharmacy staff will review your message and respond on your contact number.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#E2EBE6] bg-white p-6 sm:p-8 space-y-4"
    >
      <h2 className="text-xl font-bold text-[#1F2937]">
        {hi ? "मैसेज भेजें" : "Send a Message"}
      </h2>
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
      {error && (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3 text-xs text-[#991B1B]">
          {error}
        </div>
      )}
      <div>
        <label className="block text-xs font-semibold text-[#1F2937] mb-1">
          Full Name *
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-[#1F2937] mb-1">
          Phone Number *
        </label>
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-[#1F2937] mb-1">
          Message *
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
        />
      </div>
      <label className="flex items-start gap-2 text-xs text-[#475569] cursor-pointer">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 rounded border-[#CBD5E1] text-[#13865B]"
        />
        <span>I agree to be contacted regarding this pharmacy enquiry.</span>
      </label>
      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#075B43] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#13865B] disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        {loading ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
