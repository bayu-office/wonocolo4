import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  ArrowRight,
  MapPin,
  Search,
  ClipboardList,
  GraduationCap,
  Star,
  Award,
  ShieldCheck,
  HeadphonesIcon,
} from "lucide-react";
import {
  getSchoolProfile,
  getPrograms,
  getArticles,
  getAchievements,
} from "@/lib/supabase/queries";
import {
  dummyPrograms,
  dummyArticles,
  dummyAchievements,
} from "@/lib/data/dummy";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { Button } from "@/components/ui/Button";
import { ArticleCard } from "@/components/shared/ArticleCard";

export default async function HomePage() {
  const profile = await getSchoolProfile();
  const programs = await getPrograms();
  const articles = await getArticles(3);
  const achievements = await getAchievements();

  const showPrograms = programs.length > 0 ? programs : dummyPrograms;
  const showArticles = articles.length > 0 ? articles : dummyArticles;
  const showAchievements =
    achievements.length > 0 ? achievements : dummyAchievements;

  return (
    <>
      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[88vh] overflow-hidden bg-white">

        {/* ── RIGHT: foto bleed ke kanan (desktop) ── */}
        <div className="absolute inset-y-0 right-0 hidden w-[52%] lg:block">
          <Image
            src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&q=85"
            alt="Kegiatan belajar mengajar SDN 4 Wonocolo"
            fill
            priority
            className="object-cover object-center"
            sizes="52vw"
          />
          {/* gradient kiri supaya teks bisa terbaca */}
          <div className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-white to-transparent" />
        </div>

        {/* ── TOP-RIGHT: trust badge (absolute, desktop) ── */}
        <div className="absolute right-8 top-6 z-10 hidden items-center gap-3 lg:flex">
          <div className="flex -space-x-2">
            {["3", "7", "11"].map((n) => (
              <Image
                key={n}
                src={`https://i.pravatar.cc/48?img=${n}`}
                alt="Wali murid"
                width={34}
                height={34}
                className="size-8 rounded-full border-2 border-white object-cover"
              />
            ))}
          </div>
          <div>
            <p className="text-sm font-bold text-navy-900">180+ Keluarga</p>
            <p className="text-xs text-navy-500">Mempercayakan pendidikan anak</p>
          </div>
        </div>

        {/* ── LEFT: konten ── */}
        <div className="relative flex min-h-[88vh] w-full flex-col justify-center px-4 py-24 sm:px-6 lg:w-[48%] lg:px-8 xl:pl-16">
          <AnimatedWrapper>

            {/* breadcrumb pill */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-navy-50 px-4 py-2 text-xs font-semibold text-navy-600">
              <span className="size-1.5 rounded-full bg-navy-500" aria-hidden />
              Profil
              <span className="text-navy-300">&bull;</span>
              Daftar
              <span className="text-navy-300">&bull;</span>
              Belajar
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-navy-950 text-balance md:text-5xl xl:text-6xl">
              Temukan Pendidikan{" "}
              <span className="text-navy-600">Berkualitas</span>{" "}
              di Sini
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-navy-600 md:text-lg">
              SDN 4 Wonocolo — tempat belajar yang aman, kondusif, dan
              menyenangkan di bawah bimbingan{" "}
              <span className="font-semibold text-navy-900">
                {profile.principal_name}
              </span>
              .
            </p>

            {/* ── Info bar (Nestoria-style search bar) ── */}
            <div className="mt-8 w-full max-w-lg rounded-2xl border border-navy-100 bg-white p-4 shadow-[0_8px_32px_rgba(10,27,42,0.10)]">
              <div className="grid grid-cols-[1fr_auto] gap-4 sm:grid-cols-[1fr_1fr_auto]">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-navy-400">
                    Lokasi
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-navy-900">
                    Wonocolo, Sidoarjo
                  </p>
                </div>
                <div className="hidden min-w-0 border-l border-navy-100 pl-4 sm:block">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-navy-400">
                    Jenjang
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-navy-900">
                    SD — Kelas 1–6
                  </p>
                </div>
                <Button href="/kontak" size="sm" variant="primary" className="shrink-0 self-center">
                  Hubungi
                  <ArrowRight className="size-3.5" aria-hidden />
                </Button>
              </div>
            </div>

            {/* secondary CTA */}
            <div className="mt-5">
              <Button href="/tentang-kami" variant="ghost" className="text-navy-700 hover:text-navy-900">
                Pelajari profil sekolah →
              </Button>
            </div>

          </AnimatedWrapper>
        </div>
      </section>

      {/* ─── TRUST BADGE BAR ──────────────────────────────────────────────── */}
      <section className="border-b border-navy-100 bg-white">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 divide-x divide-navy-100 md:grid-cols-4">
          {[
            {
              icon: ShieldCheck,
              label: "Kurikulum Merdeka",
              sub: "Berbasis kompetensi",
            },
            {
              icon: Award,
              label: "Akreditasi Baik",
              sub: "Terakreditasi resmi",
            },
            {
              icon: HeadphonesIcon,
              label: "Layanan Aktif",
              sub: "Siap membantu Anda",
            },
            {
              icon: Star,
              label: "180+ Prestasi",
              sub: "Tingkat kab. & prov.",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-3 px-4 py-7 md:flex-row md:gap-4"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700">
                <item.icon className="size-5" aria-hidden />
              </span>
              <div className="text-center md:text-left">
                <p className="text-sm font-bold text-navy-900">{item.label}</p>
                <p className="text-xs text-navy-500">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── ABOUT — "LEBIH DARI SEKADAR SEKOLAH" ────────────────────────── */}
      <section className="bg-background py-20 md:py-28">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">

          {/* teks kiri */}
          <AnimatedWrapper>
            <span className="text-xs font-semibold uppercase tracking-widest text-navy-500">
              Mengapa Memilih Kami
            </span>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-navy-900 text-balance md:text-5xl">
              Lebih dari Sekadar{" "}
              <span className="text-navy-600">Sekolah</span>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-navy-700">
              Kami tidak hanya mendidik — kami membentuk karakter,
              mengembangkan potensi, dan mempersiapkan siswa menghadapi masa
              depan dengan percaya diri.
            </p>

            <ul className="mt-7 space-y-3">
              {[
                "Kurikulum Merdeka berbasis kompetensi",
                "Lingkungan belajar aman dan kondusif",
                "Tenaga pengajar berpengalaman & bersertifikat",
                "Dipercaya ribuan keluarga sejak berdiri",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 size-5 shrink-0 text-navy-600"
                    aria-hidden
                  />
                  <span className="text-sm text-navy-700">{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Button href="/tentang-kami" size="lg" variant="primary">
                Pelajari Lebih Lanjut
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
          </AnimatedWrapper>

          {/* gambar kanan */}
          <AnimatedWrapper delay={0.1} className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl">
              <Image
                src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80"
                alt="Suasana kelas SDN 4 Wonocolo"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            {/* floating badge */}
            <div className="absolute -bottom-5 -left-5 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-xl">
              <p className="text-2xl font-extrabold text-navy-900">25+</p>
              <p className="text-xs text-navy-500">Tahun Berdiri</p>
            </div>
          </AnimatedWrapper>
        </div>
      </section>

      {/* ─── PROGRAM UNGGULAN ─────────────────────────────────────────────── */}
      <section className="bg-navy-50 py-20 md:py-28">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-navy-500">
                Program
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-navy-900 md:text-4xl">
                Program Unggulan
              </h2>
            </div>
            <Link
              href="/akademik"
              className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:underline"
            >
              Lihat Semua <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {showPrograms.slice(0, 3).map((program, i) => (
              <AnimatedWrapper key={program.id} delay={i * 0.08}>
                <article className="group overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm transition-shadow hover:shadow-md">
                  <div className="relative aspect-video overflow-hidden">
                    <Image
                      src={`https://picsum.photos/seed/${program.id}/600/340`}
                      alt={program.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-navy-800 px-3 py-1 text-xs font-semibold capitalize text-white">
                      {program.type}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-navy-500">
                      <MapPin className="size-3.5" aria-hidden />
                      <span>SDN 4 Wonocolo, Sidoarjo</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-navy-900 line-clamp-1">
                      {program.title}
                    </h3>
                    <p className="mt-1 text-sm text-navy-600 line-clamp-2">
                      {program.summary}
                    </p>
                    <div className="mt-5">
                      <Button
                        href={`/${program.type === "akademik" ? "akademik" : "non-akademik"}/${program.slug}`}
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        Lihat Detail
                      </Button>
                    </div>
                  </div>
                </article>
              </AnimatedWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 3 LANGKAH PPDB ───────────────────────────────────────────────── */}
      <section className="bg-background py-20 md:py-28">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-navy-500">
              Cara Bergabung
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-navy-900 md:text-4xl">
              Daftar dalam 3 Langkah Mudah
            </h2>
          </div>

          <div className="relative grid gap-10 md:grid-cols-3">
            {/* connector */}
            <div
              className="absolute left-0 right-0 top-10 hidden h-px bg-gradient-to-r from-transparent via-navy-200 to-transparent md:block"
              aria-hidden
            />

            {[
              {
                step: "01",
                icon: Search,
                title: "Cari Informasi",
                desc: "Pelajari profil, program unggulan, dan fasilitas melalui website ini.",
              },
              {
                step: "02",
                icon: ClipboardList,
                title: "Daftarkan Putra/Putri",
                desc: "Hubungi sekolah atau datang langsung untuk mengisi formulir pendaftaran.",
              },
              {
                step: "03",
                icon: GraduationCap,
                title: "Mulai Belajar",
                desc: "Setelah diterima, siswa siap bergabung bersama tenaga pendidik terbaik.",
              },
            ].map((item, i) => (
              <AnimatedWrapper key={item.step} delay={i * 0.1}>
                <div className="relative text-center">
                  <div className="relative mx-auto mb-5 grid size-20 place-items-center rounded-full border-2 border-navy-200 bg-navy-50">
                    <item.icon
                      className="size-8 text-navy-700"
                      aria-hidden
                    />
                    <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-navy-800 text-xs font-bold text-white">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-navy-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-600">
                    {item.desc}
                  </p>
                </div>
              </AnimatedWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRESTASI ─────────────────────────────────────────────────────── */}
      <section className="bg-navy-50 py-20 md:py-28">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-navy-500">
              Kebanggaan Kami
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-navy-900 md:text-4xl">
              Prestasi Peserta Didik
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {showAchievements.slice(0, 3).map((achievement, i) => (
              <AnimatedWrapper key={achievement.id} delay={i * 0.08}>
                <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center gap-4">
                    <Image
                      src={`https://i.pravatar.cc/80?img=${i + 20}`}
                      alt={achievement.recipient_name ?? "Siswa berprestasi"}
                      width={52}
                      height={52}
                      className="size-13 rounded-full border-2 border-navy-100 object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-navy-900">
                        {achievement.recipient_name}
                      </p>
                      <div className="mt-1 flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, si) => (
                          <Star
                            key={si}
                            className="size-3.5 fill-navy-400 text-navy-400"
                            aria-hidden
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm italic leading-relaxed text-navy-700">
                    &ldquo;{achievement.title}&rdquo;
                  </p>
                  <p className="mt-3 text-xs font-semibold text-navy-500">
                    {achievement.rank} &bull; {achievement.year}
                  </p>
                </div>
              </AnimatedWrapper>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button href="/prestasi" variant="outline">
              Lihat Semua Prestasi{" "}
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      </section>

      {/* ─── BERITA & KEGIATAN ────────────────────────────────────────────── */}
      <section className="bg-background py-20 md:py-28">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-navy-500">
                Informasi
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-navy-900 md:text-4xl">
                Berita &amp; Kegiatan
              </h2>
            </div>
            <Link
              href="/berita"
              className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:underline"
            >
              Semua Berita <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          {showArticles.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {showArticles.map((article, i) => (
                <AnimatedWrapper key={article.id} delay={i * 0.08}>
                  <ArticleCard article={article} />
                </AnimatedWrapper>
              ))}
            </div>
          ) : (
            <p className="text-sm text-navy-500">Belum ada berita terbaru.</p>
          )}
        </div>
      </section>

      {/* ─── CTA BANNER ───────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-navy-900 py-16 md:py-20">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1600&q=70"
            alt=""
            fill
            aria-hidden
            className="object-cover opacity-10"
            sizes="100vw"
          />
        </div>
        <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center gap-6 px-4 text-center sm:px-6 md:flex-row md:justify-between md:text-left lg:px-8">
          <div className="flex items-center gap-5">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/10">
              <GraduationCap className="size-7 text-white" aria-hidden />
            </span>
            <div>
              <h2 className="text-2xl font-extrabold text-white md:text-3xl">
                Siap Daftarkan Putra/Putri Anda?
              </h2>
              <p className="mt-1 text-sm text-navy-300">
                Hubungi kami untuk informasi penerimaan peserta didik baru.
              </p>
            </div>
          </div>
          <Button
            href="/kontak"
            size="lg"
            variant="secondary"
            className="shrink-0"
          >
            Hubungi Sekolah
            <ArrowRight className="size-4" aria-hidden />
          </Button>
        </div>
      </section>
    </>
  );
}
