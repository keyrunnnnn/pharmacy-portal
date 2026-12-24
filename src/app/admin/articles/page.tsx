import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { listAllArticlesAdmin } from "@/lib/db/store";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminArticlesClient } from "@/components/admin/AdminArticlesClient";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return (
    <AdminShell user={session}>
      <AdminArticlesClient initialItems={listAllArticlesAdmin()} />
    </AdminShell>
  );
}
