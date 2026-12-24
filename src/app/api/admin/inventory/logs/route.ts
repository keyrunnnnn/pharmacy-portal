import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import {
  getActivityLogs,
  getImportHistory,
  getInventoryLogs,
} from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  return NextResponse.json({
    inventoryLogs: getInventoryLogs(100),
    importHistory: getImportHistory(50),
    activityLogs: getActivityLogs(100),
  });
}
