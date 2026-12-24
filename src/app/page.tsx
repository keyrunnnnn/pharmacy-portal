import { PublicShell } from "@/components/PublicShell";
import { HomeClient } from "@/components/HomeClient";
import { getPharmacyBundle, listPublicMedicines } from "@/lib/db/store";
import { formatFullAddress, getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const bundle = getPharmacyBundle();
  const featured = listPublicMedicines({ featured: true, sort: "updated_desc" });
  const all = listPublicMedicines();

  const p = bundle.profile;
  const fullAddress = formatFullAddress(p);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: p.pharmacy_name || "Neighbourhood Pharmacy",
    url: getSiteUrl(),
    ...(fullAddress
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: [p.address_line1, p.address_line2].filter(Boolean).join(", "),
            addressLocality: p.city || undefined,
            addressRegion: p.state || undefined,
            postalCode: p.pincode || undefined,
            addressCountry: "IN",
          },
        }
      : {}),
    ...(p.phone_number ? { telephone: p.phone_number } : {}),
  };

  return (
    <PublicShell bundle={bundle}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient
        bundle={bundle}
        featuredMedicines={featured.items.slice(0, 8)}
        totalMedicines={all.total}
      />
    </PublicShell>
  );
}
