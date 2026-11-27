import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { getArticles } from "@/lib/supabase/queries";
import { dummyArticles } from "@/lib/data/dummy";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { NewsroomDirectory } from "@/components/shared/NewsroomDirectory";

export const metadata: Metadata = buildPageMetadata({
  title: "Berita & Kegiatan",
  description:
    "Berita terbaru, pengumuman resmi, dan agenda kegiatan SD Negeri Wonocolo 4, Sidoarjo.",
  path: "/berita",
});

export default async function BeritaPage() {
  const articles = await getArticles();
  const showArticles = articles.length > 0 ? articles : dummyArticles;

  return (
    <>
      <section className="border-b-2 border-navy-950 bg-white py-12 md:py-16">
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-end lg:px-8">
          <AnimatedWrapper immediate>
            <nav aria-label="Breadcrumb" className="text-xs font-medium text-navy-500">
              <Link href="/" className="hover:text-navy-900">
                Beranda
              </Link>
              <span className="mx-2">/</span>
              <span className="text-navy-900">Berita &amp; Kegiatan</span>
            </nav>

            <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.1] tracking-tight text-navy-950 sm:text-5xl">
              Warta &amp; Pengumuman Sekolah
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-navy-600">
              Kabar kegiatan belajar, agenda sekolah, dan pengumuman resmi untuk
              wali murid SD Negeri Wonocolo 4.
            </p>
          </AnimatedWrapper>

          <AnimatedWrapper immediate delay={0.08} className="shrink-0">
            <div className="rounded-md border border-navy-200 bg-background px-4 py-2.5 text-xs">
              <span className="block text-navy-500">Arsip Publikasi</span>
              <span className="mt-0.5 block text-base font-bold text-navy-950 tabular-nums">
                {showArticles.length} Artikel Terbit
              </span>
            </div>
          </AnimatedWrapper>
        </div>
      </section>

      <section className="bg-background py-12 md:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <NewsroomDirectory articles={showArticles} />
        </div>
      </section>
    </>
  );
}
