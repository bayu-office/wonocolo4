"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ChevronDown } from "lucide-react";

type Kategori = "akademik" | "non-akademik";
type Jenjang = "1" | "2" | "3" | "4" | "5" | "6";

const KATEGORI_OPTIONS: { value: Kategori; label: string }[] = [
  { value: "akademik", label: "Akademik" },
  { value: "non-akademik", label: "Non-Akademik" },
];

const JENJANG_OPTIONS: { value: Jenjang; label: string }[] = [
  { value: "1", label: "Kelas 1" },
  { value: "2", label: "Kelas 2" },
  { value: "3", label: "Kelas 3" },
  { value: "4", label: "Kelas 4" },
  { value: "5", label: "Kelas 5" },
  { value: "6", label: "Kelas 6" },
];

export function HeroSearchBar() {
  const router = useRouter();
  const [kategori, setKategori] = useState<Kategori>("akademik");
  const [jenjang, setJenjang] = useState<Jenjang>("1");

  function handleCari() {
    const path = kategori === "akademik" ? "/akademik" : "/non-akademik";
    router.push(`${path}?jenjang=${jenjang}`);
  }

  return (
    <div className="mt-8 w-full max-w-lg rounded-2xl border border-navy-100 bg-white p-4 shadow-[0_8px_32px_rgba(10,27,42,0.10)]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">

        {/* Kategori */}
        <div className="min-w-0">
          <label
            htmlFor="hero-kategori"
            className="block text-[10px] font-semibold uppercase tracking-widest text-navy-400"
          >
            Kategori
          </label>
          <div className="relative mt-1">
            <select
              id="hero-kategori"
              value={kategori}
              onChange={(e) => setKategori(e.target.value as Kategori)}
              className="w-full appearance-none bg-transparent pr-6 text-sm font-semibold text-navy-900 focus:outline-none cursor-pointer"
            >
              {KATEGORI_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-0 top-1/2 size-3.5 -translate-y-1/2 text-navy-400"
              aria-hidden
            />
          </div>
        </div>

        {/* Jenjang */}
        <div className="min-w-0 border-t border-navy-100 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <label
            htmlFor="hero-jenjang"
            className="block text-[10px] font-semibold uppercase tracking-widest text-navy-400"
          >
            Jenjang
          </label>
          <div className="relative mt-1">
            <select
              id="hero-jenjang"
              value={jenjang}
              onChange={(e) => setJenjang(e.target.value as Jenjang)}
              className="w-full appearance-none bg-transparent pr-6 text-sm font-semibold text-navy-900 focus:outline-none cursor-pointer"
            >
              {JENJANG_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-0 top-1/2 size-3.5 -translate-y-1/2 text-navy-400"
              aria-hidden
            />
          </div>
        </div>

        {/* Tombol Cari */}
        <button
          type="button"
          onClick={handleCari}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-navy-500 self-end"
        >
          <Search className="size-4" aria-hidden />
          Cari
        </button>
      </div>
    </div>
  );
}
