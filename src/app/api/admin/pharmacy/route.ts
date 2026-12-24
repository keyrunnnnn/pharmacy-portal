import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import {
  getPharmacyBundle,
  markAllCategoryToggle,
  updateBusinessHours,
  updatePharmacistAndRegistration,
  updatePharmacyLicence,
  updatePharmacyProfile,
} from "@/lib/db/store";
import {
  businessHoursSchema,
  licenceUpdateSchema,
  pharmacistUpdateSchema,
  pharmacyProfileUpdateSchema,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  return NextResponse.json(getPharmacyBundle());
}

export async function PATCH(req: NextRequest) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await req.json();
    const section = String(body.section || "profile");

    if (section === "profile") {
      const parsed = pharmacyProfileUpdateSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      }
      const updated = updatePharmacyProfile(parsed.data, session);
      return NextResponse.json({ profile: updated });
    }

    if (section === "licence") {
      const parsed = licenceUpdateSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      }
      const updated = updatePharmacyLicence(
        {
          ...parsed.data,
          issue_date: parsed.data.issue_date || null,
          valid_until: parsed.data.valid_until || null,
        },
        session
      );
      return NextResponse.json({ licence: updated });
    }

    if (section === "pharmacist") {
      const parsed = pharmacistUpdateSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      }
      const updated = updatePharmacistAndRegistration(
        {
          ...parsed.data,
          appointment_date: parsed.data.appointment_date || null,
          reg_valid_until: parsed.data.reg_valid_until || null,
        },
        session
      );
      return NextResponse.json(updated);
    }

    if (section === "hours") {
      const parsed = businessHoursSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      }
      const updated = updateBusinessHours(parsed.data, session);
      return NextResponse.json({ hours: updated });
    }

    if (section === "category_toggle") {
      const updated = markAllCategoryToggle(
        String(body.data?.id || ""),
        Boolean(body.data?.is_active),
        session
      );
      return NextResponse.json({ categories: updated });
    }

    return NextResponse.json({ error: "Unknown section." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save settings." },
      { status: 400 }
    );
  }
}
