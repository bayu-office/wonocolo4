"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ImageIcon,
  Play,
  Search,
  Video,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { GalleryItem, GalleryMediaType } from "@/types/database";
import { cn, extractYouTubeId, getYouTubeThumbnail } from "@/lib/utils";

type MediaFilter = "all" | GalleryMediaType;

const mediaTabs: { value: MediaFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "foto", label: "Foto" },
  { value: "video", label: "Video" },
];

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(
        items
          .map((i) => i.category?.trim())
          .filter((c): c is string => Boolean(c)),
      ),
    );
    return ["Semua", ...cats];
  }, [items]);

  const counts = useMemo(
    () => ({
      all: items.length,
      foto: items.filter((item) => item.media_type === "foto").length,
      video: items.filter((item) => item.media_type === "video").length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (mediaFilter !== "all" && item.media_type !== mediaFilter) return false;
      if (
        categoryFilter !== "Semua" &&
        (item.category?.trim() || "") !== categoryFilter
      )
        return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.caption ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, mediaFilter, categoryFilter, query]);

  const activeItem =
    activeIndex !== null ? (filtered[activeIndex] ?? null) : null;

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || filtered.length === 0) return null;
      return prev === 0 ? filtered.length - 1 : prev - 1;
    });
  }, [filtered.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || filtered.length === 0) return null;
      return prev === filtered.length - 1 ? 0 : prev + 1;
    });
  }, [filtered.length]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    }
    if (activeIndex !== null) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [activeIndex, goPrev, goNext]);

  const activeYouTubeId =
    activeItem?.media_type === "video"
      ? extractYouTubeId(activeItem.media_url)
      : null;

  return (
    <div>
      {/* Controls Bar */}
      <div className="mb-8 space-y-4 rounded-lg border border-navy-200/80 bg-white p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex rounded-md border border-navy-200 bg-background p-1"
            role="tablist"
            aria-label="Filter tipe media galeri"
          >
            {mediaTabs.map((opt) => {
              const active = mediaFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMediaFilter(opt.value);
                    setActiveIndex(null);
                  }}
                  className={cn(
                    "relative inline-flex min-h-9 cursor-pointer items-center gap-2 rounded px-3.5 text-xs font-semibold transition-colors",
                    active
                      ? "text-amber-300"
                      : "text-navy-700 hover:text-navy-950",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="galeri-media-pill"
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 28,
                      }}
                      className="absolute inset-0 rounded bg-navy-950"
                      aria-hidden
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                  <span
                    className={cn(
                      "relative z-10 rounded px-1.5 py-0.5 text-[11px] tabular-nums",
                      active
                        ? "bg-amber-400 text-navy-950"
                        : "bg-navy-100 text-navy-700",
                    )}
                  >
                    {counts[opt.value]}
                  </span>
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
              placeholder="Cari dokumentasi..."
              aria-label="Cari dokumentasi galeri"
              className="min-h-10 w-full rounded-md border border-navy-200 bg-background pl-10 pr-4 text-sm text-navy-950 placeholder:text-navy-400 focus:border-navy-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-navy-100 pt-3">
          <span className="text-xs font-semibold text-navy-500">Topik:</span>
          {categories.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat);
                  setActiveIndex(null);
                }}
                className={cn(
                  "min-h-8 cursor-pointer rounded-md border px-3 text-xs font-semibold transition-colors",
                  active
                    ? "border-amber-500 bg-amber-100 text-amber-900"
                    : "border-navy-200 bg-background text-navy-700 hover:border-navy-400",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric Bento Gallery */}
      {filtered.length > 0 ? (
        <motion.div
          layout
          className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => {
              const isVideo = item.media_type === "video";
              const isLead = idx === 0 && filtered.length >= 3;
              const thumb = isVideo
                ? item.thumbnail_url || getYouTubeThumbnail(item.media_url)
                : item.media_url;

              return (
                <motion.button
                  key={item.id}
                  layout
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileHover={{ y: -4 }}
                  transition={{
                    duration: 0.35,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={cn(
                    "group relative flex cursor-pointer flex-col overflow-hidden rounded-lg bg-navy-950 text-left",
                    isLead
                      ? "aspect-[16/10] md:col-span-2 lg:row-span-2 lg:aspect-auto lg:min-h-[420px]"
                      : "aspect-[16/11]",
                  )}
                >
                  {thumb ? (
                    <Image
                      src={thumb}
                      alt={item.title}
                      fill
                      sizes={
                        isLead
                          ? "(max-width: 1024px) 100vw, 66vw"
                          : "(max-width: 640px) 100vw, 33vw"
                      }
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-white/50">
                      {isVideo ? (
                        <Video className="size-10" aria-hidden />
                      ) : (
                        <ImageIcon className="size-10" aria-hidden />
                      )}
                    </div>
                  )}

                  <div
                    className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent"
                    aria-hidden
                  />

                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider",
                        isVideo
                          ? "bg-amber-400 text-navy-950"
                          : "bg-white/90 text-navy-950",
                      )}
                    >
                      {isVideo ? "Video" : "Foto"}
                    </span>
                    {item.category && (
                      <span className="rounded-md bg-navy-950/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                        {item.category}
                      </span>
                    )}
                  </div>

                  {isVideo && (
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid size-14 place-items-center rounded-full bg-amber-400 text-navy-950 shadow-lg transition-transform duration-200 group-hover:scale-110">
                        <Play className="ml-0.5 size-6 fill-current" aria-hidden />
                      </span>
                    </span>
                  )}

                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                    <h3
                      className={cn(
                        "font-serif font-bold leading-snug",
                        isLead ? "text-xl sm:text-2xl" : "text-base",
                      )}
                    >
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-1 line-clamp-2 text-xs text-navy-200">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="rounded-lg border border-dashed border-navy-200 bg-white p-12 text-center">
          <p className="text-sm font-medium text-navy-700">
            Belum ada dokumentasi yang sesuai dengan filter.
          </p>
        </div>
      )}

      {/* Theater Lightbox Modal with Prev/Next & Thumbnail Strip */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy-950/92 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-theater-title"
            onClick={() => setActiveIndex(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-4xl overflow-hidden rounded-lg border border-white/15 bg-navy-950 text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Tutup pratinjau"
                className="absolute right-4 top-4 z-20 grid size-11 cursor-pointer place-items-center rounded-md bg-navy-950/80 text-white hover:bg-navy-800"
              >
                <X className="size-5" aria-hidden />
              </button>

              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Media sebelumnya"
                    className="absolute left-3 top-1/3 z-20 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-navy-950/80 text-white hover:bg-amber-400 hover:text-navy-950"
                  >
                    <ChevronLeft className="size-5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Media berikutnya"
                    className="absolute right-3 top-1/3 z-20 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-navy-950/80 text-white hover:bg-amber-400 hover:text-navy-950"
                  >
                    <ChevronRight className="size-5" aria-hidden />
                  </button>
                </>
              )}

              <div className="relative aspect-video w-full bg-black">
                {activeItem.media_type === "video" ? (
                  activeYouTubeId ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${activeYouTubeId}?autoplay=1&rel=0`}
                      title={activeItem.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                      <p className="text-sm text-white/80">
                        Tautan video YouTube tidak dapat diputar langsung.
                      </p>
                      <a
                        href={activeItem.media_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-md bg-amber-400 px-4 text-sm font-semibold text-navy-950"
                      >
                        Buka di YouTube{" "}
                        <ExternalLink className="size-4" aria-hidden />
                      </a>
                    </div>
                  )
                ) : (
                  <Image
                    src={activeItem.media_url}
                    alt={activeItem.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 896px"
                    className="object-contain"
                  />
                )}
              </div>

              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-navy-950">
                      {activeItem.media_type === "video"
                        ? "Video YouTube"
                        : "Foto"}
                    </span>
                    {activeItem.category && (
                      <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                        {activeItem.category}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-navy-300 tabular-nums">
                    {(activeIndex ?? 0) + 1} / {filtered.length}
                  </span>
                </div>
                <h3
                  id="gallery-theater-title"
                  className="mt-2 font-serif text-xl font-bold text-white"
                >
                  {activeItem.title}
                </h3>
                {activeItem.caption && (
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-200">
                    {activeItem.caption}
                  </p>
                )}

                {filtered.length > 1 && (
                  <div className="mt-4 flex gap-2 overflow-x-auto border-t border-white/10 pt-4">
                    {filtered.map((thumbItem, tIdx) => {
                      const tUrl =
                        thumbItem.media_type === "video"
                          ? thumbItem.thumbnail_url ||
                            getYouTubeThumbnail(thumbItem.media_url)
                          : thumbItem.media_url;
                      return (
                        <button
                          key={thumbItem.id}
                          type="button"
                          onClick={() => setActiveIndex(tIdx)}
                          className={cn(
                            "relative h-12 w-18 shrink-0 cursor-pointer overflow-hidden rounded border-2 transition-all",
                            tIdx === activeIndex
                              ? "border-amber-400 opacity-100"
                              : "border-transparent opacity-50 hover:opacity-85",
                          )}
                        >
                          {tUrl && (
                            <Image
                              src={tUrl}
                              alt={thumbItem.title}
                              fill
                              sizes="72px"
                              className="object-cover"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
