import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { QrAccessView } from "@/components/LegalAndQrViews";
import { getPharmacyBundle } from "@/lib/db/store";
import { formatFullAddress, getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "QR Code & Physical Counter Access",
  description: "Download or print the pharmacy counter QR code poster for quick mobile access to the live medicine stock portal.",
};

export default function QrAccessPage() {
  const bundle = getPharmacyBundle();
  const targetUrl = `${getSiteUrl()}/medicines`;
  return (
    <PublicShell bundle={bundle}>
      <QrAccessView
        pharmacyName={bundle.profile.pharmacy_name}
        pharmacyNameHi={bundle.profile.pharmacy_name_hi}
        targetUrl={targetUrl}
        address={formatFullAddress(bundle.profile)}
        phone={bundle.profile.phone_number}
      />
    </PublicShell>
  );
}
