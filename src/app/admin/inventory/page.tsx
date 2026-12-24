import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import {
  getImportHistory,
  getInventoryLogs,
  getPharmacyBundle,
  listAdminMedicines,
} from "@/lib/db/store";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const bundle = getPharmacyBundle();
  const stale = listAdminMedicines(false).filter((m) => m.is_stale);

  return (
    <AdminShell user={session}>
      <AdminInventoryClient
        staleMedicines={stale}
        initialLogs={getInventoryLogs(50)}
        initialHistory={getImportHistory(20)}
        lastUpdatedAt={bundle.profile.last_inventory_update_at}
      />
    </AdminShell>
  );
}
