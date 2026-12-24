import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password is required"),
});

export const availabilityEnum = z.enum([
  "in_stock",
  "limited_stock",
  "out_of_stock",
  "unconfirmed",
]);

export const prescriptionCategoryEnum = z.enum([
  "otc",
  "rx_schedule_h",
  "rx_schedule_h1",
  "general_wellness",
  "check_with_pharmacist",
]);

export const verificationStatusEnum = z.enum([
  "verified",
  "pending_owner_details",
  "pending_verification",
  "expired",
]);

export const medicineCreateSchema = z
  .object({
    medicine_code: z.string().trim().min(2).max(40).optional(),
    category_id: z.string().nullable().optional(),
    name: z.string().trim().min(2, "Medicine name is required").max(160),
    generic_name: z.string().trim().max(160).optional().default(""),
    brand_name: z.string().trim().max(120).optional().default(""),
    manufacturer: z.string().trim().max(120).optional().default(""),
    composition: z.string().trim().max(260).optional().default(""),
    strength: z.string().trim().max(80).optional().default(""),
    dosage_form: z.string().trim().max(80).optional().default("Tablet"),
    pack_size: z.string().trim().max(80).optional().default(""),
    prescription_category: prescriptionCategoryEnum.default("check_with_pharmacist"),
    storage_instructions: z.string().trim().max(240).optional().default(""),
    image_url: z.string().trim().max(500).optional().default(""),
    is_featured: z.boolean().optional().default(false),
    mrp: z.coerce.number().finite().min(0, "MRP cannot be negative").max(500000),
    selling_price: z.coerce
      .number()
      .finite()
      .min(0, "Selling price cannot be negative")
      .max(500000),
    stock_quantity: z.coerce.number().int().min(0).max(1000000).default(0),
    low_stock_threshold: z.coerce.number().int().min(0).max(10000).default(10),
    availability: availabilityEnum.default("in_stock"),
    expiry_date: z.string().nullable().optional(),
    batch_number: z.string().trim().max(80).optional().default(""),
    notes: z.string().trim().max(300).optional().default(""),
  })
  .refine((data) => data.selling_price <= data.mrp, {
    message: "Selling price cannot exceed MRP.",
    path: ["selling_price"],
  });

export const medicineUpdateSchema = z
  .object({
    category_id: z.string().nullable().optional(),
    name: z.string().trim().min(2).max(160).optional(),
    generic_name: z.string().trim().max(160).optional(),
    brand_name: z.string().trim().max(120).optional(),
    manufacturer: z.string().trim().max(120).optional(),
    composition: z.string().trim().max(260).optional(),
    strength: z.string().trim().max(80).optional(),
    dosage_form: z.string().trim().max(80).optional(),
    pack_size: z.string().trim().max(80).optional(),
    prescription_category: prescriptionCategoryEnum.optional(),
    storage_instructions: z.string().trim().max(240).optional(),
    image_url: z.string().trim().max(500).optional(),
    is_featured: z.boolean().optional(),
    is_archived: z.boolean().optional(),
    mrp: z.coerce.number().finite().min(0).max(500000).optional(),
    selling_price: z.coerce.number().finite().min(0).max(500000).optional(),
    stock_quantity: z.coerce.number().int().min(0).max(1000000).optional(),
    low_stock_threshold: z.coerce.number().int().min(0).max(10000).optional(),
    availability: availabilityEnum.optional(),
    expiry_date: z.string().nullable().optional(),
    batch_number: z.string().trim().max(80).optional(),
    notes: z.string().trim().max(300).optional(),
  })
  .refine(
    (data) => {
      if (data.mrp !== undefined && data.selling_price !== undefined) {
        return data.selling_price <= data.mrp;
      }
      return true;
    },
    { message: "Selling price cannot exceed MRP.", path: ["selling_price"] }
  );

export const pharmacyProfileUpdateSchema = z.object({
  pharmacy_name: z.string().trim().max(160).optional(),
  pharmacy_name_hi: z.string().trim().max(160).optional(),
  tagline: z.string().trim().max(200).optional(),
  tagline_hi: z.string().trim().max(200).optional(),
  short_description: z.string().trim().max(500).optional(),
  short_description_hi: z.string().trim().max(500).optional(),
  about_content: z.string().trim().max(4000).optional(),
  about_content_hi: z.string().trim().max(4000).optional(),
  address_line1: z.string().trim().max(200).optional(),
  address_line2: z.string().trim().max(200).optional(),
  landmark: z.string().trim().max(160).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  pincode: z.string().trim().max(10).optional(),
  phone_number: z.string().trim().max(25).optional(),
  whatsapp_number: z.string().trim().max(25).optional(),
  email: z.string().trim().max(120).optional(),
  google_maps_embed_url: z.string().trim().max(1000).optional(),
  google_maps_directions_url: z.string().trim().max(600).optional(),
  storefront_image_url: z.string().trim().max(500).optional(),
  hero_image_url: z.string().trim().max(500).optional(),
  is_sample_inventory: z.boolean().optional(),
  stale_threshold_days: z.coerce.number().int().min(1).max(30).optional(),
});

export const licenceUpdateSchema = z.object({
  id: z.string().optional(),
  firm_name: z.string().trim().max(200).default(""),
  licence_type: z.string().trim().max(160).default("Retail Drug Licence (Form 20 / 21)"),
  licence_number: z.string().trim().max(120).default(""),
  licence_holder_name: z.string().trim().max(160).default(""),
  licensed_premises_address: z.string().trim().max(400).default(""),
  issuing_authority: z.string().trim().max(200).default(""),
  issuing_state: z.string().trim().max(100).default(""),
  issue_date: z.string().nullable().optional(),
  valid_until: z.string().nullable().optional(),
  verification_status: verificationStatusEnum.default("pending_owner_details"),
  notes: z.string().trim().max(500).default(""),
});

export const pharmacistUpdateSchema = z.object({
  id: z.string().optional(),
  full_name: z.string().trim().max(160).default(""),
  designation: z.string().trim().max(120).default("Registered Pharmacist"),
  qualification: z.string().trim().max(160).default(""),
  years_experience: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().int().min(0).max(80).nullable()
  ),
  appointment_role: z.string().trim().max(160).default(""),
  appointment_date: z.string().nullable().optional(),
  bio: z.string().trim().max(2000).default(""),
  bio_hi: z.string().trim().max(2000).default(""),
  photo_url: z.string().trim().max(500).default(""),
  registration_number: z.string().trim().max(120).default(""),
  state_pharmacy_council: z.string().trim().max(160).default(""),
  reg_valid_until: z.string().nullable().optional(),
  verification_status: verificationStatusEnum.default("pending_owner_details"),
});

export const businessHoursSchema = z.array(
  z.object({
    day_of_week: z.number().int().min(0).max(6),
    day_label: z.string().trim().max(30),
    open_time: z.string().trim().max(20),
    close_time: z.string().trim().max(20),
    is_closed: z.boolean(),
    note: z.string().trim().max(120).default(""),
  })
);

export const enquiryStatusUpdateSchema = z.object({
  status: z.enum(["new", "under_review", "awaiting_customer", "resolved", "archived"]),
  internal_notes: z.string().trim().max(1000).optional(),
});
