import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  AdminActivityLog,
  AdminEnquiryView,
  AdminMedicineView,
  HealthArticle,
  MedicineCategory,
  PharmacyBundle,
  PublicMedicineView,
} from "@/lib/types";
import { isStockStale } from "@/lib/utils";

/**
 * Supabase PostgreSQL + Private/Public Storage adapter.
 * Activated automatically when NEXT_PUBLIC_DATA_MODE=supabase and keys are set.
 * Runs server-side only using SUPABASE_SERVICE_ROLE_KEY for admin mutations
 * and private bucket access (never exposed to browser clients).
 */

export function isSupabaseBackendActive(): boolean {
  return (
    process.env.NEXT_PUBLIC_DATA_MODE === "supabase" &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function getSupabaseAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase URL or Service Role Key is missing.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getPublicBucket(): string {
  return process.env.SUPABASE_PUBLIC_BUCKET || "public-assets";
}

export function getPrivateBucket(): string {
  return process.env.SUPABASE_PRIVATE_BUCKET || "private-documents";
}

export async function sbGetPharmacyBundle(): Promise<PharmacyBundle | null> {
  const sb = getSupabaseAdminClient();
  const { data: profile } = await sb
    .from("pharmacy_profiles")
    .select("*")
    .eq("slug", "primary")
    .maybeSingle();

  if (!profile) return null;

  const [licRes, pharmRes, regRes, hrsRes, catRes] = await Promise.all([
    sb.from("pharmacy_licences").select("*").eq("pharmacy_id", profile.id),
    sb.from("pharmacists").select("*").eq("pharmacy_id", profile.id).eq("is_active", true),
    sb.from("pharmacist_registrations").select("*"),
    sb.from("pharmacy_business_hours").select("*").eq("pharmacy_id", profile.id),
    sb.from("medicine_categories").select("*").order("sort_order", { ascending: true }),
  ]);

  const pharmacists = (pharmRes.data || []).map((p) => ({
    ...p,
    registration: (regRes.data || []).find((r) => r.pharmacist_id === p.id) || null,
  }));

  const sortedHours = (hrsRes.data || []).slice().sort((a, b) => {
    const ao = a.day_of_week === 0 ? 7 : a.day_of_week;
    const bo = b.day_of_week === 0 ? 7 : b.day_of_week;
    return ao - bo;
  });

  return {
    profile,
    licences: licRes.data || [],
    pharmacists,
    hours: sortedHours,
    categories: (catRes.data || []) as MedicineCategory[],
  };
}

export async function sbListPublicMedicines(params: {
  q?: string;
  category?: string;
  brand?: string;
  availability?: string;
  type?: string;
  featured?: boolean;
  sort?: "name_asc" | "name_desc" | "price_asc" | "price_desc" | "updated_desc";
  page?: number;
  limit?: number;
}): Promise<{
  items: PublicMedicineView[];
  brands: string[];
  total: number;
  page: number;
  totalPages: number;
  lastUpdatedAt: string | null;
  isSampleInventory: boolean;
  staleThresholdDays: number;
}> {
  const sb = getSupabaseAdminClient();
  const [{ data: profile }, { data: rows }] = await Promise.all([
    sb
      .from("pharmacy_profiles")
      .select("last_inventory_update_at, is_sample_inventory, stale_threshold_days")
      .eq("slug", "primary")
      .maybeSingle(),
    sb.from("public_medicine_catalog").select("*"),
  ]);

  const threshold = profile?.stale_threshold_days ?? 7;
  const all: PublicMedicineView[] = (rows || []).map((r) => ({
    ...r,
    mrp: Number(r.mrp ?? 0),
    selling_price: Number(r.selling_price ?? 0),
    discount_percent: Number(r.discount_percent ?? 0),
    is_stale: isStockStale(r.last_stock_updated_at, threshold),
  }));

  const brands = Array.from(new Set(all.map((m) => m.brand_name).filter(Boolean))).sort();
  let items = all;

  if (params.q?.trim()) {
    const needle = params.q.trim().toLowerCase();
    items = items.filter((m) =>
      [m.medicine_code, m.name, m.generic_name, m.brand_name, m.manufacturer, m.composition, m.strength]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }
  if (params.category && params.category !== "all") {
    items = items.filter((m) => m.category_slug === params.category);
  }
  if (params.brand && params.brand !== "all") {
    items = items.filter((m) => m.brand_name.toLowerCase() === params.brand!.toLowerCase());
  }
  if (params.availability && params.availability !== "all") {
    items = items.filter((m) => m.availability === params.availability);
  }
  if (params.type && params.type !== "all") {
    if (params.type === "rx") {
      items = items.filter(
        (m) => m.prescription_category === "rx_schedule_h" || m.prescription_category === "rx_schedule_h1"
      );
    } else if (params.type === "otc") {
      items = items.filter(
        (m) => m.prescription_category === "otc" || m.prescription_category === "general_wellness"
      );
    } else {
      items = items.filter((m) => m.prescription_category === params.type);
    }
  }
  if (params.featured) items = items.filter((m) => m.is_featured);

  switch (params.sort) {
    case "name_desc":
      items.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "price_asc":
      items.sort((a, b) => a.selling_price - b.selling_price);
      break;
    case "price_desc":
      items.sort((a, b) => b.selling_price - a.selling_price);
      break;
    case "updated_desc":
      items.sort((a, b) => b.last_stock_updated_at.localeCompare(a.last_stock_updated_at));
      break;
    default:
      items.sort((a, b) => a.name.localeCompare(b.name));
  }

  const total = items.length;
  const page = Math.max(1, params.page || 1);
  const limit = params.limit && params.limit > 0 ? params.limit : total || 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const paged = params.limit ? items.slice((page - 1) * limit, page * limit) : items;

  return {
    items: paged,
    brands,
    total,
    page,
    totalPages,
    lastUpdatedAt: profile?.last_inventory_update_at ?? null,
    isSampleInventory: Boolean(profile?.is_sample_inventory),
    staleThresholdDays: threshold,
  };
}

export async function sbListPublishedArticles(category?: string): Promise<HealthArticle[]> {
  const sb = getSupabaseAdminClient();
  let query = sb
    .from("health_articles")
    .select("*")
    .eq("is_published", true)
    .order("published_at", { ascending: false });
  if (category && category !== "all") {
    query = query.ilike("category", category);
  }
  const { data } = await query;
  return (data || []) as HealthArticle[];
}

export async function sbListAdminEnquiries(): Promise<AdminEnquiryView[]> {
  const sb = getSupabaseAdminClient();
  const [enqRes, rxRes] = await Promise.all([
    sb.from("customer_enquiries").select("*").order("created_at", { ascending: false }),
    sb.from("prescription_uploads").select("*"),
  ]);
  return (enqRes.data || []).map((e) => ({
    ...e,
    prescriptions: (rxRes.data || []).filter((r) => r.enquiry_id === e.id),
  })) as AdminEnquiryView[];
}

export async function sbGetActivityLogs(limit = 50): Promise<AdminActivityLog[]> {
  const sb = getSupabaseAdminClient();
  const { data } = await sb
    .from("admin_activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data || []) as AdminActivityLog[];
}

export async function sbUploadPrivateFile(
  relPath: string,
  buffer: Buffer,
  contentType: string
): Promise<string> {
  const sb = getSupabaseAdminClient();
  const { error } = await sb.storage
    .from(getPrivateBucket())
    .upload(relPath, buffer, { contentType, upsert: false });
  if (error) throw new Error(error.message);
  return relPath;
}

export async function sbUploadPublicImage(
  relPath: string,
  buffer: Buffer,
  contentType: string
): Promise<string> {
  const sb = getSupabaseAdminClient();
  const bucket = getPublicBucket();
  const { error } = await sb.storage
    .from(bucket)
    .upload(relPath, buffer, { contentType, upsert: false });
  if (error) throw new Error(error.message);
  const { data } = sb.storage.from(bucket).getPublicUrl(relPath);
  return data.publicUrl;
}

export async function sbDownloadPrivateFile(relPath: string): Promise<Buffer> {
  const sb = getSupabaseAdminClient();
  const { data, error } = await sb.storage.from(getPrivateBucket()).download(relPath);
  if (error || !data) throw new Error(error?.message || "Private file not found");
  return Buffer.from(await data.arrayBuffer());
}

export async function sbListAdminMedicines(includeArchived = false): Promise<AdminMedicineView[]> {
  const sb = getSupabaseAdminClient();
  let query = sb
    .from("medicines")
    .select("*, medicine_categories(slug, name, name_hi), medicine_inventory(*)")
    .order("medicine_code", { ascending: true });
  if (!includeArchived) query = query.eq("is_archived", false);

  const [{ data: profile }, { data: rows }] = await Promise.all([
    sb.from("pharmacy_profiles").select("stale_threshold_days").eq("slug", "primary").maybeSingle(),
    query,
  ]);
  const threshold = profile?.stale_threshold_days ?? 7;

  return (rows || []).map((m) => {
    const inv = Array.isArray(m.medicine_inventory) ? m.medicine_inventory[0] : m.medicine_inventory;
    const cat = Array.isArray(m.medicine_categories) ? m.medicine_categories[0] : m.medicine_categories;
    const mrp = Number(inv?.mrp ?? 0);
    const sell = Number(inv?.selling_price ?? mrp);
    const lastUpd = inv?.last_stock_updated_at || m.updated_at;
    return {
      id: m.id,
      medicine_code: m.medicine_code,
      category_id: m.category_id,
      category_slug: cat?.slug || "uncategorized",
      category_name: cat?.name || "General",
      category_name_hi: cat?.name_hi || "सामान्य",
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
      is_archived: m.is_archived,
      mrp,
      selling_price: sell,
      discount_percent: mrp > 0 ? Math.max(0, Math.round(((mrp - sell) / mrp) * 1000) / 10) : 0,
      stock_quantity: Number(inv?.stock_quantity ?? 0),
      low_stock_threshold: Number(inv?.low_stock_threshold ?? 10),
      availability: inv?.availability || "unconfirmed",
      expiry_date: inv?.expiry_date || null,
      batch_number: inv?.batch_number || "",
      last_stock_updated_at: lastUpd,
      is_stale: isStockStale(lastUpd, threshold),
      updated_at: m.updated_at,
    };
  });
}
