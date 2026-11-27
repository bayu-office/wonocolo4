"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { Article, ArticleCategory } from "@/types/database";
import { cn } from "@/lib/utils";

type FilterValue = "all" | ArticleCategory;

const tabs: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "berita", label: "Berita" },
  { value: "pengumuman", label: "Pengumuman" },
  { value: "kegiatan", label: "Kegiatan" },
];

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

  const lead = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div>
      {/* Filter + Search Bar */}
      <div className="mb-10 flex flex-col gap-4 border-b border-navy-200/80 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex flex-wrap rounded-md border border-navy-200 bg-white p-1"
          role="tablist"
          aria-label="Filter kategori berita"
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

      {lead ? (
        <div className="space-y-12">
          {/* Featured Broadsheet Lead Story */}
          <AnimatePresence mode="wait">
            <motion.article
              key={lead.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="group grid items-center gap-8 rounded-lg border border-navy-200/80 bg-white p-5 sm:p-6 lg:grid-cols-12"
            >
              <Link
                href={`/berita/${lead.slug}`}
                className="relative aspect-[16/10] w-full overflow-hidden rounded-md bg-navy-900 lg:col-span-7"
              >
                {lead.cover_image_url && (
                  <Image
                    src={lead.cover_image_url}
                    alt={lead.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </Link>

              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-900">
                    {lead.category}
                  </span>
                  <span className="text-navy-400">&middot;</span>
                  <span className="text-navy-500">
                    {formatDateId(lead.published_at)}
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-2xl font-bold leading-snug text-navy-950 sm:text-3xl">
                  <Link
                    href={`/berita/${lead.slug}`}
                    className="hover:text-navy-700"
                  >
                    {lead.title}
                  </Link>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-navy-600 sm:text-base">
                  {lead.excerpt}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-navy-100 pt-4 text-xs text-navy-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-amber-600" aria-hidden />
                    {estimateReadMinutes(lead.content)} menit baca &middot;{" "}
                    {lead.author_name}
                  </span>
                  <Link
                    href={`/berita/${lead.slug}`}
                    className="font-semibold text-navy-950 underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-amber-700"
                  >
                    Baca Selengkapnya
                  </Link>
                </div>
              </div>
            </motion.article>
          </AnimatePresence>

          {/* Supporting Stories */}
          {rest.length > 0 && (
            <motion.div
              layout
              className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {rest.map((article, idx) => (
                  <motion.article
                    key={article.id}
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -4 }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group flex flex-col overflow-hidden rounded-lg border border-navy-200/80 bg-white transition-colors hover:border-navy-400"
                  >
                    <Link
                      href={`/berita/${article.slug}`}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-navy-900"
                    >
                      {article.cover_image_url && (
                        <Image
                          src={article.cover_image_url}
                          alt={article.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                        <span className="text-amber-700">{article.category}</span>
                        <span className="text-navy-300">&middot;</span>
                        <span className="text-navy-500">
                          {formatDateId(article.published_at)}
                        </span>
                      </div>

                      <h3 className="mt-2 font-serif text-lg font-bold leading-snug text-navy-950">
                        <Link
                          href={`/berita/${article.slug}`}
                          className="hover:text-navy-700"
                        >
                          {article.title}
                        </Link>
                      </h3>

                      <p className="mt-2 flex-1 line-clamp-3 text-sm leading-relaxed text-navy-600">
                        {article.excerpt}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-navy-100 pt-3 text-xs">
                        <span className="text-navy-500">
                          {estimateReadMinutes(article.content)} menit baca
                        </span>
                        <Link
                          href={`/berita/${article.slug}`}
                          className="font-semibold text-navy-900 underline decoration-navy-300 underline-offset-4 group-hover:decoration-amber-500"
                        >
                          Baca
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-navy-200 bg-white p-12 text-center">
          <p className="text-sm font-medium text-navy-700">
            Belum ada berita atau pengumuman yang sesuai dengan pencarian.
          </p>
        </div>
      )}
    </div>
  );
}
