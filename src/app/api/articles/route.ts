import { NextRequest, NextResponse } from "next/server";
import { listPublishedArticles } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") || undefined;
  return NextResponse.json({ items: listPublishedArticles(category) });
}
