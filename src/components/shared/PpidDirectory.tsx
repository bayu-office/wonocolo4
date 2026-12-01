"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Calendar,
  ExternalLink,
  FileText,
  FolderOpen,
  Search,
} from "lucide-react";
import { motion } from "framer-motion";
import type { PpidCategory, PpidDocument } from "@/types/database";
import { cn } from "@/lib/utils";

type FilterValue = "all" | PpidCategory;

const tabs: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "informasi_berkala", label: "Informasi Berkala" },
  { value: "informasi_serta_merta", label: "Informasi Serta Merta" },
  { value: "informasi_setiap_saat", label: "Informasi Setiap Saat" },
];

const categoryLabel: Record<PpidCategory, string> = {
  informasi_berkala: "Informasi Berkala",
  informasi_serta_merta: "Informasi Serta Merta",
  informasi_setiap_saat: "Informasi Setiap Saat",
};

export function PpidDirectory({ documents }: { documents: PpidDocument[] }) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () => ({
      all: documents.length,
      informasi_berkala: documents.filter(
        (d) => d.category === "informasi_berkala",
      ).length,
      informasi_serta_merta: documents.filter(
        (d) => d.category === "informasi_serta_merta",
      ).length,
      informasi_setiap_saat: documents.filter(
        (d) => d.category === "informasi_setiap_saat",
      ).length,
    }),
    [documents],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (filter !== "all" && doc.category !== filter) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        (doc.document_number ?? "").toLowerCase().includes(q) ||
        String(doc.published_year).includes(q)
      );
    });
  }, [documents, filter, query]);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 rounded-xl border border-navy-200/80 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter kategori dokumen PPID"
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
                  "relative inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-3.5 text-xs font-semibold transition-colors sm:text-sm",
                  active ? "text-white" : "text-navy-700 hover:bg-navy-50",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="ppid-tab-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-md bg-navy-950"
                    aria-hidden
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={cn(
                    "relative z-10 rounded px-1.5 py-0.5 text-xs tabular-nums",
                    active
                      ? "bg-amber-400 text-navy-950"
                      : "bg-navy-100 text-navy-700",
                  )}
                >
                  {counts[tab.value]}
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
            placeholder="Cari judul, nomor, atau tahun..."
            aria-label="Cari dokumen PPID"
            className="min-h-10 w-full rounded-md border border-navy-200 bg-background pl-10 pr-4 text-sm text-navy-950 placeholder:text-navy-400 focus:border-navy-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="divide-y divide-navy-100 overflow-hidden rounded-xl border border-navy-200/80 bg-white">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-navy-50/40 sm:flex-row sm:items-center sm:p-6"
            >
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-navy-950 text-amber-400">
                  <FileText className="size-5" aria-hidden />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-900">
                      {categoryLabel[doc.category]}
                    </span>
                    {doc.document_number && (
                      <span className="font-mono text-navy-500">
                        No. {doc.document_number}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-serif text-lg font-bold text-navy-950">
                    {doc.title}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-navy-500">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="size-3.5" aria-hidden />
                      Tahun {doc.published_year}
                    </span>
                    {doc.file_size && (
                      <span>Ukuran: {doc.file_size}</span>
                    )}
                  </div>
                </div>
              </div>

              <a
                href={doc.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-navy-200 bg-white px-4 text-xs font-bold text-navy-950 transition-colors hover:border-navy-400 hover:bg-navy-50"
              >
                Buka Dokumen
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-navy-200 bg-white p-10 text-center">
          <FolderOpen
            className="mx-auto size-8 text-navy-400"
            aria-hidden
          />
          <h3 className="mt-3 font-serif text-lg font-bold text-navy-950">
            {documents.length === 0
              ? "Dokumen Publik Sedang Dalam Proses Unggah"
              : "Dokumen Tidak Ditemukan"}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-navy-600">
            {documents.length === 0
              ? "Daftar dokumen resmi (SK, RKAS, KSP, dan laporan berkala) dikelola melalui database PPID sekolah. Untuk permohonan salinan dokumen mendesak, silakan hubungi kantor tata usaha."
              : "Coba ubah kata kunci pencarian atau pilih kategori informasi lainnya."}
          </p>
          {documents.length === 0 && (
            <Link
              href="/kontak"
              className="mt-5 inline-flex min-h-10 items-center rounded-md bg-navy-950 px-4 text-xs font-bold text-white transition-colors hover:bg-navy-800"
            >
              Ajukan Permohonan Informasi
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
