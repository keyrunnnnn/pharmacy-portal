"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  Filter,
  LayoutGrid,
  List,
  QrCode,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { MedicineCategory, PublicMedicineView } from "@/lib/types";
import { formatDateIN } from "@/lib/utils";
import { CategoryIcon } from "./CategoryIcon";
import { MedicineCard } from "./MedicineCard";
import { useLanguage } from "./providers/LanguageProvider";

interface MedicinesPortalClientProps {
  categories: MedicineCategory[];
  initialItems: PublicMedicineView[];
  initialTotal: number;
  initialTotalPages: number;
  initialBrands: string[];
  lastUpdatedAt: string | null;
  whatsappNumber: string;
  staleThresholdDays: number;
}

export function MedicinesPortalClient({
  categories,
  initialItems,
  initialTotal,
  initialTotalPages,
  initialBrands,
  lastUpdatedAt,
  whatsappNumber,
  staleThresholdDays,
}: MedicinesPortalClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, t } = useLanguage();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [brand, setBrand] = useState(searchParams.get("brand") || "all");
  const [availability, setAvailability] = useState(
    searchParams.get("availability") || "all"
  );
  const [type, setType] = useState(searchParams.get("type") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "name_asc");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [page, setPage] = useState(Number(searchParams.get("page") || "1") || 1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [totalCount, setTotalCount] = useState(initialTotal);
  const PAGE_SIZE = 12;

  const [items, setItems] = useState<PublicMedicineView[]>(initialItems);
  const [brands, setBrands] = useState<string[]>(initialBrands);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset to page 1 when filters/search change
  useEffect(() => {
    setPage(1);
  }, [q, category, brand, availability, type, sort]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        if (category !== "all") params.set("category", category);
        if (brand !== "all") params.set("brand", brand);
        if (availability !== "all") params.set("availability", availability);
        if (type !== "all") params.set("type", type);
        if (sort !== "name_asc") params.set("sort", sort);
        if (page > 1) params.set("page", String(page));

        const urlQuery = params.toString();
        router.replace(urlQuery ? `/medicines?${urlQuery}` : "/medicines", {
          scroll: false,
        });

        const apiParams = new URLSearchParams(params);
        apiParams.set("limit", String(PAGE_SIZE));
        apiParams.set("page", String(page));

        const res = await fetch(`/api/medicines?${apiParams.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Could not load medicine stock");
        const data = await res.json();
        setItems(data.items || []);
        setTotalCount(data.total ?? (data.items || []).length);
        setTotalPages(data.totalPages ?? 1);
        if (data.brands) setBrands(data.brands);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Unable to refresh medicine availability right now.");
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, category, brand, availability, type, sort, page, router]);

  const clearFilters = () => {
    setQ("");
    setCategory("all");
    setBrand("all");
    setAvailability("all");
    setType("all");
    setSort("name_asc");
  };

  const hasActiveFilters =
    q.trim() !== "" ||
    category !== "all" ||
    brand !== "all" ||
    availability !== "all" ||
    type !== "all";

  const staleCount = items.filter((i) => i.is_stale).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#13865B]">
            {t.medicines.eyebrow}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2937] mt-1">
            {t.medicines.title}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            {t.medicines.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#D5E7DE] bg-[#F1F8F4] px-3.5 py-2 text-xs text-[#075B43]">
            <CalendarClock className="w-4 h-4 text-[#13865B]" />
            <span>
              {t.medicines.lastUpdated}: <strong>{formatDateIN(lastUpdatedAt)}</strong>
            </span>
          </div>
          <Link
            href="/qr-access"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E0] bg-white px-3.5 py-2 text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5]"
          >
            <QrCode className="w-4 h-4 text-[#13865B]" />
            {t.home.counterQr}
          </Link>
        </div>
      </div>

      {/* Prominent Search Bar */}
      <div className="rounded-2xl border border-[#E2EBE6] bg-white p-3 shadow-xs mb-6">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 flex items-center">
            <Search className="w-4 h-4 text-[#64748B] ml-3 shrink-0" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.medicines.searchPlaceholder}
              className="w-full bg-transparent px-3 py-2 text-sm text-[#1F2937] placeholder:text-[#64748B] focus:outline-none"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear search"
                className="mr-2 rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F3]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE7E0] px-4 py-2 text-sm font-medium text-[#1F2937]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {t.medicines.filters}
          </button>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort medicines"
              className="flex-1 sm:flex-initial rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2 text-xs font-medium text-[#1F2937] focus:border-[#13865B] focus:outline-none"
            >
              <option value="name_asc">{t.medicines.sortNameAsc}</option>
              <option value="name_desc">{t.medicines.sortNameDesc}</option>
              <option value="price_asc">{t.medicines.sortPriceAsc}</option>
              <option value="price_desc">{t.medicines.sortPriceDesc}</option>
              <option value="updated_desc">{t.medicines.sortUpdated}</option>
            </select>
            <div className="inline-flex rounded-xl border border-[#DCE7E0] p-0.5 bg-[#F8FAF9] shrink-0">
              <button
                type="button"
                onClick={() => setLayout("grid")}
                aria-label="Grid view"
                className={`rounded-lg p-1.5 ${
                  layout === "grid"
                    ? "bg-white text-[#075B43] shadow-xs"
                    : "text-[#64748B]"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLayout("list")}
                aria-label="List view"
                className={`rounded-lg p-1.5 ${
                  layout === "list"
                    ? "bg-white text-[#075B43] shadow-xs"
                    : "text-[#64748B]"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stale warning if any shown item is >7 days old */}
      {staleCount > 0 && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-xs text-[#92400E]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            <strong>{staleCount}</strong> {t.medicines.staleBannerMid}{" "}
            {staleThresholdDays} {t.medicines.staleBannerEnd}
          </p>
        </div>
      )}

      {/* Main layout: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-5 ${
            showFiltersMobile ? "block" : "hidden lg:block"
          }`}
        >
          {/* Categories */}
          <div className="rounded-2xl border border-[#E2EBE6] bg-white p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#1F2937] flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-[#13865B]" />
                {t.medicines.categories}
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-medium text-[#13865B] hover:underline"
                >
                  {t.medicines.reset}
                </button>
              )}
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setCategory("all")}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                  category === "all"
                    ? "bg-[#DDF4EC] text-[#075B43]"
                    : "text-[#374151] hover:bg-[#F4F8F6]"
                }`}
              >
                <span>{t.medicines.allCategories}</span>
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.slug)}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                    category === c.slug
                      ? "bg-[#DDF4EC] text-[#075B43]"
                      : "text-[#374151] hover:bg-[#F4F8F6]"
                  }`}
                >
                  <CategoryIcon name={c.icon_name} className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {locale === "hi" && c.name_hi ? c.name_hi : c.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Availability / Type / Brand Filters */}
          <div className="rounded-2xl border border-[#E2EBE6] bg-white p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
                {t.medicines.availability}
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2 text-xs text-[#1F2937] focus:border-[#13865B] focus:outline-none"
              >
                <option value="all">{t.medicines.allStatuses}</option>
                <option value="in_stock">{t.medicines.inStock}</option>
                <option value="limited_stock">{t.medicines.limitedStock}</option>
                <option value="out_of_stock">{t.medicines.outOfStock}</option>
                <option value="unconfirmed">{t.medicines.unconfirmed}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
                {t.medicines.medicineType}
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2 text-xs text-[#1F2937] focus:border-[#13865B] focus:outline-none"
              >
                <option value="all">{t.medicines.allTypes}</option>
                <option value="otc">{t.medicines.otcWellness}</option>
                <option value="rx">{t.medicines.rxRequired}</option>
                <option value="check_with_pharmacist">{t.medicines.askPharmacist}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1.5">
                {t.medicines.brand}
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2 text-xs text-[#1F2937] focus:border-[#13865B] focus:outline-none"
              >
                <option value="all">{t.medicines.allBrands}</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Disclaimer box */}
          <div className="rounded-2xl border border-[#D5E7DE] bg-[#F1F8F4] p-4 text-[11.5px] leading-relaxed text-[#374151]">
            <p className="font-semibold text-[#075B43] mb-1">
              {t.medicines.cantFindTitle}
            </p>
            <p>
              {t.medicines.cantFindDesc}
            </p>
            <Link
              href="/enquiry"
              className="mt-2.5 inline-block text-xs font-semibold text-[#13865B] hover:underline"
            >
              {t.medicines.cantFindCta}
            </Link>
          </div>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-4 text-xs text-[#64748B]">
            <span>
              {loading
                ? t.medicines.updating
                : `${t.medicines.showingPrefix} ${items.length} / ${totalCount} ${t.medicines.showingSuffix}`}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-medium text-[#13865B] hover:underline"
              >
                {t.medicines.clearAll}
              </button>
            )}
          </div>

          {error && (
            <div className="rounded-2xl border border-[#FECACA] bg-[#FEE2E2] p-4 text-sm text-[#991B1B] mb-4">
              {error}
            </div>
          )}

          {items.length === 0 && !loading ? (
            <div className="rounded-2xl border border-[#E2EBE6] bg-white p-10 text-center">
              <Search className="w-8 h-8 text-[#94A3B8] mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[#1F2937]">
                {t.medicines.emptyTitle}
              </h3>
              <p className="text-sm text-[#64748B] mt-1 max-w-md mx-auto">
                {t.medicines.emptyDesc}
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-[#DCE7E0] px-4 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F4F8F6]"
                >
                  {t.medicines.resetSearch}
                </button>
                <Link
                  href={`/enquiry${q.trim() ? `?medicine=${encodeURIComponent(q.trim())}` : ""}`}
                  className="rounded-xl bg-[#13865B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#075B43]"
                >
                  {t.medicines.enquireBtn}
                </Link>
              </div>
            </div>
          ) : layout === "list" ? (
            <div className="space-y-3">
              {items.map((med) => (
                <MedicineCard
                  key={med.id}
                  medicine={med}
                  whatsappNumber={whatsappNumber}
                  layout="list"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((med) => (
                <MedicineCard
                  key={med.id}
                  medicine={med}
                  whatsappNumber={whatsappNumber}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-[#DCE7E0] bg-white px-3.5 py-2 text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5] disabled:opacity-40"
              >
                {locale === "hi" ? "पिछला" : "Prev"}
              </button>
              <span className="px-3 text-xs font-semibold text-[#075B43]">
                {locale === "hi"
                  ? `पेज ${page} / ${totalPages}`
                  : `Page ${page} of ${totalPages}`}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-xl border border-[#DCE7E0] bg-white px-3.5 py-2 text-xs font-medium text-[#1F2937] hover:bg-[#F3F8F5] disabled:opacity-40"
              >
                {locale === "hi" ? "अगला" : "Next"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
