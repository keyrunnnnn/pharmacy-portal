import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import {
  deleteHealthArticle,
  listAllArticlesAdmin,
  upsertHealthArticle,
} from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ items: listAllArticlesAdmin() });
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await req.json();
    if (!body.title || String(body.title).trim().length < 4) {
      return NextResponse.json({ error: "Article title is required." }, { status: 400 });
    }
    if (!body.content || String(body.content).trim().length < 10) {
      return NextResponse.json({ error: "Article content is required." }, { status: 400 });
    }
    const item = upsertHealthArticle(
      {
        id: body.id || undefined,
        slug: String(body.slug || body.title),
        category: String(body.category || "Medicine Safety"),
        title: String(body.title).trim(),
        title_hi: String(body.title_hi || ""),
        excerpt: String(body.excerpt || ""),
        excerpt_hi: String(body.excerpt_hi || ""),
        content: String(body.content),
        content_hi: String(body.content_hi || ""),
        featured_image_url: String(body.featured_image_url || "/images/health-safety.jpg"),
        author_name: String(body.author_name || "Pharmacy Health Education Desk"),
        reviewer_name: String(body.reviewer_name || ""),
        reviewer_status: String(body.reviewer_status || "Pending pharmacist review"),
        medical_disclaimer: body.medical_disclaimer ? String(body.medical_disclaimer) : undefined,
        is_published: Boolean(body.is_published ?? true),
      },
      session
    );
    return NextResponse.json({ item });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save article." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const id = req.nextUrl.searchParams.get("id") || "";
    if (!id) return NextResponse.json({ error: "Article ID required." }, { status: 400 });
    deleteHealthArticle(id, session);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete article." },
      { status: 400 }
    );
  }
}
