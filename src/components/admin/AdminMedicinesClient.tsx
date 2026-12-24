"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Archive,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Upload,
  X,
} from "lucide-react";
import type {
  AdminMedicineView,
  AvailabilityStatus,
  MedicineCategory,
  PrescriptionCategory,
} from "@/lib/types";
import { availabilityMeta, formatDateIN, formatINR } from "@/lib/utils";

interface Props {
  initialItems: AdminMedicineView[];
  categories: MedicineCategory[];
}

const emptyForm = {
  id: "",
  medicine_code: "",
  category_id: "",
  name: "",
  generic_name: "",
  brand_name: "",
  manufacturer: "",
  composition: "",
  strength: "",
  dosage_form: "Tablet",
  pack_size: "",
  prescription_category: "check_with_pharmacist" as PrescriptionCategory,
  storage_instructions: "",
  image_url: "",
  is_featured: false,
  mrp: "",
  selling_price: "",
  stock_quantity: "0",
  low_stock_threshold: "10",
  availability: "in_stock" as AvailabilityStatus,
  expiry_date: "",
  batch_number: "",
  notes: "",
};

export function AdminMedicinesClient({ initialItems, categories }: Props) {
  const [items, setItems] = useState<AdminMedicineView[]>(initialItems);
  const [search, setSearch] = useState("");
  const [quickFilter, setQuickFilter] = useState<"all" | "stale" | "expiring" | "out">("all");
  const [showArchived, setShowArchived] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const refresh = async (includeArch = showArchived) => {
    const res = await fetch(`/api/admin/medicines?includeArchived=${includeArch}`);
    const data = await res.json();
    if (res.ok) setItems(data.items || []);
  };

  const openCreate = () => {
    setForm({ ...emptyForm, category_id: categories[0]?.id || "" });
    setModalOpen(true);
    setFeedback(null);
  };

  const openEdit = (m: AdminMedicineView) => {
    setForm({
      id: m.id,
      medicine_code: m.medicine_code,
      category_id: m.category_id || "",
      name: m.name,
      generic_name: m.generic_name,
      brand_name: m.brand_name,
      manufacturer: m.manufacturer,
      composition: m.composition,
      strength: m.strength,
      dosage_form: m.dosage_form,
      pack_size: m.pack_size,
      prescription_category: m.prescription_category,
      storage_instructions: m.storage_instructions,
      image_url: m.image_url,
      is_featured: m.is_featured,
      mrp: String(m.mrp),
      selling_price: String(m.selling_price),
      stock_quantity: String(m.stock_quantity),
      low_stock_threshold: String(m.low_stock_threshold),
      availability: m.availability,
      expiry_date: m.expiry_date || "",
      batch_number: m.batch_number || "",
      notes: "",
    });
    setModalOpen(true);
    setFeedback(null);
  };

  const handleImageUpload = async (file: File) => {
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("target", "medicine_image");
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setForm((f) => ({ ...f, image_url: data.url }));
    } catch (err) {
      setFeedback({ type: "err", msg: err instanceof Error ? err.message : "Image upload failed" });
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...form,
        category_id: form.category_id || null,
        mrp: Number(form.mrp),
        selling_price: Number(form.selling_price),
        stock_quantity: Number(form.stock_quantity),
        low_stock_threshold: Number(form.low_stock_threshold),
        expiry_date: form.expiry_date || null,
      };
      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit ? `/api/admin/medicines/${form.id}` : "/api/admin/medicines",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save medicine.");
      await refresh();
      setModalOpen(false);
      setFeedback({
        type: "ok",
        msg: isEdit ? `Updated ${data.item.name}` : `Added ${data.item.name}`,
      });
    } catch (err) {
      setFeedback({ type: "err", msg: err instanceof Error ? err.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (m: AdminMedicineView) => {
    const res = await fetch(`/api/admin/medicines/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_archived: !m.is_archived }),
    });
    if (res.ok) {
      await refresh();
      setFeedback({
        type: "ok",
        msg: m.is_archived ? `Restored ${m.name}` : `Archived ${m.name}`,
      });
    }
  };

  const quickAdjustStock = async (m: AdminMedicineView, delta: number) => {
    const nextQty = Math.max(0, m.stock_quantity + delta);
    const nextAvail: AvailabilityStatus =
      nextQty === 0
        ? "out_of_stock"
        : nextQty <= m.low_stock_threshold
          ? "limited_stock"
          : "in_stock";
    const res = await fetch(`/api/admin/medicines/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stock_quantity: nextQty,
        availability: nextAvail,
        notes: `Quick stock adjust (${delta >= 0 ? "+" : ""}${delta})`,
      }),
    });
    if (res.ok) await refresh();
  };

  const filtered = items.filter((m) => {
    if (quickFilter === "stale" && !m.is_stale) return false;
    if (quickFilter === "out" && m.availability !== "out_of_stock") return false;
    if (quickFilter === "expiring") {
      if (!m.expiry_date) return false;
      const ms = new Date(m.expiry_date).getTime() - Date.now();
      if (ms > 60 * 24 * 60 * 60 * 1000) return false;
    }
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return [m.medicine_code, m.name, m.brand_name, m.composition, m.category_name]
      .join(" ")
      .toLowerCase()
      .includes(s);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Medicine Management</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Add, edit, adjust quantities, track internal batch expiry, or archive medicines.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#075B43] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#13865B]"
        >
          <Plus className="w-4 h-4" />
          Add New Medicine
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs flex items-center justify-between ${
            feedback.type === "ok"
              ? "border-[#B6E6D4] bg-[#DDF4EC] text-[#075B43]"
              : "border-[#FECACA] bg-[#FEE2E2] text-[#991B1B]"
          }`}
        >
          <span>{feedback.msg}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="space-y-2.5 rounded-2xl border border-[#E2EBE6] bg-white p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] flex items-center">
            <Search className="w-4 h-4 text-[#64748B] ml-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, name, brand, or composition..."
              className="w-full px-3 py-1.5 text-sm bg-transparent focus:outline-none"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#374151] px-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={async (e) => {
                const checked = e.target.checked;
                setShowArchived(checked);
                await refresh(checked);
              }}
              className="rounded border-[#CBD5E1] text-[#13865B]"
            />
            Show archived items
          </label>
        </div>
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F1F5F3]">
          {[
            { id: "all", label: `All (${items.length})` },
            { id: "stale", label: "Stale (>7d)" },
            { id: "expiring", label: "Expiring <60 days" },
            { id: "out", label: "Out of Stock" },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setQuickFilter(chip.id as typeof quickFilter)}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                quickFilter === chip.id
                  ? "border-[#075B43] bg-[#075B43] text-white"
                  : "border-[#DCE7E0] bg-[#F8FAF9] text-[#374151] hover:bg-[#DDF4EC]"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#E2EBE6] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F8F6] text-[#475569] font-semibold border-b border-[#E2EBE6]">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Medicine</th>
                <th className="px-4 py-3">Stock Qty</th>
                <th className="px-4 py-3">MRP / Price</th>
                <th className="px-4 py-3">Expiry (Internal)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F3]">
              {filtered.map((m) => {
                const avail = availabilityMeta(m.availability);
                const expSoon =
                  m.expiry_date &&
                  new Date(m.expiry_date).getTime() - Date.now() <
                    60 * 24 * 60 * 60 * 1000;
                return (
                  <tr
                    key={m.id}
                    className={`hover:bg-[#F9FCFA] ${m.is_archived ? "opacity-55" : ""}`}
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-[#075B43]">
                      {m.medicine_code}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#1F2937]">{m.name}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {m.brand_name} · {m.strength}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => quickAdjustStock(m, -1)}
                          className="h-6 w-6 rounded-md border border-[#DCE7E0] text-[#374151] hover:bg-[#F1F5F3]"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-semibold">
                          {m.stock_quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => quickAdjustStock(m, 1)}
                          className="h-6 w-6 rounded-md border border-[#DCE7E0] text-[#374151] hover:bg-[#F1F5F3]"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-semibold text-[#1F2937]">
                        {formatINR(m.selling_price)}
                      </span>
                      <span className="ml-1 text-[#64748B]">
                        / {formatINR(m.mrp)}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {m.expiry_date ? (
                        <span
                          className={
                            expSoon
                              ? "font-semibold text-[#92400E] bg-[#FEF3C7] px-2 py-0.5 rounded-full"
                              : "text-[#475569]"
                          }
                        >
                          {formatDateIN(m.expiry_date)}
                        </span>
                      ) : (
                        <span className="text-[#94A3B8]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${avail.className}`}
                      >
                        {avail.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <span className={m.is_stale ? "text-[#92400E] font-semibold" : "text-[#475569]"}>
                          {formatDateIN(m.last_stock_updated_at)}
                        </span>
                        {m.is_stale && (
                          <AlertTriangle
                            className="w-3.5 h-3.5 text-[#D97706]"
                            aria-label="Stale > 7 days"
                          />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          title="Edit medicine"
                          className="rounded-lg border border-[#DCE7E0] p-1.5 text-[#374151] hover:bg-[#DDF4EC] hover:text-[#075B43]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleArchive(m)}
                          title={m.is_archived ? "Restore" : "Archive"}
                          className="rounded-lg border border-[#DCE7E0] p-1.5 text-[#374151] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                        >
                          {m.is_archived ? (
                            <RotateCcw className="w-3.5 h-3.5" />
                          ) : (
                            <Archive className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl bg-white shadow-xl my-8 overflow-hidden">
            <div className="flex items-center justify-between bg-[#075B43] px-6 py-4 text-white">
              <h2 className="text-base font-bold">
                {form.id ? `Edit Medicine (${form.medicine_code})` : "Add New Medicine"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">
                    Medicine ID (auto if blank)
                  </label>
                  <input
                    disabled={Boolean(form.id)}
                    value={form.medicine_code}
                    onChange={(e) => setForm({ ...form, medicine_code: e.target.value })}
                    placeholder="MED-017"
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">Category</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#1F2937] mb-1">
                    Medicine Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">Generic Name</label>
                  <input
                    value={form.generic_name}
                    onChange={(e) => setForm({ ...form, generic_name: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">Brand Name</label>
                  <input
                    value={form.brand_name}
                    onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">Manufacturer</label>
                  <input
                    value={form.manufacturer}
                    onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">Strength</label>
                  <input
                    value={form.strength}
                    onChange={(e) => setForm({ ...form, strength: e.target.value })}
                    placeholder="e.g., 500 mg"
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#1F2937] mb-1">Composition</label>
                  <input
                    value={form.composition}
                    onChange={(e) => setForm({ ...form, composition: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">Dosage Form</label>
                  <input
                    value={form.dosage_form}
                    onChange={(e) => setForm({ ...form, dosage_form: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">Pack Size</label>
                  <input
                    value={form.pack_size}
                    onChange={(e) => setForm({ ...form, pack_size: e.target.value })}
                    placeholder="Strip of 10 tablets"
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">MRP (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.selling_price}
                    onChange={(e) => setForm({ ...form, selling_price: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">Availability</label>
                  <select
                    value={form.availability}
                    onChange={(e) =>
                      setForm({ ...form, availability: e.target.value as AvailabilityStatus })
                    }
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="limited_stock">Limited Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="unconfirmed">Contact to Confirm</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">
                    Prescription Category
                  </label>
                  <select
                    value={form.prescription_category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        prescription_category: e.target.value as PrescriptionCategory,
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  >
                    <option value="otc">OTC / Non-Prescription</option>
                    <option value="general_wellness">General Wellness</option>
                    <option value="rx_schedule_h">Prescription Required (Schedule H)</option>
                    <option value="rx_schedule_h1">Strict Prescription (Schedule H1)</option>
                    <option value="check_with_pharmacist">Ask Pharmacist</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">
                    Expiry Date (Internal)
                  </label>
                  <input
                    type="date"
                    value={form.expiry_date}
                    onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">
                    Batch Number (Internal)
                  </label>
                  <input
                    value={form.batch_number}
                    onChange={(e) => setForm({ ...form, batch_number: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1F2937] mb-1">
                    Product Image
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E0] bg-white px-3 py-2 cursor-pointer hover:bg-[#F3F8F5]">
                      <Upload className="w-3.5 h-3.5 text-[#13865B]" />
                      {uploadingImg ? "Uploading..." : "Upload Image"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImageUpload(f);
                        }}
                      />
                    </label>
                    {form.image_url && (
                      <span className="text-[11px] text-[#075B43] truncate max-w-[140px]">
                        Attached ✓
                      </span>
                    )}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#1F2937] mb-1">
                    Storage Instructions
                  </label>
                  <input
                    value={form.storage_instructions}
                    onChange={(e) =>
                      setForm({ ...form, storage_instructions: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <label className="sm:col-span-2 inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="rounded border-[#CBD5E1] text-[#13865B]"
                  />
                  <span className="font-medium text-[#1F2937]">
                    Feature this medicine on the homepage
                  </span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2EBE6]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#DCE7E0] px-4 py-2 font-medium text-[#374151]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#075B43] px-5 py-2 font-semibold text-white hover:bg-[#13865B] disabled:opacity-60"
                >
                  {saving ? "Saving..." : form.id ? "Save Changes" : "Create Medicine"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
