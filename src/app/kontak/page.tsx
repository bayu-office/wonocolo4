import type { Metadata } from "next";
import { MapPin, Mail, Phone } from "lucide-react";
import { getSchoolProfile } from "@/lib/supabase/queries";
import { siteConfig } from "@/config/site.config";
import { formatWhatsAppUrl } from "@/lib/utils";
import { SectionWrapper } from "@/components/layout/SectionWrapper";

export const metadata: Metadata = { title: "Hubungi Kami" };

export default async function KontakPage() {
  const profile = await getSchoolProfile();
  const wa = formatWhatsAppUrl(profile.whatsapp ?? siteConfig.contact.whatsapp);
  const email = profile.email ?? siteConfig.contact.email;

  return (
    <SectionWrapper eyebrow="Kontak" title="Hubungi Kami" description="Informasi kontak resmi SDN 4 Wonocolo.">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-navy-100 bg-white p-8">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-navy-500" aria-hidden />
            <p className="text-sm leading-relaxed text-navy-900/70">{profile.address}</p>
          </div>
          {email && (
            <div className="flex items-center gap-3">
              <Mail className="size-5 shrink-0 text-navy-500" aria-hidden />
              <a href={`mailto:${email}`} className="text-sm text-navy-700 hover:underline">{email}</a>
            </div>
          )}
          {wa && (
            <div className="flex items-center gap-3">
              <Phone className="size-5 shrink-0 text-navy-500" aria-hidden />
              <a href={wa} target="_blank" rel="noopener noreferrer" className="text-sm text-navy-700 hover:underline">
                {profile.whatsapp ?? siteConfig.contact.whatsapp}
              </a>
            </div>
          )}
        </div>

        {profile.maps_embed_url && (
          <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white">
            <iframe
              src={profile.maps_embed_url}
              title="Lokasi SDN 4 Wonocolo"
              className="h-full min-h-72 w-full"
              loading="lazy"
            />
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
