import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { SectionWrapper } from "@/components/layout/SectionWrapper";

export const metadata: Metadata = buildPageMetadata({
  title: "PPID",
  description: "Layanan Informasi Publik (PPID) SD Negeri Wonocolo 4: informasi berkala, serta merta, dan setiap saat.",
  path: "/ppid",
});

export default function PpidPage() {
  return (
    <SectionWrapper eyebrow="Layanan" title="PPID" description="Layanan Informasi Publik SD Negeri Wonocolo 4.">
      <p className="text-sm leading-relaxed text-navy-900/70">
        Dokumen informasi publik akan ditampilkan di sini setelah data resmi tersedia.
      </p>
    </SectionWrapper>
  );
}
