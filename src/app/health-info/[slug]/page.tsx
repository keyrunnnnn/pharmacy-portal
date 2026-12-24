import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { HealthArticleView } from "@/components/PublicPagesClient";
import { getArticleBySlug, getPharmacyBundle } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.title,
    description: article.excerpt || article.title,
    openGraph: {
      title: article.title,
      description: article.excerpt || article.title,
      type: "article",
      images: article.featured_image_url ? [article.featured_image_url] : undefined,
    },
  };
}

export default async function HealthArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = getPharmacyBundle();
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  return (
    <PublicShell bundle={bundle}>
      <HealthArticleView article={article} />
    </PublicShell>
  );
}
