import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { ContactView } from "@/components/PublicPagesClient";
import { getPharmacyBundle } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Store Location",
  description: "Pharmacy address, opening hours, phone, WhatsApp contact, and Google Maps directions.",
};

export default function ContactPage() {
  const bundle = getPharmacyBundle();
  return (
    <PublicShell bundle={bundle}>
      <ContactView bundle={bundle} />
    </PublicShell>
  );
}
