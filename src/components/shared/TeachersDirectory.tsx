"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { Search, IdCard, BookOpen, Briefcase, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { EmployeeCategory, TeacherStaff } from "@/types/database";
import { cn } from "@/lib/utils";
import { StaffCard } from "./StaffCard";
import { Badge } from "@/components/ui/Badge";

type FilterValue = "all" | EmployeeCategory;

const filterOptions: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "kepala_sekolah", label: "Kepala Sekolah" },
  { value: "guru", label: "Guru" },
  { value: "staff", label: "Staff" },
];

const hierarchySections: {
  category: EmployeeCategory;
  level: string;
  title: string;
  description: string;
}[] = [
  {
    category: "kepala_sekolah",
    level: "Level 1",
    title: "Kepala Sekolah",
    description: "Pimpinan tertinggi dan penanggung jawab manajemen satuan pendidikan.",
  },
  {
    category: "guru",
    level: "Level 2",
    title: "Dewan Guru",
    description: "Guru kelas dan guru mata pelajaran pengampu pembelajaran siswa.",
  },
  {
    category: "staff",
    level: "Level 3",
    title: "Staff & Tenaga Kependidikan",
    description: "Pengelola administrasi tata usaha, layanan TIK, dan pemeliharaan sekolah.",
  },
];

export function TeachersDirectory({ teachers }: { teachers: TeacherStaff[] }) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<TeacherStaff | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelected(null);
    }
    if (selected) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [selected]);

  const counts = useMemo(() => {
    return {
      all: teachers.length,
      kepala_sekolah: teachers.filter((t) => t.category === "kepala_sekolah").length,
      guru: teachers.filter((t) => t.category === "guru").length,
      staff: teachers.filter((t) => t.category === "staff").length,
    };
  }, [teachers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return teachers.filter((t) => {
      if (filter !== "all" && t.category !== filter) return false;
      if (!q) return true;
      return (
        t.full_name.toLowerCase().includes(q) ||
        (t.nip ?? "").toLowerCase().includes(q) ||
        t.position.toLowerCase().includes(q) ||
        (t.subject ?? "").toLowerCase().includes(q)
      );
    });
  }, [teachers, filter, query]);

  const groupedSections = useMemo(() => {
    return hierarchySections
      .map((section) => ({
        ...section,
        members: filtered.filter((m) => m.category === section.category),
      }))
      .filter((section) => section.members.length > 0);
  }, [filtered]);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 rounded-lg border border-navy-200/80 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter kategori tenaga pendidik"
        >
          {filterOptions.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(opt.value)}
                className={cn(
                  "relative inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-3.5 text-sm font-semibold transition-colors",
                  active ? "text-white" : "text-navy-700 hover:bg-navy-50",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="teachers-tab-pill"
                    transition={
                      { type: "spring", stiffness: 360, damping: 28 }
                    }
                    className="absolute inset-0 rounded-md bg-navy-950"
                    aria-hidden
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
                <span
                  className={cn(
                    "relative z-10 rounded px-1.5 py-0.5 text-xs tabular-nums",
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
            placeholder="Cari nama, NIP, atau mapel..."
            aria-label="Cari tenaga pendidik"
            className="min-h-10 w-full rounded-md border border-navy-200 bg-background pl-10 pr-4 text-sm text-navy-950 placeholder:text-navy-400 focus:border-navy-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {groupedSections.length > 0 ? (
        <div className="space-y-10">
          {groupedSections.map((section, sectionIdx) => {
            const isPrincipalSection = section.category === "kepala_sekolah";
            const showConnector =
              filter === "all" && sectionIdx < groupedSections.length - 1;

            return (
              <div key={section.category}>
                <section aria-labelledby={`hierarchy-${section.category}`}>
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-navy-200/80 pb-3">
                    <div>
                      <span className="inline-block rounded bg-navy-950 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        {section.level}
                      </span>
                      <h2
                        id={`hierarchy-${section.category}`}
                        className="mt-2 font-serif text-2xl font-bold text-navy-950"
                      >
                        {section.title}
                      </h2>
                      <p className="mt-0.5 text-sm text-navy-600">
                        {section.description}
                      </p>
                    </div>
                    <span className="rounded-md bg-navy-100 px-3 py-1 text-xs font-semibold text-navy-800 tabular-nums">
                      {section.members.length} orang
                    </span>
                  </div>

                  <motion.div
                    layout
                    className={cn(
                      "grid gap-6",
                      isPrincipalSection && section.members.length === 1
                        ? "mx-auto max-w-md"
                        : "sm:grid-cols-2 lg:grid-cols-3",
                    )}
                  >
                    <AnimatePresence mode="popLayout">
                      {section.members.map((member, idx) => (
                        <motion.div
                          key={member.id}
                          layout
                          initial={{ opacity: 0, y: 20, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.96 }}
                          whileHover={{ y: -5, scale: 1.01 }}
                          transition={{
                            duration: 0.28,
                            delay: idx * 0.05,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <StaffCard member={member} onSelect={setSelected} />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </section>

                {showConnector && (
                  <div
                    className="mt-8 flex justify-center"
                    aria-hidden="true"
                  >
                    <div className="h-8 w-px bg-navy-300" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-navy-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-navy-700">
            Data tenaga pendidik yang sesuai filter belum ditemukan.
          </p>
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="staff-modal-title"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-lg overflow-hidden rounded-lg border border-navy-200 bg-white p-6 shadow-2xl sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup profil"
                className="absolute right-4 top-4 grid size-11 cursor-pointer place-items-center rounded-md text-navy-600 hover:bg-navy-50 hover:text-navy-950"
              >
                <X className="size-5" aria-hidden />
              </button>

              <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-full border border-navy-200 bg-navy-900 text-amber-300">
                  {selected.photo_url ? (
                    <Image
                      src={selected.photo_url}
                      alt={selected.full_name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center font-serif text-2xl font-bold">
                      {selected.full_name.charAt(0)}
                    </span>
                  )}
                </div>

                <div className="pr-8">
                  <Badge tone={selected.category === "kepala_sekolah" ? "amber" : "soft"}>
                    {selected.category === "kepala_sekolah"
                      ? "Kepala Sekolah"
                      : selected.category === "guru"
                        ? "Guru"
                        : "Staff"}
                  </Badge>
                  <h3
                    id="staff-modal-title"
                    className="mt-2 font-serif text-2xl font-bold text-navy-950"
                  >
                    {selected.full_name}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-navy-600">
                    {selected.position}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3 rounded-lg bg-navy-50/70 p-4 text-sm text-navy-800">
                <div className="flex items-center gap-2.5">
                  <IdCard className="size-4 shrink-0 text-navy-500" aria-hidden />
                  <span className="font-semibold">NIP:</span>
                  <span className="tabular-nums">
                    {selected.nip || "Belum tersedia"}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Briefcase className="size-4 shrink-0 text-navy-500" aria-hidden />
                  <span className="font-semibold">Jabatan:</span>
                  <span>{selected.position}</span>
                </div>
                {selected.subject && (
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="size-4 shrink-0 text-amber-600" aria-hidden />
                    <span className="font-semibold">Bidang / Mapel:</span>
                    <span>{selected.subject}</span>
                  </div>
                )}
              </div>

              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-widest text-navy-500">
                  Informasi &amp; Bio
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-navy-700">
                  {selected.bio ||
                    "Informasi profil tenaga pendidik akan segera dilengkapi."}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
