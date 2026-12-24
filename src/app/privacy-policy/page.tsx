import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { PrivacyPolicyView } from "@/components/LegalAndQrViews";
import { getPharmacyBundle } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  const bundle = getPharmacyBundle();
  return (
    <PublicShell bundle={bundle}>
      <PrivacyPolicyView
        pharmacyName={bundle.profile.pharmacy_name}
        pharmacyNameHi={bundle.profile.pharmacy_name_hi}
      />
    </PublicShell>
  );
}
