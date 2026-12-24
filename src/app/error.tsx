"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAF9] px-4">
      <div className="max-w-md w-full rounded-3xl border border-[#FECACA] bg-white p-8 text-center shadow-xs space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#991B1B]">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-[#1F2937]">Something went wrong</h1>
        <p className="text-sm text-[#64748B]">
          Please retry loading the page or return to the pharmacy homepage.
        </p>
        <div className="flex justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#075B43] px-4 py-2 text-sm font-semibold text-white hover:bg-[#13865B]"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-[#DCE7E0] px-4 py-2 text-sm font-medium text-[#1F2937]"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
