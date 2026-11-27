"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Play, X, ExternalLink } from "lucide-react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import type { GalleryItem } from "@/types/database";
import { cn, extractYouTubeId, getYouTubeThumbnail } from "@/lib/utils";

function getCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function GalleryCoverflow({ items }: { items: GalleryItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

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

  const visibleItems = useMemo(() => {
    if (selectedCategory === "Semua") return items;
    const filtered = items.filter(
      (i) => (i.category?.trim() || "") === selectedCategory,
    );
    return filtered.length > 0 ? filtered : items;
  }, [items, selectedCategory]);

  useEffect(() => {
    setActiveIndex(0);
  }, [selectedCategory]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxItem(null);
    }
    if (lightboxItem) {
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }
  }, [lightboxItem]);

  if (visibleItems.length === 0) return null;

  const safeIndex = activeIndex % visibleItems.length;
  const activeItem = visibleItems[safeIndex] ?? visibleItems[0];
  const activeYouTubeId =
    lightboxItem?.media_type === "video"
      ? extractYouTubeId(lightboxItem.media_url)
      : null;

  function goPrev() {
    setActiveIndex((prev) =>
      prev === 0 ? visibleItems.length - 1 : prev - 1,
    );
  }

  function goNext() {
    setActiveIndex((prev) =>
      prev === visibleItems.length - 1 ? 0 : prev + 1,
    );
  }

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x < -45 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      goPrev();
    }
  }

  return (
    <div className="overflow-hidden">
      {/* Header with dynamic title & description */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
          Galeri Sekolah
        </p>

        <div className="mt-3 min-h-[92px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="font-serif text-3xl font-bold text-navy-950 sm:text-4xl">
                {activeItem.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-navy-600 sm:text-base">
                {activeItem.caption ||
                  "Dokumentasi kegiatan belajar dan aktivitas siswa di SD Negeri Wonocolo 4."}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "min-h-9 cursor-pointer rounded-full border px-4 text-xs font-semibold transition-colors",
                isActive
                  ? "border-navy-950 bg-navy-950 text-white"
                  : "border-navy-200 bg-white text-navy-700 hover:border-navy-400 hover:text-navy-950",
              )}
            >
              {cat}
            </button>
          );
        })}
        <Link
          href="/galeri"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-navy-200 bg-white px-4 text-xs font-semibold text-navy-900 transition-colors hover:border-amber-500 hover:text-amber-700"
        >
          Lihat Semua <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      {/* Layered Coverflow Stack */}
      <div className="relative mx-auto mt-10 h-[360px] w-full max-w-5xl select-none sm:h-[430px]">
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={handleDragEnd}
          className="relative flex h-full w-full cursor-grab items-center justify-center active:cursor-grabbing"
        >
          {visibleItems.map((item, idx) => {
            const offset = getCircularOffset(
              idx,
              safeIndex,
              visibleItems.length,
            );
            const abs = Math.abs(offset);
            const isCenter = offset === 0;
            const isVideo = item.media_type === "video";
            const thumb = isVideo
              ? item.thumbnail_url || getYouTubeThumbnail(item.media_url)
              : item.media_url;

            if (abs > 2 && visibleItems.length > 5) return null;

            const scale = isCenter ? 1 : abs === 1 ? 0.84 : 0.68;
            const xPercent = offset * 54;
            const zIndex = 30 - abs * 10;
            const opacity = isCenter ? 1 : abs === 1 ? 0.9 : 0.65;

            return (
              <motion.div
                key={item.id}
                animate={{
                  x: `${xPercent}%`,
                  scale,
                  opacity,
                  zIndex,
                }}
                transition={{
                  type: "spring",
                  stiffness: 280,
                  damping: 28,
                }}
                onClick={() => {
                  if (isCenter) {
                    setLightboxItem(item);
                  } else {
                    setActiveIndex(idx);
                  }
                }}
                style={{ zIndex }}
                className={cn(
                  "absolute aspect-[4/5] w-[240px] cursor-pointer overflow-hidden rounded-lg bg-navy-900 sm:w-[290px]",
                  isCenter
                    ? "shadow-[0_20px_50px_rgba(10,27,42,0.28)] ring-1 ring-white/20"
                    : "shadow-lg",
                )}
              >
                {thumb && (
                  <Image
                    src={thumb}
                    alt={item.title}
                    fill
                    draggable={false}
                    sizes="(max-width: 640px) 240px, 290px"
                    className="pointer-events-none object-cover"
                  />
                )}
                <div
                  className={cn(
                    "absolute inset-0 transition-opacity duration-300",
                    isCenter
                      ? "bg-gradient-to-t from-navy-950/55 via-transparent to-transparent"
                      : "bg-navy-950/25",
                  )}
                  aria-hidden
                />

                {isVideo && (
                  <span
                    className={cn(
                      "absolute bottom-4 right-4 grid place-items-center rounded-full bg-white text-navy-950 shadow-md transition-transform",
                      isCenter ? "size-11" : "size-9",
                    )}
                  >
                    <Play className="ml-0.5 size-4 fill-current" aria-hidden />
                  </span>
                )}

                {isCenter && (
                  <span className="absolute left-3.5 top-3.5 rounded-md bg-navy-950/75 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-xs">
                    {isVideo ? "Video" : "Foto"}
                    {item.category ? ` · ${item.category}` : ""}
                  </span>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Prev / Next Navigation Buttons */}
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Slide sebelumnya"
          className="grid size-11 cursor-pointer place-items-center rounded-full border border-navy-200 bg-white text-navy-900 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white"
        >
          <ArrowLeft className="size-4" aria-hidden />
        </button>
        <span className="min-w-12 text-center text-xs font-semibold text-navy-500 tabular-nums">
          {safeIndex + 1} / {visibleItems.length}
        </span>
        <button
          type="button"
          onClick={goNext}
          aria-label="Slide berikutnya"
          className="grid size-11 cursor-pointer place-items-center rounded-full border border-navy-200 bg-white text-navy-900 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white"
        >
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>

      {/* Lightbox Modal on Center Card Click */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="coverflow-modal-title"
            onClick={() => setLightboxItem(null)}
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
                onClick={() => setLightboxItem(null)}
                aria-label="Tutup pratinjau"
                className="absolute right-4 top-4 z-10 grid size-11 cursor-pointer place-items-center rounded-md bg-navy-950/75 text-white hover:bg-navy-800"
              >
                <X className="size-5" aria-hidden />
              </button>

              <div className="relative aspect-video w-full bg-black">
                {lightboxItem.media_type === "video" ? (
                  activeYouTubeId ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${activeYouTubeId}?autoplay=1&rel=0`}
                      title={lightboxItem.title}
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
                        href={lightboxItem.media_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-md bg-amber-400 px-4 text-sm font-semibold text-navy-950"
                      >
                        Buka di YouTube <ExternalLink className="size-4" aria-hidden />
                      </a>
                    </div>
                  )
                ) : (
                  <Image
                    src={lightboxItem.media_url}
                    alt={lightboxItem.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 896px"
                    className="object-contain"
                  />
                )}
              </div>

              <div className="p-6">
                <h3
                  id="coverflow-modal-title"
                  className="font-serif text-xl font-bold text-white"
                >
                  {lightboxItem.title}
                </h3>
                {lightboxItem.caption && (
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-200">
                    {lightboxItem.caption}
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
