"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Cross, Lock, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F7F5] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#075B43] text-white shadow-sm">
            <Cross className="h-6 w-6" strokeWidth={2.5} />
          </div>
          <h1 className="text-2xl font-bold text-[#1F2937]">
            Pharmacy Admin Portal
          </h1>
          <p className="text-xs text-[#64748B]">
            Authorised access only — manage medicine stock, licences, pharmacist records, and private prescription enquiries.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#DCE7E0] bg-white p-7 shadow-sm space-y-4"
        >
          {error && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3 text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@pharmacy.local"
              className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3.5 py-2.5 text-sm focus:border-[#13865B] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#075B43] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#13865B] disabled:opacity-60 transition-colors"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Signing in..." : "Sign In to Dashboard"}
          </button>

          <div className="rounded-xl bg-[#F1F8F4] border border-[#D5E7DE] p-3 text-[11px] text-[#374151] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#13865B] shrink-0 mt-0.5" />
            <span>
              In local mode, credentials are configured via <code className="font-mono bg-white px-1 rounded">ADMIN_EMAIL</code> and <code className="font-mono bg-white px-1 rounded">ADMIN_PASSWORD</code> in <code className="font-mono bg-white px-1 rounded">.env.local</code>. Switch to Supabase Auth in production.
            </span>
          </div>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#075B43] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
