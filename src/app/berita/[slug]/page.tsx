import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from "lucide-react";
import { notFound } from "next/navigation";
import { getArticleBySlug, getArticles } from "@/lib/supabase/queries";
import { dummyArticles } from "@/lib/data/dummy";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { Badge } from "@/components/ui/Badge";

function estimateReadMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article =
    (await getArticleBySlug(slug)) ??
    dummyArticles.find((a) => a.slug === slug);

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
  const [dbArticle, dbArticles] = await Promise.all([
    getArticleBySlug(slug),
    getArticles({ limit: 4 }),
  ]);

  const article =
    dbArticle ?? dummyArticles.find((a) => a.slug === slug) ?? null;

  if (!article) notFound();

  const pool = dbArticles.length > 0 ? dbArticles : dummyArticles;
  const related = pool.filter((a) => a.slug !== article.slug).slice(0, 2);

  const paragraphs = article.content
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean);

  const publishedDate = new Date(article.published_at).toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  );

  const articleJsonLd = buildArticleJsonLd(article);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Berita", path: "/berita" },
    { name: article.title, path: `/berita/${article.slug}` },
  ]);

  return (
    <article className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Editorial Article Header */}
      <header className="border-b border-navy-200/70 bg-white pb-10 pt-10 md:pb-12 md:pt-14">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-medium text-navy-500"
          >
            <Link href="/" className="hover:text-navy-900">
              Beranda
            </Link>
            <span>/</span>
            <Link href="/berita" className="hover:text-navy-900">
              Warta &amp; Berita
            </Link>
            <span>/</span>
            <span className="line-clamp-1 text-navy-900">{article.title}</span>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Badge tone="amber" className="uppercase">
              {article.category}
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-500">
              <Calendar className="size-3.5" aria-hidden />
              {publishedDate}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-500">
              <Clock className="size-3.5" aria-hidden />
              {estimateReadMinutes(article.content)} menit baca
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-bold leading-[1.15] tracking-tight text-navy-950 sm:text-5xl">
            {article.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-navy-600 sm:text-xl">
            {article.excerpt}
          </p>

          <div className="mt-6 flex items-center gap-3 border-t border-navy-100 pt-5 text-xs text-navy-600">
            <span className="grid size-9 place-items-center rounded-full bg-navy-950 text-amber-400">
              <User className="size-4" aria-hidden />
            </span>
            <div>
              <span className="block font-bold text-navy-950">
                {article.author_name || "Humas SD Negeri Wonocolo 4"}
              </span>
              <span>Redaksi Resmi SD Negeri Wonocolo 4</span>
            </div>
          </div>
        </div>
      </header>

      {/* Cover Image + Magazine Body */}
      <div className="bg-background py-10 md:py-14">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
          {article.cover_image_url && (
            <div className="relative mb-10 aspect-video overflow-hidden rounded-xl border border-navy-200 bg-navy-900 shadow-sm">
              <Image
                src={article.cover_image_url}
                alt={article.title}
                fill
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover"
              />
            </div>
          )}

          <div className="rounded-xl border border-navy-200/80 bg-white p-6 sm:p-10">
            <div className="space-y-5 text-base leading-[1.85] text-navy-800">
              {paragraphs.map((paragraph, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? "first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.85] first-letter:text-navy-950"
                      : undefined
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-navy-100 pt-6">
              <Link
                href="/berita"
                className="inline-flex min-h-10 items-center gap-2 rounded-md border border-navy-200 px-4 text-xs font-bold uppercase tracking-wider text-navy-900 transition-colors hover:bg-navy-50"
              >
                <ArrowLeft className="size-3.5" aria-hidden />
                Semua Warta &amp; Berita
              </Link>
              <span className="text-xs text-navy-500">
                Diterbitkan pada {publishedDate}
              </span>
            </div>
          </div>

          {related.length > 0 && (
            <section className="mt-12" aria-labelledby="related-articles">
              <h2
                id="related-articles"
                className="font-serif text-2xl font-bold text-navy-950"
              >
                Baca Juga
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="group flex flex-col justify-between rounded-xl border border-navy-200/80 bg-white p-5 transition-all hover:border-navy-400 hover:shadow-sm"
                  >
                    <div>
                      <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                        {item.category}
                      </span>
                      <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-navy-950 group-hover:text-navy-700">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-navy-600">
                        {item.excerpt}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-navy-900 group-hover:text-amber-700">
                      Baca Artikel
                      <ArrowRight
                        className="size-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
