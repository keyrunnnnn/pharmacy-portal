"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  History,
  Upload,
  XCircle,
} from "lucide-react";
import type {
  AdminMedicineView,
  InventoryUpdateLog,
  StockImportHistory,
} from "@/lib/types";
import { formatDateIN, formatINR } from "@/lib/utils";

interface PreviewRow {
  rowNumber: number;
  medicine_code: string;
  name: string;
  brand_name: string;
  strength: string;
  mrp: number;
  selling_price: number;
  stock_quantity: number;
  availability: string;
  errors: string[];
  isDuplicate: boolean;
}

interface PreviewResult {
  file_name: string;
  file_format: string;
  total_rows: number;
  valid_count: number;
  error_count: number;
  duplicates: string[];
  rows: PreviewRow[];
}

export function AdminInventoryClient({
  staleMedicines,
  initialLogs,
  initialHistory,
  lastUpdatedAt,
}: {
  staleMedicines: AdminMedicineView[];
  initialLogs: InventoryUpdateLog[];
  initialHistory: StockImportHistory[];
  lastUpdatedAt: string | null;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [logs, setLogs] = useState(initialLogs);
  const [history, setHistory] = useState(initialHistory);
  const [staleList, setStaleList] = useState(staleMedicines);
  const [selectedStale, setSelectedStale] = useState<string[]>([]);
  const [confirmingStale, setConfirmingStale] = useState(false);

  const toggleStaleId = (id: string) => {
    setSelectedStale((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirmStaleToday = async () => {
    const ids = selectedStale.length > 0 ? selectedStale : staleList.map((m) => m.id);
    if (ids.length === 0) return;
    setConfirmingStale(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/inventory/confirm-stale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicine_ids: ids }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not confirm stock.");
      setStaleList((prev) => prev.filter((m) => !ids.includes(m.id)));
      setSelectedStale([]);
      setMessage({
        type: "ok",
        text: `Marked ${data.updatedCount} medicine(s) as verified today.`,
      });
      await refreshLogs();
    } catch (err) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "Failed" });
    } finally {
      setConfirmingStale(false);
    }
  };

  const refreshLogs = async () => {
    const res = await fetch("/api/admin/inventory/logs");
    if (res.ok) {
      const data = await res.json();
      setLogs(data.inventoryLogs || []);
      setHistory(data.importHistory || []);
    }
  };

  const handlePreview = async () => {
    if (!file) return;
    setLoading(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("mode", "preview");
      fd.append("file", file);
      const res = await fetch("/api/admin/inventory/import", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not validate spreadsheet.");
      setPreview(data);
    } catch (err) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "Validation failed" });
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    if (!file) return;
    setLoading(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("mode", "commit");
      fd.append("file", file);
      const res = await fetch("/api/admin/inventory/import", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed.");
      setMessage({
        type: "ok",
        text: `Imported ${data.history.file_name}: ${data.history.updated_count} updated, ${data.history.created_count} created, ${data.history.error_count} skipped with errors.`,
      });
      setPreview(null);
      setFile(null);
      await refreshLogs();
    } catch (err) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "Import failed" });
    } finally {
      setLoading(false);
    }
  };

  const downloadSampleTemplate = () => {
    const csv = [
      "Medicine ID,Medicine Name,Brand,Strength,MRP,Selling Price,Stock Quantity,Availability",
      "MED-001,Dolo 650 Tablet,Dolo,650 mg,35,32,60,In Stock",
      "MED-011,Volini Pain Relief Gel,Volini,30 g,130,118,15,In Stock",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stock-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">
            Weekly Stock Updates &amp; Bulk Import
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Last successful inventory update:{" "}
            <strong className="text-[#075B43]">{formatDateIN(lastUpdatedAt, true)}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/inventory/export?format=csv"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F2937] hover:bg-[#F3F8F5]"
          >
            <Download className="w-3.5 h-3.5 text-[#13865B]" />
            Export CSV
          </a>
          <a
            href="/api/admin/inventory/export?format=xlsx"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F2937] hover:bg-[#F3F8F5]"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#13865B]" />
            Export Excel (.xlsx)
          </a>
        </div>
      </div>

      {/* Stale stock section */}
      {staleList.length > 0 && (
        <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#92400E]">
              <AlertTriangle className="w-4 h-4" />
              Stale Stock Records (&gt; 7 Days Without Update)
            </div>
            <button
              type="button"
              disabled={confirmingStale}
              onClick={handleConfirmStaleToday}
              className="rounded-xl bg-[#92400E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#78350F] disabled:opacity-60"
            >
              {confirmingStale
                ? "Updating..."
                : selectedStale.length > 0
                  ? `Confirm Selected (${selectedStale.length}) Today`
                  : `Confirm All (${staleList.length}) Verified Today`}
            </button>
          </div>
          <p className="text-xs text-[#78350F]">
            Reminders never modify stock automatically. Select items whose price &amp; availability you have re-checked at the counter and confirm them in one click.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {staleList.map((m) => {
              const checked = selectedStale.includes(m.id);
              return (
                <label
                  key={m.id}
                  className={`rounded-xl border p-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    checked
                      ? "border-[#075B43] bg-[#DDF4EC]/60"
                      : "border-[#FDE68A] bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStaleId(m.id)}
                      className="rounded text-[#075B43]"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1F2937] truncate">{m.name}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {m.medicine_code} · Qty: {m.stock_quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10.5px] font-semibold text-[#92400E] shrink-0">
                    {formatDateIN(m.last_stock_updated_at)}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {message && (
        <div
          className={`rounded-xl border p-3.5 text-xs flex items-center gap-2 ${
            message.type === "ok"
              ? "border-[#B6E6D4] bg-[#DDF4EC] text-[#075B43]"
              : "border-[#FECACA] bg-[#FEE2E2] text-[#991B1B]"
          }`}
        >
          {message.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Bulk CSV / Excel Upload Box */}
      <div className="rounded-2xl border border-[#E2EBE6] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#1F2937]">
              Bulk CSV / Excel Stock Import
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Columns: Medicine ID, Medicine Name, Brand, Strength, MRP, Selling Price, Stock Quantity, Availability
            </p>
          </div>
          <button
            type="button"
            onClick={downloadSampleTemplate}
            className="text-xs font-semibold text-[#13865B] hover:underline"
          >
            Download Sample CSV Template
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <label className="flex-1 flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#CBE0D5] bg-[#F6FAF8] px-4 py-4 text-xs font-medium text-[#1F2937] cursor-pointer hover:border-[#13865B]">
            <Upload className="w-4 h-4 text-[#13865B]" />
            <span>{file ? file.name : "Choose .csv or .xlsx spreadsheet"}</span>
            <input
              type="file"
              accept=".csv,.xlsx"
              className="sr-only"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setPreview(null);
                setMessage(null);
              }}
            />
          </label>
          <button
            type="button"
            disabled={!file || loading}
            onClick={handlePreview}
            className="rounded-xl bg-[#075B43] px-5 py-3 text-xs font-semibold text-white hover:bg-[#13865B] disabled:opacity-50"
          >
            {loading ? "Validating..." : "Validate & Preview"}
          </button>
        </div>

        {/* Preview Table */}
        {preview && (
          <div className="space-y-3 pt-3 border-t border-[#E2EBE6]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap gap-3">
                <span className="font-semibold text-[#1F2937]">
                  Total Rows: {preview.total_rows}
                </span>
                <span className="font-semibold text-[#075B43]">
                  Valid: {preview.valid_count}
                </span>
                <span className="font-semibold text-[#991B1B]">
                  Errors: {preview.error_count}
                </span>
                {preview.duplicates.length > 0 && (
                  <span className="font-semibold text-[#92400E]">
                    Duplicates: {preview.duplicates.join(", ")}
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={preview.valid_count === 0 || loading}
                onClick={handleCommit}
                className="rounded-xl bg-[#13865B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075B43] disabled:opacity-50"
              >
                Confirm &amp; Import {preview.valid_count} Valid Row(s)
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#E2EBE6]">
              <table className="w-full text-left text-[11.5px]">
                <thead className="bg-[#F4F8F6] text-[#475569] font-semibold">
                  <tr>
                    <th className="px-3 py-2">Row</th>
                    <th className="px-3 py-2">Medicine ID</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">MRP / Price</th>
                    <th className="px-3 py-2">Qty</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F3]">
                  {preview.rows.map((r) => (
                    <tr
                      key={r.rowNumber}
                      className={r.errors.length > 0 ? "bg-[#FEF2F2]" : ""}
                    >
                      <td className="px-3 py-2 font-mono">{r.rowNumber}</td>
                      <td className="px-3 py-2 font-mono font-semibold">
                        {r.medicine_code || "—"}
                      </td>
                      <td className="px-3 py-2">{r.name || "—"}</td>
                      <td className="px-3 py-2">
                        {formatINR(r.mrp)} / {formatINR(r.selling_price)}
                      </td>
                      <td className="px-3 py-2">{r.stock_quantity}</td>
                      <td className="px-3 py-2">{r.availability}</td>
                      <td className="px-3 py-2">
                        {r.errors.length === 0 ? (
                          <span className="text-[#075B43] font-semibold">Ready ✓</span>
                        ) : (
                          <span className="text-[#991B1B] font-medium">
                            {r.errors.join("; ")}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Import History */}
      <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1F2937] flex items-center gap-2">
          <History className="w-4 h-4 text-[#13865B]" />
          Bulk Import History
        </h2>
        {history.length === 0 ? (
          <p className="text-xs text-[#64748B]">No bulk imports performed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F8F6] text-[#475569]">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">File</th>
                  <th className="px-3 py-2">By</th>
                  <th className="px-3 py-2">Updated</th>
                  <th className="px-3 py-2">Created</th>
                  <th className="px-3 py-2">Errors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F3]">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {formatDateIN(h.created_at, true)}
                    </td>
                    <td className="px-3 py-2 font-medium">{h.file_name}</td>
                    <td className="px-3 py-2 text-[#64748B]">{h.admin_email}</td>
                    <td className="px-3 py-2 text-[#075B43] font-semibold">
                      {h.updated_count}
                    </td>
                    <td className="px-3 py-2">{h.created_count}</td>
                    <td className="px-3 py-2 text-[#991B1B]">{h.error_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inventory Change Audit Log */}
      <div className="rounded-2xl border border-[#E2EBE6] bg-white p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1F2937]">
          Inventory Update History (Audit Log)
        </h2>
        <div className="divide-y divide-[#F1F5F3] text-xs max-h-96 overflow-y-auto">
          {logs.map((l) => (
            <div key={l.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div>
                <span className="font-mono font-semibold text-[#075B43]">
                  {l.medicine_code}
                </span>{" "}
                <span className="font-semibold text-[#1F2937]">{l.medicine_name}</span>
                <span className="ml-2 rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#475569]">
                  {l.change_source}
                </span>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  {l.notes} · by {l.admin_email}
                </p>
              </div>
              <span className="text-[11px] text-[#64748B] shrink-0">
                {formatDateIN(l.created_at, true)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
