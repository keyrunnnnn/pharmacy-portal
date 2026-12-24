import { Suspense } from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { MedicinesPortalClient } from "@/components/MedicinesPortalClient";
import { getPharmacyBundle, listPublicMedicines } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Medicine Stock & Indicative Pricing Portal",
  description:
    "Search medicines by name, brand, generic salt, composition, or strength and check current availability and indicative pricing.",
};

export default function MedicinesPage() {
  const bundle = getPharmacyBundle();
  const initial = listPublicMedicines({ page: 1, limit: 12 });

  return (
    <PublicShell bundle={bundle}>
      <Suspense fallback={<div className="p-8 text-center text-sm text-[#64748B]">Loading medicine stock...</div>}>
        <MedicinesPortalClient
          categories={bundle.categories}
          initialItems={initial.items}
          initialTotal={initial.total}
          initialTotalPages={initial.totalPages}
          initialBrands={initial.brands}
          lastUpdatedAt={initial.lastUpdatedAt}
          whatsappNumber={bundle.profile.whatsapp_number}
          staleThresholdDays={initial.staleThresholdDays}
        />
      </Suspense>
    </PublicShell>
  );
}
