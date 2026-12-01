import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  PhoneCall,
} from "lucide-react";
import type { Program } from "@/types/database";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { Badge } from "@/components/ui/Badge";

interface ProgramDetailViewProps {
  program: Program;
  relatedPrograms: Program[];
}

export function ProgramDetailView({
  program,
  relatedPrograms,
}: ProgramDetailViewProps) {
  const isAcademic = program.type === "akademik";
  const parentPath = isAcademic ? "/akademik" : "/non-akademik";
  const parentLabel = isAcademic ? "Program Akademik" : "Program Non-Akademik";

  const paragraphs = program.content
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean);

  const pillars = isAcademic
    ? [
        {
          title: "Pendekatan Pembelajaran",
          detail:
            "Terintegrasi dengan Kurikulum Merdeka sesuai fase perkembangan belajar peserta didik (Fase A, B, dan C).",
        },
        {
          title: "Pendampingan Guru Kelas & Mapel",
          detail:
            "Dipantau secara berkala oleh dewan guru untuk memastikan capaian literasi, numerasi, dan karakter siswa.",
        },
        {
          title: "Dukungan Sarana Sekolah",
          detail:
            "Memanfaatkan perpustakaan terotomasi, ruang TIK, serta lingkungan belajar yang aman dan inklusif.",
        },
      ]
    : [
        {
          title: "Pembinaan Minat & Bakat",
          detail:
            "Diarahkan untuk mengasah potensi non-akademik, kreativitas, sportivitas, dan kepercayaan diri siswa.",
        },
        {
          title: "Pendampingan Pembina Kompeten",
          detail:
            "Dibimbing langsung oleh guru dan pembina ekstrakurikuler sesuai jadwal rutin yang telah ditetapkan sekolah.",
        },
        {
          title: "Kesiapan Pentas & Lomba",
          detail:
            "Menjadi jalur pembinaan siswa menuju ajang festival seni, kepramukaan, dan kejuaraan pelajar tingkat daerah.",
        },
      ];

  return (
    <>
      <section className="border-b border-navy-200/70 bg-white py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedWrapper immediate>
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs font-medium text-navy-500"
            >
              <Link href="/" className="hover:text-navy-900">
                Beranda
              </Link>
              <span>/</span>
              <Link href={parentPath} className="hover:text-navy-900">
                {parentLabel}
              </Link>
              <span>/</span>
              <span className="text-navy-900">{program.title}</span>
            </nav>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Badge tone={isAcademic ? "blue" : "crimson"}>
                {parentLabel}
              </Badge>
              {program.is_featured && (
                <Badge tone="amber">
                  <Award className="mr-1 size-3" aria-hidden />
                  Program Unggulan
                </Badge>
              )}
            </div>

            <h1 className="mt-4 max-w-4xl font-serif text-3xl font-bold leading-[1.15] tracking-tight text-navy-950 sm:text-5xl">
              {program.title}
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-relaxed text-navy-700 sm:text-lg">
              {program.summary}
            </p>
          </AnimatedWrapper>
        </div>
      </section>

      <section className="bg-background py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Kolom Kiri: Deskripsi & Pilar Pelaksanaan */}
            <div className="space-y-8 lg:col-span-8">
              <div className="rounded-xl border border-navy-200/80 bg-white p-6 sm:p-8">
                <div className="flex items-center gap-2.5 border-b border-navy-100 pb-4">
                  <BookOpen className="size-5 text-amber-600" aria-hidden />
                  <h2 className="font-serif text-xl font-bold text-navy-950">
                    Gambaran &amp; Pelaksanaan Program
                  </h2>
                </div>

                <div className="mt-5 space-y-4 text-sm leading-relaxed text-navy-800 sm:text-base">
                  {paragraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-navy-200/80 bg-white p-6 sm:p-8">
                <div className="flex items-center gap-2.5 border-b border-navy-100 pb-4">
                  <Layers className="size-5 text-amber-600" aria-hidden />
                  <h2 className="font-serif text-xl font-bold text-navy-950">
                    Pilar &amp; Sasaran Pembelajaran
                  </h2>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-3">
                  {pillars.map((pillar) => (
                    <div
                      key={pillar.title}
                      className="rounded-lg border border-navy-100 bg-navy-50/50 p-4"
                    >
                      <div className="flex items-center gap-2 text-navy-950">
                        <CheckCircle2
                          className="size-4 shrink-0 text-emerald-600"
                          aria-hidden
                        />
                        <h3 className="text-sm font-bold">{pillar.title}</h3>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-navy-600">
                        {pillar.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {relatedPrograms.length > 0 && (
                <div>
                  <h2 className="font-serif text-xl font-bold text-navy-950">
                    {parentLabel} Lainnya
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {relatedPrograms.slice(0, 2).map((item) => (
                      <Link
                        key={item.id}
                        href={`${parentPath}/${item.slug}`}
                        className="group flex flex-col justify-between rounded-lg border border-navy-200/80 bg-white p-5 transition-all hover:border-navy-400 hover:shadow-sm"
                      >
                        <div>
                          <h3 className="font-serif text-lg font-bold text-navy-950 group-hover:text-navy-700">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-navy-600">
                            {item.summary}
                          </p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-navy-900 group-hover:text-amber-700">
                          Lihat Program
                          <ArrowRight
                            className="size-3.5 transition-transform group-hover:translate-x-1"
                            aria-hidden
                          />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Kolom Kanan: Sidebar Dossier */}
            <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-xl bg-navy-950 p-6 text-white">
                <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                  Informasi Program
                </span>
                <h2 className="mt-1.5 font-serif text-xl font-bold">
                  Ringkasan Pelaksanaan
                </h2>

                <dl className="mt-6 space-y-4 border-t border-white/15 pt-5 text-sm">
                  <div className="flex items-start gap-3">
                    <Clock
                      className="mt-0.5 size-4 shrink-0 text-amber-400"
                      aria-hidden
                    />
                    <div>
                      <dt className="text-xs text-navy-300">Jadwal</dt>
                      <dd className="mt-0.5 font-semibold text-white">
                        {program.schedule || "Menyesuaikan Kalender Akademik"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <GraduationCap
                      className="mt-0.5 size-4 shrink-0 text-amber-400"
                      aria-hidden
                    />
                    <div>
                      <dt className="text-xs text-navy-300">Sasaran Peserta</dt>
                      <dd className="mt-0.5 font-semibold text-white">
                        Peserta Didik Kelas 1 - 6
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar
                      className="mt-0.5 size-4 shrink-0 text-amber-400"
                      aria-hidden
                    />
                    <div>
                      <dt className="text-xs text-navy-300">Kategori</dt>
                      <dd className="mt-0.5 font-semibold text-white">
                        {parentLabel}
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-6 space-y-2.5 border-t border-white/15 pt-5">
                  <Link
                    href="/kontak"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-amber-400 px-4 text-sm font-bold text-navy-950 transition-colors hover:bg-amber-300"
                  >
                    <PhoneCall className="size-4" aria-hidden />
                    Tanya Info ke Sekolah
                  </Link>
                  <Link
                    href={parentPath}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-white/20 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    <ArrowLeft className="size-4" aria-hidden />
                    Kembali ke {parentLabel}
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
