import fs from "fs";
import path from "path";
import crypto from "crypto";
import type {
  AdminActivityLog,
  AdminEnquiryView,
  AdminMedicineView,
  AvailabilityStatus,
  BusinessHour,
  CustomerEnquiry,
  DashboardMetrics,
  EnquiryStatus,
  EnquiryType,
  HealthArticle,
  InventoryUpdateLog,
  Medicine,
  MedicineCategory,
  MedicineInventory,
  Pharmacist,
  PharmacistRegistration,
  PharmacyBundle,
  PharmacyLicence,
  PharmacyProfile,
  PrescriptionCategory,
  PrescriptionUpload,
  PublicMedicineView,
  StockImportHistory,
} from "@/lib/types";
import type { AdminSession } from "@/lib/auth";
import { buildInitialSeedData, type LocalStoreData } from "./seed";
import { generateEnquiryCode, isStockStale } from "@/lib/utils";

const IS_VERCEL = Boolean(process.env.VERCEL);
const BASE_WRITABLE_DIR = IS_VERCEL ? "/tmp/pharmacy-portal" : process.cwd();
const DATA_DIR = path.join(BASE_WRITABLE_DIR, "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
export const PRIVATE_STORAGE_DIR = path.join(BASE_WRITABLE_DIR, "storage", "private");
export const PUBLIC_UPLOADS_DIR = IS_VERCEL
  ? path.join(BASE_WRITABLE_DIR, "uploads")
  : path.join(process.cwd(), "public", "uploads");

let memoryStore: LocalStoreData | null = null;

function ensureDirs(): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(PRIVATE_STORAGE_DIR)) fs.mkdirSync(PRIVATE_STORAGE_DIR, { recursive: true });
    if (!fs.existsSync(PUBLIC_UPLOADS_DIR)) fs.mkdirSync(PUBLIC_UPLOADS_DIR, { recursive: true });
    return true;
  } catch {
    return false;
  }
}

function readStore(): LocalStoreData {
  if (!ensureDirs()) {
    if (!memoryStore) memoryStore = buildInitialSeedData();
    return memoryStore;
  }
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const initial = memoryStore ?? buildInitialSeedData();
      memoryStore = initial;
      writeStore(initial);
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalStoreData;
    memoryStore = parsed;
    return parsed;
  } catch {
    if (!memoryStore) memoryStore = buildInitialSeedData();
    return memoryStore;
  }
}

function writeStore(data: LocalStoreData): void {
  memoryStore = data;
  if (!ensureDirs()) return;
  try {
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmpPath, STORE_PATH);
  } catch {
    // Graceful fallback to in-memory store on read-only serverless runtimes
  }
}

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function discountPercent(mrp: number, selling: number): number {
  if (!mrp || mrp <= 0) return 0;
  return Math.max(0, Math.round(((mrp - selling) / mrp) * 1000) / 10);
}

function logActivity(
  store: LocalStoreData,
  session: AdminSession,
  action: string,
  entity_type: string,
  entity_id: string,
  summary: string,
  previous_values: Record<string, unknown> | null = null,
  new_values: Record<string, unknown> | null = null
): void {
  const entry: AdminActivityLog = {
    id: newId("act"),
    admin_user_id: session.userId,
    admin_email: session.email,
    action,
    entity_type,
    entity_id,
    summary,
    previous_values,
    new_values,
    created_at: new Date().toISOString(),
  };
  store.activity_logs.unshift(entry);
  if (store.activity_logs.length > 500) store.activity_logs.length = 500;
}

function toPublicMedicine(
  med: Medicine,
  inv: MedicineInventory | undefined,
  categories: MedicineCategory[],
  staleThresholdDays: number
): PublicMedicineView {
  const cat = categories.find((c) => c.id === med.category_id);
  const mrp = inv?.mrp ?? 0;
  const selling = inv?.selling_price ?? mrp;
  const lastUpdated = inv?.last_stock_updated_at ?? med.updated_at;
  return {
    id: med.id,
    medicine_code: med.medicine_code,
    category_id: med.category_id,
    category_slug: cat?.slug ?? "uncategorized",
    category_name: cat?.name ?? "General",
    category_name_hi: cat?.name_hi ?? "सामान्य",
    name: med.name,
    generic_name: med.generic_name,
    brand_name: med.brand_name,
    manufacturer: med.manufacturer,
    composition: med.composition,
    strength: med.strength,
    dosage_form: med.dosage_form,
    pack_size: med.pack_size,
    prescription_category: med.prescription_category,
    storage_instructions: med.storage_instructions,
    image_url: med.image_url,
    is_featured: med.is_featured,
    mrp,
    selling_price: selling,
    discount_percent: discountPercent(mrp, selling),
    availability: inv?.availability ?? "unconfirmed",
    last_stock_updated_at: lastUpdated,
    is_stale: isStockStale(lastUpdated, staleThresholdDays),
    updated_at: med.updated_at,
  };
}

function toAdminMedicine(
  med: Medicine,
  inv: MedicineInventory | undefined,
  categories: MedicineCategory[],
  staleThresholdDays: number
): AdminMedicineView {
  return {
    ...toPublicMedicine(med, inv, categories, staleThresholdDays),
    stock_quantity: inv?.stock_quantity ?? 0,
    low_stock_threshold: inv?.low_stock_threshold ?? 10,
    expiry_date: inv?.expiry_date ?? null,
    batch_number: inv?.batch_number ?? "",
    is_archived: med.is_archived,
  };
}

// -----------------------------------------------------------------------------
// PUBLIC READS
// -----------------------------------------------------------------------------

export function getPharmacyBundle(): PharmacyBundle {
  const store = readStore();
  const pharmacists = store.pharmacists
    .filter((p) => p.is_active)
    .map((p) => ({
      ...p,
      registration:
        store.pharmacist_registrations.find((r) => r.pharmacist_id === p.id) ?? null,
    }));

  const sortedHours = [...store.hours].sort((a, b) => {
    const ao = a.day_of_week === 0 ? 7 : a.day_of_week;
    const bo = b.day_of_week === 0 ? 7 : b.day_of_week;
    return ao - bo;
  });

  return {
    profile: store.profile,
    licences: store.licences,
    pharmacists,
    hours: sortedHours,
    categories: [...store.categories]
      .filter((c) => c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

export interface MedicineQuery {
  q?: string;
  category?: string;
  brand?: string;
  availability?: string;
  type?: string;
  featured?: boolean;
  sort?: "name_asc" | "name_desc" | "price_asc" | "price_desc" | "updated_desc";
  page?: number;
  limit?: number;
}

export function listPublicMedicines(query: MedicineQuery = {}): {
  items: PublicMedicineView[];
  brands: string[];
  total: number;
  page: number;
  totalPages: number;
  lastUpdatedAt: string | null;
  isSampleInventory: boolean;
  staleThresholdDays: number;
} {
  const store = readStore();
  const threshold = store.profile.stale_threshold_days || 7;
  const activeMeds = store.medicines.filter((m) => !m.is_archived);
  const allPublic = activeMeds.map((m) =>
    toPublicMedicine(
      m,
      store.inventory.find((i) => i.medicine_id === m.id),
      store.categories,
      threshold
    )
  );

  const brands = Array.from(
    new Set(allPublic.map((m) => m.brand_name).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  let items = allPublic;

  if (query.q && query.q.trim()) {
    const needle = query.q.trim().toLowerCase();
    items = items.filter((m) =>
      [
        m.medicine_code,
        m.name,
        m.generic_name,
        m.brand_name,
        m.manufacturer,
        m.composition,
        m.strength,
        m.category_name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }

  if (query.category && query.category !== "all") {
    items = items.filter((m) => m.category_slug === query.category);
  }
  if (query.brand && query.brand !== "all") {
    items = items.filter(
      (m) => m.brand_name.toLowerCase() === query.brand!.toLowerCase()
    );
  }
  if (query.availability && query.availability !== "all") {
    items = items.filter((m) => m.availability === query.availability);
  }
  if (query.type && query.type !== "all") {
    if (query.type === "rx") {
      items = items.filter(
        (m) =>
          m.prescription_category === "rx_schedule_h" ||
          m.prescription_category === "rx_schedule_h1"
      );
    } else if (query.type === "otc") {
      items = items.filter(
        (m) =>
          m.prescription_category === "otc" ||
          m.prescription_category === "general_wellness"
      );
    } else {
      items = items.filter((m) => m.prescription_category === query.type);
    }
  }
  if (query.featured) {
    items = items.filter((m) => m.is_featured);
  }

  switch (query.sort) {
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
      items.sort((a, b) =>
        b.last_stock_updated_at.localeCompare(a.last_stock_updated_at)
      );
      break;
    case "name_asc":
    default:
      items.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }

  const total = items.length;
  const page = Math.max(1, query.page || 1);
  const limit = query.limit && query.limit > 0 ? query.limit : 0;
  const totalPages = limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1;
  const pagedItems = limit > 0 ? items.slice((page - 1) * limit, page * limit) : items;

  return {
    items: pagedItems,
    brands,
    total,
    page,
    totalPages,
    lastUpdatedAt: store.profile.last_inventory_update_at,
    isSampleInventory: store.profile.is_sample_inventory,
    staleThresholdDays: threshold,
  };
}

export function getRelatedMedicines(medicine: PublicMedicineView, max = 4): PublicMedicineView[] {
  const all = listPublicMedicines().items;
  const sameCategory = all.filter(
    (m) => m.id !== medicine.id && m.category_slug === medicine.category_slug
  );
  const sameGeneric = all.filter(
    (m) =>
      m.id !== medicine.id &&
      m.category_slug !== medicine.category_slug &&
      medicine.generic_name &&
      m.generic_name.toLowerCase() === medicine.generic_name.toLowerCase()
  );
  return [...sameGeneric, ...sameCategory]
    .sort((a, b) => (a.availability === "in_stock" ? -1 : 1) - (b.availability === "in_stock" ? -1 : 1))
    .slice(0, max);
}

export function getPublicMedicineById(idOrCode: string): PublicMedicineView | null {
  const store = readStore();
  const med = store.medicines.find(
    (m) =>
      !m.is_archived &&
      (m.id === idOrCode || m.medicine_code.toLowerCase() === idOrCode.toLowerCase())
  );
  if (!med) return null;
  const inv = store.inventory.find((i) => i.medicine_id === med.id);
  return toPublicMedicine(
    med,
    inv,
    store.categories,
    store.profile.stale_threshold_days || 7
  );
}

export function listPublishedArticles(category?: string): HealthArticle[] {
  const store = readStore();
  let items = store.articles.filter((a) => a.is_published);
  if (category && category !== "all") {
    items = items.filter((a) => a.category.toLowerCase() === category.toLowerCase());
  }
  return items.sort((a, b) => b.published_at.localeCompare(a.published_at));
}

export function getArticleBySlug(slug: string): HealthArticle | null {
  const store = readStore();
  return store.articles.find((a) => a.is_published && a.slug === slug) ?? null;
}

// -----------------------------------------------------------------------------
// CUSTOMER ENQUIRIES & PRIVATE PRESCRIPTION UPLOADS
// -----------------------------------------------------------------------------

export function createCustomerEnquiry(input: {
  enquiry_type: EnquiryType;
  customer_name: string;
  mobile_number: string;
  medicine_id?: string | null;
  medicine_name?: string;
  message?: string;
  consent_given: boolean;
  prescriptionFile?: {
    storage_path: string;
    original_filename: string;
    mime_type: string;
    file_size_bytes: number;
  };
}): CustomerEnquiry {
  const store = readStore();
  const now = new Date().toISOString();
  const enquiryId = newId("enq");
  let code = generateEnquiryCode();
  while (store.enquiries.some((e) => e.enquiry_code === code)) {
    code = generateEnquiryCode();
  }

  const enquiry: CustomerEnquiry = {
    id: enquiryId,
    enquiry_code: code,
    enquiry_type: input.enquiry_type,
    customer_name: input.customer_name,
    mobile_number: input.mobile_number,
    medicine_id: input.medicine_id ?? null,
    medicine_name: input.medicine_name ?? "",
    message: input.message ?? "",
    consent_given: input.consent_given,
    status: "new",
    internal_notes: "",
    assigned_admin_id: null,
    created_at: now,
    updated_at: now,
  };

  store.enquiries.unshift(enquiry);

  if (input.prescriptionFile) {
    const retention = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
    const rx: PrescriptionUpload = {
      id: newId("rx"),
      enquiry_id: enquiryId,
      storage_path: input.prescriptionFile.storage_path,
      original_filename: input.prescriptionFile.original_filename,
      mime_type: input.prescriptionFile.mime_type,
      file_size_bytes: input.prescriptionFile.file_size_bytes,
      retention_delete_after: retention,
      reviewed_by_admin_id: null,
      reviewed_at: null,
      created_at: now,
    };
    store.prescriptions.unshift(rx);
  }

  writeStore(store);
  return enquiry;
}

// -----------------------------------------------------------------------------
// ADMIN OPERATIONS
// -----------------------------------------------------------------------------

export function getDashboardMetrics(): DashboardMetrics {
  const store = readStore();
  const threshold = store.profile.stale_threshold_days || 7;
  const active = store.medicines.filter((m) => !m.is_archived);

  let in_stock = 0;
  let limited_stock = 0;
  let out_of_stock = 0;
  let unconfirmed = 0;
  let stale_count = 0;
  let expiring_soon_count = 0;
  const nowMs = Date.now();
  const sixtyDaysMs = 60 * 24 * 60 * 60 * 1000;

  for (const med of active) {
    const inv = store.inventory.find((i) => i.medicine_id === med.id);
    const status = inv?.availability ?? "unconfirmed";
    if (status === "in_stock") in_stock++;
    else if (status === "limited_stock") limited_stock++;
    else if (status === "out_of_stock") out_of_stock++;
    else unconfirmed++;

    if (isStockStale(inv?.last_stock_updated_at ?? med.updated_at, threshold)) {
      stale_count++;
    }
    if (inv?.expiry_date) {
      const expMs = new Date(inv.expiry_date).getTime();
      if (!Number.isNaN(expMs) && expMs - nowMs <= sixtyDaysMs) {
        expiring_soon_count++;
      }
    }
  }

  const pending_enquiries = store.enquiries.filter(
    (e) => e.status === "new" || e.status === "under_review" || e.status === "awaiting_customer"
  ).length;

  const pending_prescriptions = store.enquiries.filter(
    (e) =>
      e.enquiry_type === "prescription" &&
      (e.status === "new" || e.status === "under_review")
  ).length;

  const category_breakdown = store.categories
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((cat) => {
      const catMeds = active.filter((m) => m.category_id === cat.id);
      const catInStock = catMeds.filter((m) => {
        const inv = store.inventory.find((i) => i.medicine_id === m.id);
        return inv?.availability === "in_stock";
      }).length;
      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        count: catMeds.length,
        in_stock: catInStock,
        icon_name: cat.icon_name,
      };
    });

  return {
    total_medicines: active.length,
    in_stock,
    limited_stock,
    out_of_stock,
    unconfirmed,
    stale_count,
    expiring_soon_count,
    last_inventory_update_at: store.profile.last_inventory_update_at,
    pending_enquiries,
    pending_prescriptions,
    category_breakdown,
  };
}

export function listAdminMedicines(includeArchived = false): AdminMedicineView[] {
  const store = readStore();
  const threshold = store.profile.stale_threshold_days || 7;
  return store.medicines
    .filter((m) => includeArchived || !m.is_archived)
    .map((m) =>
      toAdminMedicine(
        m,
        store.inventory.find((i) => i.medicine_id === m.id),
        store.categories,
        threshold
      )
    )
    .sort((a, b) => a.medicine_code.localeCompare(b.medicine_code));
}

export function createAdminMedicine(
  input: {
    medicine_code?: string;
    category_id?: string | null;
    name: string;
    generic_name?: string;
    brand_name?: string;
    manufacturer?: string;
    composition?: string;
    strength?: string;
    dosage_form?: string;
    pack_size?: string;
    prescription_category: PrescriptionCategory;
    storage_instructions?: string;
    image_url?: string;
    is_featured?: boolean;
    mrp: number;
    selling_price: number;
    stock_quantity: number;
    low_stock_threshold: number;
    availability: AvailabilityStatus;
    expiry_date?: string | null;
    batch_number?: string;
    notes?: string;
  },
  session: AdminSession
): AdminMedicineView {
  const store = readStore();
  const now = new Date().toISOString();

  let code = input.medicine_code?.trim().toUpperCase() || "";
  if (!code) {
    const nextNum = store.medicines.length + 1;
    code = `MED-${String(nextNum).padStart(3, "0")}`;
    while (store.medicines.some((m) => m.medicine_code.toUpperCase() === code)) {
      code = `MED-${String(Math.floor(100 + Math.random() * 900))}`;
    }
  } else if (store.medicines.some((m) => m.medicine_code.toUpperCase() === code)) {
    throw new Error(`Medicine ID "${code}" already exists.`);
  }

  const medId = newId("med");
  const med: Medicine = {
    id: medId,
    medicine_code: code,
    category_id: input.category_id ?? null,
    name: input.name,
    generic_name: input.generic_name ?? "",
    brand_name: input.brand_name ?? "",
    manufacturer: input.manufacturer ?? "",
    composition: input.composition ?? "",
    strength: input.strength ?? "",
    dosage_form: input.dosage_form ?? "Tablet",
    pack_size: input.pack_size ?? "",
    prescription_category: input.prescription_category,
    storage_instructions: input.storage_instructions ?? "",
    image_url: input.image_url ?? "",
    is_featured: Boolean(input.is_featured),
    is_archived: false,
    created_at: now,
    updated_at: now,
  };

  const inv: MedicineInventory = {
    id: newId("inv"),
    medicine_id: medId,
    mrp: input.mrp,
    selling_price: input.selling_price,
    stock_quantity: input.stock_quantity,
    low_stock_threshold: input.low_stock_threshold,
    availability: input.availability,
    expiry_date: input.expiry_date || null,
    batch_number: input.batch_number ?? "",
    last_stock_updated_at: now,
    updated_by_admin_id: session.userId,
    created_at: now,
    updated_at: now,
  };

  store.medicines.push(med);
  store.inventory.push(inv);
  store.profile.last_inventory_update_at = now;
  store.profile.updated_at = now;

  store.inventory_logs.unshift({
    id: newId("log"),
    medicine_id: medId,
    medicine_code: code,
    medicine_name: med.name,
    admin_user_id: session.userId,
    admin_email: session.email,
    change_source: "create",
    previous_values: null,
    new_values: {
      mrp: inv.mrp,
      selling_price: inv.selling_price,
      stock_quantity: inv.stock_quantity,
      availability: inv.availability,
    },
    notes: input.notes || "Created medicine record",
    created_at: now,
  });

  logActivity(
    store,
    session,
    "create_medicine",
    "medicine",
    medId,
    `Added medicine ${code} (${med.name})`,
    null,
    { mrp: inv.mrp, selling_price: inv.selling_price, availability: inv.availability }
  );

  writeStore(store);
  return toAdminMedicine(med, inv, store.categories, store.profile.stale_threshold_days || 7);
}

export function updateAdminMedicine(
  id: string,
  patch: Partial<{
    category_id: string | null;
    name: string;
    generic_name: string;
    brand_name: string;
    manufacturer: string;
    composition: string;
    strength: string;
    dosage_form: string;
    pack_size: string;
    prescription_category: PrescriptionCategory;
    storage_instructions: string;
    image_url: string;
    is_featured: boolean;
    is_archived: boolean;
    mrp: number;
    selling_price: number;
    stock_quantity: number;
    low_stock_threshold: number;
    availability: AvailabilityStatus;
    expiry_date: string | null;
    batch_number: string;
    notes: string;
  }>,
  session: AdminSession
): AdminMedicineView {
  const store = readStore();
  const med = store.medicines.find((m) => m.id === id);
  if (!med) throw new Error("Medicine not found.");

  let inv = store.inventory.find((i) => i.medicine_id === med.id);
  const now = new Date().toISOString();
  if (!inv) {
    inv = {
      id: newId("inv"),
      medicine_id: med.id,
      mrp: 0,
      selling_price: 0,
      stock_quantity: 0,
      low_stock_threshold: 10,
      availability: "unconfirmed",
      expiry_date: null,
      batch_number: "",
      last_stock_updated_at: now,
      updated_by_admin_id: session.userId,
      created_at: now,
      updated_at: now,
    };
    store.inventory.push(inv);
  }

  const nextMrp = patch.mrp ?? inv.mrp;
  const nextSell = patch.selling_price ?? inv.selling_price;
  if (nextSell > nextMrp) {
    throw new Error("Selling price cannot exceed MRP.");
  }

  const prevSnapshot = {
    name: med.name,
    mrp: inv.mrp,
    selling_price: inv.selling_price,
    stock_quantity: inv.stock_quantity,
    availability: inv.availability,
    is_archived: med.is_archived,
  };

  if (patch.category_id !== undefined) med.category_id = patch.category_id;
  if (patch.name !== undefined) med.name = patch.name;
  if (patch.generic_name !== undefined) med.generic_name = patch.generic_name;
  if (patch.brand_name !== undefined) med.brand_name = patch.brand_name;
  if (patch.manufacturer !== undefined) med.manufacturer = patch.manufacturer;
  if (patch.composition !== undefined) med.composition = patch.composition;
  if (patch.strength !== undefined) med.strength = patch.strength;
  if (patch.dosage_form !== undefined) med.dosage_form = patch.dosage_form;
  if (patch.pack_size !== undefined) med.pack_size = patch.pack_size;
  if (patch.prescription_category !== undefined)
    med.prescription_category = patch.prescription_category;
  if (patch.storage_instructions !== undefined)
    med.storage_instructions = patch.storage_instructions;
  if (patch.image_url !== undefined) med.image_url = patch.image_url;
  if (patch.is_featured !== undefined) med.is_featured = patch.is_featured;
  if (patch.is_archived !== undefined) med.is_archived = patch.is_archived;
  med.updated_at = now;

  if (patch.mrp !== undefined) inv.mrp = patch.mrp;
  if (patch.selling_price !== undefined) inv.selling_price = patch.selling_price;
  if (patch.stock_quantity !== undefined) inv.stock_quantity = patch.stock_quantity;
  if (patch.low_stock_threshold !== undefined)
    inv.low_stock_threshold = patch.low_stock_threshold;
  if (patch.availability !== undefined) inv.availability = patch.availability;
  if (patch.expiry_date !== undefined) inv.expiry_date = patch.expiry_date;
  if (patch.batch_number !== undefined) inv.batch_number = patch.batch_number;
  inv.last_stock_updated_at = now;
  inv.updated_by_admin_id = session.userId;
  inv.updated_at = now;

  store.profile.last_inventory_update_at = now;
  store.profile.updated_at = now;

  const newSnapshot = {
    name: med.name,
    mrp: inv.mrp,
    selling_price: inv.selling_price,
    stock_quantity: inv.stock_quantity,
    availability: inv.availability,
    is_archived: med.is_archived,
  };

  const changeSource =
    patch.is_archived === true
      ? "archive"
      : patch.is_archived === false
        ? "restore"
        : "manual";

  store.inventory_logs.unshift({
    id: newId("log"),
    medicine_id: med.id,
    medicine_code: med.medicine_code,
    medicine_name: med.name,
    admin_user_id: session.userId,
    admin_email: session.email,
    change_source: changeSource,
    previous_values: prevSnapshot,
    new_values: newSnapshot,
    notes: patch.notes || `Updated via Admin Dashboard (${changeSource})`,
    created_at: now,
  });

  logActivity(
    store,
    session,
    changeSource === "archive" ? "archive_medicine" : "update_medicine",
    "medicine",
    med.id,
    `${changeSource === "archive" ? "Archived" : "Updated"} ${med.medicine_code} (${med.name})`,
    prevSnapshot,
    newSnapshot
  );

  writeStore(store);
  return toAdminMedicine(med, inv, store.categories, store.profile.stale_threshold_days || 7);
}

export interface BulkImportRowInput {
  medicine_code: string;
  name: string;
  brand_name: string;
  strength: string;
  mrp: number;
  selling_price: number;
  stock_quantity: number;
  availability: AvailabilityStatus;
}

export function applyBulkStockImport(
  rows: BulkImportRowInput[],
  meta: {
    file_name: string;
    file_format: "csv" | "xlsx";
    total_rows: number;
    skipped_count: number;
    error_count: number;
    errors?: Array<{ row: number; reason: string }>;
    duplicates?: string[];
  },
  session: AdminSession
): StockImportHistory {
  const store = readStore();
  const now = new Date().toISOString();
  let updated_count = 0;
  let created_count = 0;

  for (const row of rows) {
    const code = row.medicine_code.trim().toUpperCase();
    const existingMed = store.medicines.find(
      (m) => m.medicine_code.toUpperCase() === code
    );

    if (existingMed) {
      let inv = store.inventory.find((i) => i.medicine_id === existingMed.id);
      const prev = inv
        ? {
            mrp: inv.mrp,
            selling_price: inv.selling_price,
            stock_quantity: inv.stock_quantity,
            availability: inv.availability,
          }
        : null;

      if (!inv) {
        inv = {
          id: newId("inv"),
          medicine_id: existingMed.id,
          mrp: row.mrp,
          selling_price: row.selling_price,
          stock_quantity: row.stock_quantity,
          low_stock_threshold: 10,
          availability: row.availability,
          expiry_date: null,
          batch_number: "",
          last_stock_updated_at: now,
          updated_by_admin_id: session.userId,
          created_at: now,
          updated_at: now,
        };
        store.inventory.push(inv);
      } else {
        inv.mrp = row.mrp;
        inv.selling_price = row.selling_price;
        inv.stock_quantity = row.stock_quantity;
        inv.availability = row.availability;
        inv.last_stock_updated_at = now;
        inv.updated_by_admin_id = session.userId;
        inv.updated_at = now;
      }

      if (row.name) existingMed.name = row.name;
      if (row.brand_name) existingMed.brand_name = row.brand_name;
      if (row.strength) existingMed.strength = row.strength;
      existingMed.is_archived = false;
      existingMed.updated_at = now;

      store.inventory_logs.unshift({
        id: newId("log"),
        medicine_id: existingMed.id,
        medicine_code: existingMed.medicine_code,
        medicine_name: existingMed.name,
        admin_user_id: session.userId,
        admin_email: session.email,
        change_source: "bulk_import",
        previous_values: prev,
        new_values: {
          mrp: inv.mrp,
          selling_price: inv.selling_price,
          stock_quantity: inv.stock_quantity,
          availability: inv.availability,
        },
        notes: `Bulk import from ${meta.file_name}`,
        created_at: now,
      });
      updated_count++;
    } else {
      const medId = newId("med");
      const newMed: Medicine = {
        id: medId,
        medicine_code: code,
        category_id: store.categories[0]?.id ?? null,
        name: row.name,
        generic_name: "",
        brand_name: row.brand_name,
        manufacturer: "",
        composition: "",
        strength: row.strength,
        dosage_form: "",
        pack_size: "",
        prescription_category: "check_with_pharmacist",
        storage_instructions: "",
        image_url: "",
        is_featured: false,
        is_archived: false,
        created_at: now,
        updated_at: now,
      };
      const newInv: MedicineInventory = {
        id: newId("inv"),
        medicine_id: medId,
        mrp: row.mrp,
        selling_price: row.selling_price,
        stock_quantity: row.stock_quantity,
        low_stock_threshold: 10,
        availability: row.availability,
        expiry_date: null,
        batch_number: "",
        last_stock_updated_at: now,
        updated_by_admin_id: session.userId,
        created_at: now,
        updated_at: now,
      };
      store.medicines.push(newMed);
      store.inventory.push(newInv);
      created_count++;
    }
  }

  store.profile.last_inventory_update_at = now;
  store.profile.updated_at = now;

  const history: StockImportHistory = {
    id: newId("imp"),
    admin_user_id: session.userId,
    admin_email: session.email,
    file_name: meta.file_name,
    file_format: meta.file_format,
    total_rows: meta.total_rows,
    updated_count,
    created_count,
    skipped_count: meta.skipped_count,
    error_count: meta.error_count,
    summary: {
      errors: meta.errors ?? [],
      duplicates: meta.duplicates ?? [],
    },
    created_at: now,
  };
  store.import_history.unshift(history);

  logActivity(
    store,
    session,
    "bulk_import",
    "inventory",
    history.id,
    `Bulk imported ${meta.file_name}: ${updated_count} updated, ${created_count} created, ${meta.error_count} errors`,
    null,
    { updated_count, created_count, error_count: meta.error_count }
  );

  writeStore(store);
  return history;
}

export function getInventoryLogs(limit = 100): InventoryUpdateLog[] {
  const store = readStore();
  return store.inventory_logs.slice(0, limit);
}

export function getImportHistory(limit = 50): StockImportHistory[] {
  const store = readStore();
  return store.import_history.slice(0, limit);
}

export function getActivityLogs(limit = 100): AdminActivityLog[] {
  const store = readStore();
  return store.activity_logs.slice(0, limit);
}

export function listAdminEnquiries(): AdminEnquiryView[] {
  const store = readStore();
  return store.enquiries.map((e) => ({
    ...e,
    prescriptions: store.prescriptions.filter((p) => p.enquiry_id === e.id),
  }));
}

export function updateAdminEnquiryStatus(
  id: string,
  status: EnquiryStatus,
  internal_notes: string | undefined,
  session: AdminSession
): CustomerEnquiry {
  const store = readStore();
  const enq = store.enquiries.find((e) => e.id === id);
  if (!enq) throw new Error("Enquiry not found.");

  const prev = { status: enq.status, internal_notes: enq.internal_notes };
  enq.status = status;
  if (internal_notes !== undefined) enq.internal_notes = internal_notes;
  enq.assigned_admin_id = session.userId;
  enq.updated_at = new Date().toISOString();

  // Mark prescription uploads reviewed when moving out of "new"
  if (status !== "new") {
    for (const rx of store.prescriptions) {
      if (rx.enquiry_id === enq.id && !rx.reviewed_at) {
        rx.reviewed_at = enq.updated_at;
        rx.reviewed_by_admin_id = session.userId;
      }
    }
  }

  logActivity(
    store,
    session,
    "update_enquiry",
    "enquiry",
    enq.id,
    `Updated enquiry ${enq.enquiry_code} status to "${status}"`,
    prev,
    { status: enq.status }
  );
  writeStore(store);
  return enq;
}

export function updatePharmacyProfile(
  patch: Partial<PharmacyProfile>,
  session: AdminSession
): PharmacyProfile {
  const store = readStore();
  const prev = {
    pharmacy_name: store.profile.pharmacy_name,
    city: store.profile.city,
    phone_number: store.profile.phone_number,
    whatsapp_number: store.profile.whatsapp_number,
    is_sample_inventory: store.profile.is_sample_inventory,
  };
  Object.assign(store.profile, patch, { updated_at: new Date().toISOString() });
  logActivity(
    store,
    session,
    "update_pharmacy_profile",
    "pharmacy_profile",
    store.profile.id,
    "Updated pharmacy profile details",
    prev,
    {
      pharmacy_name: store.profile.pharmacy_name,
      city: store.profile.city,
      phone_number: store.profile.phone_number,
      whatsapp_number: store.profile.whatsapp_number,
      is_sample_inventory: store.profile.is_sample_inventory,
    }
  );
  writeStore(store);
  return store.profile;
}

export function updatePharmacyLicence(
  patch: Partial<PharmacyLicence>,
  session: AdminSession
): PharmacyLicence {
  const store = readStore();
  const now = new Date().toISOString();
  let lic = store.licences.find((l) => l.id === patch.id) ?? store.licences[0];
  if (!lic) {
    lic = {
      id: newId("lic"),
      pharmacy_id: store.profile.id,
      firm_name: "",
      licence_type: "Retail Drug Licence (Form 20 / 21)",
      licence_number: "",
      licence_holder_name: "",
      licensed_premises_address: "",
      issuing_authority: "",
      issuing_state: "",
      issue_date: null,
      valid_until: null,
      document_storage_path: null,
      document_original_name: null,
      verification_status: "pending_owner_details",
      last_verified_at: null,
      notes: "",
      created_at: now,
      updated_at: now,
    };
    store.licences.push(lic);
  }

  const prev = {
    licence_number: lic.licence_number,
    verification_status: lic.verification_status,
  };

  Object.assign(lic, patch, { updated_at: now });
  if (patch.verification_status === "verified") {
    lic.last_verified_at = now;
  }

  logActivity(
    store,
    session,
    "update_licence",
    "pharmacy_licence",
    lic.id,
    `Updated drug licence record (${lic.licence_number || "no number yet"})`,
    prev,
    { licence_number: lic.licence_number, verification_status: lic.verification_status }
  );
  writeStore(store);
  return lic;
}

export function updatePharmacistAndRegistration(
  input: {
    id?: string;
    full_name: string;
    designation: string;
    qualification: string;
    years_experience: number | null;
    appointment_role: string;
    appointment_date?: string | null;
    bio: string;
    bio_hi: string;
    photo_url: string;
    registration_number: string;
    state_pharmacy_council: string;
    reg_valid_until?: string | null;
    verification_status: PharmacistRegistration["verification_status"];
    document_storage_path?: string | null;
    document_original_name?: string | null;
  },
  session: AdminSession
) {
  const store = readStore();
  const now = new Date().toISOString();
  let pharm = store.pharmacists.find((p) => p.id === input.id) ?? store.pharmacists[0];
  if (!pharm) {
    pharm = {
      id: newId("pharm"),
      pharmacy_id: store.profile.id,
      full_name: "",
      designation: "Registered Pharmacist",
      qualification: "",
      years_experience: null,
      appointment_role: "Pharmacist-in-Charge",
      appointment_date: null,
      bio: "",
      bio_hi: "",
      photo_url: "/images/pharmacist-sample.jpg",
      is_primary: true,
      is_active: true,
      created_at: now,
      updated_at: now,
    };
    store.pharmacists.push(pharm);
  }

  let reg = store.pharmacist_registrations.find((r) => r.pharmacist_id === pharm.id);
  if (!reg) {
    reg = {
      id: newId("reg"),
      pharmacist_id: pharm.id,
      registration_number: "",
      state_pharmacy_council: "",
      valid_until: null,
      document_storage_path: null,
      document_original_name: null,
      verification_status: "pending_owner_details",
      last_verified_at: null,
      created_at: now,
      updated_at: now,
    };
    store.pharmacist_registrations.push(reg);
  }

  const prev = {
    full_name: pharm.full_name,
    registration_number: reg.registration_number,
    verification_status: reg.verification_status,
  };

  pharm.full_name = input.full_name;
  pharm.designation = input.designation;
  pharm.qualification = input.qualification;
  pharm.years_experience = input.years_experience;
  pharm.appointment_role = input.appointment_role;
  pharm.appointment_date = input.appointment_date ?? null;
  pharm.bio = input.bio;
  pharm.bio_hi = input.bio_hi;
  if (input.photo_url) pharm.photo_url = input.photo_url;
  pharm.updated_at = now;

  reg.registration_number = input.registration_number;
  reg.state_pharmacy_council = input.state_pharmacy_council;
  reg.valid_until = input.reg_valid_until ?? null;
  reg.verification_status = input.verification_status;
  if (input.verification_status === "verified") reg.last_verified_at = now;
  if (input.document_storage_path !== undefined) {
    reg.document_storage_path = input.document_storage_path;
  }
  if (input.document_original_name !== undefined) {
    reg.document_original_name = input.document_original_name;
  }
  reg.updated_at = now;

  logActivity(
    store,
    session,
    "update_pharmacist",
    "pharmacist",
    pharm.id,
    `Updated registered pharmacist profile (${pharm.full_name || "name pending"})`,
    prev,
    {
      full_name: pharm.full_name,
      registration_number: reg.registration_number,
      verification_status: reg.verification_status,
    }
  );
  writeStore(store);
  return { pharmacist: pharm, registration: reg };
}

export function updateBusinessHours(
  newHours: Array<{
    day_of_week: number;
    day_label: string;
    open_time: string;
    close_time: string;
    is_closed: boolean;
    note: string;
  }>,
  session: AdminSession
): BusinessHour[] {
  const store = readStore();
  store.hours = newHours.map((h) => ({
    id: `hr-${h.day_of_week}`,
    pharmacy_id: store.profile.id,
    ...h,
  }));
  logActivity(
    store,
    session,
    "update_business_hours",
    "pharmacy_hours",
    store.profile.id,
    "Updated pharmacy opening hours"
  );
  writeStore(store);
  return store.hours;
}

export function markAllCategoryToggle(
  id: string,
  is_active: boolean,
  session: AdminSession
): MedicineCategory[] {
  const store = readStore();
  const cat = store.categories.find((c) => c.id === id);
  if (!cat) throw new Error("Category not found.");
  cat.is_active = is_active;
  cat.updated_at = new Date().toISOString();
  logActivity(
    store,
    session,
    "toggle_category",
    "category",
    cat.id,
    `${is_active ? "Enabled" : "Disabled"} category ${cat.name}`
  );
  writeStore(store);
  return store.categories;
}

// -----------------------------------------------------------------------------
// EXTENDED ADMIN POWER HELPERS
// -----------------------------------------------------------------------------

export function bulkConfirmStockToday(
  medicineIds: string[],
  session: AdminSession
): { updatedCount: number; lastUpdatedAt: string } {
  const store = readStore();
  const now = new Date().toISOString();
  const idSet = new Set(medicineIds);
  let updatedCount = 0;

  for (const med of store.medicines) {
    if (med.is_archived || !idSet.has(med.id)) continue;
    const inv = store.inventory.find((i) => i.medicine_id === med.id);
    if (!inv) continue;
    const prevDate = inv.last_stock_updated_at;
    inv.last_stock_updated_at = now;
    inv.updated_by_admin_id = session.userId;
    inv.updated_at = now;
    med.updated_at = now;

    store.inventory_logs.unshift({
      id: newId("log"),
      medicine_id: med.id,
      medicine_code: med.medicine_code,
      medicine_name: med.name,
      admin_user_id: session.userId,
      admin_email: session.email,
      change_source: "manual",
      previous_values: { last_stock_updated_at: prevDate },
      new_values: { last_stock_updated_at: now },
      notes: "Confirmed stock & price unchanged during weekly review",
      created_at: now,
    });
    updatedCount++;
  }

  if (updatedCount > 0) {
    store.profile.last_inventory_update_at = now;
    store.profile.updated_at = now;
    logActivity(
      store,
      session,
      "bulk_confirm_stale",
      "inventory",
      "stale-review",
      `Confirmed ${updatedCount} medicine stock record(s) as verified today`
    );
    writeStore(store);
  }
  return { updatedCount, lastUpdatedAt: now };
}

export function listAllArticlesAdmin(): HealthArticle[] {
  const store = readStore();
  return [...store.articles].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export function upsertHealthArticle(
  input: {
    id?: string;
    slug: string;
    category: string;
    title: string;
    title_hi?: string;
    excerpt?: string;
    excerpt_hi?: string;
    content: string;
    content_hi?: string;
    featured_image_url?: string;
    author_name?: string;
    reviewer_name?: string;
    reviewer_status?: string;
    medical_disclaimer?: string;
    is_published: boolean;
  },
  session: AdminSession
): HealthArticle {
  const store = readStore();
  const now = new Date().toISOString();
  const safeSlug = input.slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

  if (input.id) {
    const existing = store.articles.find((a) => a.id === input.id);
    if (!existing) throw new Error("Article not found.");
    Object.assign(existing, {
      ...input,
      slug: safeSlug || existing.slug,
      updated_at: now,
    });
    logActivity(store, session, "update_article", "health_article", existing.id, `Updated article "${existing.title}"`);
    writeStore(store);
    return existing;
  }

  const created: HealthArticle = {
    id: newId("art"),
    slug: safeSlug || `article-${Date.now()}`,
    category: input.category || "Medicine Safety",
    title: input.title,
    title_hi: input.title_hi || "",
    excerpt: input.excerpt || "",
    excerpt_hi: input.excerpt_hi || "",
    content: input.content,
    content_hi: input.content_hi || "",
    featured_image_url: input.featured_image_url || "/images/health-safety.jpg",
    author_name: input.author_name || "Pharmacy Health Education Desk",
    reviewer_name: input.reviewer_name || "",
    reviewer_status: input.reviewer_status || "Pending pharmacist review",
    medical_disclaimer:
      input.medical_disclaimer ||
      "This article is for general educational awareness only and does not replace advice from a qualified doctor or registered pharmacist.",
    is_published: input.is_published,
    published_at: now,
    created_at: now,
    updated_at: now,
  };
  store.articles.unshift(created);
  logActivity(store, session, "create_article", "health_article", created.id, `Created article "${created.title}"`);
  writeStore(store);
  return created;
}

export function deleteHealthArticle(id: string, session: AdminSession): void {
  const store = readStore();
  const idx = store.articles.findIndex((a) => a.id === id);
  if (idx === -1) throw new Error("Article not found.");
  const [removed] = store.articles.splice(idx, 1);
  logActivity(store, session, "delete_article", "health_article", id, `Deleted article "${removed.title}"`);
  writeStore(store);
}

export function upsertCategory(
  input: {
    id?: string;
    name: string;
    name_hi?: string;
    description?: string;
    icon_name?: string;
    is_active?: boolean;
  },
  session: AdminSession
): MedicineCategory[] {
  const store = readStore();
  const now = new Date().toISOString();
  if (input.id) {
    const cat = store.categories.find((c) => c.id === input.id);
    if (!cat) throw new Error("Category not found.");
    cat.name = input.name;
    if (input.name_hi !== undefined) cat.name_hi = input.name_hi;
    if (input.description !== undefined) cat.description = input.description;
    if (input.icon_name !== undefined) cat.icon_name = input.icon_name;
    if (input.is_active !== undefined) cat.is_active = input.is_active;
    cat.updated_at = now;
    logActivity(store, session, "update_category", "category", cat.id, `Updated category "${cat.name}"`);
  } else {
    const slug = input.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-");
    if (store.categories.some((c) => c.slug === slug)) {
      throw new Error("A category with that name already exists.");
    }
    const created: MedicineCategory = {
      id: newId("cat"),
      slug: slug || `cat-${Date.now()}`,
      name: input.name,
      name_hi: input.name_hi || "",
      description: input.description || "",
      icon_name: input.icon_name || "pill",
      sort_order: store.categories.length + 1,
      is_active: input.is_active ?? true,
      created_at: now,
      updated_at: now,
    };
    store.categories.push(created);
    logActivity(store, session, "create_category", "category", created.id, `Added category "${created.name}"`);
  }
  writeStore(store);
  return [...store.categories].sort((a, b) => a.sort_order - b.sort_order);
}

export function deleteEnquiryAndPrivateFiles(id: string, session: AdminSession): void {
  const store = readStore();
  const idx = store.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) throw new Error("Enquiry not found.");
  const [removed] = store.enquiries.splice(idx, 1);

  const attached = store.prescriptions.filter((p) => p.enquiry_id === id);
  for (const rx of attached) {
    const fullPath = path.resolve(PRIVATE_STORAGE_DIR, rx.storage_path);
    const rootPath = path.resolve(PRIVATE_STORAGE_DIR);
    if (fullPath.startsWith(rootPath + path.sep) && fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch {
        // best-effort cleanup
      }
    }
  }
  store.prescriptions = store.prescriptions.filter((p) => p.enquiry_id !== id);
  logActivity(
    store,
    session,
    "delete_enquiry",
    "enquiry",
    id,
    `Deleted enquiry ${removed.enquiry_code} and ${attached.length} private attachment(s) (DPDP retention cleanup)`
  );
  writeStore(store);
}

export function purgeExpiredPrescriptions(session: AdminSession): { deletedCount: number } {
  const store = readStore();
  const nowMs = Date.now();
  const expired = store.prescriptions.filter(
    (p) => new Date(p.retention_delete_after).getTime() <= nowMs
  );
  for (const rx of expired) {
    const fullPath = path.resolve(PRIVATE_STORAGE_DIR, rx.storage_path);
    const rootPath = path.resolve(PRIVATE_STORAGE_DIR);
    if (fullPath.startsWith(rootPath + path.sep) && fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch {
        // ignore
      }
    }
  }
  const expiredIds = new Set(expired.map((e) => e.id));
  store.prescriptions = store.prescriptions.filter((p) => !expiredIds.has(p.id));
  if (expired.length > 0) {
    logActivity(
      store,
      session,
      "retention_purge",
      "prescription",
      "cleanup",
      `Purged ${expired.length} expired prescription file(s) past 90-day retention window`
    );
    writeStore(store);
  }
  return { deletedCount: expired.length };
}

export function getAllCategoriesAdmin(): MedicineCategory[] {
  const store = readStore();
  return [...store.categories].sort((a, b) => a.sort_order - b.sort_order);
}

export function verifyPrescriptionRecordExists(storagePath: string): {
  allowed: boolean;
  mimeType: string;
  originalName: string;
} | null {
  const store = readStore();
  const rx = store.prescriptions.find((p) => p.storage_path === storagePath);
  if (rx) {
    return { allowed: true, mimeType: rx.mime_type, originalName: rx.original_filename };
  }
  const lic = store.licences.find((l) => l.document_storage_path === storagePath);
  if (lic) {
    const ext = path.extname(storagePath).toLowerCase();
    const mimeType =
      ext === ".pdf"
        ? "application/pdf"
        : ext === ".png"
          ? "image/png"
          : ext === ".webp"
            ? "image/webp"
            : "image/jpeg";
    return {
      allowed: true,
      mimeType,
      originalName: lic.document_original_name || path.basename(storagePath),
    };
  }
  const reg = store.pharmacist_registrations.find(
    (r) => r.document_storage_path === storagePath
  );
  if (reg) {
    const ext = path.extname(storagePath).toLowerCase();
    const mimeType =
      ext === ".pdf"
        ? "application/pdf"
        : ext === ".png"
          ? "image/png"
          : ext === ".webp"
            ? "image/webp"
            : "image/jpeg";
    return {
      allowed: true,
      mimeType,
      originalName: reg.document_original_name || path.basename(storagePath),
    };
  }
  return null;
}

export function savePrivateUploadedFile(
  folder: "prescriptions" | "licences" | "registrations",
  originalName: string,
  buffer: Buffer
): string {
  ensureDirs();
  const ext = path.extname(originalName).toLowerCase().replace(/[^.a-z0-9]/g, "") || ".bin";
  const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const relPath = `${folder}/${safeName}`;
  const targetDir = path.join(PRIVATE_STORAGE_DIR, folder);
  if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(PRIVATE_STORAGE_DIR, relPath), buffer);
  return relPath;
}

export function savePublicUploadedImage(
  folder: "medicines" | "store" | "pharmacist",
  originalName: string,
  buffer: Buffer
): string {
  ensureDirs();
  const ext = path.extname(originalName).toLowerCase().replace(/[^.a-z0-9]/g, "") || ".jpg";
  const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const targetDir = path.join(PUBLIC_UPLOADS_DIR, folder);
  if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, safeName), buffer);
  return `/uploads/${folder}/${safeName}`;
}
