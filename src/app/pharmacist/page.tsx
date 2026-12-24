import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { PharmacistView } from "@/components/PublicPagesClient";
import { getAdminSession } from "@/lib/auth";
import { getPharmacyBundle } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Meet Our Registered Pharmacist",
  description: "View our registered pharmacist profile, State Pharmacy Council registration status, and professional overview.",
};

export default async function PharmacistPage() {
  const bundle = getPharmacyBundle();
  const session = await getAdminSession();
  return (
    <PublicShell bundle={bundle}>
      <PharmacistView bundle={bundle} isAdmin={Boolean(session)} />
    </PublicShell>
  );
}
