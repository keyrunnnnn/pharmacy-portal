import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { MedicineDetailClient } from "@/components/MedicineDetailClient";
import {
  getPharmacyBundle,
  getPublicMedicineById,
  getRelatedMedicines,
} from "@/lib/db/store";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const med = getPublicMedicineById(id);
  if (!med) return { title: "Medicine Not Found" };
  return {
    title: `${med.name}${med.strength ? ` (${med.strength})` : ""} — Price & Availability`,
    description: `${med.generic_name || med.name} · Indicative price ${formatINR(med.selling_price)} (MRP ${formatINR(med.mrp)}). Check live counter availability before visiting.`,
    openGraph: {
      title: `${med.name} — ${formatINR(med.selling_price)}`,
      description: `${med.composition || med.generic_name || med.name} · ${med.pack_size}`,
      images: med.image_url ? [med.image_url] : undefined,
    },
  };
}

export default async function MedicineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bundle = getPharmacyBundle();
  const medicine = getPublicMedicineById(id);
  if (!medicine) notFound();

  const related = getRelatedMedicines(medicine, 4);

  return (
    <PublicShell bundle={bundle}>
      <MedicineDetailClient
        medicine={medicine}
        related={related}
        whatsappNumber={bundle.profile.whatsapp_number}
        phoneNumber={bundle.profile.phone_number}
        staleThresholdDays={bundle.profile.stale_threshold_days}
      />
    </PublicShell>
  );
}
