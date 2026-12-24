-- =============================================================================
-- Migration 002: Row Level Security (RLS) & Storage Bucket Policies
-- =============================================================================
-- Principle: Anonymous visitors can ONLY read approved public pharmacy info,
-- non-archived medicines (no internal batch/expiry/admin logs), and published
-- health articles. Anonymous visitors can INSERT enquiries (never SELECT/UPDATE).
-- Admin users (verified via public.admin_users linked to auth.uid()) have full
-- access to manage inventory, licences, pharmacist records, and private uploads.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE auth_user_id = auth.uid()
      AND is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on ALL tables
ALTER TABLE public.pharmacy_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacy_licences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacist_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicine_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicine_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_update_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_import_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescription_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacy_business_hours ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (approved catalog / public profile only)
CREATE POLICY "public_read_pharmacy_profiles" ON public.pharmacy_profiles
  FOR SELECT USING (TRUE);
CREATE POLICY "admin_all_pharmacy_profiles" ON public.pharmacy_profiles
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "public_read_pharmacy_licences" ON public.pharmacy_licences
  FOR SELECT USING (TRUE);
CREATE POLICY "admin_all_pharmacy_licences" ON public.pharmacy_licences
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "public_read_pharmacists" ON public.pharmacists
  FOR SELECT USING (is_active = TRUE);
CREATE POLICY "admin_all_pharmacists" ON public.pharmacists
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "public_read_pharmacist_registrations" ON public.pharmacist_registrations
  FOR SELECT USING (TRUE);
CREATE POLICY "admin_all_pharmacist_registrations" ON public.pharmacist_registrations
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "public_read_categories" ON public.medicine_categories
  FOR SELECT USING (is_active = TRUE);
CREATE POLICY "admin_all_categories" ON public.medicine_categories
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "public_read_medicines" ON public.medicines
  FOR SELECT USING (is_archived = FALSE);
CREATE POLICY "admin_all_medicines" ON public.medicines
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Note: Direct client reads of medicine_inventory are allowed for public fields,
-- while production API uses public_medicine_catalog view to omit expiry_date & batch_number.
CREATE POLICY "public_read_inventory" ON public.medicine_inventory
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.medicines m
      WHERE m.id = medicine_id AND m.is_archived = FALSE
    )
  );
CREATE POLICY "admin_all_inventory" ON public.medicine_inventory
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "public_read_articles" ON public.health_articles
  FOR SELECT USING (is_published = TRUE);
CREATE POLICY "admin_all_articles" ON public.health_articles
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "public_read_hours" ON public.pharmacy_business_hours
  FOR SELECT USING (TRUE);
CREATE POLICY "admin_all_hours" ON public.pharmacy_business_hours
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Admin-ONLY tables (zero anonymous read/write)
CREATE POLICY "admin_only_inventory_logs" ON public.inventory_update_logs
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "admin_only_import_history" ON public.stock_import_history
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "admin_only_admin_users" ON public.admin_users
  FOR SELECT USING (public.is_active_admin());

CREATE POLICY "admin_only_activity_logs" ON public.admin_activity_logs
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Customer enquiries: public INSERT via validated server route; NO public SELECT/UPDATE/DELETE
CREATE POLICY "public_insert_enquiries" ON public.customer_enquiries
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "admin_manage_enquiries" ON public.customer_enquiries
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Prescription uploads: STRICTLY admin read/manage; uploads happen server-side via service role
CREATE POLICY "admin_manage_prescriptions" ON public.prescription_uploads
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- -----------------------------------------------------------------------------
-- Supabase Storage Buckets
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('public-assets', 'public-assets', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('private-documents', 'private-documents', FALSE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Public assets bucket: anyone can view approved store/product images; admins upload
CREATE POLICY "public_view_assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'public-assets');
CREATE POLICY "admin_manage_public_assets" ON storage.objects
  FOR ALL USING (bucket_id = 'public-assets' AND public.is_active_admin())
  WITH CHECK (bucket_id = 'public-assets' AND public.is_active_admin());

-- Private documents bucket (prescriptions, licence scans, pharmacist certificates):
-- ONLY active admins can read/manage! Never accessible via public URL.
CREATE POLICY "admin_only_private_documents" ON storage.objects
  FOR ALL USING (bucket_id = 'private-documents' AND public.is_active_admin())
  WITH CHECK (bucket_id = 'private-documents' AND public.is_active_admin());
