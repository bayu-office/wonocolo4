import type { Metadata } from "next";
import Link from "next/link";
import { getGalleryItems } from "@/lib/supabase/queries";
import { dummyGallery } from "@/lib/data/dummy";
import { buildPageMetadata } from "@/lib/seo";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { GalleryGrid } from "@/components/shared/GalleryGrid";

export const metadata: Metadata = buildPageMetadata({
  title: "Galeri Foto & Video",
  description:
    "Dokumentasi foto kegiatan, fasilitas sekolah, dan video aktivitas siswa SD Negeri Wonocolo 4, Taman, Sidoarjo.",
  path: "/galeri",
});

export default async function GaleriPage() {
  const items = await getGalleryItems();
  const showItems = items.length > 0 ? items : dummyGallery;

  const photoCount = showItems.filter((i) => i.media_type === "foto").length;
  const videoCount = showItems.filter((i) => i.media_type === "video").length;

  return (
    <>
      <section className="bg-navy-950 py-14 text-white md:py-20">
        <div className="mx-auto grid w-full max-w-7xl items-end gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <AnimatedWrapper immediate className="lg:col-span-7">
            <nav aria-label="Breadcrumb" className="text-xs font-medium text-navy-300">
              <Link href="/" className="hover:text-white">
                Beranda
              </Link>
              <span className="mx-2">/</span>
              <span className="text-amber-300">Galeri</span>
            </nav>

            <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl">
              Arsip Visual &amp; Video Sekolah
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-200">
              Dokumentasi kegiatan belajar, sarana sekolah, serta arsip video
              YouTube SD Negeri Wonocolo 4. Klik media untuk membuka mode teater.
            </p>
          </AnimatedWrapper>

          <AnimatedWrapper immediate delay={0.08} className="lg:col-span-5">
            <dl className="grid grid-cols-3 gap-4 rounded-lg border border-white/15 bg-white/5 p-5">
              <div>
                <dt className="text-xs text-navy-300">Total Media</dt>
                <dd className="mt-1 text-2xl font-bold text-amber-300 tabular-nums">
                  {showItems.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy-300">Foto</dt>
                <dd className="mt-1 text-2xl font-bold text-white tabular-nums">
                  {photoCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy-300">Video YT</dt>
                <dd className="mt-1 text-2xl font-bold text-white tabular-nums">
                  {videoCount}
                </dd>
              </div>
            </dl>
          </AnimatedWrapper>
        </div>
      </section>

      <section className="bg-background py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <GalleryGrid items={showItems} />
        </div>
      </section>
    </>
  );
}
