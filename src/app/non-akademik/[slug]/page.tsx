import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProgramBySlug, getPrograms } from "@/lib/supabase/queries";
import { dummyPrograms } from "@/lib/data/dummy";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { ProgramDetailView } from "@/components/shared/ProgramDetailView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program =
    (await getProgramBySlug(slug)) ??
    dummyPrograms.find((p) => p.slug === slug && p.type === "non_akademik");

  if (!program) return { title: "Program Non-Akademik" };

  return buildPageMetadata({
    title: program.title,
    description: program.summary,
    path: `/non-akademik/${program.slug}`,
  });
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [dbProgram, dbPrograms] = await Promise.all([
    getProgramBySlug(slug),
    getPrograms("non_akademik"),
  ]);

  const program =
    dbProgram ??
    dummyPrograms.find((p) => p.slug === slug && p.type === "non_akademik");

  if (!program) notFound();

  const pool =
    dbPrograms.length > 0
      ? dbPrograms
      : dummyPrograms.filter((p) => p.type === "non_akademik");
  const relatedPrograms = pool.filter((p) => p.slug !== program.slug);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Program Non-Akademik", path: "/non-akademik" },
    { name: program.title, path: `/non-akademik/${program.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProgramDetailView program={program} relatedPrograms={relatedPrograms} />
    </>
  );
}
