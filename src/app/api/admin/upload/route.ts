import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import {
  getPharmacyBundle,
  savePrivateUploadedFile,
  savePublicUploadedImage,
  updatePharmacistAndRegistration,
  updatePharmacyLicence,
  updatePharmacyProfile,
} from "@/lib/db/store";

const MAX_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const DOC_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const form = await req.formData();
    const target = String(form.get("target") || "medicine_image");
    const file = form.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File exceeds 10 MB limit." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Private documents (licence scans & pharmacist registration certificates)
    if (target === "licence_doc" || target === "registration_doc") {
      if (!DOC_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: "Only JPG, PNG, WebP or PDF files are allowed." },
          { status: 400 }
        );
      }
      const relPath = savePrivateUploadedFile(
        target === "licence_doc" ? "licences" : "registrations",
        file.name,
        buffer
      );
      if (target === "licence_doc") {
        updatePharmacyLicence(
          {
            document_storage_path: relPath,
            document_original_name: file.name.slice(0, 140),
          },
          session
        );
      } else {
        const bundle = getPharmacyBundle();
        const p = bundle.pharmacists[0];
        if (p) {
          updatePharmacistAndRegistration(
            {
              id: p.id,
              full_name: p.full_name,
              designation: p.designation,
              qualification: p.qualification,
              years_experience: p.years_experience,
              appointment_role: p.appointment_role,
              appointment_date: p.appointment_date,
              bio: p.bio,
              bio_hi: p.bio_hi,
              photo_url: p.photo_url,
              registration_number: p.registration?.registration_number || "",
              state_pharmacy_council: p.registration?.state_pharmacy_council || "",
              reg_valid_until: p.registration?.valid_until || null,
              verification_status:
                p.registration?.verification_status || "pending_owner_details",
              document_storage_path: relPath,
              document_original_name: file.name.slice(0, 140),
            },
            session
          );
        }
      }
      return NextResponse.json({
        success: true,
        private_path: relPath,
        original_name: file.name,
      });
    }

    // Public approved assets (medicine images, storefront photo, pharmacist photo)
    if (!IMAGE_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, or WebP images are allowed." },
        { status: 400 }
      );
    }

    const folder =
      target === "storefront"
        ? "store"
        : target === "pharmacist_photo"
          ? "pharmacist"
          : "medicines";
    const url = savePublicUploadedImage(folder, file.name, buffer);

    if (target === "storefront") {
      updatePharmacyProfile({ storefront_image_url: url }, session);
    } else if (target === "pharmacist_photo") {
      const bundle = getPharmacyBundle();
      const p = bundle.pharmacists[0];
      if (p) {
        updatePharmacistAndRegistration(
          {
            id: p.id,
            full_name: p.full_name,
            designation: p.designation,
            qualification: p.qualification,
            years_experience: p.years_experience,
            appointment_role: p.appointment_role,
            appointment_date: p.appointment_date,
            bio: p.bio,
            bio_hi: p.bio_hi,
            photo_url: url,
            registration_number: p.registration?.registration_number || "",
            state_pharmacy_council: p.registration?.state_pharmacy_council || "",
            reg_valid_until: p.registration?.valid_until || null,
            verification_status:
              p.registration?.verification_status || "pending_owner_details",
          },
          session
        );
      }
    }

    return NextResponse.json({ success: true, url });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 400 }
    );
  }
}
