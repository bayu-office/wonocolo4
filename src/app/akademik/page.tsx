import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { getPrograms } from "@/lib/supabase/queries";
import { dummyPrograms } from "@/lib/data/dummy";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { ProgramCard } from "@/components/shared/ProgramCard";

export const metadata: Metadata = buildPageMetadata({
  title: "Program Akademik",
  description: "Program pembelajaran intrakurikuler dan kurikulum SD Negeri Wonocolo 4, Taman, Sidoarjo.",
  path: "/akademik",
});

export default async function AkademikPage() {
  const programs = await getPrograms("akademik");
  const showPrograms = programs.length > 0 ? programs : dummyPrograms.filter((p) => p.type === "akademik");

  return (
    <SectionWrapper eyebrow="Program" title="Program Akademik" description="Program pembelajaran intrakurikuler SD Negeri Wonocolo 4.">
      {showPrograms.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {showPrograms.map((program, i) => (
            <AnimatedWrapper key={program.id} delay={i * 0.08}>
              <ProgramCard program={program} />
            </AnimatedWrapper>
          ))}
        </div>
      ) : (
        <p className="text-sm text-navy-900/60">Data program akademik akan segera diperbarui.</p>
      )}
    </SectionWrapper>
  );
}
