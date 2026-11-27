import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { getSchoolProfile } from "@/lib/supabase/queries";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = buildPageMetadata({
  title: "Tentang Kami",
  description:
    "Profil lengkap, visi, misi, dan sambutan kepala sekolah SD Negeri Wonocolo 4, Taman, Sidoarjo.",
  path: "/tentang-kami",
});

export default async function TentangKamiPage() {
  const profile = await getSchoolProfile();

  return (
    <>
      {/* 1. Editorial Header & School Overview */}
      <section className="border-b border-navy-200/70 bg-white py-14 md:py-20">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <AnimatedWrapper immediate className="lg:col-span-6">
            <nav aria-label="Breadcrumb" className="text-xs font-medium text-navy-500">
              <Link href="/" className="hover:text-navy-900">
                Beranda
              </Link>
              <span className="mx-2">/</span>
              <span className="text-navy-900">Tentang Kami</span>
            </nav>

            <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-navy-950 sm:text-5xl">
              Mengenal SD Negeri Wonocolo 4
            </h1>
            <p className="mt-4 text-base leading-relaxed text-navy-700">
              Sekolah dasar negeri di Kecamatan Taman, Kabupaten Sidoarjo yang
              menyelenggarakan pendidikan kelas 1 sampai 6 dengan lingkungan
              belajar yang tertib, aman, dan terbuka bagi orang tua.
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-navy-200/80 pt-6 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-navy-500">Siswa Aktif</dt>
                <dd className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                  {profile.total_students}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy-500">Guru</dt>
                <dd className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                  {profile.total_teachers}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy-500">Staff</dt>
                <dd className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                  {profile.total_staff}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-navy-500">Rombel</dt>
                <dd className="mt-1 text-2xl font-bold text-navy-950 tabular-nums">
                  6 Kelas
                </dd>
              </div>
            </dl>
          </AnimatedWrapper>

          <AnimatedWrapper immediate delay={0.08} className="lg:col-span-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-navy-900">
              <Image
                src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200&q=85"
                alt="Lingkungan belajar SD Negeri Wonocolo 4"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </AnimatedWrapper>
        </div>
      </section>

      {/* 2. Sambutan Kepala Sekolah */}
      <section className="bg-background py-16 md:py-24">
        <div className="mx-auto grid w-full max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <AnimatedWrapper className="lg:col-span-4">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-navy-950">
              {profile.principal_photo_url ? (
                <Image
                  src={profile.principal_photo_url}
                  alt={profile.principal_name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full flex-col justify-between p-7 text-white">
                  <span className="font-serif text-5xl font-bold text-amber-300">
                    {profile.principal_name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-navy-300">
                      Kepala Sekolah
                    </p>
                    <p className="mt-1 font-serif text-xl font-bold">
                      {profile.principal_name}
                    </p>
                    {profile.principal_nip && (
                      <p className="mt-1 text-xs text-navy-300 tabular-nums">
                        NIP. {profile.principal_nip}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </AnimatedWrapper>

          <AnimatedWrapper delay={0.08} className="lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Sambutan Kepala Sekolah
            </p>
            <blockquote className="mt-4 font-serif text-2xl leading-snug text-navy-950 md:text-3xl">
              &ldquo;
              {profile.principal_speech ||
                "Sekolah yang baik dimulai dari rasa aman anak saat berangkat pagi dan keterbukaan kami kepada orang tua di rumah."}
              &rdquo;
            </blockquote>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-navy-700">
              <p>
                Di SD Negeri Wonocolo 4, proses belajar tidak hanya berfokus
                pada nilai ujian, tetapi juga membiasakan anak untuk jujur,
                disiplin, berani bertanya, dan menghargai teman serta guru.
              </p>
              <p>
                Kami terus menjaga komunikasi terbuka dengan wali murid melalui
                pertemuan kelas, laporan perkembangan belajar, serta layanan
                informasi publik yang dapat diakses kapan saja.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button href="/tenaga-pendidik" variant="primary" size="md">
                Kenalan dengan Dewan Guru
              </Button>
              <Link
                href="/kontak"
                className="text-sm font-semibold text-navy-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-amber-700"
              >
                Hubungi Pihak Sekolah
              </Link>
            </div>
          </AnimatedWrapper>
        </div>
      </section>

      {/* 3. Visi & Misi */}
      {(profile.vision || (profile.mission && profile.mission.length > 0)) && (
        <section className="border-y border-navy-200/70 bg-white py-16 md:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {profile.vision && (
              <AnimatedWrapper className="rounded-lg bg-navy-950 p-8 text-white sm:p-12">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  Visi Sekolah
                </p>
                <p className="mt-4 max-w-4xl font-serif text-2xl leading-relaxed text-white sm:text-3xl">
                  {profile.vision}
                </p>
              </AnimatedWrapper>
            )}

            {profile.mission && profile.mission.length > 0 && (
              <div className="mt-14">
                <h2 className="font-serif text-3xl font-bold text-navy-950">
                  Misi Sekolah
                </h2>
                <div className="mt-8 grid gap-x-12 divide-y divide-navy-200/80 border-y border-navy-200/80 md:grid-cols-2">
                  {profile.mission.map((item, idx) => (
                    <AnimatedWrapper
                      key={item}
                      delay={idx * 0.05}
                      className="flex items-start gap-5 py-6"
                    >
                      <span className="font-serif text-2xl font-bold text-amber-600 tabular-nums">
                        0{idx + 1}
                      </span>
                      <p className="text-sm leading-relaxed text-navy-800 sm:text-base">
                        {item}
                      </p>
                    </AnimatedWrapper>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. Identitas Resmi & Pintasan Halaman */}
      <section className="bg-background py-16 md:py-20">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-2xl font-bold text-navy-950">
              Identitas Resmi Sekolah
            </h2>
            <dl className="mt-6 divide-y divide-navy-200/80 border-y border-navy-200/80 text-sm">
              <div className="grid gap-1 py-3.5 sm:grid-cols-3">
                <dt className="text-navy-500">Nama Sekolah</dt>
                <dd className="font-semibold text-navy-950 sm:col-span-2">
                  {profile.name}
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-3">
                <dt className="text-navy-500">Nama Singkat</dt>
                <dd className="font-semibold text-navy-950 sm:col-span-2">
                  {profile.short_name}
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-3">
                <dt className="text-navy-500">Kepala Sekolah</dt>
                <dd className="font-semibold text-navy-950 sm:col-span-2">
                  {profile.principal_name}
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-3">
                <dt className="text-navy-500">Alamat</dt>
                <dd className="leading-relaxed text-navy-800 sm:col-span-2">
                  {profile.address}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <h2 className="font-serif text-2xl font-bold text-navy-950">
              Jelajahi Lainnya
            </h2>
            <ul className="mt-6 divide-y divide-navy-200/80 border-y border-navy-200/80 text-sm font-semibold">
              {[
                { label: "Tenaga Pendidik & NIP", href: "/tenaga-pendidik" },
                { label: "Sarana & Prasarana Sekolah", href: "/fasilitas" },
                { label: "Galeri Foto & Video", href: "/galeri" },
                { label: "Layanan Informasi Publik (PPID)", href: "/ppid" },
                { label: "Lokasi & Kontak Resmi", href: "/kontak" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex min-h-12 items-center justify-between py-3 text-navy-900 transition-colors hover:text-amber-700"
                  >
                    <span>{link.label}</span>
                    <span className="text-xs text-navy-400">Buka</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
