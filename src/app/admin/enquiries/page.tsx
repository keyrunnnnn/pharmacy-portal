import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { listAdminEnquiries } from "@/lib/db/store";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminEnquiriesClient } from "@/components/admin/AdminEnquiriesClient";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  return (
    <AdminShell user={session}>
      <AdminEnquiriesClient initialItems={listAdminEnquiries()} />
    </AdminShell>
  );
}
