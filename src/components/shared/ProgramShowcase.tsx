import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import type { Program } from "@/types/database";
import { AnimatedWrapper } from "@/components/ui/AnimatedWrapper";
import { ProgramCard } from "@/components/shared/ProgramCard";

interface StatItem {
  label: string;
  value: string;
}

interface HighlightBlock {
  eyebrow: string;
  title: string;
  items: { label: string; detail: string }[];
}

interface ProgramShowcaseProps {
  breadcrumbLabel: string;
  title: string;
  description: string;
  stats: StatItem[];
  programs: Program[];
  emptyMessage: string;
  spotlightBadge: string;
  metricsSlot?: ReactNode;
  highlights?: HighlightBlock[];
}

export function ProgramShowcase({
  breadcrumbLabel,
  title,
  description,
  stats,
  programs,
  emptyMessage,
  spotlightBadge,
  metricsSlot,
  highlights,
}: ProgramShowcaseProps) {
  const featuredIndex = programs.findIndex((p) => p.is_featured);
  const spotlight =
    programs.length > 0
      ? programs[featuredIndex >= 0 ? featuredIndex : 0]
      : null;
  const remaining = spotlight
    ? programs.filter((p) => p.id !== spotlight.id)
    : [];
  const useTwoColGrid = remaining.length <= 4;

  return (
    <>
      <section className="border-b border-navy-200/70 bg-white py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <AnimatedWrapper immediate className="lg:col-span-7">
              <nav
                aria-label="Breadcrumb"
                className="text-xs font-medium text-navy-500"
              >
                <Link href="/" className="hover:text-navy-900">
                  Beranda
                </Link>
                <span className="mx-2">/</span>
                <span className="text-navy-900">{breadcrumbLabel}</span>
              </nav>

              <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-navy-950 sm:text-5xl">
                {title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-700">
                {description}
              </p>
            </AnimatedWrapper>

            <AnimatedWrapper immediate delay={0.08} className="lg:col-span-5">
              <dl className="grid grid-cols-2 gap-4 rounded-lg border border-navy-200/80 bg-background p-5">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-xs text-navy-500">{stat.label}</dt>
                    <dd className="mt-1 text-xl font-bold text-navy-950 tabular-nums sm:text-2xl">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </AnimatedWrapper>
          </div>

          {spotlight && (
            <AnimatedWrapper immediate delay={0.12} className="mt-10">
              <div className="grid items-center gap-6 rounded-lg bg-navy-950 p-6 text-white sm:p-8 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-navy-950">
                    <Sparkles className="size-3.5" aria-hidden />
                    {spotlightBadge}
                  </span>
                  <h2 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
                    {spotlight.title}
                  </h2>
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-navy-200">
                    {spotlight.summary}
                  </p>
                  {spotlight.schedule && (
                    <div className="mt-4 inline-flex items-center gap-2 rounded-md bg-white/10 px-3 py-1.5 text-xs font-medium text-amber-300">
                      <Clock className="size-3.5 shrink-0" aria-hidden />
                      <span>{spotlight.schedule}</span>
                    </div>
                  )}
                </div>

                <div className="flex lg:col-span-4 lg:justify-end">
                  <Link
                    href={`/${spotlight.type === "akademik" ? "akademik" : "non-akademik"}/${spotlight.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-md bg-amber-400 px-5 text-sm font-bold text-navy-950 transition-colors hover:bg-amber-300"
                  >
                    Lihat Detail Program
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            </AnimatedWrapper>
          )}
        </div>
      </section>

      <section className="bg-background py-14 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {remaining.length > 0 ? (
            <div
              className={
                useTwoColGrid
                  ? "grid gap-6 md:grid-cols-2"
                  : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              }
            >
              {remaining.map((program, i) => (
                <AnimatedWrapper key={program.id} delay={i * 0.06}>
                  <ProgramCard program={program} index={i} />
                </AnimatedWrapper>
              ))}
            </div>
          ) : !spotlight ? (
            <div className="rounded-lg border border-dashed border-navy-200 bg-white p-10 text-center">
              <p className="text-sm font-medium text-navy-700">
                {emptyMessage}
              </p>
            </div>
          ) : null}

          {metricsSlot && <div className="mt-14">{metricsSlot}</div>}

          {highlights && highlights.length > 0 && (
            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              {highlights.map((block) => (
                <div
                  key={block.title}
                  className="rounded-lg border border-navy-200/80 bg-white p-6 sm:p-7"
                >
                  <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
                    {block.eyebrow}
                  </span>
                  <h2 className="mt-1.5 font-serif text-xl font-bold text-navy-950">
                    {block.title}
                  </h2>
                  <dl className="mt-5 divide-y divide-navy-100">
                    {block.items.map((item) => (
                      <div
                        key={item.label}
                        className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                      >
                        <dt className="text-sm font-semibold text-navy-950">
                          {item.label}
                        </dt>
                        <dd className="text-xs leading-relaxed text-navy-600 sm:text-right">
                          {item.detail}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
