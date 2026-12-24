import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getPharmacyBundle } from "@/lib/db/store";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminPharmacyClient } from "@/components/admin/AdminPharmacyClient";

export const dynamic = "force-dynamic";

export default async function AdminPharmacyPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const bundle = getPharmacyBundle();
  return (
    <AdminShell user={session}>
      <AdminPharmacyClient initialBundle={bundle} />
    </AdminShell>
  );
}
