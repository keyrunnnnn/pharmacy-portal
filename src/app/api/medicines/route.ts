import { NextRequest, NextResponse } from "next/server";
import { listPublicMedicines } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const sortParam = sp.get("sort");
    const allowedSort = [
      "name_asc",
      "name_desc",
      "price_asc",
      "price_desc",
      "updated_desc",
    ] as const;
    const sort = allowedSort.includes(sortParam as (typeof allowedSort)[number])
      ? (sortParam as (typeof allowedSort)[number])
      : "name_asc";

    const pageParam = Number(sp.get("page") || "1");
    const limitParam = Number(sp.get("limit") || "0");

    const data = listPublicMedicines({
      q: sp.get("q") || undefined,
      category: sp.get("category") || undefined,
      brand: sp.get("brand") || undefined,
      availability: sp.get("availability") || undefined,
      type: sp.get("type") || undefined,
      featured: sp.get("featured") === "true",
      sort,
      page: Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1,
      limit: Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : undefined,
    });

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch medicines" },
      { status: 500 }
    );
  }
}
