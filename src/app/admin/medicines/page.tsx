import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getPharmacyBundle, listAdminMedicines } from "@/lib/db/store";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminMedicinesClient } from "@/components/admin/AdminMedicinesClient";

export const dynamic = "force-dynamic";

export default async function AdminMedicinesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const items = listAdminMedicines(false);
  const bundle = getPharmacyBundle();

  return (
    <AdminShell user={session}>
      <AdminMedicinesClient initialItems={items} categories={bundle.categories} />
    </AdminShell>
  );
}
