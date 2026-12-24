"use client";

import { useState } from "react";
import { Check, Copy, Download, Printer, QrCode } from "lucide-react";
import { useLanguage } from "./providers/LanguageProvider";

export function QrPosterClient({
  pharmacyName,
  targetUrl,
  address,
  phone,
}: {
  pharmacyName: string;
  targetUrl: string;
  address: string;
  phone: string;
}) {
  const { locale } = useLanguage();
  const hi = locale === "hi";
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<"a4" | "counter">("a4");
  const qrSvgSrc = `/api/qr?format=svg&target=${encodeURIComponent(targetUrl)}`;
  const qrPngDownload = `/api/qr?format=png&target=${encodeURIComponent(targetUrl)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls (hidden on print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2EBE6] bg-white p-4">
        <div className="inline-flex rounded-xl border border-[#DCE7E0] p-1 bg-[#F8FAF9]">
          <button
            type="button"
            onClick={() => setView("a4")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              view === "a4"
                ? "bg-[#075B43] text-white"
                : "text-[#374151] hover:bg-white"
            }`}
          >
            A4 Counter Poster
          </button>
          <button
            type="button"
            onClick={() => setView("counter")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              view === "counter"
                ? "bg-[#075B43] text-white"
                : "text-[#374151] hover:bg-white"
            }`}
          >
            Small Desk Stand
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E0] px-3.5 py-2 text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#13865B]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? (hi ? "लिंक कॉपी हुआ" : "URL Copied") : (hi ? "लिंक कॉपी करें" : "Copy Link")}
          </button>
          <a
            href={qrPngDownload}
            download="pharmacy-medicine-stock-qr.png"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E0] px-3.5 py-2 text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5]"
          >
            <Download className="w-3.5 h-3.5 text-[#13865B]" />
            {hi ? "QR PNG डाउनलोड" : "Download QR PNG"}
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#075B43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#13865B]"
          >
            <Printer className="w-3.5 h-3.5" />
            {hi ? "पोस्टर प्रिंट करें" : "Print Poster"}
          </button>
        </div>
      </div>

      {/* Printable Poster */}
      {view === "a4" ? (
        <div className="print-poster mx-auto max-w-xl rounded-3xl border-2 border-[#075B43] bg-white overflow-hidden shadow-md">
          <div className="bg-[#075B43] px-8 py-7 text-center text-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium mb-3">
              <QrCode className="w-3.5 h-3.5" />
              {pharmacyName}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              CHECK MEDICINE AVAILABILITY ONLINE
            </h2>
            <p className="text-sm text-[#D3ECE2] mt-2">
              Your Trusted Neighbourhood Pharmacy
            </p>
          </div>

          <div className="p-8 text-center space-y-6">
            <div className="inline-block rounded-3xl border-2 border-[#DDF4EC] bg-white p-4 shadow-sm">
              <img
                src={qrSvgSrc}
                alt="QR code to check medicine availability"
                className="h-56 w-56 mx-auto"
              />
            </div>

            <div className="mx-auto max-w-sm rounded-2xl bg-[#F4F8F6] border border-[#DCEAE2] p-5 text-left">
              <p className="text-xs font-bold uppercase tracking-wider text-[#075B43] mb-2">
                Scan the QR code to:
              </p>
              <ul className="space-y-1.5 text-sm text-[#1F2937]">
                <li>• Search medicines by name, brand or salt</li>
                <li>• Check indicative MRP &amp; selling prices</li>
                <li>• Check stock availability before visiting</li>
                <li>• Contact our pharmacy directly</li>
              </ul>
            </div>

            <div className="rounded-xl bg-[#DDF4EC] px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#075B43]">
                Or visit directly on your phone:
              </p>
              <p className="text-sm font-bold text-[#075B43] break-all mt-0.5">
                {targetUrl}
              </p>
            </div>

            <div className="border-t border-[#E2EBE6] pt-4 text-[11.5px] text-[#64748B] space-y-1">
              <p className="font-medium text-[#374151]">
                Please confirm stock availability and current price with the pharmacy counter before visiting. Prescription medicines require valid pharmacist verification.
              </p>
              {(address || phone) && (
                <p className="pt-1">
                  {address} {phone ? `· ${phone}` : ""}
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="print-poster mx-auto max-w-xs rounded-3xl border-2 border-[#075B43] bg-white p-6 text-center shadow-md space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#13865B]">
            {pharmacyName}
          </p>
          <h3 className="text-lg font-extrabold text-[#075B43] leading-snug">
            Scan to Check Medicine Stock
          </h3>
          <div className="inline-block rounded-2xl border border-[#DCEAE2] p-2 bg-white">
            <img
              src={qrSvgSrc}
              alt="Counter desk QR code"
              className="h-44 w-44 mx-auto"
            />
          </div>
          <p className="text-[11px] font-semibold text-[#1F2937] break-all bg-[#F1F8F4] rounded-lg px-2 py-1.5">
            {targetUrl}
          </p>
          <p className="text-[10.5px] text-[#64748B]">
            Confirm stock &amp; price at counter before visiting.
          </p>
        </div>
      )}
    </div>
  );
}
