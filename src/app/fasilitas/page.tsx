import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { getFacilities } from "@/lib/supabase/queries";
import { dummyFacilities } from "@/lib/data/dummy";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { FacilitiesDirectory } from "@/components/shared/FacilitiesDirectory";

export const metadata: Metadata = buildPageMetadata({
  title: "Fasilitas Sekolah",
  description:
    "Sarana dan prasarana pembelajaran SD Negeri Wonocolo 4: ruang kelas, ruang komputer, dan lapangan olahraga.",
  path: "/fasilitas",
});

export default async function FasilitasPage() {
  const facilities = await getFacilities();
  const showFacilities = facilities.length > 0 ? facilities : dummyFacilities;

  return (
    <>
      <section className="border-b border-navy-200/70 bg-white py-14 md:py-18">
        <div className="mx-auto grid w-full max-w-7xl items-end gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <AnimatedWrapper immediate className="lg:col-span-7">
            <nav aria-label="Breadcrumb" className="text-xs font-medium text-navy-500">
              <Link href="/" className="hover:text-navy-900">
                Beranda
              </Link>
              <span className="mx-2">/</span>
              <span className="text-navy-900">Fasilitas Sekolah</span>
            </nav>

            <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-navy-950 sm:text-5xl">
              Sarana &amp; Prasarana Sekolah
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-700">
              Lingkungan belajar di SD Negeri Wonocolo 4 dilengkapi fasilitas
              olahraga luar ruang, 6 ruang kelas berproyektor, serta ruang
              komputer untuk praktik siswa.
            </p>
          </AnimatedWrapper>

          <AnimatedWrapper immediate delay={0.08} className="lg:col-span-5">
            <dl className="grid grid-cols-3 gap-4 border-t border-navy-200 pt-5">
              <div>
                <dt className="text-xs text-navy-500">Jenis Sarana</dt>
                <dd className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                  {showFacilities.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy-500">Ruang Kelas</dt>
                <dd className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                  6
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy-500">Meja Siswa</dt>
                <dd className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                  180
                </dd>
              </div>
            </dl>
          </AnimatedWrapper>
        </div>
      </section>

      <FacilitiesDirectory facilities={showFacilities} />
    </>
  );
}
