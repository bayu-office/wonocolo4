import type { Metadata } from "next";
import { getFacilities } from "@/lib/supabase/queries";
import { dummyFacilities } from "@/lib/data/dummy";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { FacilityCard } from "@/components/shared/FacilityCard";

export const metadata: Metadata = { title: "Fasilitas" };

export default async function FasilitasPage() {
  const facilities = await getFacilities();
  const showFacilities = facilities.length > 0 ? facilities : dummyFacilities;

  return (
    <SectionWrapper eyebrow="Fasilitas" title="Fasilitas Sekolah" description="Daftar lengkap sarana dan prasarana SDN 4 Wonocolo.">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {showFacilities.map((facility, i) => (
          <AnimatedWrapper key={facility.id} delay={i * 0.06}>
            <FacilityCard facility={facility} />
          </AnimatedWrapper>
        ))}
      </div>
    </SectionWrapper>
  );
}
