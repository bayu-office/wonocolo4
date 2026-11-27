"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { ChevronDown, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { Facility, FacilityCategory } from "@/types/database";
import { cn } from "@/lib/utils";

type FilterValue = "all" | FacilityCategory;

export function FacilitiesDirectory({
  facilities,
}: {
  facilities: Facility[];
}) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [expandedId, setExpandedId] = useState<string | null>(
    facilities[0]?.id ?? null,
  );
  const [lightbox, setLightbox] = useState<Facility | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightbox(null);
    }
    if (lightbox) {
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }
  }, [lightbox]);

  const photoItems = useMemo(
    () => facilities.filter((f) => Boolean(f.photo_url)).slice(0, 6),
    [facilities],
  );

  const filteredList = useMemo(() => {
    if (filter === "all") return facilities;
    return facilities.filter((f) => f.category === filter);
  }, [facilities, filter]);

  const spanClasses = [
    "md:col-span-6 aspect-[16/10]",
    "md:col-span-6 aspect-[16/10]",
    "md:col-span-4 aspect-[4/3]",
    "md:col-span-4 aspect-[4/3]",
    "md:col-span-4 aspect-[4/3]",
    "md:col-span-12 aspect-[21/9]",
  ];

  return (
    <div>
      {/* 1. Asymmetric Photo Mosaic */}
      {photoItems.length > 0 && (
        <section className="bg-navy-950 py-14 text-white md:py-20">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  Dokumentasi Ruang &amp; Lapangan
                </p>
                <h2 className="mt-1.5 font-serif text-2xl font-bold text-white sm:text-3xl">
                  Potret Fasilitas Sekolah
                </h2>
              </div>
              <p className="text-xs text-navy-200">
                Klik foto mana saja untuk memperbesar tampilan
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-12">
              {photoItems.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => setLightbox(item)}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -4 }}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-lg bg-navy-900 text-left",
                    spanClasses[idx] ?? "md:col-span-4 aspect-[4/3]",
                  )}
                >
                  {item.photo_url && (
                    <Image
                      src={item.photo_url}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent"
                    aria-hidden
                  />
                  <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 p-5">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                        0{idx + 1} &middot; {item.quantity} unit
                      </span>
                      <h3 className="mt-1 font-serif text-lg font-bold text-white sm:text-xl">
                        {item.name}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-md bg-white/15 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs transition-colors group-hover:bg-amber-400 group-hover:text-navy-950">
                      Lihat
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2. Split Interactive Photo Ledger */}
      <section className="bg-background py-14 md:py-20">
        <div className="mx-auto grid w-full max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <h2 className="font-serif text-3xl font-bold text-navy-950">
              Inventaris Lengkap
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-navy-600">
              Rincian sarana umum dan perlengkapan di dalam 6 ruang kelas SD
              Negeri Wonocolo 4. Klik setiap baris untuk melihat foto dan
              keterangannya.
            </p>

            <div
              className="mt-6 inline-flex flex-wrap gap-1.5 rounded-md border border-navy-200 bg-white p-1"
              role="tablist"
              aria-label="Filter inventaris"
            >
              {[
                { value: "all" as const, label: `Semua (${facilities.length})` },
                {
                  value: "umum" as const,
                  label: `Umum (${facilities.filter((f) => f.category === "umum").length})`,
                },
                {
                  value: "kelas" as const,
                  label: `Kelas (${facilities.filter((f) => f.category === "kelas").length})`,
                },
              ].map((t) => {
                const active = filter === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(t.value)}
                    className={cn(
                      "relative min-h-9 cursor-pointer rounded px-3 text-xs font-semibold transition-colors",
                      active
                        ? "text-amber-300"
                        : "text-navy-700 hover:text-navy-950",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="ledger-tab-pill"
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 28,
                        }}
                        className="absolute inset-0 rounded bg-navy-950"
                        aria-hidden
                      />
                    )}
                    <span className="relative z-10">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-navy-200/80 overflow-hidden rounded-lg border border-navy-200/80 bg-white">
              <AnimatePresence initial={false}>
                {filteredList.map((facility) => {
                  const isOpen = expandedId === facility.id;

                  return (
                    <motion.div
                      key={facility.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22 }}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setExpandedId(isOpen ? null : facility.id)
                        }
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-navy-50/60"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-navy-900">
                            {facility.photo_url && (
                              <Image
                                src={facility.photo_url}
                                alt={facility.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-navy-950 sm:text-base">
                              {facility.name}
                            </p>
                            <p className="text-xs text-navy-500">
                              {facility.category === "umum"
                                ? "Fasilitas Umum"
                                : "Perlengkapan Kelas"}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 tabular-nums">
                            {facility.quantity} unit
                          </span>
                          <ChevronDown
                            className={cn(
                              "size-4 text-navy-500 transition-transform duration-200",
                              isOpen && "rotate-180",
                            )}
                            aria-hidden
                          />
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              duration: 0.28,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="overflow-hidden bg-navy-50/50"
                          >
                            <div className="grid items-center gap-5 border-t border-navy-100 p-5 sm:grid-cols-12">
                              {facility.photo_url && (
                                <button
                                  type="button"
                                  onClick={() => setLightbox(facility)}
                                  className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-md bg-navy-900 sm:col-span-5"
                                >
                                  <Image
                                    src={facility.photo_url}
                                    alt={facility.name}
                                    fill
                                    sizes="(max-width: 640px) 100vw, 240px"
                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                  />
                                </button>
                              )}
                              <div className="sm:col-span-7">
                                <p className="text-sm leading-relaxed text-navy-700">
                                  {facility.description ||
                                    `${facility.name} (${facility.quantity} unit) tersedia untuk menunjang aktivitas belajar mengajar di SD Negeri Wonocolo 4.`}
                                </p>
                                {facility.photo_url && (
                                  <button
                                    type="button"
                                    onClick={() => setLightbox(facility)}
                                    className="mt-3 cursor-pointer text-xs font-semibold text-navy-900 underline decoration-amber-500 underline-offset-4 hover:text-amber-700"
                                  >
                                    Perbesar Foto
                                  </button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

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
            aria-labelledby="facility-lightbox-title"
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
                aria-label="Tutup foto"
                className="absolute right-4 top-4 z-10 grid size-11 cursor-pointer place-items-center rounded-md bg-navy-950/75 text-white hover:bg-navy-800"
              >
                <X className="size-5" aria-hidden />
              </button>

              <div className="relative aspect-video w-full bg-black">
                <Image
                  src={lightbox.photo_url}
                  alt={lightbox.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 768px"
                  className="object-cover"
                />
              </div>

              <div className="p-6">
                <span className="rounded-md bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-navy-950 tabular-nums">
                  {lightbox.quantity} unit
                </span>
                <h3
                  id="facility-lightbox-title"
                  className="mt-2 font-serif text-2xl font-bold text-white"
                >
                  {lightbox.name}
                </h3>
                {lightbox.description && (
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-200">
                    {lightbox.description}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
