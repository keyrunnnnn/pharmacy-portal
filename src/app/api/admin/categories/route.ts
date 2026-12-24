import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getAllCategoriesAdmin, upsertCategory } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ items: getAllCategoriesAdmin() });
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await req.json();
    if (!body.name || String(body.name).trim().length < 2) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }
    const items = upsertCategory(
      {
        id: body.id || undefined,
        name: String(body.name).trim(),
        name_hi: body.name_hi !== undefined ? String(body.name_hi).trim() : undefined,
        description: body.description !== undefined ? String(body.description).trim() : undefined,
        icon_name: body.icon_name ? String(body.icon_name) : "pill",
        is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
      },
      session
    );
    return NextResponse.json({ categories: items });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save category." },
      { status: 400 }
    );
  }
}
