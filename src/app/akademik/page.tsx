import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { getPrograms } from "@/lib/supabase/queries";
import { dummyPrograms } from "@/lib/data/dummy";
import { ProgramShowcase } from "@/components/shared/ProgramShowcase";
import { RaporPendidikanMatrix } from "@/components/shared/RaporPendidikanMatrix";

export const metadata: Metadata = buildPageMetadata({
  title: "Program Akademik",
  description:
    "Implementasi Kurikulum Merdeka, Gerakan Literasi Sekolah, P5, dan muatan lokal di SD Negeri Wonocolo 4, Taman, Sidoarjo.",
  path: "/akademik",
});

export default async function AkademikPage() {
  const programs = await getPrograms("akademik");
  const showPrograms =
    programs.length > 0
      ? programs
      : dummyPrograms.filter((p) => p.type === "akademik");

  return (
    <ProgramShowcase
      breadcrumbLabel="Program Akademik"
      title="Program Akademik"
      description="Pembelajaran intrakurikuler berbasis Kurikulum Merdeka (Fase A, B, dan C), penguatan literasi-numerasi, serta pembiasaan karakter harian di SD Negeri Wonocolo 4."
      stats={[
        { label: "Kurikulum Aktif", value: "Merdeka" },
        { label: "Rombongan Belajar", value: "6 Rombel" },
        { label: "Literasi Rapor 2024", value: "92,31%" },
        { label: "Numerasi Rapor 2024", value: "92,31%" },
      ]}
      programs={showPrograms}
      spotlightBadge="Program Inti Akademik"
      emptyMessage="Data program akademik akan segera diperbarui."
      metricsSlot={<RaporPendidikanMatrix />}
      highlights={[
        {
          eyebrow: "Kurikulum & Muatan Lokal",
          title: "Struktur Mata Pelajaran Khas Sekolah",
          items: [
            {
              label: "Bahasa Jawa",
              detail: "Pelestarian bahasa dan unggah-ungguh budaya lokal",
            },
            {
              label: "Baca Tulis Al-Qur'an (BTQ)",
              detail: "Penguatan literasi ibadah dan hafalan surat pendek",
            },
            {
              label: "TIK (Kelas 3 - 6)",
              detail: "Pengenalan komputer, Canva, dan literasi digital dasar",
            },
            {
              label: "Bahasa Inggris",
              detail: "Pengenalan kosakata dan komunikasi dasar sejak dini",
            },
          ],
        },
        {
          eyebrow: "Budaya Sekolah",
          title: "Pembiasaan Karakter Harian & Jumat",
          items: [
            {
              label: "15 Menit Membaca",
              detail: "Gerakan Literasi Sekolah sebelum jam pelajaran dimulai",
            },
            {
              label: "Sholat Dhuha & Dhuhur",
              detail: "Pembiasaan ibadah berjamaah di musholla sekolah",
            },
            {
              label: "Jumat Religi",
              detail: "Istighosah dan pembacaan Surat Yasin bersama",
            },
            {
              label: "Jumat Berbagi & Bersih",
              detail: "Edukasi empati sosial, gotong royong, dan senam pagi",
            },
          ],
        },
      ]}
    />
  );
}
