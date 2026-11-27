import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProgramBySlug } from "@/lib/supabase/queries";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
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
  const program = await getProgramBySlug(slug);

  if (!program) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Program Non-Akademik", path: "/non-akademik" },
    { name: program.title, path: `/non-akademik/${program.slug}` },
  ]);

  return (
    <SectionWrapper
      eyebrow="Program Non-Akademik"
      title={program.title}
      description={program.summary}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="max-w-3xl">
        <Badge tone="crimson">Non-Akademik</Badge>
        {program.schedule && (
          <p className="mt-4 text-sm text-navy-900/70">Jadwal: {program.schedule}</p>
        )}
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-navy-900/70">
          {program.content.split("\n").map((paragraph, i) =>
            paragraph.trim() ? <p key={i}>{paragraph}</p> : null,
          )}
        </div>
      </div>
    </SectionWrapper>
  );
}
