import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { HealthListView } from "@/components/PublicPagesClient";
import { getPharmacyBundle, listPublishedArticles } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Health Information & Medicine Safety",
  description: "Educational articles on safe medicine storage, seasonal health, diabetes awareness, blood pressure monitoring, and first aid basics.",
};

export default async function HealthInfoPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const bundle = getPharmacyBundle();
  const all = listPublishedArticles();
  const categories = Array.from(new Set(all.map((a) => a.category)));
  const articles = category ? listPublishedArticles(category) : all;

  return (
    <PublicShell bundle={bundle}>
      <HealthListView
        articles={articles}
        categories={categories}
        selectedCategory={category}
      />
    </PublicShell>
  );
}
