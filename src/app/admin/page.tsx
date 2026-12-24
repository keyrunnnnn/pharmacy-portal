import { redirect } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FileWarning,
  Inbox,
  Package,
  XCircle,
} from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import {
  getActivityLogs,
  getDashboardMetrics,
  listAdminMedicines,
} from "@/lib/db/store";
import { formatDateIN } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { CategoryIcon } from "@/components/CategoryIcon";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const metrics = getDashboardMetrics();
  const staleMedicines = listAdminMedicines(false).filter((m) => m.is_stale);
  const recentActivity = getActivityLogs(8);

  return (
    <AdminShell user={session}>
      <div className="space-y-6">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1F2937]">
              Dashboard Overview
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Monitor medicine inventory, stale weekly updates, and customer prescription enquiries.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/inventory"
              className="rounded-xl border border-[#DCE7E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F2937] hover:bg-[#F3F8F5]"
            >
              Bulk CSV/Excel Import
            </Link>
            <Link
              href="/admin/medicines"
              className="rounded-xl bg-[#075B43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#13865B]"
            >
              + Add / Edit Medicines
            </Link>
          </div>
        </div>

        {/* Stale Inventory Weekly Alert */}
        {staleMedicines.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#FDE68A] bg-[#FEF3C7] p-4 text-xs text-[#92400E]">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  Weekly Stock Update Reminder: {staleMedicines.length} medicine(s) not updated in over 7 days
                </p>
                <p className="mt-0.5">
                  Items: {staleMedicines.slice(0, 4).map((m) => m.name).join(", ")}
                  {staleMedicines.length > 4 ? ` +${staleMedicines.length - 4} more` : ""}
                </p>
              </div>
            </div>
            <Link
              href="/admin/inventory"
              className="rounded-lg bg-[#92400E] px-3 py-1.5 text-xs font-semibold text-white shrink-0 text-center"
            >
              Review Stale Stock
            </Link>
          </div>
        )}

        {/* Primary KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1F8F4] text-[#075B43]">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Total Medicines</p>
              <p className="text-2xl font-bold text-[#1F2937]">
                {metrics.total_medicines}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF4EC] text-[#075B43]">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#64748B]">In Stock</p>
              <p className="text-2xl font-bold text-[#075B43]">
                {metrics.in_stock}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Limited Stock</p>
              <p className="text-2xl font-bold text-[#92400E]">
                {metrics.limited_stock}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#B91C1C]">
              <XCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Out of Stock</p>
              <p className="text-2xl font-bold text-[#991B1B]">
                {metrics.out_of_stock}
              </p>
            </div>
          </div>
        </div>

        {/* Secondary KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#64748B]">Inventory Last Updated</p>
              <p className="text-sm font-bold text-[#1F2937] mt-1">
                {formatDateIN(metrics.last_inventory_update_at, true)}
              </p>
            </div>
            <CalendarClock className="w-5 h-5 text-[#13865B]" />
          </div>

          <Link
            href="/admin/enquiries"
            className="rounded-2xl border border-[#E2EBE6] bg-white p-5 flex items-center justify-between hover:border-[#13865B]/50"
          >
            <div>
              <p className="text-xs text-[#64748B]">Pending Enquiries / Rx Reviews</p>
              <p className="text-sm font-bold text-[#1F2937] mt-1">
                {metrics.pending_enquiries} enquiry ({metrics.pending_prescriptions} Rx)
              </p>
            </div>
            <Inbox className="w-5 h-5 text-[#13865B]" />
          </Link>

          <Link
            href="/admin/medicines"
            className="rounded-2xl border border-[#E2EBE6] bg-white p-5 flex items-center justify-between hover:border-[#13865B]/50"
          >
            <div>
              <p className="text-xs text-[#64748B]">Expiring Within 60 Days</p>
              <p className="text-sm font-bold text-[#92400E] mt-1">
                {metrics.expiring_soon_count} batch(es)
              </p>
            </div>
            <FileWarning className="w-5 h-5 text-[#D97706]" />
          </Link>
        </div>

        {/* Category Breakdown Cards (inspired by admin dashboard reference) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#1F2937]">
              Stock by Category
            </h2>
            <Link
              href="/admin/medicines"
              className="text-xs font-semibold text-[#13865B] inline-flex items-center gap-1 hover:underline"
            >
              Manage all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {metrics.category_breakdown.slice(0, 10).map((cat, idx) => {
              const highlight = idx === 0;
              return (
                <div
                  key={cat.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between ${
                    highlight
                      ? "bg-[#075B43] border-[#075B43] text-white"
                      : "bg-white border-[#E2EBE6] text-[#1F2937]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        highlight ? "text-[#DDF4EC]" : "text-[#475569]"
                      }`}
                    >
                      {cat.name}
                    </span>
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        highlight
                          ? "bg-[#DDF4EC] text-[#075B43]"
                          : "bg-[#F1F8F4] text-[#13865B]"
                      }`}
                    >
                      <CategoryIcon name={cat.icon_name} className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-2xl font-bold">{cat.count}</p>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        highlight ? "text-[#BFE7D7]" : "text-[#64748B]"
                      }`}
                    >
                      {cat.in_stock} in stock
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Admin Activity */}
        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#1F2937]">
              Recent Admin Activity Logs
            </h2>
            <Link
              href="/admin/inventory"
              className="text-xs font-medium text-[#13865B] hover:underline"
            >
              View full audit logs
            </Link>
          </div>
          <div className="divide-y divide-[#F1F5F3]">
            {recentActivity.length === 0 ? (
              <p className="text-xs text-[#64748B] py-4">No activity recorded yet.</p>
            ) : (
              recentActivity.map((act) => (
                <div
                  key={act.id}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <div>
                    <span className="font-medium text-[#1F2937]">{act.summary}</span>
                    <span className="ml-2 text-[#64748B]">by {act.admin_email}</span>
                  </div>
                  <span className="text-[#64748B] shrink-0">
                    {formatDateIN(act.created_at, true)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
