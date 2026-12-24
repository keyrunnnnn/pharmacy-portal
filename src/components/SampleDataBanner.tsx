"use client";

import { Info } from "lucide-react";
import { useLanguage } from "./providers/LanguageProvider";

export function SampleDataBanner({ isSample }: { isSample: boolean }) {
  const { t } = useLanguage();
  if (!isSample) return null;

  return (
    <div className="bg-[#FEF3C7] border-b border-[#FDE68A] text-[#92400E] no-print">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <Info className="w-4 h-4 shrink-0" />
        <p className="leading-snug">{t.common.sampleNotice}</p>
      </div>
    </div>
  );
}
