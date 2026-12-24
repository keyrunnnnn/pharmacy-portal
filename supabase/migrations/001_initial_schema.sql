-- =============================================================================
-- Indian Retail Pharmacy Website & Live Medicine Inventory Portal
-- Migration 001: Complete Relational Schema (PostgreSQL / Supabase)
-- =============================================================================
-- Tables (15 core tables per specification):
--   1. pharmacy_profiles
--   2. pharmacy_licences
--   3. pharmacists
--   4. pharmacist_registrations
--   5. medicine_categories
--   6. medicines
--   7. medicine_inventory
--   8. inventory_update_logs
--   9. stock_import_history
--  10. customer_enquiries
--  11. prescription_uploads
--  12. admin_users
--  13. admin_activity_logs
--  14. health_articles
--  15. pharmacy_business_hours
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger for automatic updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Enum types
DO $$ BEGIN
  CREATE TYPE public.verification_status AS ENUM ('verified', 'pending_owner_details', 'pending_verification', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.availability_status AS ENUM ('in_stock', 'limited_stock', 'out_of_stock', 'unconfirmed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.prescription_category AS ENUM ('otc', 'rx_schedule_h', 'rx_schedule_h1', 'general_wellness', 'check_with_pharmacist');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.enquiry_type AS ENUM ('general', 'medicine', 'prescription');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.enquiry_status AS ENUM ('new', 'under_review', 'awaiting_customer', 'resolved', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.admin_role AS ENUM ('owner', 'admin', 'staff');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- 1. pharmacy_profiles
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pharmacy_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL DEFAULT 'primary',
  pharmacy_name TEXT NOT NULL DEFAULT '',
  pharmacy_name_hi TEXT DEFAULT '',
  tagline TEXT DEFAULT 'Your Trusted Neighbourhood Pharmacy',
  tagline_hi TEXT DEFAULT 'आपके पड़ोस की विश्वसनीय फ़ार्मेसी',
  short_description TEXT DEFAULT '',
  short_description_hi TEXT DEFAULT '',
  about_content TEXT DEFAULT '',
  about_content_hi TEXT DEFAULT '',
  address_line1 TEXT DEFAULT '',
  address_line2 TEXT DEFAULT '',
  landmark TEXT DEFAULT '',
  city TEXT DEFAULT '',
  state TEXT DEFAULT '',
  pincode TEXT DEFAULT '',
  country TEXT NOT NULL DEFAULT 'India',
  phone_number TEXT DEFAULT '',
  whatsapp_number TEXT DEFAULT '',
  email TEXT DEFAULT '',
  google_maps_embed_url TEXT DEFAULT '',
  google_maps_directions_url TEXT DEFAULT '',
  storefront_image_url TEXT DEFAULT '',
  hero_image_url TEXT DEFAULT '',
  is_sample_inventory BOOLEAN NOT NULL DEFAULT TRUE,
  last_inventory_update_at TIMESTAMPTZ,
  stale_threshold_days INTEGER NOT NULL DEFAULT 7 CHECK (stale_threshold_days BETWEEN 1 AND 30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_pharmacy_profiles_updated_at
  BEFORE UPDATE ON public.pharmacy_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. pharmacy_licences
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pharmacy_licences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pharmacy_id UUID NOT NULL REFERENCES public.pharmacy_profiles(id) ON DELETE CASCADE,
  firm_name TEXT NOT NULL DEFAULT '',
  licence_type TEXT NOT NULL DEFAULT 'Retail Drug Licence (Form 20 / 21)',
  licence_number TEXT DEFAULT '',
  licence_holder_name TEXT DEFAULT '',
  licensed_premises_address TEXT DEFAULT '',
  issuing_authority TEXT DEFAULT '',
  issuing_state TEXT DEFAULT '',
  issue_date DATE,
  valid_until DATE,
  document_storage_path TEXT, -- Private bucket ONLY
  document_original_name TEXT,
  verification_status public.verification_status NOT NULL DEFAULT 'pending_owner_details',
  last_verified_at TIMESTAMPTZ,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pharmacy_licences_pharmacy_id ON public.pharmacy_licences(pharmacy_id);

CREATE TRIGGER trg_pharmacy_licences_updated_at
  BEFORE UPDATE ON public.pharmacy_licences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. pharmacists
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pharmacists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pharmacy_id UUID NOT NULL REFERENCES public.pharmacy_profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  designation TEXT DEFAULT 'Registered Pharmacist',
  qualification TEXT DEFAULT '',
  years_experience INTEGER CHECK (years_experience IS NULL OR years_experience >= 0),
  appointment_role TEXT DEFAULT '',
  appointment_date DATE,
  bio TEXT DEFAULT '',
  bio_hi TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pharmacists_pharmacy_id ON public.pharmacists(pharmacy_id);

CREATE TRIGGER trg_pharmacists_updated_at
  BEFORE UPDATE ON public.pharmacists
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. pharmacist_registrations
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pharmacist_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pharmacist_id UUID NOT NULL REFERENCES public.pharmacists(id) ON DELETE CASCADE,
  registration_number TEXT DEFAULT '',
  state_pharmacy_council TEXT DEFAULT '',
  valid_until DATE,
  document_storage_path TEXT, -- Private bucket ONLY
  document_original_name TEXT,
  verification_status public.verification_status NOT NULL DEFAULT 'pending_owner_details',
  last_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pharmacist_reg_pharmacist_id ON public.pharmacist_registrations(pharmacist_id);

CREATE TRIGGER trg_pharmacist_registrations_updated_at
  BEFORE UPDATE ON public.pharmacist_registrations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. medicine_categories
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.medicine_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_hi TEXT DEFAULT '',
  description TEXT DEFAULT '',
  icon_name TEXT DEFAULT 'pill',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_medicine_categories_updated_at
  BEFORE UPDATE ON public.medicine_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. medicines
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_code TEXT UNIQUE NOT NULL, -- Human-friendly ID like MED-001
  category_id UUID REFERENCES public.medicine_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  generic_name TEXT DEFAULT '',
  brand_name TEXT DEFAULT '',
  manufacturer TEXT DEFAULT '',
  composition TEXT DEFAULT '',
  strength TEXT DEFAULT '',
  dosage_form TEXT DEFAULT '',
  pack_size TEXT DEFAULT '',
  prescription_category public.prescription_category NOT NULL DEFAULT 'check_with_pharmacist',
  storage_instructions TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_medicines_category_id ON public.medicines(category_id);
CREATE INDEX IF NOT EXISTS idx_medicines_name ON public.medicines(lower(name));
CREATE INDEX IF NOT EXISTS idx_medicines_brand ON public.medicines(lower(brand_name));
CREATE INDEX IF NOT EXISTS idx_medicines_archived ON public.medicines(is_archived);

CREATE TRIGGER trg_medicines_updated_at
  BEFORE UPDATE ON public.medicines
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. medicine_inventory
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.medicine_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id UUID UNIQUE NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
  mrp NUMERIC(10, 2) NOT NULL CHECK (mrp >= 0),
  selling_price NUMERIC(10, 2) NOT NULL CHECK (selling_price >= 0 AND selling_price <= mrp),
  discount_percent NUMERIC(5, 2) GENERATED ALWAYS AS (
    CASE WHEN mrp > 0 THEN ROUND(((mrp - selling_price) / mrp) * 100, 2) ELSE 0 END
  ) STORED,
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold INTEGER NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
  availability public.availability_status NOT NULL DEFAULT 'unconfirmed',
  expiry_date DATE, -- Internal inventory tracking ONLY (not exposed publicly)
  batch_number TEXT DEFAULT '', -- Internal inventory tracking ONLY
  last_stock_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by_admin_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inventory_availability ON public.medicine_inventory(availability);
CREATE INDEX IF NOT EXISTS idx_inventory_last_updated ON public.medicine_inventory(last_stock_updated_at);

CREATE TRIGGER trg_medicine_inventory_updated_at
  BEFORE UPDATE ON public.medicine_inventory
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. inventory_update_logs
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.inventory_update_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id UUID REFERENCES public.medicines(id) ON DELETE SET NULL,
  medicine_code TEXT NOT NULL,
  medicine_name TEXT NOT NULL,
  admin_user_id UUID,
  admin_email TEXT DEFAULT '',
  change_source TEXT NOT NULL DEFAULT 'manual', -- manual | bulk_import | create | archive
  previous_values JSONB,
  new_values JSONB,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inventory_logs_created_at ON public.inventory_update_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_medicine_id ON public.inventory_update_logs(medicine_id);

-- -----------------------------------------------------------------------------
-- 9. stock_import_history
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.stock_import_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID,
  admin_email TEXT DEFAULT '',
  file_name TEXT NOT NULL,
  file_format TEXT NOT NULL DEFAULT 'csv', -- csv | xlsx
  total_rows INTEGER NOT NULL DEFAULT 0,
  updated_count INTEGER NOT NULL DEFAULT 0,
  created_count INTEGER NOT NULL DEFAULT 0,
  skipped_count INTEGER NOT NULL DEFAULT 0,
  error_count INTEGER NOT NULL DEFAULT 0,
  summary JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stock_import_history_created ON public.stock_import_history(created_at DESC);

-- -----------------------------------------------------------------------------
-- 10. customer_enquiries
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customer_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_code TEXT UNIQUE NOT NULL, -- e.g. ENQ-20261223-A1B2
  enquiry_type public.enquiry_type NOT NULL DEFAULT 'general',
  customer_name TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  medicine_id UUID REFERENCES public.medicines(id) ON DELETE SET NULL,
  medicine_name TEXT DEFAULT '',
  message TEXT DEFAULT '',
  consent_given BOOLEAN NOT NULL DEFAULT TRUE,
  status public.enquiry_status NOT NULL DEFAULT 'new',
  internal_notes TEXT DEFAULT '',
  assigned_admin_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.customer_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.customer_enquiries(created_at DESC);

CREATE TRIGGER trg_customer_enquiries_updated_at
  BEFORE UPDATE ON public.customer_enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. prescription_uploads (PRIVATE — never publicly readable)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.prescription_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES public.customer_enquiries(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL, -- Private bucket path
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  retention_delete_after TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '90 days'),
  reviewed_by_admin_id UUID,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prescription_uploads_enquiry ON public.prescription_uploads(enquiry_id);

-- -----------------------------------------------------------------------------
-- 12. admin_users
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE, -- Maps to auth.users(id) in Supabase Auth
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role public.admin_role NOT NULL DEFAULT 'staff',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 13. admin_activity_logs
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  admin_email TEXT DEFAULT '',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT DEFAULT '',
  summary TEXT NOT NULL,
  previous_values JSONB,
  new_values JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_activity_created_at ON public.admin_activity_logs(created_at DESC);

-- -----------------------------------------------------------------------------
-- 14. health_articles
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.health_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  title_hi TEXT DEFAULT '',
  excerpt TEXT DEFAULT '',
  excerpt_hi TEXT DEFAULT '',
  content TEXT NOT NULL,
  content_hi TEXT DEFAULT '',
  featured_image_url TEXT DEFAULT '',
  author_name TEXT DEFAULT 'Pharmacy Editorial Team',
  reviewer_name TEXT DEFAULT '',
  reviewer_status TEXT DEFAULT 'Pending pharmacist review',
  medical_disclaimer TEXT DEFAULT 'This article is for general educational awareness only and does not replace consultation with a qualified doctor or registered pharmacist.',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_health_articles_published ON public.health_articles(is_published, published_at DESC);

CREATE TRIGGER trg_health_articles_updated_at
  BEFORE UPDATE ON public.health_articles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 15. pharmacy_business_hours
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pharmacy_business_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pharmacy_id UUID NOT NULL REFERENCES public.pharmacy_profiles(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0 = Sunday
  day_label TEXT NOT NULL,
  open_time TEXT DEFAULT '',
  close_time TEXT DEFAULT '',
  is_closed BOOLEAN NOT NULL DEFAULT FALSE,
  note TEXT DEFAULT '',
  UNIQUE (pharmacy_id, day_of_week)
);

-- Public-safe view for medicine catalog (hides internal expiry/batch numbers)
CREATE OR REPLACE VIEW public.public_medicine_catalog AS
SELECT
  m.id,
  m.medicine_code,
  m.category_id,
  c.slug AS category_slug,
  c.name AS category_name,
  c.name_hi AS category_name_hi,
  m.name,
  m.generic_name,
  m.brand_name,
  m.manufacturer,
  m.composition,
  m.strength,
  m.dosage_form,
  m.pack_size,
  m.prescription_category,
  m.storage_instructions,
  m.image_url,
  m.is_featured,
  i.mrp,
  i.selling_price,
  i.discount_percent,
  i.availability,
  i.last_stock_updated_at,
  m.updated_at
FROM public.medicines m
LEFT JOIN public.medicine_categories c ON c.id = m.category_id
LEFT JOIN public.medicine_inventory i ON i.medicine_id = m.id
WHERE m.is_archived = FALSE;
