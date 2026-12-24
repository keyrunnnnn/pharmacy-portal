import { Suspense } from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { EnquiryFormClient } from "@/components/EnquiryFormClient";
import { getPharmacyBundle } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prescription Upload & Customer Enquiry",
  description:
    "Submit a medicine availability enquiry or securely share a prescription for review by our registered pharmacy staff.",
};

export default function EnquiryPage() {
  const bundle = getPharmacyBundle();
  return (
    <PublicShell bundle={bundle}>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div>
          <span className="inline-block rounded-full bg-[#DDF4EC] px-3 py-1 text-xs font-semibold text-[#075B43]">
            Private &amp; Secure Submission
          </span>
          <h1 className="text-3xl font-bold text-[#1F2937] mt-3">
            Prescription Upload &amp; Customer Enquiry
          </h1>
          <p className="text-sm text-[#64748B] mt-2">
            Check medicine availability or share your prescription privately for review by our authorised pharmacy staff before visiting the counter.
          </p>
        </div>

        <Suspense fallback={<div className="p-6 text-sm text-[#64748B]">Loading enquiry form...</div>}>
          <EnquiryFormClient whatsappNumber={bundle.profile.whatsapp_number} />
        </Suspense>
      </div>
    </PublicShell>
  );
}
