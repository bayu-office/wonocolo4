import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import {
  getSchoolProfile,
  getPrograms,
  getArticles,
  getAchievements,
  getTeachers,
  getGalleryItems,
  getFacilities,
} from "@/lib/supabase/queries";
import {
  dummyPrograms,
  dummyArticles,
  dummyAchievements,
  dummyTeachers,
  dummyGallery,
  dummyFacilities,
} from "@/lib/data/dummy";
import { getYouTubeThumbnail } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { FacilityShowcase } from "@/components/shared/FacilityShowcase";
import { AchievementPodium } from "@/components/shared/AchievementPodium";
import { GalleryCoverflow } from "@/components/shared/GalleryCoverflow";
import { RaporPendidikanMatrix } from "@/components/shared/RaporPendidikanMatrix";

export default async function HomePage() {
  const [profile, programs, articles, achievements, teachers, gallery, facilities] =
    await Promise.all([
      getSchoolProfile(),
      getPrograms(),
      getArticles(3),
      getAchievements(),
      getTeachers({ limit: 4 }),
      getGalleryItems({ limit: 10 }),
      getFacilities({ highlightedOnly: true, limit: 6 }),
    ]);

  const showPrograms = programs.length > 0 ? programs : dummyPrograms;
  const showArticles = articles.length > 0 ? articles : dummyArticles;
  const showAchievements =
    achievements.length > 0 ? achievements : dummyAchievements;
  const showTeachers = teachers.length > 0 ? teachers : dummyTeachers;
  const showGallery = gallery.length > 0 ? gallery : dummyGallery;
  const highlightedFacilities = facilities.length > 0 ? facilities : dummyFacilities.filter((f) => f.is_highlighted);

  return (
    <>
      {/* 1. Full-Bleed Architectural Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <Image
          src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1600&q=85"
          alt="Kegiatan belajar mengajar SD Negeri Wonocolo 4"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(95deg, rgba(10, 27, 42, 0.94) 0%, rgba(10, 27, 42, 0.78) 50%, rgba(10, 27, 42, 0.30) 100%)",
          }}
          aria-hidden
        />

        <div className="relative mx-auto flex min-h-[540px] w-full max-w-7xl flex-col justify-between px-4 pt-16 sm:px-6 md:min-h-[600px] md:pt-24 lg:px-8">
          <div className="max-w-2xl pb-14 md:pb-20">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
              SD Negeri Wonocolo 4 &middot; Taman, Sidoarjo
            </p>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white text-balance sm:text-5xl lg:text-[54px]">
              Pendidikan Dasar yang Aman, Tertib, dan Dekat dengan Orang Tua.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-100 md:text-lg">
              Berlokasi di {profile.address}, kami mendampingi{" "}
              {profile.total_students} siswa kelas 1 sampai 6 bersama{" "}
              {profile.total_teachers} guru di bawah pimpinan{" "}
              <span className="font-semibold text-white">
                {profile.principal_name}
              </span>
              .
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                href="/tentang-kami"
                size="md"
                className="rounded-md bg-amber-400 text-navy-950 hover:bg-amber-300"
              >
                Profil Sekolah
              </Button>
              <Link
                href="/tenaga-pendidik"
                className="inline-flex min-h-11 items-center border-b border-white/40 px-1 text-sm font-semibold text-white transition-colors hover:border-amber-300 hover:text-amber-300"
              >
                Lihat Daftar Guru &amp; NIP
              </Link>
            </div>
          </div>

          <dl className="grid grid-cols-2 divide-y divide-white/10 rounded-t-lg border border-b-0 border-white/15 bg-navy-950/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-4 py-4 sm:px-6">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-navy-200">
                Siswa Aktif
              </dt>
              <dd className="mt-1 text-2xl font-bold text-amber-300 tabular-nums">
                {profile.total_students}
              </dd>
            </div>
            <div className="px-4 py-4 sm:px-6">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-navy-200">
                Tenaga Pendidik
              </dt>
              <dd className="mt-1 text-2xl font-bold text-white tabular-nums">
                {profile.total_teachers}
              </dd>
            </div>
            <div className="px-4 py-4 sm:px-6">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-navy-200">
                Staff Sekolah
              </dt>
              <dd className="mt-1 text-2xl font-bold text-white tabular-nums">
                {profile.total_staff}
              </dd>
            </div>
            <div className="px-4 py-4 sm:px-6">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-navy-200">
                Rombongan Belajar
              </dt>
              <dd className="mt-1 text-2xl font-bold text-white tabular-nums">
                6 Kelas
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. Sambutan Kepala Sekolah & Identitas (Editorial, Tanpa Kotak Kartu) */}
      <section className="border-b border-navy-200/70 bg-white py-16 md:py-24">
        <div className="mx-auto grid w-full max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <div className="lg:col-span-4">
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
                  </div>
                </div>
              )}
            </div>
            <p className="mt-3 text-xs text-navy-600">
              <strong className="font-semibold text-navy-950">
                {profile.principal_name}
              </strong>{" "}
              / Kepala Sekolah {profile.short_name}
            </p>
          </div>

          <div className="lg:col-span-8">
            <h2 className="font-serif text-3xl font-bold leading-tight text-navy-950 md:text-4xl">
              &ldquo;
              {profile.principal_speech ||
                "Sekolah yang baik dimulai dari rasa aman anak saat berangkat pagi dan keterbukaan kami kepada orang tua di rumah."}
              &rdquo;
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-navy-700">
              Setiap hari di SD Negeri Wonocolo 4, guru dan wali murid berjalan
              beriringan mendampingi anak-anak belajar membaca, berhitung, dan
              membiasakan sikap saling menghargai di dalam maupun di luar kelas.
            </p>

            <div className="mt-8 flex flex-wrap gap-6 text-sm font-semibold">
              <Link
                href="/tentang-kami"
                className="border-b-2 border-amber-500 pb-1 text-navy-950 hover:text-amber-700"
              >
                Visi, Misi &amp; Profil Sekolah
              </Link>
              <Link
                href="/ppid"
                className="border-b-2 border-navy-200 pb-1 text-navy-700 hover:border-navy-900 hover:text-navy-950"
              >
                Layanan Informasi Publik (PPID)
              </Link>
            </div>

            <dl className="mt-12 grid gap-6 border-t border-navy-200 pt-8 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-navy-500">
                  Satuan Pendidikan
                </dt>
                <dd className="mt-1 text-sm font-bold text-navy-950">
                  {profile.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-navy-500">Alamat</dt>
                <dd className="mt-1 text-sm leading-relaxed text-navy-800">
                  {profile.address}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-navy-500">
                  Kontak &amp; Lokasi
                </dt>
                <dd className="mt-1 text-sm">
                  <Link
                    href="/kontak"
                    className="font-semibold text-navy-900 underline decoration-navy-300 underline-offset-4 hover:decoration-amber-500"
                  >
                    Buka Peta &amp; Hubungi Kami
                  </Link>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
      {/* 2b. Capaian Mutu Rapor Pendidikan 2024 */}
      <section className="border-t border-navy-200/60 bg-white py-14 md:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <RaporPendidikanMatrix />
        </div>
      </section>
      {/* 3. Tenaga Pendidik (Adaptive Composition) */}
      <section className="bg-background py-16 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-3xl font-bold text-navy-950">
                Tenaga Pendidik &amp; Staff
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-navy-600">
                Kegiatan belajar di SD Negeri Wonocolo 4 didampingi oleh{" "}
                {profile.total_teachers} guru dan {profile.total_staff} tenaga
                kependidikan untuk kelas 1 hingga kelas 6.
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-navy-200 py-4">
                <div>
                  <dt className="text-xs text-navy-500">Guru Kelas &amp; Mapel</dt>
                  <dd className="mt-0.5 text-xl font-bold text-navy-950 tabular-nums">
                    {profile.total_teachers} orang
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-navy-500">Tenaga Kependidikan</dt>
                  <dd className="mt-0.5 text-xl font-bold text-navy-950 tabular-nums">
                    {profile.total_staff} orang
                  </dd>
                </div>
              </dl>

              <div className="mt-6">
                <Button href="/tenaga-pendidik" variant="primary" size="sm" className="rounded-md">
                  Buka Direktori Guru &amp; NIP
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="divide-y divide-navy-100 overflow-hidden rounded-lg border border-navy-200/80 bg-white">
                {showTeachers.slice(0, 4).map((member) => (
                  <Link
                    key={member.id}
                    href="/tenaga-pendidik"
                    className="group flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-navy-50/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-full bg-navy-900 text-amber-300">
                        {member.photo_url ? (
                          <Image
                            src={member.photo_url}
                            alt={member.full_name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <span className="grid h-full w-full place-items-center font-serif text-base font-bold">
                            {member.full_name.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-navy-950 group-hover:underline">
                          {member.full_name}
                        </h3>
                        <p className="text-xs text-navy-600">
                          {member.position}
                          {member.subject ? ` - ${member.subject}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-navy-400">
                        NIP
                      </p>
                      <p className="text-xs font-semibold text-navy-800 tabular-nums">
                        {member.nip || "Belum tersedia"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
              {showTeachers.length === 1 && (
                <p className="mt-3 text-xs text-navy-500">
                  Data lengkap dewan guru dan staff lainnya tersedia di halaman{" "}
                  <Link href="/tenaga-pendidik" className="font-semibold text-navy-800 underline">
                    Direktori Tenaga Pendidik
                  </Link>
                  .
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
      {/* 4. Galeri Foto & Video (Swipeable Coverflow) */}
      {showGallery.length > 0 && (
        <section className="border-y border-navy-200/70 bg-white py-16 md:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <GalleryCoverflow items={showGallery} />
          </div>
        </section>
      )}

      {/* 5. Fasilitas (Interactive Architectural Showcase) */}
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-bold text-navy-950">
                Sarana &amp; Prasarana Utama
              </h2>
              <p className="mt-1.5 text-sm text-navy-600">
                Pilih fasilitas di samping untuk melihat dokumentasi dan fungsinya.
              </p>
            </div>
          </div>

          <FacilityShowcase facilities={highlightedFacilities} />
        </div>
      </section>

      {/* 6. Program & Prestasi (Conditional) */}
      {showPrograms.length > 0 && (
        <section className="border-t border-navy-200/70 bg-background py-16 md:py-20">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 className="font-serif text-3xl font-bold text-navy-950">
                Program Sekolah
              </h2>
              <Link
                href="/akademik"
                className="text-sm font-semibold text-navy-800 underline underline-offset-4"
              >
                Semua Program
              </Link>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {showPrograms.slice(0, 3).map((program) => (
                <article
                  key={program.id}
                  className="border-t-2 border-navy-900 pt-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                    {program.type === "akademik" ? "Akademik" : "Non-Akademik"}
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-navy-950">
                    {program.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-600">
                    {program.summary}
                  </p>
                  <Link
                    href={`/${program.type === "akademik" ? "akademik" : "non-akademik"}/${program.slug}`}
                    className="mt-4 inline-block text-sm font-semibold text-navy-900 underline decoration-amber-500 underline-offset-4"
                  >
                    Detail Program
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      {showAchievements.length > 0 && (
        <section className="border-t border-navy-200/70 bg-white py-16 md:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6">
              <h2 className="font-serif text-3xl font-bold text-navy-950 md:text-4xl">
                Prestasi Siswa &amp; Sekolah
              </h2>
              <p className="mt-1.5 text-sm text-navy-600">
                Capaian akademik, olahraga, dan seni yang diraih siswa SD Negeri Wonocolo 4.
              </p>
            </div>

            <AchievementPodium achievements={showAchievements} />
          </div>
        </section>
      )}

      {/* 7. Berita & Pengumuman */}
      <section className="border-t border-navy-200/70 bg-background py-16 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="font-serif text-3xl font-bold text-navy-950">
              Berita &amp; Pengumuman
            </h2>
            <Link
              href="/berita"
              className="text-sm font-semibold text-navy-800 underline underline-offset-4"
            >
              Semua Berita
            </Link>
          </div>

          {showArticles.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-3">
              {showArticles.map((article) => (
                <article
                  key={article.id}
                  className="border-t-2 border-navy-900 pt-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                    {article.category} &middot;{" "}
                    {new Date(article.published_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-navy-950">
                    <Link
                      href={`/berita/${article.slug}`}
                      className="hover:underline"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-navy-600">
                    {article.excerpt}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="border-t border-navy-200 pt-6 text-sm text-navy-600">
              Belum ada berita atau pengumuman terbaru yang dipublikasikan.
            </p>
          )}
        </div>
      </section>

      {/* 8. Kontak Ringkas */}
      <section className="bg-navy-900 py-14 text-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="font-serif text-2xl font-bold text-white md:text-3xl">
              Ada pertanyaan untuk pihak sekolah?
            </h2>
            <p className="mt-1.5 text-sm text-navy-200">{profile.address}</p>
          </div>
          <Button
            href="/kontak"
            size="md"
            className="shrink-0 rounded-md bg-amber-400 text-navy-950 hover:bg-amber-300"
          >
            Hubungi Sekolah
          </Button>
        </div>
      </section>
    </>
  );
}
