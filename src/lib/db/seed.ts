import type {
  AdminActivityLog,
  BusinessHour,
  CustomerEnquiry,
  HealthArticle,
  InventoryUpdateLog,
  Medicine,
  MedicineCategory,
  MedicineInventory,
  Pharmacist,
  PharmacistRegistration,
  PharmacyLicence,
  PharmacyProfile,
  PrescriptionUpload,
  StockImportHistory,
} from "@/lib/types";

export interface LocalStoreData {
  profile: PharmacyProfile;
  licences: PharmacyLicence[];
  pharmacists: Pharmacist[];
  pharmacist_registrations: PharmacistRegistration[];
  hours: BusinessHour[];
  categories: MedicineCategory[];
  medicines: Medicine[];
  inventory: MedicineInventory[];
  inventory_logs: InventoryUpdateLog[];
  import_history: StockImportHistory[];
  enquiries: CustomerEnquiry[];
  prescriptions: PrescriptionUpload[];
  activity_logs: AdminActivityLog[];
  articles: HealthArticle[];
}

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function dateDaysFromNow(days: number): string {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export function buildInitialSeedData(): LocalStoreData {
  const now = new Date().toISOString();
  const profileId = "pharm-primary-001";
  const pharmacistId = "pharmacist-001";

  // CLIENT PREVIEW / DEMO DATA:
  // All contact, licence, and registration fields below are unmistakably
  // marked as DEMO / Sample placeholder values so the layout can be previewed
  // end-to-end. Replace with real owner-verified details in /admin/pharmacy
  // before any live public launch.
  const profile: PharmacyProfile = {
    id: profileId,
    slug: "primary",
    pharmacy_name: "Arogya Care Pharmacy (Demo)",
    pharmacy_name_hi: "आरोग्य केयर फ़ार्मेसी (डेमो)",
    tagline: "Your Trusted Neighbourhood Pharmacy",
    tagline_hi: "आपके पड़ोस की विश्वसनीय फ़ार्मेसी",
    short_description:
      "A modern local retail pharmacy serving families with genuine medicines, transparent MRP pricing, and dedicated guidance from a registered pharmacist.",
    short_description_hi:
      "सही दवाइयाँ, पारदर्शी MRP मूल्य और पंजीकृत फ़ार्मासिस्ट के मार्गदर्शन के साथ परिवारों की सेवा में समर्पित आपकी स्थानीय फ़ार्मेसी।",
    about_content:
      "Arogya Care Pharmacy (Demo Preview) represents a clean, transparent neighbourhood medical store built for everyday healthcare trust. We combine personal counter assistance with an online medicine availability portal so customers can check indicative stock and MRP before stepping out.\n\nOur pharmacy maintains structured batch and expiry records internally, follows responsible Schedule H and H1 prescription dispensing practices, and encourages open communication with our registered pharmacist for safe storage and usage guidance.\n\n(Note: This description, along with all contact, licence, and inventory records shown in this preview, is sample demonstration content. Update with real store details via Admin → Pharmacy & Licence before launch.)",
    about_content_hi:
      "आरोग्य केयर फ़ार्मेसी (डेमो प्रीव्यू) आपकी रोज़मर्रा की स्वास्थ्य ज़रूरतों के लिए पारदर्शी मूल्य और पंजीकृत फ़ार्मासिस्ट मार्गदर्शन प्रदान करने वाला एक आधुनिक स्थानीय मेडिकल स्टोर है। (नोट: यह सामग्री केवल डेमो प्रीव्यू के लिए है; वास्तविक विवरण एडमिन पैनल से अपडेट करें।)",
    address_line1: "Shop No. 12, Green Park Main Market",
    address_line2: "Sample Nagar, Near Community Centre",
    landmark: "Opposite Sample Park Gate 2",
    city: "Jaipur",
    state: "Rajasthan",
    pincode: "302001",
    country: "India",
    phone_number: "+91 98000 00000",
    whatsapp_number: "919800000000",
    email: "demo@example-pharmacy.in",
    google_maps_embed_url:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d56925.88101869191!2d75.7524903!3d26.9124336!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396c4adf4c57e281%3A0xce1c63a0cf22e09!2sJaipur%2C%20Rajasthan!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
    google_maps_directions_url: "https://maps.google.com/?q=Jaipur,Rajasthan,India",
    storefront_image_url: "/images/storefront-sample.jpg",
    hero_image_url: "/images/hero-pharmacy.jpg",
    is_sample_inventory: false,
    last_inventory_update_at: isoDaysAgo(1),
    stale_threshold_days: 7,
    created_at: now,
    updated_at: now,
  };

  const licences: PharmacyLicence[] = [
    {
      id: "lic-001",
      pharmacy_id: profileId,
      firm_name: "Arogya Care Pharmacy (Demo Preview)",
      licence_type: "Retail Drug Licence — Form 20 (Non-Biological) & Form 21 (Biological)",
      licence_number: "DEMO-RJ-20/21-000000",
      licence_holder_name: "Sample Proprietor Name (Demo)",
      licensed_premises_address:
        "Shop No. 12, Green Park Main Market, Sample Nagar, Jaipur, Rajasthan - 302001",
      issuing_authority: "State Drugs Control Authority (Demo Placeholder)",
      issuing_state: "Rajasthan (Demo)",
      issue_date: "2024-04-01",
      valid_until: "2029-03-31",
      document_storage_path: null,
      document_original_name: null,
      verification_status: "pending_verification",
      last_verified_at: null,
      notes:
        "DEMO PLACEHOLDER ONLY — Replace with actual retail Drug Licence number(s), holder name, and scanned certificate PDF/image in Admin → Pharmacy & Licence before launch.",
      created_at: now,
      updated_at: now,
    },
  ];

  const pharmacists: Pharmacist[] = [
    {
      id: pharmacistId,
      pharmacy_id: profileId,
      full_name: "Ms. Ananya Sharma (Demo Profile)",
      designation: "Registered Pharmacist",
      qualification: "B.Pharm (Sample Qualification)",
      years_experience: 8,
      appointment_role: "Pharmacist-in-Charge (Demo)",
      appointment_date: "2021-04-01",
      bio: "With over 8 years of community pharmacy experience in this demo profile, our pharmacist focuses on responsible medicine dispensing, clear storage advice, checking prescription validity, and helping families understand labels safely before leaving the counter. (Demo profile — replace with your actual registered pharmacist details in Admin → Pharmacy & Licence.)",
      bio_hi:
        "इस डेमो प्रोफ़ाइल में हमारी फ़ार्मासिस्ट जिम्मेदार दवाई वितरण, सही स्टोरेज सलाह और प्रिस्क्रिप्शन सत्यापन पर ध्यान केंद्रित करती हैं। (लॉन्च से पहले एडमिन पैनल से वास्तविक विवरण अपडेट करें।)",
      photo_url: "/images/pharmacist-sample.jpg",
      is_primary: true,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ];

  const pharmacist_registrations: PharmacistRegistration[] = [
    {
      id: "reg-001",
      pharmacist_id: pharmacistId,
      registration_number: "DEMO-SPC-00000",
      state_pharmacy_council: "State Pharmacy Council (Demo Placeholder)",
      valid_until: "2028-12-31",
      document_storage_path: null,
      document_original_name: null,
      verification_status: "pending_verification",
      last_verified_at: null,
      created_at: now,
      updated_at: now,
    },
  ];

  const hours: BusinessHour[] = [
    { id: "hr-1", pharmacy_id: profileId, day_of_week: 1, day_label: "Monday", open_time: "08:30 AM", close_time: "10:00 PM", is_closed: false, note: "" },
    { id: "hr-2", pharmacy_id: profileId, day_of_week: 2, day_label: "Tuesday", open_time: "08:30 AM", close_time: "10:00 PM", is_closed: false, note: "" },
    { id: "hr-3", pharmacy_id: profileId, day_of_week: 3, day_label: "Wednesday", open_time: "08:30 AM", close_time: "10:00 PM", is_closed: false, note: "" },
    { id: "hr-4", pharmacy_id: profileId, day_of_week: 4, day_label: "Thursday", open_time: "08:30 AM", close_time: "10:00 PM", is_closed: false, note: "" },
    { id: "hr-5", pharmacy_id: profileId, day_of_week: 5, day_label: "Friday", open_time: "08:30 AM", close_time: "10:00 PM", is_closed: false, note: "" },
    { id: "hr-6", pharmacy_id: profileId, day_of_week: 6, day_label: "Saturday", open_time: "08:30 AM", close_time: "10:00 PM", is_closed: false, note: "" },
    { id: "hr-0", pharmacy_id: profileId, day_of_week: 0, day_label: "Sunday", open_time: "10:00 AM", close_time: "06:00 PM", is_closed: false, note: "Reduced hours (demo)" },
  ];

  const categories: MedicineCategory[] = [
    { id: "cat-pain", slug: "pain-relief", name: "Pain Relief", name_hi: "दर्द निवारक", description: "Analgesics, antipyretics, and topical relief.", icon_name: "pill", sort_order: 1, is_active: true, created_at: now, updated_at: now },
    { id: "cat-cold", slug: "cold-and-cough", name: "Cold & Cough", name_hi: "सर्दी और खाँसी", description: "Seasonal cold, cough, and throat care.", icon_name: "wind", sort_order: 2, is_active: true, created_at: now, updated_at: now },
    { id: "cat-diabetes", slug: "diabetes-care", name: "Diabetes Care", name_hi: "डायबिटीज केयर", description: "Prescription diabetes management & monitoring.", icon_name: "activity", sort_order: 3, is_active: true, created_at: now, updated_at: now },
    { id: "cat-heart", slug: "heart-care", name: "Heart Care", name_hi: "हृदय देखभाल", description: "Blood pressure & cardiovascular care (Rx).", icon_name: "heart-pulse", sort_order: 4, is_active: true, created_at: now, updated_at: now },
    { id: "cat-digestive", slug: "digestive-health", name: "Digestive Health", name_hi: "पाचन स्वास्थ्य", description: "Antacids, ORS, and digestive relief.", icon_name: "shield-plus", sort_order: 5, is_active: true, created_at: now, updated_at: now },
    { id: "cat-vitamins", slug: "vitamins-supplements", name: "Vitamins & Supplements", name_hi: "विटामिन और सप्लीमेंट", description: "Daily nutrition, calcium, iron, and vitamins.", icon_name: "sparkles", sort_order: 6, is_active: true, created_at: now, updated_at: now },
    { id: "cat-firstaid", slug: "first-aid", name: "First Aid", name_hi: "प्राथमिक चिकित्सा", description: "Antiseptics, bandages, and wound care.", icon_name: "cross", sort_order: 7, is_active: true, created_at: now, updated_at: now },
    { id: "cat-personal", slug: "personal-care", name: "Personal Care", name_hi: "पर्सनल केयर", description: "Daily hygiene and wellness essentials.", icon_name: "droplets", sort_order: 8, is_active: true, created_at: now, updated_at: now },
    { id: "cat-baby", slug: "baby-care", name: "Baby Care", name_hi: "बेबी केयर", description: "Gentle infant hygiene and pediatric care.", icon_name: "baby", sort_order: 9, is_active: true, created_at: now, updated_at: now },
    { id: "cat-skin", slug: "skin-care", name: "Skin Care", name_hi: "त्वचा देखभाल", description: "Dermatological creams, cleansers, and ointments.", icon_name: "sun", sort_order: 10, is_active: true, created_at: now, updated_at: now },
  ];

  // 70 Realistic Indian Retail Pharmacy Demo Medicines (7 per category across all 10 categories)
  // Every entry maps to one of our 9 crisp studio pack images in /public/images/.
  const rows: Array<
    [
      string, // cat
      string, // name
      string, // generic
      string, // brand
      string, // manufacturer
      string, // composition
      string, // strength
      string, // dosage form
      string, // pack size
      string, // image filename
      Medicine["prescription_category"],
      number, // mrp
      number, // selling price
      number, // stock qty
      MedicineInventory["availability"],
      number, // updated days ago
      number, // expiry days from now
      boolean // featured
    ]
  > = [
    // --- 1. Pain Relief (7) ---
    ["cat-pain", "Dolo 650 Tablet", "Paracetamol", "Dolo", "Micro Labs Ltd", "Paracetamol IP (650 mg)", "650 mg", "Tablet", "Strip of 15 tablets", "med-dolo.jpg", "otc", 35, 32, 48, "in_stock", 1, 420, true],
    ["cat-pain", "Volini Pain Relief Gel", "Diclofenac + Menthol", "Volini", "Sun Pharma", "Diclofenac Diethylamine (1.16%) + Menthol + Methyl Salicylate", "30 g", "Topical Gel", "Tube of 30 g", "prod-gel.jpg", "otc", 130, 120, 9, "limited_stock", 10, 45, false],
    ["cat-pain", "Combiflam Tablet", "Ibuprofen + Paracetamol", "Combiflam", "Sanofi India", "Ibuprofen IP (400 mg) + Paracetamol IP (325 mg)", "400/325 mg", "Tablet", "Strip of 20 tablets", "prod-tablet.jpg", "check_with_pharmacist", 46, 42, 34, "in_stock", 2, 360, false],
    ["cat-pain", "Crocin Advance Tablet", "Paracetamol (Optizorb)", "Crocin", "GSK Consumer", "Paracetamol IP (500 mg)", "500 mg", "Tablet", "Strip of 20 tablets", "med-dolo.jpg", "otc", 22, 20, 52, "in_stock", 1, 390, false],
    ["cat-pain", "Saridon Headache Relief", "Paracetamol + Propyphenazone + Caffeine", "Saridon", "Bayer India", "Paracetamol (250 mg) + Propyphenazone (150 mg) + Caffeine (50 mg)", "Standard", "Tablet", "Strip of 10 tablets", "med-telma.jpg", "otc", 48, 44, 28, "in_stock", 3, 300, false],
    ["cat-pain", "Disprin Regular Tablet", "Aspirin Effervescent", "Disprin", "Reckitt Benckiser", "Acetylsalicylic Acid IP (325 mg)", "325 mg", "Tablet", "Strip of 10 tablets", "med-cetirizine.jpg", "check_with_pharmacist", 14, 13, 0, "out_of_stock", 2, 270, false],
    ["cat-pain", "Moov Rapid Relief Cream", "Turpentine Oil + Wintergreen", "Moov", "Reckitt Benckiser", "Diclofenac / Herbal Oil Pain Blend", "50 g", "Cream", "Tube of 50 g", "prod-gel.jpg", "otc", 199, 182, 16, "in_stock", 2, 410, false],

    // --- 2. Cold & Cough (7) ---
    ["cat-cold", "Cetirizine 10 mg Tablet", "Cetirizine Hydrochloride", "Cetzine", "GSK Pharma", "Cetirizine Hydrochloride IP (10 mg)", "10 mg", "Tablet", "Strip of 10 tablets", "med-cetirizine.jpg", "check_with_pharmacist", 22, 20, 8, "limited_stock", 1, 290, true],
    ["cat-cold", "Benadryl Cough Formula", "Diphenhydramine + Ammonium Cl", "Benadryl", "JNTL Consumer", "Diphenhydramine HCl + Ammonium Chloride + Sodium Citrate", "150 ml", "Syrup", "Bottle of 150 ml", "prod-syrup.jpg", "check_with_pharmacist", 155, 142, 0, "out_of_stock", 2, 210, false],
    ["cat-cold", "Honitus Herbal Cough Syrup", "Tulsi + Mulethi + Honey", "Dabur Honitus", "Dabur India", "Honey, Tulsi, Mulethi, Banapsha Extract", "100 ml", "Syrup", "Bottle of 100 ml", "prod-syrup.jpg", "otc", 115, 105, 22, "in_stock", 1, 500, false],
    ["cat-cold", "Vicks VapoRub Balm", "Menthol + Camphor + Eucalyptus", "Vicks", "Procter & Gamble", "Camphor (5.25%) + Menthol (2.82%) + Eucalyptus Oil", "50 ml", "Balm", "Jar of 50 ml", "prod-gel.jpg", "otc", 168, 158, 30, "in_stock", 2, 620, false],
    ["cat-cold", "Montair LC Tablet", "Montelukast + Levocetirizine", "Montair LC", "Cipla Ltd", "Montelukast Sodium (10 mg) + Levocetirizine HCl (5 mg)", "10/5 mg", "Tablet", "Strip of 15 tablets", "med-glycomet.jpg", "rx_schedule_h", 315, 282, 18, "in_stock", 1, 310, false],
    ["cat-cold", "Sinarest New Tablet", "Paracetamol + Phenylephrine + CPM", "Sinarest", "Centaur Pharma", "Paracetamol (500 mg) + Phenylephrine (10 mg) + Chlorpheniramine (2 mg)", "Standard", "Tablet", "Strip of 15 tablets", "med-telma.jpg", "check_with_pharmacist", 115, 104, 14, "in_stock", 3, 280, false],
    ["cat-cold", "Ascoril LS Syrup", "Ambroxol + Levosalbutamol + Guaifenesin", "Ascoril", "Glenmark Pharma", "Ambroxol HCl + Levosalbutamol + Guaifenesin", "100 ml", "Syrup", "Bottle of 100 ml", "prod-syrup.jpg", "rx_schedule_h", 142, 128, 7, "limited_stock", 2, 240, false],

    // --- 3. Diabetes Care (7) ---
    ["cat-diabetes", "Glycomet 500 SR Tablet", "Metformin Hydrochloride SR", "Glycomet", "USV Pvt Ltd", "Metformin Hydrochloride IP (500 mg SR)", "500 mg", "Tablet SR", "Strip of 20 tablets", "med-glycomet.jpg", "rx_schedule_h", 48, 43, 26, "in_stock", 3, 310, true],
    ["cat-diabetes", "OneTouch Select Plus Strips", "Blood Glucose Test Strips", "OneTouch", "LifeScan Medical", "Glucose Oxidase Test Strips", "25 Strips", "Test Strip", "Box of 25 strips", "prod-vitamin.jpg", "general_wellness", 725, 675, 0, "out_of_stock", 1, 220, false],
    ["cat-diabetes", "Glycomet-GP 1 Tablet", "Glimepiride + Metformin SR", "Glycomet-GP", "USV Pvt Ltd", "Glimepiride (1 mg) + Metformin SR (500 mg)", "1/500 mg", "Tablet SR", "Strip of 15 tablets", "med-glycomet.jpg", "rx_schedule_h", 128, 114, 21, "in_stock", 1, 340, false],
    ["cat-diabetes", "Janumet 50/500 Tablet", "Sitagliptin + Metformin", "Janumet", "MSD Pharma", "Sitagliptin Phosphate (50 mg) + Metformin HCl (500 mg)", "50/500 mg", "Tablet", "Strip of 15 tablets", "med-glycomet.jpg", "rx_schedule_h", 495, 445, 9, "limited_stock", 2, 290, false],
    ["cat-diabetes", "Accu-Chek Active Test Strips", "Blood Glucose Test Strips", "Accu-Chek", "Roche Diabetes", "Blood Glucose Diagnostic Strips", "50 Strips", "Test Strip", "Box of 50 strips", "prod-vitamin.jpg", "general_wellness", 1049, 980, 12, "in_stock", 1, 360, false],
    ["cat-diabetes", "Glucon-D Regular Energy Powder", "Dextrose Monohydrate", "Glucon-D", "Zydus Wellness", "Glucose + Calcium + Phosphorus + Vitamin D", "250 g", "Powder", "Box of 250 g", "med-ors.jpg", "general_wellness", 98, 92, 25, "in_stock", 4, 420, false],
    ["cat-diabetes", "Jardiance 10 mg Tablet", "Empagliflozin", "Jardiance", "Boehringer Ingelheim", "Empagliflozin (10 mg)", "10 mg", "Tablet", "Strip of 10 tablets", "med-telma.jpg", "rx_schedule_h", 645, 580, 4, "unconfirmed", 9, 250, false],

    // --- 4. Heart Care (7) ---
    ["cat-heart", "Telma 40 Tablet", "Telmisartan", "Telma", "Glenmark Pharma", "Telmisartan IP (40 mg)", "40 mg", "Tablet", "Strip of 15 tablets", "med-telma.jpg", "rx_schedule_h", 245, 220, 14, "in_stock", 2, 340, true],
    ["cat-heart", "Ecosprin 75 Tablet", "Aspirin Gastro-Resistant", "Ecosprin", "USV Pvt Ltd", "Aspirin IP (75 mg)", "75 mg", "Tablet", "Strip of 14 tablets", "prod-tablet.jpg", "rx_schedule_h", 6, 5.5, 40, "in_stock", 3, 310, false],
    ["cat-heart", "Atorva 10 Tablet", "Atorvastatin", "Atorva", "Zydus Cadila", "Atorvastatin Calcium eq. to Atorvastatin (10 mg)", "10 mg", "Tablet", "Strip of 15 tablets", "med-glycomet.jpg", "rx_schedule_h", 102, 92, 28, "in_stock", 1, 390, false],
    ["cat-heart", "Amlong 5 Tablet", "Amlodipine", "Amlong", "Micro Labs Ltd", "Amlodipine Besylate eq. to Amlodipine (5 mg)", "5 mg", "Tablet", "Strip of 15 tablets", "med-cetirizine.jpg", "rx_schedule_h", 49, 44, 31, "in_stock", 2, 410, false],
    ["cat-heart", "Rosuvas 10 Tablet", "Rosuvastatin", "Rosuvas", "Sun Pharma", "Rosuvastatin Calcium (10 mg)", "10 mg", "Tablet", "Strip of 15 tablets", "med-telma.jpg", "rx_schedule_h", 268, 240, 11, "in_stock", 1, 320, false],
    ["cat-heart", "Concor 5 Tablet", "Bisoprolol Fumarate", "Concor", "Merck India", "Bisoprolol Fumarate IP (5 mg)", "5 mg", "Tablet", "Strip of 10 tablets", "prod-tablet.jpg", "rx_schedule_h", 125, 112, 8, "limited_stock", 2, 280, false],
    ["cat-heart", "Telma-H Tablet", "Telmisartan + Hydrochlorothiazide", "Telma-H", "Glenmark Pharma", "Telmisartan (40 mg) + Hydrochlorothiazide (12.5 mg)", "40/12.5 mg", "Tablet", "Strip of 15 tablets", "med-telma.jpg", "rx_schedule_h", 318, 286, 15, "in_stock", 1, 350, false],

    // --- 5. Digestive Health (7) ---
    ["cat-digestive", "Electral ORS Powder", "Oral Rehydration Salts", "Electral", "FDC Ltd", "Sodium Chloride + Potassium Chloride + Sodium Citrate + Dextrose", "21.8 g", "Powder Sachet", "Sachet of 21.8 g", "med-ors.jpg", "otc", 24, 22, 65, "in_stock", 2, 380, true],
    ["cat-digestive", "Pan 40 Tablet", "Pantoprazole", "Pan", "Alkem Labs", "Pantoprazole Sodium eq. to Pantoprazole (40 mg)", "40 mg", "Tablet EC", "Strip of 15 tablets", "prod-tablet.jpg", "rx_schedule_h", 165, 148, 32, "in_stock", 1, 260, true],
    ["cat-digestive", "Digene Antacid Gel (Mint)", "Magnesium + Aluminium Hydroxide", "Digene", "Abbott India", "Magnesium Hydroxide + Simethicone + Aluminium Hydroxide", "200 ml", "Syrup", "Bottle of 200 ml", "prod-syrup.jpg", "otc", 168, 152, 19, "in_stock", 2, 430, false],
    ["cat-digestive", "ENO Lemon Fruit Salt", "Svarjiksara + Nimbukamlam", "ENO", "Haleon India", "Sodium Bicarbonate + Citric Acid", "5 g", "Sachet", "Pack of 6 sachets", "med-ors.jpg", "otc", 60, 56, 44, "in_stock", 1, 490, false],
    ["cat-digestive", "Omez 20 Capsule", "Omeprazole", "Omez", "Dr. Reddy's", "Omeprazole IP (20 mg)", "20 mg", "Capsule", "Strip of 20 capsules", "prod-vitamin.jpg", "rx_schedule_h", 64, 58, 29, "in_stock", 2, 350, false],
    ["cat-digestive", "Pudin Hara Pearls", "Mentha Piperita Oil", "Dabur", "Dabur India", "Pudina Satva (Mint Oil)", "10 Pearls", "Capsule", "Strip of 10 pearls", "prod-tablet.jpg", "otc", 35, 32, 38, "in_stock", 3, 540, false],
    ["cat-digestive", "Gelusil MPS Antacid Liquid", "Activated Dimethicone + Antacids", "Gelusil", "Pfizer Ltd", "Aluminium Hydroxide + Magnesium + Simethicone", "200 ml", "Syrup", "Bottle of 200 ml", "prod-syrup.jpg", "otc", 146, 134, 6, "limited_stock", 4, 310, false],

    // --- 6. Vitamins & Supplements (7) ---
    ["cat-vitamins", "Shelcal 500 Tablet", "Calcium + Vitamin D3", "Shelcal", "Torrent Pharma", "Elemental Calcium (500 mg) + Vitamin D3 (250 IU)", "500 mg / 250 IU", "Tablet", "Strip of 15 tablets", "prod-vitamin.jpg", "general_wellness", 144, 132, 19, "in_stock", 2, 400, true],
    ["cat-vitamins", "Becosules Capsules", "Vitamin B-Complex + C", "Becosules", "Pfizer Ltd", "B-Complex Vitamins + Ascorbic Acid", "Standard", "Capsule", "Strip of 20 capsules", "prod-vitamin.jpg", "general_wellness", 58, 53, 6, "limited_stock", 4, 195, true],
    ["cat-vitamins", "Limcee 500 Chewable Tablet", "Vitamin C (Ascorbic Acid)", "Limcee", "Abbott India", "Ascorbic Acid IP (500 mg)", "500 mg", "Tablet", "Strip of 15 tablets", "med-ors.jpg", "general_wellness", 26, 24, 54, "in_stock", 1, 460, false],
    ["cat-vitamins", "Neurobion Forte Tablet", "Vitamin B1 + B6 + B12", "Neurobion", "Procter & Gamble", "Thiamine + Pyridoxine + Cyanocobalamin + Nicotinamide", "Standard", "Tablet", "Strip of 30 tablets", "med-telma.jpg", "general_wellness", 42, 39, 36, "in_stock", 1, 430, false],
    ["cat-vitamins", "Supradyn Daily Multivitamin", "Multivitamin + Minerals", "Supradyn", "Bayer India", "12 Vitamins + 5 Minerals + 5 Trace Elements", "Standard", "Tablet", "Strip of 15 tablets", "prod-tablet.jpg", "general_wellness", 64, 59, 27, "in_stock", 2, 390, false],
    ["cat-vitamins", "Zincovit Tablet", "Multivitamin + Zinc + Grape Seed", "Zincovit", "Apex Labs", "Vitamins + Minerals + Grape Seed Extract", "Standard", "Tablet", "Strip of 15 tablets", "prod-vitamin.jpg", "general_wellness", 112, 102, 23, "in_stock", 1, 410, false],
    ["cat-vitamins", "Revital H Daily Capsule", "Ginseng + Multivitamins", "Revital H", "Sun Pharma", "Ginseng Extract + Vitamins + Minerals", "10 Caps", "Capsule", "Strip of 10 capsules", "med-telma.jpg", "general_wellness", 120, 110, 14, "in_stock", 3, 350, false],

    // --- 7. First Aid (7) ---
    ["cat-firstaid", "Betadine Antiseptic Solution", "Povidone-Iodine", "Betadine", "Win-Medicare", "Povidone-Iodine IP (5% w/v)", "5% w/v", "Solution", "Bottle of 100 ml", "prod-syrup.jpg", "otc", 142, 130, 15, "in_stock", 3, 520, false],
    ["cat-firstaid", "Hansaplast Washproof Bandages", "Adhesive Bandage Strips", "Hansaplast", "Beiersdorf India", "Water-resistant sterile wound plaster", "20 Strips", "Bandage", "Pack of 20 strips", "prod-tablet.jpg", "general_wellness", 70, 65, 42, "in_stock", 1, 700, false],
    ["cat-firstaid", "Savlon Antiseptic Liquid", "Chlorhexidine + Cetrimide", "Savlon", "ITC Ltd", "Chlorhexidine Gluconate (0.3%) + Cetrimide (0.6%)", "200 ml", "Liquid", "Bottle of 200 ml", "prod-syrup.jpg", "otc", 112, 104, 24, "in_stock", 2, 560, false],
    ["cat-firstaid", "Soframycin Skin Cream", "Framycetin Sulphate", "Soframycin", "Encube Ethicals", "Framycetin Sulphate IP (1% w/w)", "30 g", "Cream", "Tube of 30 g", "prod-gel.jpg", "check_with_pharmacist", 64, 59, 17, "in_stock", 2, 410, false],
    ["cat-firstaid", "Burnol Antiseptic Cream", "Aminacrine + Cetrimide", "Burnol", "Morepen Labs", "Aminacrine HCl (0.1%) + Cetrimide (0.5%)", "20 g", "Cream", "Tube of 20 g", "prod-gel.jpg", "otc", 95, 88, 12, "in_stock", 3, 450, false],
    ["cat-firstaid", "Absorbent Surgical Cotton Roll", "Pure Medical Cotton", "SafeCare", "Local Medical Supply", "100% Bleached Absorbent Cotton IP", "100 g", "Roll", "Pack of 100 g", "med-ors.jpg", "general_wellness", 55, 50, 30, "in_stock", 1, 900, false],
    ["cat-firstaid", "Elastic Crepe Bandage 10 cm", "Woven Support Bandage", "Dyna", "Dyna Medical", "Cotton Elastic Compression Bandage", "10 cm x 4 m", "Bandage", "Roll of 1", "med-cetirizine.jpg", "general_wellness", 160, 145, 5, "limited_stock", 2, 850, false],

    // --- 8. Personal Care (7) ---
    ["cat-personal", "Dettol Antiseptic Liquid", "Chloroxylenol", "Dettol", "Reckitt Benckiser", "Chloroxylenol IP (4.8% w/v)", "250 ml", "Liquid", "Bottle of 250 ml", "prod-syrup.jpg", "otc", 158, 150, 22, "in_stock", 1, 600, false],
    ["cat-personal", "Sensodyne Rapid Relief Paste", "Stannous Fluoride", "Sensodyne", "Haleon India", "Stannous Fluoride Oral Care Paste", "80 g", "Paste", "Tube of 80 g", "prod-gel.jpg", "general_wellness", 160, 149, 27, "in_stock", 2, 520, false],
    ["cat-personal", "Listerine Cool Mint Mouthwash", "Essential Oil Antiseptic", "Listerine", "Kenvue India", "Eucalyptol + Menthol + Thymol", "250 ml", "Liquid", "Bottle of 250 ml", "prod-syrup.jpg", "general_wellness", 185, 172, 16, "in_stock", 2, 540, false],
    ["cat-personal", "Vaseline Pure Petroleum Jelly", "White Petroleum Jelly", "Vaseline", "HUL India", "100% Pure Skin Protectant Jelly", "85 g", "Jelly", "Jar of 85 g", "prod-vitamin.jpg", "general_wellness", 115, 108, 32, "in_stock", 3, 720, false],
    ["cat-personal", "Nivea Soft Moisturising Cream", "Jojoba Oil + Vitamin E", "Nivea", "Beiersdorf India", "Glycerin, Jojoba Oil, Tocopheryl Acetate", "100 ml", "Cream", "Tub of 100 ml", "prod-gel.jpg", "general_wellness", 215, 198, 20, "in_stock", 1, 610, false],
    ["cat-personal", "Lifebuoy Total Handwash", "Germ Protection Wash", "Lifebuoy", "HUL India", "Mild Surfactants + Moisturisers", "200 ml", "Liquid Wash", "Pump of 200 ml", "prod-syrup.jpg", "general_wellness", 99, 92, 29, "in_stock", 2, 590, false],
    ["cat-personal", "Whisper Choice Ultra Pads", "Sanitary Hygiene Pads", "Whisper", "Procter & Gamble", "Dry-net absorbent hygiene pads", "XL 20 Pads", "Pack", "Pack of 20 pads", "med-ors.jpg", "general_wellness", 165, 155, 25, "in_stock", 1, 800, false],

    // --- 9. Baby Care (7) ---
    ["cat-baby", "Cetaphil Baby Gentle Wash", "Mild Pediatric Cleanser", "Cetaphil Baby", "Galderma", "Glycerin, Panthenol, Calendula extract", "230 ml", "Liquid Wash", "Bottle of 230 ml", "prod-syrup.jpg", "general_wellness", 580, 540, 4, "unconfirmed", 12, 390, false],
    ["cat-baby", "Himalaya Baby Powder", "Olive Oil + Almond Oil", "Himalaya", "Himalaya Wellness", "Yashada Bhasma, Olive Oil, Vetiver", "200 g", "Powder", "Bottle of 200 g", "prod-vitamin.jpg", "general_wellness", 195, 180, 18, "in_stock", 2, 520, false],
    ["cat-baby", "Sebamed Baby Cream Extra Soft", "Panthenol + Allantoin (pH 5.5)", "Sebamed", "USV Pvt Ltd", "Panthenol, Allantoin, Chamomile extract", "100 ml", "Cream", "Tube of 100 ml", "prod-gel.jpg", "general_wellness", 435, 399, 10, "in_stock", 3, 470, false],
    ["cat-baby", "Pampers Fresh Clean Baby Wipes", "Soft Water-Based Wipes", "Pampers", "Procter & Gamble", "Aloe-infused alcohol-free wipes", "72 Wipes", "Wipes", "Pack of 72 wipes", "med-ors.jpg", "general_wellness", 210, 192, 24, "in_stock", 1, 610, false],
    ["cat-baby", "Woodwards Gripe Water", "Dill Oil + Sarjika Kshara", "Woodwards", "TTK Healthcare", "Anethum Graveolens Oil + Sarjika Kshara", "130 ml", "Liquid", "Bottle of 130 ml", "prod-syrup.jpg", "check_with_pharmacist", 78, 72, 16, "in_stock", 2, 420, false],
    ["cat-baby", "Johnson's Baby Milk Lotion", "Milk Protein + Vitamin E", "Johnson's", "Kenvue India", "Gentle infant moisturising lotion", "200 ml", "Lotion", "Bottle of 200 ml", "prod-vitamin.jpg", "general_wellness", 230, 212, 15, "in_stock", 4, 540, false],
    ["cat-baby", "Calpol Paediatric Drops", "Paracetamol Oral Drops", "Calpol", "GSK Pharma", "Paracetamol IP (100 mg/ml)", "15 ml", "Oral Drops", "Dropper bottle 15 ml", "med-dolo.jpg", "check_with_pharmacist", 38, 35, 19, "in_stock", 1, 310, false],

    // --- 10. Skin Care (7) ---
    ["cat-skin", "Lacto Calamine Daily Lotion", "Kaolin + Zinc Oxide + Glycerine", "Lacto Calamine", "Piramal Pharma", "Kaolin, Zinc Oxide, Glycerine", "120 ml", "Lotion", "Bottle of 120 ml", "prod-gel.jpg", "general_wellness", 245, 225, 11, "in_stock", 9, 480, false],
    ["cat-skin", "Candid-B Cream", "Clotrimazole + Beclometasone", "Candid", "Glenmark Pharma", "Clotrimazole (1%) + Beclometasone (0.025%)", "20 g", "Cream", "Tube of 20 g", "prod-gel.jpg", "rx_schedule_h", 148, 134, 14, "in_stock", 2, 330, false],
    ["cat-skin", "Boroline Antiseptic Cream", "Boric Acid + Zinc Oxide", "Boroline", "GD Pharma", "Boric Acid (1%) + Zinc Oxide (3%) + Lanolin", "40 g", "Cream", "Tube of 40 g", "prod-gel.jpg", "otc", 48, 45, 36, "in_stock", 1, 640, false],
    ["cat-skin", "Cetaphil Gentle Skin Cleanser", "Niacinamide + Panthenol", "Cetaphil", "Galderma", "Fragrance-free hydrating cleanser", "125 ml", "Liquid", "Bottle of 125 ml", "prod-syrup.jpg", "general_wellness", 399, 370, 9, "limited_stock", 2, 490, false],
    ["cat-skin", "Candid Dusting Powder", "Clotrimazole Powder", "Candid", "Glenmark Pharma", "Clotrimazole IP (1% w/w)", "100 g", "Powder", "Bottle of 100 g", "prod-vitamin.jpg", "otc", 148, 136, 22, "in_stock", 3, 520, false],
    ["cat-skin", "Dermicool Prickly Heat Powder", "Menthol + Boric Acid", "Dermicool", "Emami Ltd", "Talc + Menthol + Camphor", "150 g", "Powder", "Bottle of 150 g", "prod-vitamin.jpg", "general_wellness", 132, 122, 18, "in_stock", 4, 580, false],
    ["cat-skin", "Allegra 120 mg Tablet", "Fexofenadine Hydrochloride", "Allegra", "Sanofi India", "Fexofenadine HCl IP (120 mg)", "120 mg", "Tablet", "Strip of 10 tablets", "med-telma.jpg", "rx_schedule_h", 242, 218, 0, "out_of_stock", 2, 300, false],
  ];

  const rawMeds = rows.map((r, i) => ({
    code: `MED-${String(i + 1).padStart(3, "0")}`,
    cat: r[0],
    name: r[1],
    generic: r[2],
    brand: r[3],
    mfr: r[4],
    comp: r[5],
    strength: r[6],
    form: r[7],
    pack: r[8],
    img: `/images/${r[9]}`,
    rx: r[10],
    storage: r[7].toLowerCase().includes("gel") || r[7].toLowerCase().includes("cream")
      ? "For external use only. Store below 30°C and do not freeze."
      : r[7].toLowerCase().includes("syrup") || r[7].toLowerCase().includes("liquid")
        ? "Store below 30°C away from direct sunlight. Keep cap tightly closed."
        : "Store in a cool, dry place below 30°C, out of reach of children.",
    mrp: r[11],
    sell: r[12],
    qty: r[13],
    avail: r[14],
    updatedDaysAgo: r[15],
    expiryDays: r[16],
    featured: r[17],
    batch: `DEMO-${String(i + 1).padStart(3, "0")}`,
  }));

  const medicines: Medicine[] = rawMeds.map((m) => ({
    id: `med-${m.code.toLowerCase()}`,
    medicine_code: m.code,
    category_id: m.cat,
    name: m.name,
    generic_name: m.generic,
    brand_name: m.brand,
    manufacturer: m.mfr,
    composition: m.comp,
    strength: m.strength,
    dosage_form: m.form,
    pack_size: m.pack,
    prescription_category: m.rx,
    storage_instructions: m.storage,
    image_url: m.img,
    is_featured: m.featured,
    is_archived: false,
    created_at: isoDaysAgo(14),
    updated_at: isoDaysAgo(m.updatedDaysAgo),
  }));

  const inventory: MedicineInventory[] = rawMeds.map((m) => ({
    id: `inv-${m.code.toLowerCase()}`,
    medicine_id: `med-${m.code.toLowerCase()}`,
    mrp: m.mrp,
    selling_price: m.sell,
    stock_quantity: m.qty,
    low_stock_threshold: 10,
    availability: m.avail,
    expiry_date: dateDaysFromNow(m.expiryDays),
    batch_number: m.batch,
    last_stock_updated_at: isoDaysAgo(m.updatedDaysAgo),
    updated_by_admin_id: "local-admin-001",
    created_at: isoDaysAgo(14),
    updated_at: isoDaysAgo(m.updatedDaysAgo),
  }));

  const articles: HealthArticle[] = [
    {
      id: "art-001",
      slug: "understanding-prescription-labels-and-storage",
      category: "Medicine Safety",
      title: "How to Read Medicine Labels and Store Them Safely at Home",
      title_hi: "दवाइयों के लेबल को कैसे पढ़ें और घर पर सुरक्षित कैसे रखें",
      excerpt:
        "Simple, practical checks for expiry dates, storage instructions, and Schedule H warnings before using any medicine.",
      excerpt_hi:
        "किसी भी दवाई का उपयोग करने से पहले एक्सपायरी डेट, स्टोरेज निर्देश और शेड्यूल H चेतावनी की सरल जाँच।",
      content: `Always read the packaging carefully whenever you collect a medicine from the pharmacy counter.

## Check the Expiry Date and Batch Details
Before opening any strip or bottle, verify the manufacturing and expiry dates printed on the foil or label. Never consume medicines past their expiry date, and avoid using tablets whose packaging looks torn, discoloured, or damp.

## Follow Storage Instructions
Most tablets and capsules in India are labelled "Store in a cool, dry place below 25°C or 30°C." Avoid keeping medicines inside humid bathrooms, near kitchen stoves, or on windowsills exposed to direct sunlight. Some biological products or eye drops require refrigeration — confirm exact temperature instructions with your pharmacist.

## Respect Prescription Warnings (Schedule H / H1)
In India, medicines marked with a red vertical line or "Schedule H / H1" must only be purchased and used under the supervision of a qualified registered medical practitioner. Never share prescription medicines with family members who have similar symptoms.

## Ask Your Pharmacist
If you are unsure whether a medicine should be taken before or after food, how to measure a liquid syrup correctly, or how to dispose of expired strips safely, ask the registered pharmacist at the counter.`,
      content_hi: `काउंटर से दवाई लेते समय हमेशा पैकेजिंग को ध्यान से पढ़ें।

## एक्सपायरी डेट और बैच नंबर की जाँच करें
किसी भी स्ट्रिप या बोतल को खोलने से पहले छपी हुई एक्सपायरी डेट देखें। समाप्त हो चुकी (एक्सपायर्ड) दवाइयों का कभी उपयोग न करें और क्षतिग्रस्त या नमी वाली पैकेजिंग को तुरंत अलग रख दें।

## स्टोरेज निर्देशों का पालन करें
अधिकांश दवाइयों को "ठंडी और सूखी जगह पर 30°C से कम तापमान पर" रखने की सलाह दी जाती है। दवाइयों को बाथरूम, गैस चूल्हे के पास या सीधी धूप में न रखें। कुछ विशेष दवाइयों के लिए रेफ्रिजरेशन आवश्यक होता है।

## प्रिस्क्रिप्शन चेतावनी (शेड्यूल H / H1) का सम्मान करें
लाल रेखा या "Schedule H / H1" वाली दवाइयाँ केवल योग्य चिकित्सक के परामर्श और वैध पर्चे पर ही लें। अपनी प्रिस्क्रिप्शन दवाई किसी और के साथ साझा न करें।`,
      featured_image_url: "/images/health-safety.jpg",
      author_name: "Pharmacy Health Education Desk",
      reviewer_name: "Ms. Ananya Sharma (Demo Profile)",
      reviewer_status: "Sample educational article",
      medical_disclaimer:
        "This article is strictly for general educational awareness and does not replace advice from a qualified doctor or registered pharmacist.",
      is_published: true,
      published_at: isoDaysAgo(5),
      created_at: isoDaysAgo(5),
      updated_at: isoDaysAgo(5),
    },
    {
      id: "art-002",
      slug: "blood-pressure-and-diabetes-routine-checks",
      category: "Diabetes Awareness",
      title: "Building a Consistent Routine for Blood Pressure & Diabetes Monitoring",
      title_hi: "ब्लड प्रेशर और डायबिटीज की नियमित निगरानी की सही आदत",
      excerpt:
        "Why keeping a written log of home readings and never skipping scheduled doctor reviews helps manage long-term health safely.",
      excerpt_hi:
        "घर पर ली गई रीडिंग का लिखित रिकॉर्ड रखना और डॉक्टर की नियमित जाँच क्यों आवश्यक है।",
      content: `Managing chronic conditions such as diabetes or hypertension relies on steady habits and regular medical supervision.

## Maintain a Simple Reading Diary
Record your home blood pressure or blood glucose readings along with the date, time, and whether the reading was taken before or after a meal. Bringing this log to your doctor helps them review trends rather than relying on a single clinic reading.

## Never Stop or Alter Prescribed Doses on Your Own
Even if your readings look normal for a few weeks, do not reduce, double, or discontinue prescribed medicines without consulting your doctor. Stopping blood pressure or diabetes medication abruptly can lead to unsafe fluctuations.

## Plan Refills Before Strips Run Out
Checking medicine availability a few days before your current strip finishes prevents missed doses. You can use this website's stock checker or contact the pharmacy counter to confirm availability in advance.`,
      content_hi: `डायबिटीज या हाई ब्लड प्रेशर जैसी दीर्घकालिक स्थितियों के सुरक्षित प्रबंधन के लिए नियमित निगरानी और चिकित्सकीय परामर्श महत्वपूर्ण है।

## सरल रीडिंग डायरी बनाएँ
घर पर लिए गए ब्लड प्रेशर या शुगर के स्तर को तारीख, समय और भोजन से पहले या बाद की जानकारी के साथ लिखें। यह लॉग आपके डॉक्टर को बेहतर निर्णय लेने में मदद करता है।

## अपनी मर्जी से दवा न बंद करें
यदि कुछ हफ़्तों तक रीडिंग सामान्य दिखती है, तब भी डॉक्टर से पूछे बिना दवाई की खुराक न बदलें और न ही बंद करें।

## समय से पहले स्टॉक की पुष्टि करें
अपनी दवाई समाप्त होने से कुछ दिन पहले ही इस पोर्टल या फ़ार्मेसी काउंटर के माध्यम से उपलब्धता की जानकारी ले लें।`,
      featured_image_url: "/images/storefront-sample.jpg",
      author_name: "Pharmacy Health Education Desk",
      reviewer_name: "Ms. Ananya Sharma (Demo Profile)",
      reviewer_status: "Sample educational article",
      medical_disclaimer:
        "This educational note does not constitute medical diagnosis or treatment advice. Always follow your prescribing physician's instructions.",
      is_published: true,
      published_at: isoDaysAgo(8),
      created_at: isoDaysAgo(8),
      updated_at: isoDaysAgo(8),
    },
    {
      id: "art-003",
      slug: "home-first-aid-kit-essentials-checklist",
      category: "First Aid Awareness",
      title: "Essential Checklist for a Safe Home First Aid Box",
      title_hi: "घर के सुरक्षित फ़र्स्ट एड बॉक्स के लिए ज़रूरी चेकलिस्ट",
      excerpt:
        "A practical guide to keeping basic wound-care items organized, clearly labelled, and inspected every six months.",
      excerpt_hi:
        "प्राथमिक उपचार की बुनियादी सामग्री को व्यवस्थित, स्पष्ट लेबल और हर छह महीने में जाँचने की सरल मार्गदर्शिका।",
      content: `A well-organized first aid box helps households handle minor cuts, scrapes, and everyday discomforts cleanly while knowing when to seek urgent medical care.

## Basic Items to Keep Ready
- Sterile adhesive bandages and gauze pads in assorted sizes
- Clean micropore medical tape and blunt-tip scissors
- Antiseptic solution for gentle external cleaning of minor scrapes
- Oral Rehydration Salts (ORS) packets for hydration support
- A working digital thermometer

## Twice-a-Year Inspection Habit
Set a reminder every six months to check expiry dates, replace opened antiseptic bottles that are past their safe usage window, and store the box high out of children's reach in a cool, dry cabinet.

## When to Seek Immediate Medical Attention
A home first aid box is only for minor care. Deep wounds, severe burns, breathing difficulty, chest pain, high persistent fever, or allergic swelling require immediate evaluation by a doctor or emergency hospital service.`,
      content_hi: `एक व्यवस्थित फ़र्स्ट एड बॉक्स घर में होने वाली छोटी चोटों या खरोंच की प्राथमिक देखभाल में मदद करता है।

## बुनियादी सामग्री
- विभिन्न आकार की स्टेराइल पट्टियाँ और गॉज़ पैड
- मेडिकल टेप और गोल सिरे वाली कैंची
- बाहरी सफ़ाई के लिए एंटीसेप्टिक सॉल्यूशन
- डिहाइड्रेशन की स्थिति में ओआरएस (ORS) पैकेट
- सही काम करने वाला डिजिटल थर्मामीटर

## छह महीने में जाँच
हर छह महीने में एक्सपायरी डेट की जाँच करें और बॉक्स को बच्चों की पहुँच से दूर सूखी जगह पर रखें। गहरे घाव, गंभीर जलन, सीने में दर्द या तेज़ बुखार की स्थिति में तुरंत चिकित्सक या आपातकालीन सेवा से संपर्क करें।`,
      featured_image_url: "/images/hero-pharmacy.jpg",
      author_name: "Pharmacy Health Education Desk",
      reviewer_name: "Ms. Ananya Sharma (Demo Profile)",
      reviewer_status: "Sample educational article",
      medical_disclaimer:
        "First aid guidance is educational only and is not a substitute for emergency medical care.",
      is_published: true,
      published_at: isoDaysAgo(11),
      created_at: isoDaysAgo(11),
      updated_at: isoDaysAgo(11),
    },
    {
      id: "art-004",
      slug: "seasonal-health-and-safe-antibiotic-use",
      category: "Seasonal Health",
      title: "Seasonal Cold & Fever: Why Responsible Antibiotic Use Matters",
      title_hi: "मौसमी सर्दी और बुखार: एंटीबायोटिक्स का जिम्मेदार उपयोग क्यों ज़रूरी है",
      excerpt:
        "Understanding why common viral colds do not improve with antibiotics and why finishing prescribed courses matters.",
      excerpt_hi:
        "सामान्य वायरल सर्दी में एंटीबायोटिक्स क्यों असर नहीं करते और डॉक्टर के कोर्स को पूरा करना क्यों जरूरी है।",
      content: `During monsoon and winter transitions in India, coughs, sore throats, and mild viral fevers are common.

## Viral vs Bacterial Infections
Most seasonal colds and sore throats are caused by viruses, not bacteria. Antibiotics only act against bacterial infections and do not cure viral colds. Taking unprescribed antibiotics increases the risk of side effects and antimicrobial resistance.

## Never Self-Medicate with Leftover Strips
Avoid reusing old antibiotics left behind from a previous illness or asking directly for strong antibiotics without a current doctor's prescription.

## Hydration, Rest & Pharmacist Guidance
For mild seasonal discomfort, rest, adequate hydration, and seeking timely medical evaluation when symptoms persist are essential steps. If a fever lasts more than 48–72 hours or breathing becomes difficult, consult a qualified doctor promptly.`,
      content_hi: `मौसम बदलने के दौरान सर्दी, गले में खराश और हल्का वायरल बुखार आम समस्या है।

## वायरल बनाम बैक्टीरियल संक्रमण
अधिकांश मौसमी जुकाम वायरस के कारण होते हैं। एंटीबायोटिक्स केवल बैक्टीरियल संक्रमण पर काम करते हैं। बिना डॉक्टर की सलाह के एंटीबायोटिक्स लेने से साइड इफेक्ट और एंटीबायोटिक रेजिस्टेंस का खतरा बढ़ता है।

## पुरानी बची हुई दवाइयाँ न लें
पिछली बीमारी से बचे हुए एंटीबायोटिक्स दोबारा उपयोग न करें। यदि बुखार 48-72 घंटे से अधिक रहे या साँस लेने में दिक्कत हो, तो तुरंत डॉक्टर से संपर्क करें।`,
      featured_image_url: "/images/health-safety.jpg",
      author_name: "Pharmacy Health Education Desk",
      reviewer_name: "Ms. Ananya Sharma (Demo Profile)",
      reviewer_status: "Sample educational article",
      medical_disclaimer:
        "Educational content only. Do not self-diagnose or self-medicate; consult a registered medical practitioner.",
      is_published: true,
      published_at: isoDaysAgo(15),
      created_at: isoDaysAgo(15),
      updated_at: isoDaysAgo(15),
    },
  ];

  // Sample Demo Enquiries so Admin → Enquiries looks complete for preview
  const enquiries: CustomerEnquiry[] = [
    {
      id: "enq-demo-001",
      enquiry_code: "ENQ-DEMO-1001",
      enquiry_type: "medicine",
      customer_name: "Rohan Mehta (Sample)",
      mobile_number: "9000000001",
      medicine_id: "med-med-022",
      medicine_name: "Telma 40 Tablet",
      message: "Please confirm if 2 strips of Telma 40 are available for evening counter pickup.",
      consent_given: true,
      status: "new",
      internal_notes: "",
      assigned_admin_id: null,
      created_at: isoDaysAgo(0.2),
      updated_at: isoDaysAgo(0.2),
    },
    {
      id: "enq-demo-002",
      enquiry_code: "ENQ-DEMO-1002",
      enquiry_type: "prescription",
      customer_name: "Kavita Joshi (Sample)",
      mobile_number: "9000000002",
      medicine_id: null,
      medicine_name: "Glycomet 500 SR Tablet",
      message: "Monthly diabetes refill enquiry. Will bring original doctor prescription to the counter.",
      consent_given: true,
      status: "under_review",
      internal_notes: "Pharmacist checking batch availability (demo note).",
      assigned_admin_id: "local-admin-001",
      created_at: isoDaysAgo(1),
      updated_at: isoDaysAgo(0.5),
    },
    {
      id: "enq-demo-003",
      enquiry_code: "ENQ-DEMO-1003",
      enquiry_type: "general",
      customer_name: "Vikram Singh (Sample)",
      mobile_number: "9000000003",
      medicine_id: null,
      medicine_name: "",
      message: "Are you open on Sunday afternoons for picking up ORS and first aid supplies?",
      consent_given: true,
      status: "resolved",
      internal_notes: "Replied with Sunday hours 10:00 AM – 06:00 PM (demo note).",
      assigned_admin_id: "local-admin-001",
      created_at: isoDaysAgo(3),
      updated_at: isoDaysAgo(2),
    },
  ];

  const import_history: StockImportHistory[] = [
    {
      id: "imp-demo-001",
      admin_user_id: "local-admin-001",
      admin_email: "admin@pharmacy.local",
      file_name: "weekly-stock-sample.csv",
      file_format: "csv",
      total_rows: 70,
      updated_count: 58,
      created_count: 12,
      skipped_count: 0,
      error_count: 0,
      summary: { errors: [], duplicates: [] },
      created_at: isoDaysAgo(1),
    },
  ];

  const inventory_logs: InventoryUpdateLog[] = [
    {
      id: "log-demo-001",
      medicine_id: "med-med-001",
      medicine_code: "MED-001",
      medicine_name: "Dolo 650 Tablet",
      admin_user_id: "local-admin-001",
      admin_email: "admin@pharmacy.local",
      change_source: "bulk_import",
      previous_values: { stock_quantity: 35, selling_price: 32 },
      new_values: { stock_quantity: 48, selling_price: 32, availability: "in_stock" },
      notes: "Demo weekly stock update from weekly-stock-sample.csv",
      created_at: isoDaysAgo(1),
    },
    {
      id: "log-demo-002",
      medicine_id: "med-med-009",
      medicine_code: "MED-009",
      medicine_name: "Benadryl Cough Formula",
      admin_user_id: "local-admin-001",
      admin_email: "admin@pharmacy.local",
      change_source: "manual",
      previous_values: { stock_quantity: 4, availability: "limited_stock" },
      new_values: { stock_quantity: 0, availability: "out_of_stock" },
      notes: "Marked out of stock after counter review (demo)",
      created_at: isoDaysAgo(2),
    },
    {
      id: "log-demo-003",
      medicine_id: "med-med-030",
      medicine_code: "MED-030",
      medicine_name: "Pan 40 Tablet",
      admin_user_id: "local-admin-001",
      admin_email: "admin@pharmacy.local",
      change_source: "manual",
      previous_values: { stock_quantity: 18, selling_price: 150 },
      new_values: { stock_quantity: 32, selling_price: 148, availability: "in_stock" },
      notes: "Restocked batch DEMO-PN06 (demo)",
      created_at: isoDaysAgo(1),
    },
  ];

  return {
    profile,
    licences,
    pharmacists,
    pharmacist_registrations,
    hours,
    categories,
    medicines,
    inventory,
    inventory_logs,
    import_history,
    enquiries,
    prescriptions: [],
    activity_logs: [
      {
        id: "act-demo-001",
        admin_user_id: "local-admin-001",
        admin_email: "admin@pharmacy.local",
        action: "bulk_import",
        entity_type: "inventory",
        entity_id: "imp-demo-001",
        summary: "Demo import weekly-stock-sample.csv completed (58 updated, 12 created).",
        previous_values: null,
        new_values: null,
        created_at: isoDaysAgo(1),
      },
      {
        id: "act-demo-002",
        admin_user_id: "local-admin-001",
        admin_email: "admin@pharmacy.local",
        action: "update_pharmacy_profile",
        entity_type: "pharmacy_profile",
        entity_id: profileId,
        summary: "Loaded demo preview details for Arogya Care Pharmacy (Demo).",
        previous_values: null,
        new_values: null,
        created_at: now,
      },
    ],
    articles,
  };
}
