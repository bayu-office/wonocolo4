import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getSchoolProfile, getTeachers } from "@/lib/supabase/queries";
import { dummyTeachers } from "@/lib/data/dummy";
import { buildPageMetadata } from "@/lib/seo";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { TeachersDirectory } from "@/components/shared/TeachersDirectory";

export const metadata: Metadata = buildPageMetadata({
  title: "Tenaga Pendidik & Staff",
  description:
    "Daftar kepala sekolah, dewan guru, dan tenaga kependidikan SD Negeri Wonocolo 4 lengkap dengan NIP, jabatan, dan bidang ajar.",
  path: "/tenaga-pendidik",
});

export default async function TenagaPendidikPage() {
  const [profile, teachers] = await Promise.all([
    getSchoolProfile(),
    getTeachers(),
  ]);

  const showTeachers = teachers.length > 0 ? teachers : dummyTeachers;
  const principal = showTeachers.find((t) => t.category === "kepala_sekolah");

  return (
    <>
      <section className="border-b border-navy-200/70 bg-white py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <AnimatedWrapper immediate className="lg:col-span-7">
              <nav aria-label="Breadcrumb" className="text-xs font-medium text-navy-500">
                <Link href="/" className="hover:text-navy-900">
                  Beranda
                </Link>
                <span className="mx-2">/</span>
                <span className="text-navy-900">Tenaga Pendidik &amp; Staff</span>
              </nav>

              <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-navy-950 sm:text-5xl">
                Tenaga Pendidik &amp; Staff
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-700">
                Jajaran pimpinan, guru kelas, guru mata pelajaran, serta staff
                tata usaha yang mendampingi {profile.total_students} siswa di SD
                Negeri Wonocolo 4. Klik kartu profil untuk melihat detail NIP dan
                biodata lengkap.
              </p>
            </AnimatedWrapper>

            <AnimatedWrapper immediate delay={0.08} className="lg:col-span-5">
              <dl className="grid grid-cols-2 gap-4 rounded-lg border border-navy-200/80 bg-background p-5">
                <div>
                  <dt className="text-xs text-navy-500">Total Guru</dt>
                  <dd className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                    {profile.total_teachers} orang
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-navy-500">Staff Sekolah</dt>
                  <dd className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                    {profile.total_staff} orang
                  </dd>
                </div>
              </dl>
            </AnimatedWrapper>
          </div>

          {principal && (
            <AnimatedWrapper immediate delay={0.12} className="mt-10">
              <div className="grid items-center gap-6 rounded-lg bg-navy-950 p-6 text-white sm:p-8 lg:grid-cols-12">
                <div className="flex items-center gap-5 lg:col-span-7">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-amber-400 bg-navy-900 text-amber-300">
                    {principal.photo_url ? (
                      <Image
                        src={principal.photo_url}
                        alt={principal.full_name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="grid h-full w-full place-items-center font-serif text-2xl font-bold">
                        {principal.full_name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="inline-block rounded-md bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-navy-950">
                      Kepala Sekolah
                    </span>
                    <h2 className="mt-2 font-serif text-2xl font-bold text-white">
                      {principal.full_name}
                    </h2>
                    <p className="mt-0.5 text-xs text-amber-300 tabular-nums">
                      NIP. {principal.nip || "Belum tersedia"}
                    </p>
                  </div>
                </div>
                {principal.bio && (
                  <p className="border-t border-white/15 pt-4 text-sm leading-relaxed text-navy-200 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                    {principal.bio}
                  </p>
                )}
              </div>
            </AnimatedWrapper>
          )}
        </div>
      </section>

      <section className="bg-background py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <TeachersDirectory teachers={showTeachers} />
        </div>
      </section>
    </>
  );
}
