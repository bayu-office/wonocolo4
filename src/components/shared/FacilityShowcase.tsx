"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Facility } from "@/types/database";
import { cn } from "@/lib/utils";

const defaultDescriptions: Record<string, string> = {
  "Lapangan Upacara":
    "Area terbuka utama untuk upacara bendera setiap Senin, senam pagi bersama, dan kegiatan sekolah.",
  "Lapangan Sepak Bola":
    "Lapangan olahraga luar ruangan untuk pelajaran PJOK, latihan sepak bola mini, dan lomba antarkelas.",
  "Lapangan Voli":
    "Fasilitas lapangan voli untuk pembinaan kebugaran jasmani dan ekstrakurikuler olahraga siswa.",
  "Ruang Kelas":
    "Enam ruang belajar aktif yang dilengkapi proyektor, layar presentasi, kipas angin, dan perlengkapan KBM.",
  "Ruang Komputer":
    "Ruang praktik pengenalan teknologi informasi, asesmen berbasis komputer, dan literasi digital siswa.",
  "Ruang Guru":
    "Ruang kerja dan koordinasi dewan guru untuk penyusunan perangkat ajar serta layanan konsultasi wali murid.",
};

export function FacilityShowcase({ facilities }: { facilities: Facility[] }) {
  const items = facilities.slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  const active = items[activeIndex] ?? items[0];
  const activeDesc =
    active.description ||
    defaultDescriptions[active.name] ||
    "Sarana penunjang kegiatan belajar dan aktivitas siswa di SD Negeri Wonocolo 4.";

  function handlePrev() {
    setActiveIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
  }

  function handleNext() {
    setActiveIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
  }

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-12">
      {/* Main Stage */}
      <div className="flex flex-col overflow-hidden rounded-lg border border-navy-200 bg-navy-950 text-white lg:col-span-7">
        <div className="relative aspect-[16/10] w-full flex-1 overflow-hidden bg-navy-900">
          {items.map((facility, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={facility.id}
                aria-hidden={!isActive}
                className={cn(
                  "absolute inset-0 transition-all duration-500 ease-out",
                  isActive
                    ? "z-10 scale-100 opacity-100"
                    : "z-0 scale-105 opacity-0 pointer-events-none",
                )}
              >
                {facility.photo_url ? (
                  <Image
                    src={facility.photo_url}
                    alt={facility.name}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-sm text-navy-300">
                    Foto {facility.name}
                  </div>
                )}
              </div>
            );
          })}

          <div
            className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-navy-950/95 via-navy-950/25 to-transparent"
            aria-hidden
          />

          {/* Top-right counter & step controls */}
          <div className="absolute right-4 top-4 z-30 flex items-center gap-1.5">
            <span className="rounded-md bg-navy-950/80 px-2.5 py-1 text-xs font-semibold text-amber-300 tabular-nums">
              0{activeIndex + 1} / 0{items.length}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Fasilitas sebelumnya"
              className="grid size-9 cursor-pointer place-items-center rounded-md bg-navy-950/80 text-white transition-colors hover:bg-navy-800"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Fasilitas berikutnya"
              className="grid size-9 cursor-pointer place-items-center rounded-md bg-navy-950/80 text-white transition-colors hover:bg-navy-800"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>

          <div
            key={active.id}
            className="absolute bottom-0 left-0 right-0 z-30 p-6 transition-all duration-300 ease-out"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-md bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-navy-950 tabular-nums">
                {active.quantity} unit
              </span>
              <span className="text-xs font-medium uppercase tracking-wider text-navy-200">
                Kategori {active.category}
              </span>
            </div>
            <h3 className="mt-2.5 font-serif text-2xl font-bold text-white sm:text-3xl">
              {active.name}
            </h3>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-navy-100">
              {activeDesc}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Selector List */}
      <div className="flex flex-col justify-between gap-2 lg:col-span-5">
        <div className="space-y-2" role="tablist" aria-label="Pilih fasilitas sekolah">
          {items.map((facility, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={facility.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border p-2.5 text-left transition-all duration-200",
                  isSelected
                    ? "border-navy-950 bg-navy-950 text-white"
                    : "border-navy-200/80 bg-background text-navy-950 hover:border-navy-300 hover:bg-navy-50/70",
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-navy-900">
                    {facility.photo_url ? (
                      <Image
                        src={facility.photo_url}
                        alt={facility.name}
                        fill
                        sizes="48px"
                        className={cn(
                          "object-cover transition-transform duration-300",
                          isSelected ? "scale-105" : "scale-100",
                        )}
                      />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-[10px] font-bold text-navy-200">
                        0{idx + 1}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "truncate text-sm font-bold transition-colors",
                        isSelected ? "text-white" : "text-navy-950",
                      )}
                    >
                      {facility.name}
                    </p>
                    <p
                      className={cn(
                        "text-xs tabular-nums transition-colors",
                        isSelected ? "text-amber-300" : "text-navy-500",
                      )}
                    >
                      {facility.quantity} unit
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "shrink-0 pr-1 text-xs font-bold tabular-nums transition-colors",
                    isSelected ? "text-amber-300" : "text-navy-400",
                  )}
                >
                  0{idx + 1}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-2">
          <Link
            href="/fasilitas"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-navy-200 bg-white px-4 text-sm font-semibold text-navy-900 transition-colors hover:border-navy-400 hover:bg-navy-50"
          >
            Lihat Seluruh 14 Sarana &amp; Prasarana
          </Link>
        </div>
      </div>
    </div>
  );
}
