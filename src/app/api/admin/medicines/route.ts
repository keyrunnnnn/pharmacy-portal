import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createAdminMedicine, listAdminMedicines } from "@/lib/db/store";
import { medicineCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const includeArchived = req.nextUrl.searchParams.get("includeArchived") === "true";
  return NextResponse.json({ items: listAdminMedicines(includeArchived) });
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await req.json();
    const parsed = medicineCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid medicine details." },
        { status: 400 }
      );
    }
    const created = createAdminMedicine(parsed.data, session);
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to add medicine." },
      { status: 400 }
    );
  }
}
