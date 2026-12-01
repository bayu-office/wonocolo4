import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { getSchoolProfile } from "@/lib/supabase/queries";
import { siteConfig } from "@/config/site.config";
import { formatWhatsAppUrl } from "@/lib/utils";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { ContactHub } from "@/components/shared/ContactHub";

export const metadata: Metadata = buildPageMetadata({
  title: "Hubungi Kami",
  description:
    "Alamat lengkap, nomor telepon (031) 7889563, Instagram, TikTok, dan peta lokasi SD Negeri Wonocolo 4, Taman, Kabupaten Sidoarjo.",
  path: "/kontak",
});

export default async function KontakPage() {
  const profile = await getSchoolProfile();
  const waLabel = profile.whatsapp ?? siteConfig.contact.whatsapp;
  const waUrl = formatWhatsAppUrl(waLabel);
  const email = profile.email ?? siteConfig.contact.email;
  const phone = profile.phone ?? siteConfig.contact.phone;
  const instagramUrl =
    profile.social_media?.instagram || siteConfig.contact.instagram;
  const tiktokUrl = siteConfig.contact.tiktok;
  const youtubeUrl =
    profile.social_media?.youtube || siteConfig.contact.youtube;

  return (
    <>
      <section className="bg-navy-950 py-14 text-white md:py-18">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedWrapper immediate>
            <nav aria-label="Breadcrumb" className="text-xs font-medium text-navy-300">
              <Link href="/" className="hover:text-white">
                Beranda
              </Link>
              <span className="mx-2">/</span>
              <span className="text-amber-300">Hubungi Kami</span>
            </nav>

            <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl">
              Hubungi SD Negeri Wonocolo 4
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-200">
              Saluran komunikasi resmi, telepon kantor, peta lokasi, dan media
              sosial sekolah untuk orang tua, wali murid, serta masyarakat.
            </p>
          </AnimatedWrapper>
        </div>
      </section>

      <section className="bg-background py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <ContactHub
            address={profile.address}
            phone={phone}
            whatsappUrl={waUrl}
            whatsappLabel={waLabel}
            email={email}
            instagramUrl={instagramUrl}
            tiktokUrl={tiktokUrl}
            youtubeUrl={youtubeUrl}
            mapsEmbedUrl={profile.maps_embed_url}
          />
        </div>
      </section>
    </>
  );
}
