import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/utils";
import { listPublishedArticles, listPublicMedicines } from "@/lib/db/store";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const staticPages = [
    "",
    "/about",
    "/medicines",
    "/pharmacist",
    "/licence",
    "/enquiry",
    "/health-info",
    "/contact",
    "/qr-access",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "/medicines" ? ("daily" as const) : ("weekly" as const),
    priority: route === "" ? 1 : route === "/medicines" ? 0.9 : 0.7,
  }));

  const articles = listPublishedArticles().map((a) => ({
    url: `${siteUrl}/health-info/${a.slug}`,
    lastModified: new Date(a.updated_at),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const meds = listPublicMedicines().items.slice(0, 100).map((m) => ({
    url: `${siteUrl}/medicines/${m.id}`,
    lastModified: new Date(m.last_stock_updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.65,
  }));

  return [...staticPages, ...articles, ...meds];
}
