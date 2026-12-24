import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { AboutView } from "@/components/PublicPagesClient";
import { getPharmacyBundle } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Our Pharmacy",
  description: "Learn about our retail pharmacy premises, responsible dispensing standards, and registered pharmacist oversight.",
};

export default function AboutPage() {
  const bundle = getPharmacyBundle();
  return (
    <PublicShell bundle={bundle}>
      <AboutView bundle={bundle} />
    </PublicShell>
  );
}
