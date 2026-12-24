import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAF9] px-4">
      <div className="max-w-md w-full rounded-3xl border border-[#E2EBE6] bg-white p-8 text-center shadow-xs space-y-4">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF4EC] text-[#075B43] font-extrabold text-xl">
          404
        </span>
        <h1 className="text-2xl font-bold text-[#1F2937]">
          Page or Medicine Not Found
        </h1>
        <p className="text-sm text-[#64748B] leading-relaxed">
          The page you are looking for may have moved or the medicine record is no longer listed.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Link
            href="/medicines"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#075B43] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#13865B]"
          >
            <Search className="w-4 h-4" />
            Search Medicines
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E0] px-4 py-2.5 text-sm font-medium text-[#1F2937] hover:bg-[#F3F8F5]"
          >
            <ArrowLeft className="w-4 h-4" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
