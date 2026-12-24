import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { TermsView } from "@/components/LegalAndQrViews";
import { getPharmacyBundle } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  const bundle = getPharmacyBundle();
  return (
    <PublicShell bundle={bundle}>
      <TermsView
        pharmacyName={bundle.profile.pharmacy_name}
        pharmacyNameHi={bundle.profile.pharmacy_name_hi}
      />
    </PublicShell>
  );
}
