import type { Metadata } from "next";
import { getArticles } from "@/lib/supabase/queries";
import { dummyArticles } from "@/lib/data/dummy";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { ArticleCard } from "@/components/shared/ArticleCard";

export const metadata: Metadata = { title: "Berita & Kegiatan" };

export default async function BeritaPage() {
  const articles = await getArticles();
  const showArticles = articles.length > 0 ? articles : dummyArticles;

  return (
    <SectionWrapper eyebrow="Berita" title="Berita & Kegiatan" description="Informasi terbaru seputar SDN 4 Wonocolo.">
      {showArticles.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {showArticles.map((article, i) => (
            <AnimatedWrapper key={article.id} delay={i * 0.06}>
              <ArticleCard article={article} />
            </AnimatedWrapper>
          ))}
        </div>
      ) : (
        <p className="text-sm text-navy-900/60">Belum ada berita terbaru.</p>
      )}
    </SectionWrapper>
  );
}
