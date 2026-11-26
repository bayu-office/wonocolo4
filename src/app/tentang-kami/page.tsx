import type { Metadata } from "next";
import { getSchoolProfile } from "@/lib/supabase/queries";
import { SectionWrapper } from "@/components/layout/SectionWrapper";

export const metadata: Metadata = { title: "Tentang Kami" };

export default async function TentangKamiPage() {
  const profile = await getSchoolProfile();

  return (
    <>
      <SectionWrapper eyebrow="Profil" title="Tentang Kami" description="Profil lengkap SDN 4 Wonocolo.">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-navy-100 bg-white p-8 ">
            <h2 className="text-2xl font-semibold text-navy-900">{profile.name}</h2>
            <p className="mt-4 text-sm leading-relaxed text-navy-900/70">{profile.address}</p>
          </div>
          <div className="rounded-2xl border border-navy-100 bg-white p-8 ">
            <h2 className="text-2xl font-semibold text-navy-900">Kepala Sekolah</h2>
            <p className="mt-4 font-semibold text-navy-900">{profile.principal_name}</p>
            {profile.principal_nip && <p className="mt-1 text-sm text-navy-900/60">NIP: {profile.principal_nip}</p>}
          </div>
        </div>

        {profile.vision && (
          <div className="mt-10 rounded-2xl border border-navy-100 bg-navy-50 p-8">
            <h2 className="text-2xl font-semibold text-navy-900">Visi</h2>
            <p className="mt-3 text-sm leading-relaxed text-navy-900/70">{profile.vision}</p>
          </div>
        )}

        {profile.mission && profile.mission.length > 0 && (
          <div className="mt-10 rounded-2xl border border-navy-100 bg-white p-8">
            <h2 className="text-2xl font-semibold text-navy-900">Misi</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy-900/70">
              {profile.mission.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        )}

        {profile.principal_speech && (
          <div className="mt-10 rounded-2xl border border-navy-100 bg-white p-8">
            <h2 className="text-2xl font-semibold text-navy-900">Sambutan Kepala Sekolah</h2>
            <p className="mt-4 text-sm leading-relaxed text-navy-900/70">{profile.principal_speech}</p>
          </div>
        )}
      </SectionWrapper>
    </>
  );
}
