import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { getArticles } from "@/lib/supabase/queries";
import { dummyArticles } from "@/lib/data/dummy";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { NewsroomDirectory } from "@/components/shared/NewsroomDirectory";

export const metadata: Metadata = buildPageMetadata({
  title: "Warta & Majalah Sekolah",
  description:
    "Berita terbaru, pengumuman resmi, dan liputan kegiatan SD Negeri Wonocolo 4, Taman, Sidoarjo.",
  path: "/berita",
});

export default async function BeritaPage() {
  const articles = await getArticles();
  const showArticles = articles.length > 0 ? articles : dummyArticles;

  const editionDate = new Date().toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <section className="bg-white pb-10 pt-10 md:pb-12 md:pt-14">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedWrapper immediate>
            <nav
              aria-label="Breadcrumb"
              className="text-xs font-medium text-navy-500"
            >
              <Link href="/" className="hover:text-navy-900">
                Beranda
              </Link>
              <span className="mx-2">/</span>
              <span className="text-navy-900">Warta &amp; Berita</span>
            </nav>

            {/* Magazine Masthead */}
            <div className="mt-5 border-y-2 border-navy-950 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-widest text-navy-500">
                <span className="inline-flex items-center gap-1.5 text-amber-700">
                  <Newspaper className="size-3.5" aria-hidden />
                  Edisi {editionDate} · SD Negeri Wonocolo 4
                </span>
                <span className="tabular-nums">
                  {showArticles.length} Publikasi Terbit
                </span>
              </div>

              <div className="mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <h1 className="font-serif text-4xl font-bold leading-[1.05] tracking-tight text-navy-950 sm:text-6xl">
                  Warta Wonocolo 4
                </h1>
                <p className="max-w-md text-sm leading-relaxed text-navy-600 md:text-right">
                  Liputan kegiatan belajar, prestasi siswa, dan pengumuman resmi
                  sekolah untuk orang tua dan masyarakat.
                </p>
              </div>
            </div>
          </AnimatedWrapper>
        </div>
      </section>

      <section className="bg-background py-10 md:py-14">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <NewsroomDirectory articles={showArticles} />
        </div>
      </section>
    </>
  );
}
