import type { Metadata } from "next";
import { getAchievements } from "@/lib/supabase/queries";
import { dummyAchievements } from "@/lib/data/dummy";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Prestasi" };

export default async function PrestasiPage() {
  const achievements = await getAchievements();
  const showAchievements = achievements.length > 0 ? achievements : dummyAchievements;

  return (
    <SectionWrapper eyebrow="Prestasi" title="Prestasi Siswa & Sekolah" description="Daftar capaian peserta didik dan sekolah.">
      {showAchievements.length > 0 ? (
        <ul className="space-y-4">
          {showAchievements.map((achievement) => (
            <li key={achievement.id} className="rounded-2xl border border-navy-100 bg-white p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={achievement.category === "akademik" ? "blue" : "crimson"}>
                  {achievement.category === "akademik" ? "Akademik" : "Non-Akademik"}
                </Badge>
                <Badge tone="amber">{achievement.level}</Badge>
                <span className="text-sm text-navy-900/50">{achievement.year}</span>
              </div>
              <h3 className="mt-3 text-xl font-semibold text-navy-900">{achievement.title}</h3>
              <p className="mt-1 text-sm text-navy-900/70">
                {achievement.recipient_name} — {achievement.rank}
              </p>
              {achievement.description && (
                <p className="mt-2 text-sm leading-relaxed text-navy-900/60">{achievement.description}</p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-navy-900/60">Data prestasi akan segera diperbarui oleh pihak sekolah.</p>
      )}
    </SectionWrapper>
  );
}
