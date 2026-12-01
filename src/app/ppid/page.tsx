import type { Metadata } from "next";
import Link from "next/link";
import {
  Clock,
  FileCheck2,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";
import { getPpidDocuments, getSchoolProfile } from "@/lib/supabase/queries";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { PpidDirectory } from "@/components/shared/PpidDirectory";

export const metadata: Metadata = buildPageMetadata({
  title: "PPID - Layanan Informasi Publik",
  description:
    "Pejabat Pengelola Informasi dan Dokumentasi (PPID) serta Maklumat Pelayanan SD Negeri Wonocolo 4, Taman, Sidoarjo.",
  path: "/ppid",
});

const infoClassifications = [
  {
    title: "Informasi Berkala",
    description:
      "Informasi yang wajib diperbarui dan disediakan secara rutin, meliputi profil sekolah, capaian Rapor Pendidikan, kalender akademik, serta ringkasan program kerja.",
  },
  {
    title: "Informasi Serta Merta",
    description:
      "Informasi yang dapat memengaruhi hajat hidup dan keselamatan warga sekolah secara cepat, seperti kebijakan darurat, libur mendadak, atau imbauan kedinasan.",
  },
  {
    title: "Informasi Setiap Saat",
    description:
      "Informasi publik yang tersedia untuk diakses sewaktu-waktu, mencakup visi-misi, tata tertib sekolah, struktur organisasi, dan prosedur layanan pengaduan.",
  },
];

const requestSteps = [
  {
    step: "01",
    title: "Cek Arsip Dokumen",
    detail:
      "Cari dokumen yang dibutuhkan pada direktori Informasi Berkala, Serta Merta, atau Setiap Saat di halaman ini.",
  },
  {
    step: "02",
    title: "Ajukan Permohonan",
    detail:
      "Jika dokumen belum tersedia secara daring, hubungi Tata Usaha melalui telepon kantor, email resmi, atau datang langsung ke sekolah.",
  },
  {
    step: "03",
    title: "Tindak Lanjut & Pengaduan",
    detail:
      "Permohonan informasi serta masukan/pengaduan diproses secara transparan sesuai standar layanan publik yang berlaku.",
  },
];

export default async function PpidPage() {
  const [profile, documents] = await Promise.all([
    getSchoolProfile(),
    getPpidDocuments(),
  ]);

  return (
    <>
      <section className="border-b border-navy-200/70 bg-white py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <AnimatedWrapper immediate className="lg:col-span-7">
              <nav
                aria-label="Breadcrumb"
                className="text-xs font-medium text-navy-500"
              >
                <Link href="/" className="hover:text-navy-900">
                  Beranda
                </Link>
                <span className="mx-2">/</span>
                <span className="text-navy-900">PPID &amp; Informasi Publik</span>
              </nav>

              <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-navy-950 sm:text-5xl">
                Layanan Informasi Publik (PPID)
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-700">
                Komitmen keterbukaan informasi publik SD Negeri Wonocolo 4
                kepada orang tua, peserta didik, dan masyarakat sesuai standar
                pelayanan pendidikan dasar.
              </p>
            </AnimatedWrapper>

            <AnimatedWrapper immediate delay={0.08} className="lg:col-span-5">
              <dl className="grid grid-cols-2 gap-4 rounded-lg border border-navy-200/80 bg-background p-5">
                <div>
                  <dt className="text-xs text-navy-500">NPSN Resmi</dt>
                  <dd className="mt-1 text-xl font-bold text-navy-950 tabular-nums">
                    {siteConfig.npsn}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-navy-500">Status &amp; Akreditasi</dt>
                  <dd className="mt-1 text-xl font-bold text-navy-950">
                    {siteConfig.status} · {siteConfig.accreditation}
                  </dd>
                </div>
                <div className="col-span-2 border-t border-navy-200/70 pt-3">
                  <dt className="text-xs text-navy-500">
                    Penanggung Jawab PPID Pelaksana
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold text-navy-950">
                    {profile.principal_name}
                    {profile.principal_nip
                      ? ` (NIP. ${profile.principal_nip})`
                      : ""}
                  </dd>
                </div>
              </dl>
            </AnimatedWrapper>
          </div>

          {/* Maklumat Pelayanan Resmi */}
          <AnimatedWrapper immediate delay={0.12} className="mt-10">
            <div className="relative overflow-hidden rounded-xl bg-navy-950 p-6 text-white sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
                <span className="inline-flex items-center gap-2 rounded-md bg-amber-400 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy-950">
                  <ShieldCheck className="size-4" aria-hidden />
                  Maklumat Pelayanan · {siteConfig.shortName}
                </span>
                <span className="text-xs font-medium text-amber-300">
                  {siteConfig.maklumatPelayanan.date}
                </span>
              </div>

              <blockquote className="mt-6 font-serif text-lg leading-relaxed text-white sm:text-2xl">
                &ldquo;{siteConfig.maklumatPelayanan.text}&rdquo;
              </blockquote>

              <div className="mt-6 flex flex-col justify-between gap-3 border-t border-white/15 pt-5 text-xs text-navy-200 sm:flex-row sm:items-center">
                <div>
                  <span className="block font-bold text-white">
                    {profile.principal_name}
                  </span>
                  <span>
                    Kepala SD Negeri Wonocolo 4
                    {profile.principal_nip
                      ? ` · NIP. ${profile.principal_nip}`
                      : ""}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5 text-amber-400" aria-hidden />
                    {siteConfig.contact.phone}
                  </span>
                  {siteConfig.contact.email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="size-3.5 text-amber-400" aria-hidden />
                      {siteConfig.contact.email}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </AnimatedWrapper>
        </div>
      </section>

      <section className="bg-background py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          {/* Klasifikasi Informasi Publik */}
          <div className="grid gap-6 md:grid-cols-3">
            {infoClassifications.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-navy-200/80 bg-white p-6"
              >
                <FileCheck2
                  className="size-5 text-amber-600"
                  aria-hidden
                />
                <h2 className="mt-3 font-serif text-lg font-bold text-navy-950">
                  {item.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-navy-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Direktori Dokumen dari Supabase */}
          <div>
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
                Arsip Terbuka
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-navy-950 sm:text-3xl">
                Direktori Dokumen Informasi Publik
              </h2>
            </div>
            <PpidDirectory documents={documents} />
          </div>

          {/* Alur Permohonan Informasi & Pengaduan */}
          <div className="rounded-xl border border-navy-200/80 bg-white p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-navy-100 pb-5 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-600">
                  <Clock className="size-3.5" aria-hidden />
                  Prosedur Layanan
                </span>
                <h2 className="mt-1.5 font-serif text-2xl font-bold text-navy-950">
                  Alur Permohonan Informasi &amp; Pengaduan
                </h2>
              </div>
              <Link
                href="/kontak"
                className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-md bg-navy-950 px-4 text-xs font-bold text-white transition-colors hover:bg-navy-800"
              >
                Hubungi Layanan PPID
              </Link>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {requestSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-navy-100 bg-navy-50/40 p-5"
                >
                  <span className="font-serif text-2xl font-bold text-amber-600 tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="mt-2 font-serif text-base font-bold text-navy-950">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-navy-600">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
