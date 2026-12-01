"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Clock,
  Flame,
  Search,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type {
  Article,
  ArticleCategory,
  ArticleEditorialLevel,
} from "@/types/database";
import { cn } from "@/lib/utils";

type FilterValue = "all" | ArticleCategory;

const tabs: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Semua Rubrik" },
  { value: "berita", label: "Berita" },
  { value: "pengumuman", label: "Pengumuman" },
  { value: "kegiatan", label: "Kegiatan" },
];

const levelConfig: Record<
  Exclude<ArticleEditorialLevel, "normal">,
  { label: string; className: string; icon: typeof Sparkles }
> = {
  primary: {
    label: "Liputan Utama",
    className: "bg-amber-400 text-navy-950",
    icon: Sparkles,
  },
  hot: {
    label: "Lagi Panas",
    className: "bg-rose-600 text-white",
    icon: Flame,
  },
  highlight: {
    label: "Sorotan Penting",
    className: "bg-navy-950 text-amber-300",
    icon: Bookmark,
  },
};

function estimateReadMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

function formatDateId(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function EditorialBadge({ level }: { level?: ArticleEditorialLevel }) {
  if (!level || level === "normal") return null;
  const cfg = levelConfig[level];
  const Icon = cfg.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider",
        cfg.className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {cfg.label}
    </span>
  );
}

export function NewsroomDirectory({ articles }: { articles: Article[] }) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (filter !== "all" && a.category !== filter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q)
      );
    });
  }, [articles, filter, query]);

  const primaryStory = useMemo(() => {
    if (filtered.length === 0) return null;
    return (
      filtered.find((a) => a.editorial_level === "primary") ?? filtered[0]
    );
  }, [filtered]);

  const hotStories = useMemo(
    () =>
      filtered.filter(
        (a) => a.id !== primaryStory?.id && a.editorial_level === "hot",
      ),
    [filtered, primaryStory],
  );

  const secondaryStories = useMemo(() => {
    if (!primaryStory) return [];
    const rest = filtered.filter((a) => a.id !== primaryStory.id);
    const weight = (lvl?: ArticleEditorialLevel) => {
      if (lvl === "hot") return 0;
      if (lvl === "highlight") return 1;
      return 2;
    };
    return [...rest].sort(
      (a, b) => weight(a.editorial_level) - weight(b.editorial_level),
    );
  }, [filtered, primaryStory]);

  return (
    <div>
      {/* Rubrik Tabs + Search */}
      <div className="mb-8 flex flex-col gap-4 border-b border-navy-200/80 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex flex-wrap rounded-md border border-navy-200 bg-white p-1"
          role="tablist"
          aria-label="Filter rubrik berita"
        >
          {tabs.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.value)}
                className={cn(
                  "relative min-h-9 cursor-pointer rounded px-3.5 text-xs font-semibold transition-colors",
                  active
                    ? "text-amber-300"
                    : "text-navy-700 hover:text-navy-950",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="news-tab-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded bg-navy-950"
                    aria-hidden
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul atau topik..."
            aria-label="Cari berita"
            className="min-h-10 w-full rounded-md border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-950 placeholder:text-navy-400 focus:border-navy-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Hot News Strip (Lagi Panas) */}
      {hotStories.length > 0 && (
        <div className="mb-8 flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50/70 px-4 py-3 sm:flex-row sm:items-center">
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded bg-rose-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Flame className="size-3.5" aria-hidden />
            Lagi Panas
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            {hotStories.map((story) => (
              <Link
                key={story.id}
                href={`/berita/${story.slug}`}
                className="font-semibold text-navy-950 underline decoration-rose-300 underline-offset-4 hover:text-rose-700"
              >
                {story.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {primaryStory ? (
        <div className="space-y-10">
          {/* Primary Cover Story: Clean Editorial Split */}
          <AnimatePresence mode="wait">
            <motion.article
              key={primaryStory.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="group overflow-hidden rounded-xl border border-navy-200/80 bg-white shadow-xs"
            >
              <Link
                href={`/berita/${primaryStory.slug}`}
                className="grid items-stretch lg:grid-cols-12"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-900 lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
                  {primaryStory.cover_image_url ? (
                    <Image
                      src={primaryStory.cover_image_url}
                      alt={primaryStory.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-navy-900 to-navy-950" />
                  )}
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <EditorialBadge
                        level={primaryStory.editorial_level ?? "primary"}
                      />
                      <span className="rounded bg-navy-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-navy-800">
                        {primaryStory.category}
                      </span>
                    </div>

                    <p className="mt-4 text-xs font-medium text-navy-500">
                      {formatDateId(primaryStory.published_at)}
                    </p>

                    <h2 className="mt-2 font-serif text-2xl font-bold leading-snug text-navy-950 transition-colors group-hover:text-navy-700 sm:text-3xl">
                      {primaryStory.title}
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-navy-600 sm:text-base">
                      {primaryStory.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-navy-100 pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-navy-500">
                      <Clock className="size-3.5 text-amber-600" aria-hidden />
                      {estimateReadMinutes(primaryStory.content)} menit baca ·{" "}
                      {primaryStory.author_name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-navy-950 group-hover:text-amber-700">
                      Baca Liputan
                      <ArrowRight
                        className="size-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.article>
          </AnimatePresence>

          {/* Adaptive Magazine Grid: Hot, Highlight & Regular */}
          {secondaryStories.length > 0 && (
            <div
              className={cn(
                "grid gap-6",
                secondaryStories.length === 1
                  ? "grid-cols-1"
                  : secondaryStories.length === 2
                    ? "md:grid-cols-2"
                    : "md:grid-cols-2 lg:grid-cols-3",
              )}
            >
              {secondaryStories.map((article, idx) => {
                const isHighlight = article.editorial_level === "highlight";
                const isHot = article.editorial_level === "hot";

                return (
                  <motion.article
                    key={article.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.3,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={cn(
                      "group flex flex-col overflow-hidden rounded-xl border transition-all hover:-translate-y-0.5 hover:shadow-md",
                      isHighlight
                        ? "border-navy-900 bg-navy-950 text-white"
                        : isHot
                          ? "border-rose-200 bg-white ring-1 ring-rose-100"
                          : "border-navy-200/80 bg-white",
                    )}
                  >
                    <Link
                      href={`/berita/${article.slug}`}
                      className="flex h-full flex-col"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-900">
                        {article.cover_image_url && (
                          <Image
                            src={article.cover_image_url}
                            alt={article.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                        {article.editorial_level &&
                          article.editorial_level !== "normal" && (
                            <div className="absolute left-3 top-3">
                              <EditorialBadge level={article.editorial_level} />
                            </div>
                          )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                            <span
                              className={cn(
                                "rounded px-2 py-0.5",
                                isHighlight
                                  ? "bg-white/15 text-amber-300"
                                  : "bg-amber-100 text-amber-900",
                              )}
                            >
                              {article.category}
                            </span>
                            <span
                              className={
                                isHighlight ? "text-navy-300" : "text-navy-400"
                              }
                            >
                              {formatDateId(article.published_at)}
                            </span>
                          </div>

                          <h3
                            className={cn(
                              "mt-3 font-serif text-xl font-bold leading-snug transition-colors",
                              isHighlight
                                ? "text-white group-hover:text-amber-300"
                                : "text-navy-950 group-hover:text-navy-700",
                            )}
                          >
                            {article.title}
                          </h3>

                          <p
                            className={cn(
                              "mt-2 line-clamp-3 text-sm leading-relaxed",
                              isHighlight ? "text-navy-200" : "text-navy-600",
                            )}
                          >
                            {article.excerpt}
                          </p>
                        </div>

                        <div
                          className={cn(
                            "mt-5 flex items-center justify-between border-t pt-4 text-xs",
                            isHighlight
                              ? "border-white/15 text-navy-300"
                              : "border-navy-100 text-navy-500",
                          )}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="size-3.5" aria-hidden />
                            {estimateReadMinutes(article.content)} menit
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 font-bold",
                              isHighlight
                                ? "text-amber-300"
                                : "text-navy-950 group-hover:text-amber-700",
                            )}
                          >
                            Baca Selengkapnya
                            <ArrowRight
                              className="size-3.5 transition-transform group-hover:translate-x-1"
                              aria-hidden
                            />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-navy-200 bg-white p-12 text-center">
          <p className="text-sm font-medium text-navy-700">
            Belum ada berita atau pengumuman yang cocok dengan pencarianmu.
          </p>
        </div>
      )}
    </div>
  );
}
