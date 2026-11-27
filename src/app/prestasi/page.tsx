import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { getAchievements } from "@/lib/supabase/queries";
import { dummyAchievements } from "@/lib/data/dummy";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { AchievementsTimeline } from "@/components/shared/AchievementsTimeline";

export const metadata: Metadata = buildPageMetadata({
  title: "Prestasi Siswa & Sekolah",
  description:
    "Daftar prestasi akademik dan non-akademik peserta didik SD Negeri Wonocolo 4.",
  path: "/prestasi",
});

export default async function PrestasiPage() {
  const achievements = await getAchievements();
  const showAchievements =
    achievements.length > 0 ? achievements : dummyAchievements;

  const academicCount = showAchievements.filter(
    (a) => a.category === "akademik",
  ).length;
  const nonAcademicCount = showAchievements.filter(
    (a) => a.category === "non_akademik",
  ).length;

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
              <span className="text-amber-300">Prestasi</span>
            </nav>

            <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl">
              Rekam Jejak Prestasi
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-200">
              Dokumentasi capaian siswa SD Negeri Wonocolo 4 dalam kompetisi
              akademik, olahraga, dan seni di tingkat kecamatan hingga kabupaten.
            </p>
          </AnimatedWrapper>

          <AnimatedWrapper immediate delay={0.08} className="lg:col-span-5">
            <dl className="grid grid-cols-3 gap-4 rounded-lg border border-white/15 bg-white/5 p-5">
              <div>
                <dt className="text-xs text-navy-300">Total Capaian</dt>
                <dd className="mt-1 text-2xl font-bold text-amber-300 tabular-nums">
                  {showAchievements.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy-300">Akademik</dt>
                <dd className="mt-1 text-2xl font-bold text-white tabular-nums">
                  {academicCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy-300">Non-Akademik</dt>
                <dd className="mt-1 text-2xl font-bold text-white tabular-nums">
                  {nonAcademicCount}
                </dd>
              </div>
            </dl>
          </AnimatedWrapper>
        </div>
      </section>

      <section className="bg-background py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <AchievementsTimeline achievements={showAchievements} />
        </div>
      </section>
    </>
  );
}
