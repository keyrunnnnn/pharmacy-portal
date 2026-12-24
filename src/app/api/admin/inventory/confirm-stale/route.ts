import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { bulkConfirmStockToday } from "@/lib/db/store";

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await req.json();
    const ids = Array.isArray(body.medicine_ids)
      ? body.medicine_ids.map((x: unknown) => String(x)).filter(Boolean)
      : [];
    if (ids.length === 0) {
      return NextResponse.json(
        { error: "Select at least one medicine to confirm." },
        { status: 400 }
      );
    }
    const result = bulkConfirmStockToday(ids, session);
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to confirm stock." },
      { status: 400 }
    );
  }
}
