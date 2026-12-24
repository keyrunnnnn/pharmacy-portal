import { NextRequest, NextResponse } from "next/server";
import { createCustomerEnquiry, savePrivateUploadedFile } from "@/lib/db/store";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { EnquiryType } from "@/lib/types";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`enquiry:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many submissions. Please try again in ${limit.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let honeypot = "";

    let enquiryType: EnquiryType = "general";
    let customerName = "";
    let mobileNumber = "";
    let medicineId: string | null = null;
    let medicineName = "";
    let message = "";
    let consentGiven = false;
    let prescriptionFileMeta:
      | {
          storage_path: string;
          original_filename: string;
          mime_type: string;
          file_size_bytes: number;
        }
      | undefined;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      honeypot = String(form.get("website") || "").trim();
      if (honeypot) {
        return NextResponse.json({
          success: true,
          enquiry_code: "ENQ-RECEIVED",
          message: "Thank you for your submission.",
        });
      }
      const rawType = String(form.get("enquiry_type") || "prescription");
      enquiryType =
        rawType === "general" || rawType === "medicine" || rawType === "prescription"
          ? rawType
          : "prescription";
      customerName = String(form.get("customer_name") || "").trim();
      mobileNumber = String(form.get("mobile_number") || "").trim();
      medicineId = form.get("medicine_id") ? String(form.get("medicine_id")) : null;
      medicineName = String(form.get("medicine_name") || "").trim();
      message = String(form.get("message") || "").trim();
      consentGiven = String(form.get("consent_given")) === "true";

      const file = form.get("prescription");
      if (file instanceof File && file.size > 0) {
        if (file.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { error: "Prescription file exceeds the 10 MB limit." },
            { status: 400 }
          );
        }
        if (!ALLOWED_MIME_TYPES.has(file.type)) {
          return NextResponse.json(
            { error: "Only JPG, PNG, WebP images or PDF files are accepted." },
            { status: 400 }
          );
        }
        const arrayBuf = await file.arrayBuffer();
        const storagePath = savePrivateUploadedFile(
          "prescriptions",
          file.name,
          Buffer.from(arrayBuf)
        );
        prescriptionFileMeta = {
          storage_path: storagePath,
          original_filename: file.name.slice(0, 140),
          mime_type: file.type,
          file_size_bytes: file.size,
        };
      }
    } else {
      const body = await req.json();
      honeypot = String(body.website || "").trim();
      if (honeypot) {
        return NextResponse.json({
          success: true,
          enquiry_code: "ENQ-RECEIVED",
          message: "Thank you for your submission.",
        });
      }
      const rawType = String(body.enquiry_type || "general");
      enquiryType =
        rawType === "general" || rawType === "medicine" || rawType === "prescription"
          ? rawType
          : "general";
      customerName = String(body.customer_name || "").trim();
      mobileNumber = String(body.mobile_number || "").trim();
      medicineId = body.medicine_id ? String(body.medicine_id) : null;
      medicineName = String(body.medicine_name || "").trim();
      message = String(body.message || "").trim();
      consentGiven = Boolean(body.consent_given);
    }

    if (customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    const digits = mobileNumber.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }
    if (!consentGiven) {
      return NextResponse.json(
        { error: "Please accept the privacy & prescription handling notice to submit." },
        { status: 400 }
      );
    }

    const enquiry = createCustomerEnquiry({
      enquiry_type: enquiryType,
      customer_name: customerName,
      mobile_number: mobileNumber,
      medicine_id: medicineId,
      medicine_name: medicineName,
      message,
      consent_given: consentGiven,
      prescriptionFile: prescriptionFileMeta,
    });

    // Optional server-side notification webhook (non-blocking)
    const webhookUrl = process.env.ENQUIRY_NOTIFICATION_WEBHOOK_URL;
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "new_pharmacy_enquiry",
          enquiry_code: enquiry.enquiry_code,
          enquiry_type: enquiry.enquiry_type,
          has_prescription: Boolean(prescriptionFileMeta),
          created_at: enquiry.created_at,
        }),
      }).catch(() => {});
    }

    return NextResponse.json(
      {
        success: true,
        enquiry_code: enquiry.enquiry_code,
        enquiry_type: enquiry.enquiry_type,
        message:
          "Enquiry received. Submission does not confirm medicine availability, approval, or sale. Our staff will review and respond.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit enquiry." },
      { status: 500 }
    );
  }
}
