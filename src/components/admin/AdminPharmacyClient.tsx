"use client";

import React, { useState } from "react";
import { CheckCircle2, Lock, Upload } from "lucide-react";
import type { PharmacyBundle, VerificationStatus } from "@/lib/types";

type Tab = "profile" | "licence" | "pharmacist" | "hours" | "categories";

export function AdminPharmacyClient({ initialBundle }: { initialBundle: PharmacyBundle }) {
  const [tab, setTab] = useState<Tab>("profile");
  const [profile, setProfile] = useState(initialBundle.profile);
  const [licence, setLicence] = useState(initialBundle.licences[0]);
  const [pharmacist, setPharmacist] = useState(initialBundle.pharmacists[0]);
  const [hours, setHours] = useState(initialBundle.hours);
  const [categories, setCategories] = useState(initialBundle.categories);

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState("");
  const [newCatNameHi, setNewCatNameHi] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setSaving(true);
    setToast(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCatName.trim(),
          name_hi: newCatNameHi.trim(),
          description: newCatDesc.trim(),
          icon_name: "pill",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add category.");
      setCategories(data.categories || []);
      setNewCatName("");
      setNewCatNameHi("");
      setNewCatDesc("");
      setToast("New category added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add category.");
    } finally {
      setSaving(false);
    }
  };

  const saveSection = async (section: string, data: unknown, okMsg: string) => {
    setSaving(true);
    setToast(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/pharmacy", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not save changes.");
      if (json.profile) setProfile(json.profile);
      if (json.licence) setLicence(json.licence);
      if (json.pharmacist) {
        setPharmacist({ ...json.pharmacist, registration: json.registration });
      }
      if (json.hours) setHours(json.hours);
      if (json.categories) setCategories(json.categories);
      setToast(okMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const uploadFile = async (
    target: "licence_doc" | "registration_doc" | "storefront" | "pharmacist_photo",
    file: File
  ) => {
    setSaving(true);
    setError(null);
    setToast(null);
    try {
      const fd = new FormData();
      fd.append("target", target);
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      if (target === "storefront") setProfile({ ...profile, storefront_image_url: data.url });
      if (target === "pharmacist_photo") setPharmacist({ ...pharmacist, photo_url: data.url });
      if (target === "licence_doc") {
        setLicence({
          ...licence,
          document_storage_path: data.private_path,
          document_original_name: data.original_name,
        });
      }
      if (target === "registration_doc" && pharmacist.registration) {
        setPharmacist({
          ...pharmacist,
          registration: {
            ...pharmacist.registration,
            document_storage_path: data.private_path,
            document_original_name: data.original_name,
          },
        });
      }
      setToast("File uploaded securely.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1F2937]">
          Pharmacy Profile, Licence &amp; Pharmacist Management
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          All public trust-strip badges, drug licence fields, and pharmacist credentials read directly from these admin-managed records.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "profile", label: "Store Profile & Contact" },
          { id: "licence", label: "Drug Licence" },
          { id: "pharmacist", label: "Registered Pharmacist" },
          { id: "hours", label: "Opening Hours" },
          { id: "categories", label: "Categories" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id as Tab);
              setToast(null);
              setError(null);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? "bg-[#075B43] text-white"
                : "bg-white border border-[#DCE7E0] text-[#374151] hover:bg-[#F3F8F5]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-[#B6E6D4] bg-[#DDF4EC] px-4 py-2.5 text-xs font-medium text-[#075B43]">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEE2E2] px-4 py-2.5 text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      {/* Store Profile Tab */}
      {tab === "profile" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection("profile", profile, "Pharmacy profile updated.");
          }}
          className="rounded-2xl border border-[#E2EBE6] bg-white p-6 space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Pharmacy Name (English)</label>
              <input
                value={profile.pharmacy_name}
                onChange={(e) => setProfile({ ...profile, pharmacy_name: e.target.value })}
                placeholder="e.g., Shree Medical & General Store"
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Pharmacy Name (Hindi)</label>
              <input
                value={profile.pharmacy_name_hi}
                onChange={(e) => setProfile({ ...profile, pharmacy_name_hi: e.target.value })}
                placeholder="हिंदी में नाम (वैकल्पिक)"
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Phone Number</label>
              <input
                value={profile.phone_number}
                onChange={(e) => setProfile({ ...profile, phone_number: e.target.value })}
                placeholder="+91 9XXXXXXXXX"
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">WhatsApp Number</label>
              <input
                value={profile.whatsapp_number}
                onChange={(e) => setProfile({ ...profile, whatsapp_number: e.target.value })}
                placeholder="919XXXXXXXXX"
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Email Address</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Stale Alert Threshold (Days)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={profile.stale_threshold_days}
                onChange={(e) =>
                  setProfile({ ...profile, stale_threshold_days: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Address Line 1</label>
              <input
                value={profile.address_line1}
                onChange={(e) => setProfile({ ...profile, address_line1: e.target.value })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">City</label>
              <input
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">State</label>
                <input
                  value={profile.state}
                  onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Pincode</label>
                <input
                  value={profile.pincode}
                  onChange={(e) => setProfile({ ...profile, pincode: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">
                Google Maps Embed URL (https://www.google.com/maps/embed?...)
              </label>
              <input
                value={profile.google_maps_embed_url}
                onChange={(e) =>
                  setProfile({ ...profile, google_maps_embed_url: e.target.value })
                }
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Google Maps Directions Link</label>
              <input
                value={profile.google_maps_directions_url}
                onChange={(e) =>
                  setProfile({ ...profile, google_maps_directions_url: e.target.value })
                }
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">About Pharmacy Copy</label>
              <textarea
                rows={3}
                value={profile.about_content}
                onChange={(e) => setProfile({ ...profile, about_content: e.target.value })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F4F8F6] border border-[#DCEAE2] p-3.5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.is_sample_inventory}
                  onChange={(e) =>
                    setProfile({ ...profile, is_sample_inventory: e.target.checked })
                  }
                  className="rounded text-[#13865B]"
                />
                <span className="font-medium">
                  Show &ldquo;Sample Inventory Notice&rdquo; banner on public pages (uncheck once live stock is verified)
                </span>
              </label>

              <label className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#DCE7E0] px-3 py-1.5 font-medium cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#13865B]" />
                Upload Storefront Photo
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadFile("storefront", f);
                  }}
                />
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#075B43] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#13865B] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Store Profile"}
          </button>
        </form>
      )}

      {/* Drug Licence Tab */}
      {tab === "licence" && licence && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection("licence", licence, "Drug licence record saved.");
          }}
          className="rounded-2xl border border-[#E2EBE6] bg-white p-6 space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Registered Firm Name</label>
              <input
                value={licence.firm_name}
                onChange={(e) => setLicence({ ...licence, firm_name: e.target.value })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Drug Licence Number(s)</label>
              <input
                value={licence.licence_number}
                onChange={(e) => setLicence({ ...licence, licence_number: e.target.value })}
                placeholder="Enter exact licence number(s)"
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Licence Holder Full Name</label>
              <input
                value={licence.licence_holder_name}
                onChange={(e) =>
                  setLicence({ ...licence, licence_holder_name: e.target.value })
                }
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Verification Status</label>
              <select
                value={licence.verification_status}
                onChange={(e) =>
                  setLicence({
                    ...licence,
                    verification_status: e.target.value as VerificationStatus,
                  })
                }
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              >
                <option value="pending_owner_details">Awaiting Owner Details</option>
                <option value="pending_verification">Pending Verification</option>
                <option value="verified">Owner Verified</option>
                <option value="expired">Renewal Required</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Issuing Authority</label>
              <input
                value={licence.issuing_authority}
                onChange={(e) => setLicence({ ...licence, issuing_authority: e.target.value })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Issuing State</label>
              <input
                value={licence.issuing_state}
                onChange={(e) => setLicence({ ...licence, issuing_state: e.target.value })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Issue Date</label>
              <input
                type="date"
                value={licence.issue_date || ""}
                onChange={(e) => setLicence({ ...licence, issue_date: e.target.value || null })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Valid Until</label>
              <input
                type="date"
                value={licence.valid_until || ""}
                onChange={(e) => setLicence({ ...licence, valid_until: e.target.value || null })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Licensed Premises Address</label>
              <input
                value={licence.licensed_premises_address}
                onChange={(e) =>
                  setLicence({ ...licence, licensed_premises_address: e.target.value })
                }
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#B6E6D4] bg-[#F1F8F4] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[#075B43]">
              <Lock className="w-4 h-4" />
              <span>
                {licence.document_storage_path
                  ? `Private document on file: ${licence.document_original_name}`
                  : "No licence scan uploaded yet (stored privately)."}
              </span>
            </div>
            <label className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#CBE4D8] px-3 py-1.5 font-semibold text-[#075B43] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload Licence Scan (PDF/Image)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadFile("licence_doc", f);
                }}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#075B43] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#13865B] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Licence Record"}
          </button>
        </form>
      )}

      {/* Pharmacist Tab */}
      {tab === "pharmacist" && pharmacist && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection(
              "pharmacist",
              {
                id: pharmacist.id,
                full_name: pharmacist.full_name,
                designation: pharmacist.designation,
                qualification: pharmacist.qualification,
                years_experience: pharmacist.years_experience,
                appointment_role: pharmacist.appointment_role,
                appointment_date: pharmacist.appointment_date,
                bio: pharmacist.bio,
                bio_hi: pharmacist.bio_hi,
                photo_url: pharmacist.photo_url,
                registration_number: pharmacist.registration?.registration_number || "",
                state_pharmacy_council:
                  pharmacist.registration?.state_pharmacy_council || "",
                reg_valid_until: pharmacist.registration?.valid_until || null,
                verification_status:
                  pharmacist.registration?.verification_status || "pending_owner_details",
              },
              "Pharmacist profile updated."
            );
          }}
          className="rounded-2xl border border-[#E2EBE6] bg-white p-6 space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Full Name</label>
              <input
                value={pharmacist.full_name}
                onChange={(e) => setPharmacist({ ...pharmacist, full_name: e.target.value })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Qualification</label>
              <input
                value={pharmacist.qualification}
                onChange={(e) =>
                  setPharmacist({ ...pharmacist, qualification: e.target.value })
                }
                placeholder="e.g., B.Pharm / D.Pharm"
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Registration Number</label>
              <input
                value={pharmacist.registration?.registration_number || ""}
                onChange={(e) =>
                  setPharmacist({
                    ...pharmacist,
                    registration: {
                      ...pharmacist.registration!,
                      registration_number: e.target.value,
                    },
                  })
                }
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">State Pharmacy Council</label>
              <input
                value={pharmacist.registration?.state_pharmacy_council || ""}
                onChange={(e) =>
                  setPharmacist({
                    ...pharmacist,
                    registration: {
                      ...pharmacist.registration!,
                      state_pharmacy_council: e.target.value,
                    },
                  })
                }
                placeholder="e.g., Maharashtra State Pharmacy Council"
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Years of Experience</label>
              <input
                type="number"
                min={0}
                value={pharmacist.years_experience ?? ""}
                onChange={(e) =>
                  setPharmacist({
                    ...pharmacist,
                    years_experience: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Verification Status</label>
              <select
                value={pharmacist.registration?.verification_status || "pending_owner_details"}
                onChange={(e) =>
                  setPharmacist({
                    ...pharmacist,
                    registration: {
                      ...pharmacist.registration!,
                      verification_status: e.target.value as VerificationStatus,
                    },
                  })
                }
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              >
                <option value="pending_owner_details">Awaiting Owner Details</option>
                <option value="pending_verification">Pending Verification</option>
                <option value="verified">Owner Verified</option>
                <option value="expired">Renewal Required</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Professional Introduction</label>
              <textarea
                rows={3}
                value={pharmacist.bio}
                onChange={(e) => setPharmacist({ ...pharmacist, bio: e.target.value })}
                className="w-full rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7E0] bg-white px-3 py-2 font-medium cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#13865B]" />
              Upload Pharmacist Photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadFile("pharmacist_photo", f);
                }}
              />
            </label>
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBE4D8] bg-[#F1F8F4] px-3 py-2 font-semibold text-[#075B43] cursor-pointer">
              <Lock className="w-3.5 h-3.5" />
              Upload Registration Certificate (Private)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadFile("registration_doc", f);
                }}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#075B43] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#13865B] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Pharmacist Profile"}
          </button>
        </form>
      )}

      {/* Opening Hours Tab */}
      {tab === "hours" && (
        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-6 space-y-3 text-xs">
          {hours.map((h, i) => (
            <div
              key={h.day_of_week}
              className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 border-b border-[#F1F5F3] pb-3"
            >
              <span className="sm:col-span-2 font-semibold text-[#1F2937]">
                {h.day_label}
              </span>
              <label className="sm:col-span-2 inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={h.is_closed}
                  onChange={(e) => {
                    const copy = [...hours];
                    copy[i] = { ...h, is_closed: e.target.checked };
                    setHours(copy);
                  }}
                />
                Closed
              </label>
              <input
                disabled={h.is_closed}
                value={h.open_time}
                placeholder="09:00 AM"
                onChange={(e) => {
                  const copy = [...hours];
                  copy[i] = { ...h, open_time: e.target.value };
                  setHours(copy);
                }}
                className="sm:col-span-3 rounded-lg border border-[#DCE7E0] bg-[#F8FAF9] px-2.5 py-1.5 disabled:opacity-50"
              />
              <input
                disabled={h.is_closed}
                value={h.close_time}
                placeholder="09:00 PM"
                onChange={(e) => {
                  const copy = [...hours];
                  copy[i] = { ...h, close_time: e.target.value };
                  setHours(copy);
                }}
                className="sm:col-span-3 rounded-lg border border-[#DCE7E0] bg-[#F8FAF9] px-2.5 py-1.5 disabled:opacity-50"
              />
              <input
                value={h.note}
                placeholder="Optional note"
                onChange={(e) => {
                  const copy = [...hours];
                  copy[i] = { ...h, note: e.target.value };
                  setHours(copy);
                }}
                className="sm:col-span-2 rounded-lg border border-[#DCE7E0] bg-[#F8FAF9] px-2.5 py-1.5"
              />
            </div>
          ))}
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              saveSection(
                "hours",
                hours.map((h) => ({
                  day_of_week: h.day_of_week,
                  day_label: h.day_label,
                  open_time: h.open_time,
                  close_time: h.close_time,
                  is_closed: h.is_closed,
                  note: h.note,
                })),
                "Opening hours saved."
              )
            }
            className="rounded-xl bg-[#075B43] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#13865B]"
          >
            Save Opening Hours
          </button>
        </div>
      )}

      {/* Categories Tab */}
      {tab === "categories" && (
        <div className="rounded-2xl border border-[#E2EBE6] bg-white p-6 space-y-5 text-xs">
          <form onSubmit={addCategory} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pb-4 border-b border-[#E2EBE6]">
            <input
              required
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New Category Name (English)"
              className="sm:col-span-4 rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
            />
            <input
              value={newCatNameHi}
              onChange={(e) => setNewCatNameHi(e.target.value)}
              placeholder="हिंदी नाम (optional)"
              className="sm:col-span-3 rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
            />
            <input
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="Short description"
              className="sm:col-span-3 rounded-xl border border-[#DCE7E0] bg-[#F8FAF9] px-3 py-2"
            />
            <button
              type="submit"
              disabled={saving}
              className="sm:col-span-2 rounded-xl bg-[#075B43] px-3 py-2 font-semibold text-white hover:bg-[#13865B] disabled:opacity-60"
            >
              + Add
            </button>
          </form>

          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between border-b border-[#F1F5F3] py-2.5"
              >
                <div>
                  <p className="font-semibold text-[#1F2937]">
                    {cat.name} <span className="text-[#64748B] font-normal">({cat.name_hi})</span>
                  </p>
                  <p className="text-[11px] text-[#64748B]">{cat.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    saveSection(
                      "category_toggle",
                      { id: cat.id, is_active: !cat.is_active },
                      `Category ${cat.is_active ? "hidden" : "enabled"}.`
                    )
                  }
                  className={`rounded-full px-3 py-1 font-semibold ${
                    cat.is_active
                      ? "bg-[#DDF4EC] text-[#075B43]"
                      : "bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {cat.is_active ? "Active" : "Hidden"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
