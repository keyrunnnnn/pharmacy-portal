import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import {
  getActivityLogs,
  getDashboardMetrics,
  getImportHistory,
  getInventoryLogs,
  listAdminMedicines,
} from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const metrics = getDashboardMetrics();
  const staleMedicines = listAdminMedicines(false).filter((m) => m.is_stale);
  const recentActivity = getActivityLogs(15);
  const recentInventoryLogs = getInventoryLogs(15);
  const recentImports = getImportHistory(5);

  return NextResponse.json({
    metrics,
    staleMedicines,
    recentActivity,
    recentInventoryLogs,
    recentImports,
  });
}
