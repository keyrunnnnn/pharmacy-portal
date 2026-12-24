import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { listAdminEnquiries } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  return NextResponse.json({ items: listAdminEnquiries() });
}
