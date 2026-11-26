import type { Metadata } from "next";
import { SectionWrapper } from "@/components/layout/SectionWrapper";

export const metadata: Metadata = { title: "PPID" };

export default function PpidPage() {
  return (
    <SectionWrapper eyebrow="Layanan" title="PPID" description="Layanan Informasi Publik SDN 4 Wonocolo.">
      <p className="text-sm leading-relaxed text-navy-900/70">
        Dokumen informasi publik akan ditampilkan di sini setelah data resmi tersedia.
      </p>
    </SectionWrapper>
  );
}
