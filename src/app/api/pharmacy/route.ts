import { NextResponse } from "next/server";
import { getPharmacyBundle } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const bundle = getPharmacyBundle();
    // Strip raw private storage paths from public payload; expose only safe boolean flag
    const safeLicences = bundle.licences.map((l) => ({
      ...l,
      has_document: Boolean(l.document_storage_path),
      document_storage_path: null,
    }));
    const safePharmacists = bundle.pharmacists.map((p) => ({
      ...p,
      registration: p.registration
        ? {
            ...p.registration,
            has_document: Boolean(p.registration.document_storage_path),
            document_storage_path: null,
          }
        : null,
    }));
    return NextResponse.json({
      ...bundle,
      licences: safeLicences,
      pharmacists: safePharmacists,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load pharmacy details" },
      { status: 500 }
    );
  }
}
