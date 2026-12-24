export type Locale = "en" | "hi";

export type VerificationStatus =
  | "verified"
  | "pending_owner_details"
  | "pending_verification"
  | "expired";

export type AvailabilityStatus =
  | "in_stock"
  | "limited_stock"
  | "out_of_stock"
  | "unconfirmed";

export type PrescriptionCategory =
  | "otc"
  | "rx_schedule_h"
  | "rx_schedule_h1"
  | "general_wellness"
  | "check_with_pharmacist";

export type EnquiryType = "general" | "medicine" | "prescription";

export type EnquiryStatus =
  | "new"
  | "under_review"
  | "awaiting_customer"
  | "resolved"
  | "archived";

export interface PharmacyProfile {
  id: string;
  slug: string;
  pharmacy_name: string;
  pharmacy_name_hi: string;
  tagline: string;
  tagline_hi: string;
  short_description: string;
  short_description_hi: string;
  about_content: string;
  about_content_hi: string;
  address_line1: string;
  address_line2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  phone_number: string;
  whatsapp_number: string;
  email: string;
  google_maps_embed_url: string;
  google_maps_directions_url: string;
  storefront_image_url: string;
  hero_image_url: string;
  is_sample_inventory: boolean;
  last_inventory_update_at: string | null;
  stale_threshold_days: number;
  created_at: string;
  updated_at: string;
}

export interface PharmacyLicence {
  id: string;
  pharmacy_id: string;
  firm_name: string;
  licence_type: string;
  licence_number: string;
  licence_holder_name: string;
  licensed_premises_address: string;
  issuing_authority: string;
  issuing_state: string;
  issue_date: string | null;
  valid_until: string | null;
  document_storage_path: string | null;
  document_original_name: string | null;
  verification_status: VerificationStatus;
  last_verified_at: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Pharmacist {
  id: string;
  pharmacy_id: string;
  full_name: string;
  designation: string;
  qualification: string;
  years_experience: number | null;
  appointment_role: string;
  appointment_date: string | null;
  bio: string;
  bio_hi: string;
  photo_url: string;
  is_primary: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PharmacistRegistration {
  id: string;
  pharmacist_id: string;
  registration_number: string;
  state_pharmacy_council: string;
  valid_until: string | null;
  document_storage_path: string | null;
  document_original_name: string | null;
  verification_status: VerificationStatus;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessHour {
  id: string;
  pharmacy_id: string;
  day_of_week: number; // 0=Sunday ... 6=Saturday
  day_label: string;
  open_time: string;
  close_time: string;
  is_closed: boolean;
  note: string;
}

export interface MedicineCategory {
  id: string;
  slug: string;
  name: string;
  name_hi: string;
  description: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Medicine {
  id: string;
  medicine_code: string;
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
  created_at: string;
  updated_at: string;
}

export interface MedicineInventory {
  id: string;
  medicine_id: string;
  mrp: number;
  selling_price: number;
  stock_quantity: number;
  low_stock_threshold: number;
  availability: AvailabilityStatus;
  expiry_date: string | null;
  batch_number: string;
  last_stock_updated_at: string;
  updated_by_admin_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublicMedicineView {
  id: string;
  medicine_code: string;
  category_id: string | null;
  category_slug: string;
  category_name: string;
  category_name_hi: string;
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
  mrp: number;
  selling_price: number;
  discount_percent: number;
  availability: AvailabilityStatus;
  last_stock_updated_at: string;
  is_stale: boolean;
  updated_at: string;
}

export interface AdminMedicineView extends PublicMedicineView {
  stock_quantity: number;
  low_stock_threshold: number;
  expiry_date: string | null;
  batch_number: string;
  is_archived: boolean;
}

export interface InventoryUpdateLog {
  id: string;
  medicine_id: string | null;
  medicine_code: string;
  medicine_name: string;
  admin_user_id: string | null;
  admin_email: string;
  change_source: "manual" | "bulk_import" | "create" | "archive" | "restore";
  previous_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  notes: string;
  created_at: string;
}

export interface StockImportHistory {
  id: string;
  admin_user_id: string | null;
  admin_email: string;
  file_name: string;
  file_format: "csv" | "xlsx";
  total_rows: number;
  updated_count: number;
  created_count: number;
  skipped_count: number;
  error_count: number;
  summary: {
    errors?: Array<{ row: number; reason: string }>;
    duplicates?: string[];
  };
  created_at: string;
}

export interface PrescriptionUpload {
  id: string;
  enquiry_id: string;
  storage_path: string;
  original_filename: string;
  mime_type: string;
  file_size_bytes: number;
  retention_delete_after: string;
  reviewed_by_admin_id: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface CustomerEnquiry {
  id: string;
  enquiry_code: string;
  enquiry_type: EnquiryType;
  customer_name: string;
  mobile_number: string;
  medicine_id: string | null;
  medicine_name: string;
  message: string;
  consent_given: boolean;
  status: EnquiryStatus;
  internal_notes: string;
  assigned_admin_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminEnquiryView extends CustomerEnquiry {
  prescriptions: PrescriptionUpload[];
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: "owner" | "admin" | "staff";
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminActivityLog {
  id: string;
  admin_user_id: string | null;
  admin_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  previous_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  created_at: string;
}

export interface HealthArticle {
  id: string;
  slug: string;
  category: string;
  title: string;
  title_hi: string;
  excerpt: string;
  excerpt_hi: string;
  content: string;
  content_hi: string;
  featured_image_url: string;
  author_name: string;
  reviewer_name: string;
  reviewer_status: string;
  medical_disclaimer: string;
  is_published: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface PharmacyBundle {
  profile: PharmacyProfile;
  licences: PharmacyLicence[];
  pharmacists: Array<Pharmacist & { registration: PharmacistRegistration | null }>;
  hours: BusinessHour[];
  categories: MedicineCategory[];
}

export interface DashboardMetrics {
  total_medicines: number;
  in_stock: number;
  limited_stock: number;
  out_of_stock: number;
  unconfirmed: number;
  stale_count: number;
  expiring_soon_count: number;
  last_inventory_update_at: string | null;
  pending_enquiries: number;
  pending_prescriptions: number;
  category_breakdown: Array<{
    id: string;
    name: string;
    slug: string;
    count: number;
    in_stock: number;
    icon_name: string;
  }>;
}
