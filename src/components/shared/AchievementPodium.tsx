"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Award, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { Achievement, AchievementCategory } from "@/types/database";
import { cn } from "@/lib/utils";

type FilterValue = "all" | AchievementCategory;

const tabs: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "akademik", label: "Akademik" },
  { value: "non_akademik", label: "Non-Akademik" },
];

export function AchievementPodium({
  achievements,
}: {
  achievements: Achievement[];
}) {
  const [filter, setFilter] = useState<FilterValue>("all");

  const filtered = useMemo(() => {
    const list =
      filter === "all"
        ? achievements
        : achievements.filter((a) => a.category === filter);
    return list.slice(0, 3);
  }, [achievements, filter]);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex rounded-md border border-navy-200 bg-background p-1"
          role="tablist"
          aria-label="Filter kategori prestasi"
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
                  "relative min-h-9 cursor-pointer rounded px-4 text-xs font-semibold transition-colors",
                  active ? "text-amber-300" : "text-navy-600 hover:text-navy-950",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="achievement-tab-pill"
                    transition={
                      { type: "spring", stiffness: 360, damping: 28 }
                    }
                    className="absolute inset-0 rounded bg-navy-950"
                    aria-hidden
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <Link
          href="/prestasi"
          className="text-sm font-semibold text-navy-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-amber-700"
        >
          Lihat Semua Prestasi
        </Link>
      </div>

      {filtered.length > 0 ? (
        <motion.div
          layout
          className="grid gap-6 md:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => {
              const isTop = idx === 0;
              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.95 }}
                  whileHover={{ y: -6, scale: 1.01 }}
                  transition={{
                    duration: 0.35,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={cn(
                    "group relative flex flex-col justify-between overflow-hidden rounded-lg border p-6 transition-colors",
                    isTop
                      ? "border-navy-950 bg-navy-950 text-white"
                      : "border-navy-200 bg-background text-navy-950 hover:border-navy-300 hover:bg-white",
                  )}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold uppercase tracking-wider transition-transform duration-200 group-hover:scale-105",
                          isTop
                            ? "bg-amber-400 text-navy-950"
                            : "bg-amber-100 text-amber-900",
                        )}
                      >
                        {isTop ? (
                          <Trophy className="size-3.5" aria-hidden />
                        ) : (
                          <Award className="size-3.5" aria-hidden />
                        )}
                        {item.rank || "Juara"}
                      </span>
                      <span
                        className={cn(
                          "font-serif text-3xl font-bold leading-none tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5",
                          isTop ? "text-white/20" : "text-navy-900/15",
                        )}
                      >
                        {item.year}
                      </span>
                    </div>

                    <p
                      className={cn(
                        "mt-5 text-[11px] font-semibold uppercase tracking-widest",
                        isTop ? "text-amber-300" : "text-amber-700",
                      )}
                    >
                      Tingkat {item.level} &middot;{" "}
                      {item.category === "akademik" ? "Akademik" : "Non-Akademik"}
                    </p>

                    <h3
                      className={cn(
                        "mt-2 font-serif text-xl font-bold leading-snug",
                        isTop ? "text-white" : "text-navy-950",
                      )}
                    >
                      {item.title}
                    </h3>

                    {item.description && (
                      <p
                        className={cn(
                          "mt-2.5 line-clamp-2 text-sm leading-relaxed",
                          isTop ? "text-navy-200" : "text-navy-600",
                        )}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div
                    className={cn(
                      "mt-6 border-t pt-4 text-xs",
                      isTop
                        ? "border-white/15 text-navy-200"
                        : "border-navy-200 text-navy-600",
                    )}
                  >
                    <span className="block text-[10px] uppercase tracking-wider opacity-70">
                      Peraih
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 block font-semibold",
                        isTop ? "text-white" : "text-navy-950",
                      )}
                    >
                      {item.recipient_name || "Siswa SD Negeri Wonocolo 4"}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        <p className="rounded-lg border border-dashed border-navy-200 p-8 text-center text-sm text-navy-600">
          Belum ada data prestasi untuk kategori ini.
        </p>
      )}
    </div>
  );
}
