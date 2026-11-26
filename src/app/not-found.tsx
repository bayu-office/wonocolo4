import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <SectionWrapper eyebrow="404" title="Halaman Tidak Ditemukan" description="Halaman yang Anda cari tidak tersedia atau telah dipindahkan.">
      <Button href="/" variant="primary">Kembali ke Beranda</Button>
    </SectionWrapper>
  );
}
