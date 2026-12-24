"use client";

import React, { useState } from "react";
import { FileText, Lock, MessageCircle, Phone, Search, ShieldCheck, Trash2 } from "lucide-react";
import type { AdminEnquiryView, EnquiryStatus } from "@/lib/types";
import { buildWhatsAppLink, formatDateIN } from "@/lib/utils";

const STATUS_BADGE: Record<EnquiryStatus, string> = {
  new: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  under_review: "bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]",
  awaiting_customer: "bg-[#F3E8FF] text-[#6B21A8] border-[#E9D5FF]",
  resolved: "bg-[#DDF4EC] text-[#075B43] border-[#B6E6D4]",
  archived: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
};

export function AdminEnquiriesClient({
  initialItems,
}: {
  initialItems: AdminEnquiryView[];
}) {
  const [items, setItems] = useState<AdminEnquiryView[]>(initialItems);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");
  const [notice, setNotice] = useState<string | null>(null);

  const refreshList = async () => {
    const refreshed = await fetch("/api/admin/enquiries");
    if (refreshed.ok) {
      const data = await refreshed.json();
      setItems(data.items || []);
    }
  };

  const updateStatus = async (id: string, status: EnquiryStatus) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          internal_notes: notesDraft[id],
        }),
      });
      if (res.ok) await refreshList();
    } finally {
      setSavingId(null);
    }
  };

  const deleteEnquiry = async (e: AdminEnquiryView) => {
    setSavingId(e.id);
    try {
      const res = await fetch(`/api/admin/enquiries/${e.id}`, { method: "DELETE" });
      if (res.ok) {
        await refreshList();
        setNotice(`Deleted ${e.enquiry_code} and any attached private prescription files.`);
      }
    } finally {
      setSavingId(null);
    }
  };

  const purgeExpired = async () => {
    const res = await fetch("/api/admin/enquiries/purge-expired", { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      await refreshList();
      setNotice(`Retention cleanup complete: ${data.deletedCount} expired attachment(s) removed.`);
    }
  };

  const filtered = items.filter((e) => {
    if (statusFilter !== "all" && e.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return [e.enquiry_code, e.customer_name, e.mobile_number, e.medicine_name, e.message]
      .join(" ")
      .toLowerCase()
      .includes(s);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">
            Enquiries &amp; Prescription Reviews
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Prescription attachments are served strictly through authenticated private storage links — never exposed publicly.
          </p>
        </div>
        <button
          type="button"
          onClick={purgeExpired}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#075B43] hover:bg-[#DDF4EC]"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Purge Expired Rx (&gt;90d)
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#B6E6D4] bg-[#DDF4EC] px-4 py-2.5 text-xs text-[#075B43]">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E2EBE6] bg-white p-3">
        <div className="relative flex-1 min-w-[200px] flex items-center">
          <Search className="w-4 h-4 text-[#64748B] ml-2" />
          <input
            type="text"
            value={search}
            onChange={(ev) => setSearch(ev.target.value)}
            placeholder="Search by ref ID, customer, phone, or medicine..."
            className="w-full px-3 py-1.5 text-xs bg-transparent focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(ev) => setStatusFilter(ev.target.value as "all" | EnquiryStatus)}
          className="rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-1.5 text-xs font-medium"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="under_review">Under Review</option>
          <option value="awaiting_customer">Awaiting Customer</option>
          <option value="resolved">Resolved</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-10 text-center text-sm text-[#64748B]">
          No matching enquiries found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((e) => {
            const wa = buildWhatsAppLink(
              e.mobile_number,
              `Hello ${e.customer_name}, regarding your pharmacy enquiry (${e.enquiry_code}): `
            );
            return (
              <div
                key={e.id}
                className="rounded-2xl border border-[#E2EBE6] bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#075B43]">
                        {e.enquiry_code}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[e.status]}`}
                      >
                        {e.status.replace("_", " ")}
                      </span>
                      <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10.5px] font-medium text-[#475569] uppercase">
                        {e.enquiry_type}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-[#1F2937] mt-1">
                      {e.customer_name}
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {e.mobile_number} · {formatDateIN(e.created_at, true)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`tel:${e.mobile_number}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#DCE7E0] px-3 py-1.5 text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#13865B]" />
                      Call
                    </a>
                    {wa && (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-[#13865B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#075B43]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                {e.medicine_name && (
                  <p className="text-xs text-[#374151]">
                    <strong>Medicine Requested:</strong> {e.medicine_name}
                  </p>
                )}
                {e.message && (
                  <p className="text-xs text-[#374151] rounded-xl bg-[#F8FAF9] border border-[#EEF3F0] p-3">
                    {e.message}
                  </p>
                )}

                {e.prescriptions.length > 0 && (
                  <div className="rounded-xl border border-[#B6E6D4] bg-[#F1F8F4] p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-[#075B43] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      Private Prescription Attachment(s)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {e.prescriptions.map((rx) => (
                        <a
                          key={rx.id}
                          href={`/api/files/${rx.storage_path}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#CBE4D8] px-3 py-1.5 text-xs font-medium text-[#075B43] hover:bg-[#DDF4EC]"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          {rx.original_filename} ({Math.round(rx.file_size_bytes / 1024)} KB)
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status & Internal Notes */}
                <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-[#F1F5F3]">
                  <input
                    type="text"
                    placeholder="Add internal staff note..."
                    defaultValue={e.internal_notes}
                    onChange={(ev) =>
                      setNotesDraft((d) => ({ ...d, [e.id]: ev.target.value }))
                    }
                    className="flex-1 rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2 text-xs"
                  />
                  <select
                    value={e.status}
                    disabled={savingId === e.id}
                    onChange={(ev) =>
                      updateStatus(e.id, ev.target.value as EnquiryStatus)
                    }
                    className="rounded-xl border border-[#DCE7E0] bg-white px-3 py-2 text-xs font-medium"
                  >
                    <option value="new">New</option>
                    <option value="under_review">Under Review</option>
                    <option value="awaiting_customer">Awaiting Customer</option>
                    <option value="resolved">Resolved</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    disabled={savingId === e.id}
                    onClick={() => deleteEnquiry(e)}
                    title="Delete enquiry & private attachments"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#FECACA] px-3 py-2 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
