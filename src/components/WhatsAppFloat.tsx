"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/utils";

export function WhatsAppFloat({ whatsappNumber }: { whatsappNumber: string }) {
  const waLink = buildWhatsAppLink(
    whatsappNumber,
    "Hello, I would like to enquire about your pharmacy services."
  );

  if (waLink) {
    return (
      <a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-50 no-print inline-flex items-center gap-2 rounded-full bg-[#13865B] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#075B43]/30 hover:bg-[#075B43] transition-transform hover:-translate-y-0.5"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    );
  }

  return (
    <Link
      href="/enquiry"
      aria-label="Send pharmacy enquiry"
      className="fixed bottom-5 right-5 z-50 no-print inline-flex items-center gap-2 rounded-full bg-[#13865B] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#075B43]/30 hover:bg-[#075B43] transition-transform hover:-translate-y-0.5"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline">Enquire Now</span>
    </Link>
  );
}
