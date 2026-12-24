import { NextRequest, NextResponse } from "next/server";
import { getPublicMedicineById } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const med = getPublicMedicineById(id);
  if (!med) {
    return NextResponse.json({ error: "Medicine not found" }, { status: 404 });
  }
  return NextResponse.json({ item: med });
}
