import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { getPrograms } from "@/lib/supabase/queries";
import { dummyPrograms } from "@/lib/data/dummy";
import { ProgramShowcase } from "@/components/shared/ProgramShowcase";

export const metadata: Metadata = buildPageMetadata({
  title: "Program Non-Akademik",
  description:
    "Kegiatan ekstrakurikuler Pramuka, Seni Tari, Al-Banjari, Pencak Silat, Melukis, serta ekstra wajib Bahasa Inggris dan TIK di SD Negeri Wonocolo 4.",
  path: "/non-akademik",
});

export default async function NonAkademikPage() {
  const programs = await getPrograms("non_akademik");
  const showPrograms =
    programs.length > 0
      ? programs
      : dummyPrograms.filter((p) => p.type === "non_akademik");

  return (
    <ProgramShowcase
      breadcrumbLabel="Program Non-Akademik"
      title="Program Non-Akademik"
      description="Wadah pengembangan minat, bakat, seni budaya, olahraga, dan kepemimpinan peserta didik melalui ekstrakurikuler wajib maupun pilihan."
      stats={[
        { label: "Total Ekstrakurikuler", value: `${showPrograms.length} Program` },
        { label: "Ekstra Wajib", value: "Inggris & TIK" },
        { label: "Program Prioritas", value: "Seni Tari" },
        { label: "Hari Pelaksanaan", value: "Sabtu Rutin" },
      ]}
      programs={showPrograms}
      spotlightBadge="Ekstrakurikuler Utama"
      emptyMessage="Data program non-akademik akan segera diperbarui."
      highlights={[
        {
          eyebrow: "Jadwal Ekstrakurikuler",
          title: "Kegiatan Pilihan Hari Sabtu (Kelas 1 - 6)",
          items: [
            {
              label: "Seni Tari (Prioritas)",
              detail: "Sabtu, 09.00 - 10.15 WIB · Pembina: Ibu Julia",
            },
            {
              label: "Al-Banjari",
              detail: "Sabtu, 09.00 - 10.15 WIB · Pembina: Pak Choiri",
            },
            {
              label: "Pencak Silat",
              detail: "Sabtu, 10.15 - 11.30 WIB · Pembina: Pak Arif W",
            },
            {
              label: "Melukis & Menggambar",
              detail: "Sabtu, 10.15 - 11.30 WIB · Pembina: Bu Dheni",
            },
          ],
        },
        {
          eyebrow: "Kepanduan & Ekstra Wajib",
          title: "Pramuka & Penguatan Keterampilan Dasar",
          items: [
            {
              label: "Pramuka Siaga (Kls 1 - 2)",
              detail: "Sabtu, 10.15 - 11.00 WIB · Pembina: Guru Kelas",
            },
            {
              label: "Pramuka Penggalang (Kls 3 - 6)",
              detail: "Sabtu, 11.15 - 12.30 WIB · Pembina: Kak Dista",
            },
            {
              label: "Ekstra Wajib Bahasa Inggris",
              detail: "Khusus Kelas 1 - 2 (pengenalan kosakata dasar)",
            },
            {
              label: "Ekstra Wajib TIK",
              detail: "Khusus Kelas 4 - 6 (keterampilan komputer dasar)",
            },
          ],
        },
      ]}
    />
  );
}
