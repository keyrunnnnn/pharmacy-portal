import type { PharmacyBundle } from "@/lib/types";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WhatsAppFloat } from "./WhatsAppFloat";
import { SampleDataBanner } from "./SampleDataBanner";

export function PublicShell({
  bundle,
  children,
}: {
  bundle: PharmacyBundle;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#1F2937]">
      <SiteHeader bundle={bundle} />
      <SampleDataBanner isSample={bundle.profile.is_sample_inventory} />
      <main className="flex-1">{children}</main>
      <SiteFooter bundle={bundle} />
      <WhatsAppFloat whatsappNumber={bundle.profile.whatsapp_number} />
    </div>
  );
}
