import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { purgeExpiredPrescriptions } from "@/lib/db/store";

export async function POST() {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  const result = purgeExpiredPrescriptions(session);
  return NextResponse.json({ success: true, ...result });
}
