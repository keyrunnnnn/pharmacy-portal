import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { LicenceView } from "@/components/PublicPagesClient";
import { getAdminSession } from "@/lib/auth";
import { getPharmacyBundle } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pharmacy Registration & Licence Information",
  description: "View retail drug licence information, licensed premises address, and verification status supplied by the pharmacy owner.",
};

export default async function LicencePage() {
  const bundle = getPharmacyBundle();
  const session = await getAdminSession();
  return (
    <PublicShell bundle={bundle}>
      <LicenceView bundle={bundle} isAdmin={Boolean(session)} />
    </PublicShell>
  );
}
