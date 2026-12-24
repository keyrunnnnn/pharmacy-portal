import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { PRIVATE_STORAGE_DIR, verifyPrescriptionRecordExists } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const { key } = await context.params;
  if (!key || key.length === 0) {
    return NextResponse.json({ error: "Invalid file key" }, { status: 400 });
  }

  // Prevent path traversal attacks strictly
  const relKey = key.join("/").replace(/\\/g, "/");
  if (relKey.includes("..") || path.isAbsolute(relKey)) {
    return NextResponse.json({ error: "Forbidden path" }, { status: 403 });
  }

  const record = verifyPrescriptionRecordExists(relKey);
  if (!record) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const fullPath = path.resolve(PRIVATE_STORAGE_DIR, relKey);
  const rootPath = path.resolve(PRIVATE_STORAGE_DIR);
  if (!fullPath.startsWith(rootPath + path.sep) || !fs.existsSync(fullPath)) {
    return NextResponse.json({ error: "Document missing on storage" }, { status: 404 });
  }

  const buffer = fs.readFileSync(fullPath);
  const safeFileName = record.originalName.replace(/["\r\n]/g, "_");
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": record.mimeType,
      "Content-Disposition": `inline; filename="${safeFileName}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
