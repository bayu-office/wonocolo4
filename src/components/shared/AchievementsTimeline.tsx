"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { Award, Calendar, Trophy, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { Achievement } from "@/types/database";
import { cn } from "@/lib/utils";

export function AchievementsTimeline({
  achievements,
}: {
  achievements: Achievement[];
}) {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [lightbox, setLightbox] = useState<Achievement | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightbox(null);
    }
    if (lightbox) {
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }
  }, [lightbox]);

  const years = useMemo(() => {
    const unique = Array.from(new Set(achievements.map((a) => String(a.year))));
    return unique.sort((a, b) => Number(b) - Number(a));
  }, [achievements]);

  const filtered = useMemo(() => {
    return achievements.filter((a) => {
      if (selectedYear !== "all" && String(a.year) !== selectedYear) return false;
      if (selectedCategory !== "all" && a.category !== selectedCategory)
        return false;
      return true;
    });
  }, [achievements, selectedYear, selectedCategory]);

  const groupedByYear = useMemo(() => {
    const map = new Map<number, Achievement[]>();
    for (const item of filtered) {
      const list = map.get(item.year) ?? [];
      list.push(item);
      map.set(item.year, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [filtered]);

  return (
    <div>
      {/* Filter Controls */}
      <div className="mb-10 flex flex-col gap-4 rounded-lg border border-navy-200/80 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter tahun prestasi">
          <button
            type="button"
            role="tab"
            aria-selected={selectedYear === "all"}
            onClick={() => setSelectedYear("all")}
            className={cn(
              "relative min-h-9 cursor-pointer rounded-md px-3.5 text-xs font-semibold transition-colors",
              selectedYear === "all"
                ? "text-amber-300"
                : "text-navy-700 hover:bg-navy-50",
            )}
          >
            {selectedYear === "all" && (
              <motion.span
                layoutId="prestasi-year-pill"
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="absolute inset-0 rounded-md bg-navy-950"
                aria-hidden
              />
            )}
            <span className="relative z-10">Semua Tahun</span>
          </button>

          {years.map((yr) => {
            const active = selectedYear === yr;
            return (
              <button
                key={yr}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedYear(yr)}
                className={cn(
                  "relative min-h-9 cursor-pointer rounded-md px-3.5 text-xs font-semibold tabular-nums transition-colors",
                  active
                    ? "text-amber-300"
                    : "text-navy-700 hover:bg-navy-50",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="prestasi-year-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-md bg-navy-950"
                    aria-hidden
                  />
                )}
                <span className="relative z-10">{yr}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { value: "all", label: "Semua" },
            { value: "akademik", label: "Akademik" },
            { value: "non_akademik", label: "Non-Akademik" },
          ].map((cat) => {
            const active = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setSelectedCategory(cat.value)}
                className={cn(
                  "min-h-9 cursor-pointer rounded-md border px-3 text-xs font-semibold transition-colors",
                  active
                    ? "border-amber-500 bg-amber-100 text-amber-900"
                    : "border-navy-200 bg-background text-navy-700 hover:border-navy-400",
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chronological Timeline */}
      {groupedByYear.length > 0 ? (
        <div className="space-y-14">
          <AnimatePresence mode="popLayout">
            {groupedByYear.map(([year, items]) => (
              <motion.section
                key={year}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="grid gap-6 lg:grid-cols-12"
              >
                {/* Sticky Year Rail */}
                <div className="lg:col-span-3">
                  <div className="lg:sticky lg:top-24">
                    <div className="inline-flex items-center gap-2 rounded-md bg-navy-950 px-3 py-1.5 text-xs font-bold text-amber-300">
                      <Calendar className="size-3.5" aria-hidden />
                      <span className="tabular-nums">Tahun {year}</span>
                    </div>
                    <p className="mt-2 font-serif text-5xl font-bold text-navy-950/15 tabular-nums">
                      {year}
                    </p>
                    <p className="mt-1 text-xs font-medium text-navy-500">
                      {items.length} capaian tercatat
                    </p>
                  </div>
                </div>

                {/* Timeline Entries */}
                <div className="relative ml-2 space-y-6 border-l-2 border-navy-200 pl-6 lg:col-span-9 lg:ml-0 lg:pl-8">
                  {items.map((item, idx) => (
                    <motion.article
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -3 }}
                      className="group relative grid overflow-hidden rounded-lg border border-navy-200/80 bg-white transition-colors hover:border-navy-400 sm:grid-cols-12"
                    >
                      {/* Timeline Node */}
                      <span
                        className="absolute -left-[33px] top-7 size-3.5 rounded-full border-2 border-white bg-amber-500 lg:-left-[41px]"
                        aria-hidden
                      />

                      {/* Photo Frame */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-900 sm:col-span-5 sm:aspect-auto sm:min-h-[200px]">
                        {item.photo_url ? (
                          <button
                            type="button"
                            onClick={() => setLightbox(item)}
                            className="relative h-full w-full cursor-pointer text-left"
                          >
                            <Image
                              src={item.photo_url}
                              alt={item.title}
                              fill
                              sizes="(max-width: 640px) 100vw, 320px"
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute bottom-3 right-3 rounded-md bg-navy-950/80 px-2.5 py-1 text-[11px] font-semibold text-amber-300 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                              Perbesar Foto
                            </span>
                          </button>
                        ) : (
                          <div className="grid h-full w-full place-items-center text-amber-300">
                            <Trophy className="size-10" aria-hidden />
                          </div>
                        )}

                        <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-950">
                          <Award className="size-3.5" aria-hidden />
                          {item.rank || "Juara"}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="flex flex-col justify-between p-6 sm:col-span-7">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                            <span className="text-amber-700">
                              Tingkat {item.level}
                            </span>
                            <span className="text-navy-300">&middot;</span>
                            <span className="text-navy-500">
                              {item.category === "akademik"
                                ? "Akademik"
                                : "Non-Akademik"}
                            </span>
                          </div>

                          <h3 className="mt-2 font-serif text-xl font-bold leading-snug text-navy-950">
                            {item.title}
                          </h3>

                          {item.description && (
                            <p className="mt-2.5 text-sm leading-relaxed text-navy-600">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-navy-100 pt-4 text-xs">
                          <span className="font-semibold text-navy-900">
                            {item.recipient_name || "Siswa SD Negeri Wonocolo 4"}
                          </span>
                          {item.photo_url && (
                            <button
                              type="button"
                              onClick={() => setLightbox(item)}
                              className="cursor-pointer font-semibold text-navy-800 underline decoration-amber-500 underline-offset-4 hover:text-amber-700"
                            >
                              Lihat Dokumentasi
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </motion.section>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-navy-200 bg-white p-12 text-center">
          <p className="text-sm font-medium text-navy-700">
            Belum ada data prestasi yang sesuai dengan filter tersebut.
          </p>
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightbox && lightbox.photo_url && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="achievement-modal-title"
            onClick={() => setLightbox(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-3xl overflow-hidden rounded-lg border border-white/15 bg-navy-950 text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Tutup dokumentasi"
                className="absolute right-4 top-4 z-10 grid size-11 cursor-pointer place-items-center rounded-md bg-navy-950/75 text-white hover:bg-navy-800"
              >
                <X className="size-5" aria-hidden />
              </button>

              <div className="relative aspect-video w-full bg-black">
                <Image
                  src={lightbox.photo_url}
                  alt={lightbox.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 768px"
                  className="object-cover"
                />
              </div>

              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-navy-950">
                    {lightbox.rank || "Juara"}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Tingkat {lightbox.level} &middot; {lightbox.year}
                  </span>
                </div>
                <h3
                  id="achievement-modal-title"
                  className="mt-2 font-serif text-2xl font-bold text-white"
                >
                  {lightbox.title}
                </h3>
                <p className="mt-1 text-sm text-navy-200">
                  {lightbox.recipient_name || "Siswa SD Negeri Wonocolo 4"}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
