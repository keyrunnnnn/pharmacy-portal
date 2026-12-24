# Indian Retail Pharmacy Website & Live Medicine Inventory Portal

A responsive, multi-page Indian retail pharmacy website built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Supabase PostgreSQL / Auth / Storage** migrations (plus an immediately runnable local server-side store mode for zero-setup testing).

## Key Features Included

- **19 Complete Pages (Public + Protected Admin):**
  - `/` Home (Hero search bar, trust strip, 4 trust cards, 10 categories, featured live stock, store info, English/Hindi toggle)
  - `/about` About Pharmacy
  - `/medicines` Live Medicine Stock & Price Portal (search by name/brand/generic/composition/manufacturer/strength, category/brand/availability/type filters, grid/list toggle, sort, stale `>7d` highlights)
  - `/medicines/[id]` Medicine Details (indicative MRP/selling price, Rx Schedule H/H1 notices, storage instructions, WhatsApp/Call/Enquiry actions — zero unrestricted Rx checkout)
  - `/licence` Pharmacy Registration & Licence Information (verification card, premises photo, admin-protected document viewer)
  - `/pharmacist` Registered Pharmacist Profile & Council Verification Summary
  - `/enquiry` Prescription Upload & Customer Enquiry (private non-public file storage, unique `ENQ-YYYYMMDD-XXXX` ID, DPDP Act 2023 consent notice)
  - `/health-info` & `/health-info/[slug]` Educational Health Articles with medical disclaimers
  - `/contact` Store Address, Hours, Phone/WhatsApp, Google Maps embed & Contact Form
  - `/qr-access` Counter QR Code Generator (downloadable PNG, copyable URL, print-ready A4 Poster & Small Desk Stand)
  - `/privacy-policy` & `/terms` Legal & Dispensing Disclaimer pages
  - `/admin/login` Protected Admin Sign-In
  - `/admin` Dashboard Overview (KPIs, stale inventory alerts, category breakdown, activity logs)
  - `/admin/medicines` Medicine Management (CRUD, quick stock `+/-`, internal batch/expiry tracking, image upload, archive/restore)
  - `/admin/inventory` Weekly Stock Updates & CSV/Excel Bulk Import (validation preview with duplicate/price/missing-field highlighting, commit, export CSV/XLSX, import history, inventory audit log)
  - `/admin/enquiries` Enquiry & Private Prescription Review Queue (status workflow, internal notes, authenticated `/api/files/...` viewer)
  - `/admin/pharmacy` Pharmacy Profile, Drug Licence, Registered Pharmacist, Opening Hours & Category Toggles

---

## Regulatory & Honesty Safeguards

- **No fabricated licences or credentials:** Drug licence number, holder name, issuing state, pharmacist name, registration number, State Pharmacy Council, address, phone, WhatsApp, and email start **empty / awaiting owner details**.
- **Sample inventory notice:** Initial medicine records are clearly marked `is_sample_inventory: true` with a public notice banner until verified and unchecked in **Admin → Pharmacy & Licence**.
- **Prescription safety:** Unrestricted online ordering of Schedule H / H1 medicines is disabled. Prescriptions uploaded via `/enquiry` are stored in private, non-public storage (`storage/private/` in local mode, private bucket `private-documents` in Supabase mode) and served strictly through an authenticated admin endpoint (`/api/files/[...key]`).

---

## Quick Start (Local Mode)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` (one is already prepared for local testing):
   ```env
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_DATA_MODE=local
   SESSION_SECRET=<generate-random-64-char-hex>
   ADMIN_EMAIL=admin@pharmacy.local
   ADMIN_PASSWORD=PharmacyAdmin@2026
   ADMIN_NAME=Pharmacy Administrator
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) and sign in to [http://localhost:3000/admin](http://localhost:3000/admin) using `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env.local`.

---

## Production Setup with Supabase PostgreSQL

1. Create a Supabase project.
2. Run both SQL migrations in order in the Supabase SQL Editor:
   - `supabase/migrations/001_initial_schema.sql` (15 relational tables + `public_medicine_catalog` view)
   - `supabase/migrations/002_rls_and_storage.sql` (Row Level Security + `public-assets` and private `private-documents` storage buckets)
3. Create an admin user in **Supabase Auth → Users**, then insert their `auth.users.id` into `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (auth_user_id, email, full_name, role, is_active)
   VALUES ('<AUTH-USER-UUID>', 'owner@yourpharmacy.in', 'Pharmacy Owner', 'owner', true);
   ```
4. Configure production environment variables (e.g., on Vercel):
   - `NEXT_PUBLIC_SITE_URL=https://yourpharmacydomain.in`
   - `NEXT_PUBLIC_DATA_MODE=supabase`
   - `NEXT_PUBLIC_SUPABASE_URL=<your-project-url>`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>`
   - `SUPABASE_SERVICE_ROLE_KEY=<server-only-service-role-key>`
   - `SESSION_SECRET=<random-64-char-hex>`

---

## Owner Go-Live Checklist

Before launching to customers:
1. Sign in to `/admin/pharmacy` and enter your real:
   - Pharmacy name (English & Hindi), storefront photo, address, phone, WhatsApp, email, Google Maps embed & directions links.
   - Drug licence number(s), holder name, issuing authority, validity dates, and upload scanned copy.
   - Registered pharmacist name, qualification, State Pharmacy Council, registration number, real portrait photo, and registration certificate scan.
   - Opening hours and weekly holiday.
2. Replace or verify all medicine inventory rows via `/admin/medicines` or CSV/Excel bulk import (`/admin/inventory`), then uncheck **Show "Sample Inventory Notice" banner**.
3. Print your counter QR poster from `/qr-access` after setting `NEXT_PUBLIC_SITE_URL` to your live domain.
4. Have final privacy policy, terms, and dispensing workflow reviewed by a qualified Indian pharmacy regulatory professional against the Drugs and Cosmetics Act/Rules, Pharmacy Act 1948, and DPDP Act 2023.
