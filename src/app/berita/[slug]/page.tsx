import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getArticleBySlug } from "@/lib/supabase/queries";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Berita Tidak Ditemukan" };

  return buildPageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/berita/${article.slug}`,
    image: article.cover_image_url ?? undefined,
    type: "article",
    publishedTime: article.published_at,
    modifiedTime: article.updated_at || article.published_at,
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  const articleJsonLd = buildArticleJsonLd(article);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Berita", path: "/berita" },
    { name: article.title, path: `/berita/${article.slug}` },
  ]);

  return (
    <SectionWrapper eyebrow="Berita" title={article.title} description={article.excerpt}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="max-w-3xl">
        {article.cover_image_url && (
          <div className="relative aspect-video overflow-hidden rounded-2xl border border-navy-100">
            <Image
              src={article.cover_image_url}
              alt={article.title}
              fill
              sizes="(max-width: 768px) 100vw, 48rem"
              className="object-cover"
            />
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Badge tone="blue">{article.category}</Badge>
          <span className="text-sm text-navy-900/50">
            {new Date(article.published_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
          <span className="text-sm text-navy-900/50">&middot; {article.author_name}</span>
        </div>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-navy-900/70">
          {article.content.split("\n").map((paragraph, i) =>
            paragraph.trim() ? <p key={i}>{paragraph}</p> : null,
          )}
        </div>
      </div>
    </SectionWrapper>
  );
}
