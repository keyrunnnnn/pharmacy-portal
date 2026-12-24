"use client";

import React, { useState } from "react";
import { BookOpen, Edit3, Plus, Trash2, X } from "lucide-react";
import type { HealthArticle } from "@/lib/types";
import { formatDateIN } from "@/lib/utils";

const CATEGORIES = [
  "Medicine Safety",
  "General Health Awareness",
  "Seasonal Health",
  "Diabetes Awareness",
  "Blood Pressure Awareness",
  "First Aid Awareness",
];

const emptyDraft = {
  id: "",
  slug: "",
  category: "Medicine Safety",
  title: "",
  title_hi: "",
  excerpt: "",
  excerpt_hi: "",
  content: "",
  content_hi: "",
  featured_image_url: "/images/health-safety.jpg",
  author_name: "Pharmacy Health Education Desk",
  reviewer_name: "",
  reviewer_status: "Pending pharmacist review",
  is_published: true,
};

export function AdminArticlesClient({ initialItems }: { initialItems: HealthArticle[] }) {
  const [items, setItems] = useState<HealthArticle[]>(initialItems);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = async () => {
    const res = await fetch("/api/admin/articles");
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
    }
  };

  const openNew = () => {
    setDraft(emptyDraft);
    setModalOpen(true);
  };

  const openEdit = (a: HealthArticle) => {
    setDraft({
      id: a.id,
      slug: a.slug,
      category: a.category,
      title: a.title,
      title_hi: a.title_hi,
      excerpt: a.excerpt,
      excerpt_hi: a.excerpt_hi,
      content: a.content,
      content_hi: a.content_hi,
      featured_image_url: a.featured_image_url || "/images/health-safety.jpg",
      author_name: a.author_name,
      reviewer_name: a.reviewer_name,
      reviewer_status: a.reviewer_status,
      is_published: a.is_published,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      await refresh();
      setModalOpen(false);
      setMsg(`Saved "${data.item.title}"`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (a: HealthArticle) => {
    const res = await fetch(`/api/admin/articles?id=${encodeURIComponent(a.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refresh();
      setMsg(`Deleted "${a.title}"`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937] flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#13865B]" />
            Health Information Articles (CMS)
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Create and manage bilingual (English &amp; Hindi) educational articles displayed on /health-info.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#075B43] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#13865B]"
        >
          <Plus className="w-4 h-4" />
          New Article
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#B6E6D4] bg-[#DDF4EC] px-4 py-2.5 text-xs text-[#075B43]">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((a) => (
          <div
            key={a.id}
            className="rounded-2xl border border-[#E2EBE6] bg-white p-5 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs mb-2">
                <span className="rounded-full bg-[#DDF4EC] px-2.5 py-0.5 font-semibold text-[#075B43]">
                  {a.category}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                    a.is_published
                      ? "bg-[#DCFCE7] text-[#166534]"
                      : "bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {a.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <h2 className="text-sm font-bold text-[#1F2937]">{a.title}</h2>
              {a.title_hi && (
                <p className="text-xs text-[#475569] mt-0.5">{a.title_hi}</p>
              )}
              <p className="text-[11px] text-[#64748B] mt-2">
                Updated {formatDateIN(a.updated_at)} · {a.reviewer_name || a.reviewer_status}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F5F3]">
              <button
                type="button"
                onClick={() => openEdit(a)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7E0] px-3 py-1.5 text-xs font-medium hover:bg-[#DDF4EC]"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(a)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#FECACA] px-3 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl bg-white shadow-xl my-8 overflow-hidden">
            <div className="flex items-center justify-between bg-[#075B43] px-6 py-4 text-white">
              <h2 className="text-base font-bold">
                {draft.id ? "Edit Health Article" : "New Health Article"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-3.5 max-h-[80vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Reviewer Name</label>
                  <input
                    value={draft.reviewer_name}
                    onChange={(e) => setDraft({ ...draft, reviewer_name: e.target.value })}
                    placeholder="e.g., Ms. Ananya Sharma"
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Title (English) *</label>
                  <input
                    required
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Title (Hindi)</label>
                  <input
                    value={draft.title_hi}
                    onChange={(e) => setDraft({ ...draft, title_hi: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Excerpt (English)</label>
                  <input
                    value={draft.excerpt}
                    onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Excerpt (Hindi)</label>
                  <input
                    value={draft.excerpt_hi}
                    onChange={(e) => setDraft({ ...draft, excerpt_hi: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Content (English, supports ## headings &amp; - bullets) *</label>
                  <textarea
                    required
                    rows={5}
                    value={draft.content}
                    onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Content (Hindi)</label>
                  <textarea
                    rows={5}
                    value={draft.content_hi}
                    onChange={(e) => setDraft({ ...draft, content_hi: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                  />
                </div>
                <label className="sm:col-span-2 inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.is_published}
                    onChange={(e) => setDraft({ ...draft, is_published: e.target.checked })}
                    className="rounded text-[#13865B]"
                  />
                  <span className="font-medium">Publish article publicly</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2EBE6]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#DCE7E0] px-4 py-2 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#075B43] px-5 py-2 font-semibold text-white hover:bg-[#13865B] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
