import type { Metadata } from "next";
import { getTeachers } from "@/lib/supabase/queries";
import { dummyTeachers } from "@/lib/data/dummy";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { StaffCard } from "@/components/shared/StaffCard";

export const metadata: Metadata = { title: "Tenaga Pendidik & Staff" };

export default async function TenagaPendidikPage() {
  const teachers = await getTeachers();
  const showTeachers = teachers.length > 0 ? teachers : dummyTeachers;

  return (
    <SectionWrapper eyebrow="Profil" title="Tenaga Pendidik & Staff" description="Dewan guru dan staf SDN 4 Wonocolo.">
      {showTeachers.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {showTeachers.map((member, i) => (
            <AnimatedWrapper key={member.id} delay={i * 0.06}>
              <StaffCard member={member} />
            </AnimatedWrapper>
          ))}
        </div>
      ) : (
        <p className="text-sm text-navy-900/60">Data guru dan staf akan segera diperbarui oleh pihak sekolah.</p>
      )}
    </SectionWrapper>
  );
}
