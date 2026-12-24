import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import {
  deleteEnquiryAndPrivateFiles,
  updateAdminEnquiryStatus,
} from "@/lib/db/store";
import { enquiryStatusUpdateSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = enquiryStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enquiry status update." },
        { status: 400 }
      );
    }
    const updated = updateAdminEnquiryStatus(
      id,
      parsed.data.status,
      parsed.data.internal_notes,
      session
    );
    return NextResponse.json({ item: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update enquiry." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const { id } = await context.params;
    deleteEnquiryAndPrivateFiles(id, session);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete enquiry." },
      { status: 400 }
    );
  }
}
