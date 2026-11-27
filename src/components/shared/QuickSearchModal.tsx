"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface QuickLink {
  label: string;
  description: string;
  href: string;
  keywords: string;
}

const quickLinks: QuickLink[] = [
  {
    label: "Beranda",
    description: "Halaman utama SD Negeri Wonocolo 4",
    href: "/",
    keywords: "home utama beranda profil",
  },
  {
    label: "Tentang Kami",
    description: "Visi, misi, dan sambutan kepala sekolah",
    href: "/tentang-kami",
    keywords: "visi misi sejarah kepala sekolah profil",
  },
  {
    label: "Tenaga Pendidik & Staff",
    description: "Daftar guru, NIP, jabatan, dan bidang ajar",
    href: "/tenaga-pendidik",
    keywords: "guru nip staff kepala sekolah pengajar",
  },
  {
    label: "Galeri Foto & Video",
    description: "Dokumentasi kegiatan sekolah dan video YouTube",
    href: "/galeri",
    keywords: "foto video dokumentasi kegiatan youtube",
  },
  {
    label: "Fasilitas Sekolah",
    description: "Ruang kelas, ruang komputer, dan lapangan olahraga",
    href: "/fasilitas",
    keywords: "fasilitas sarana prasarana kelas proyektor lapangan",
  },
  {
    label: "Program Akademik",
    description: "Pembelajaran intrakurikuler kelas 1 sampai 6",
    href: "/akademik",
    keywords: "akademik kurikulum pelajaran kelas",
  },
  {
    label: "Program Non-Akademik",
    description: "Ekstrakurikuler dan pengembangan minat siswa",
    href: "/non-akademik",
    keywords: "ekstrakurikuler pramuka olahraga seni",
  },
  {
    label: "Prestasi Siswa",
    description: "Capaian lomba akademik dan non-akademik",
    href: "/prestasi",
    keywords: "prestasi juara lomba piala",
  },
  {
    label: "Berita & Pengumuman",
    description: "Kabar terbaru dan agenda kegiatan sekolah",
    href: "/berita",
    keywords: "berita pengumuman artikel info",
  },
  {
    label: "Layanan PPID",
    description: "Keterbukaan informasi publik sekolah",
    href: "/ppid",
    keywords: "ppid dokumen publik transparansi",
  },
  {
    label: "Hubungi Kami",
    description: "Alamat di Wonocolo, Taman, Sidoarjo dan kontak resmi",
    href: "/kontak",
    keywords: "kontak alamat whatsapp email peta lokasi",
  },
];

export function QuickSearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickLinks;
    return quickLinks.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.includes(q),
    );
  }, [query]);

  function navigateTo(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Cari halaman sekolah (Ctrl+K)"
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-navy-200 bg-background px-3 text-xs font-medium text-navy-600 transition-colors hover:border-navy-300 hover:text-navy-950"
      >
        <Search className="size-3.5" aria-hidden />
        <span className="hidden xl:inline">Cari info...</span>
        <kbd className="hidden rounded border border-navy-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-navy-500 xl:inline">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-navy-950/60 px-4 pt-20 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Pencarian cepat halaman sekolah"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-navy-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-navy-100 px-4 py-3">
              <Search className="size-4 shrink-0 text-navy-500" aria-hidden />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ketik tujuan: guru, galeri, ppid, alamat..."
                aria-label="Kata kunci pencarian"
                className="w-full bg-transparent text-sm text-navy-950 placeholder:text-navy-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup pencarian"
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-navy-500 hover:bg-navy-50 hover:text-navy-950"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <ul className="max-h-80 divide-y divide-navy-100 overflow-y-auto p-2">
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <li key={item.href}>
                    <button
                      type="button"
                      onClick={() => navigateTo(item.href)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-navy-50"
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy-950">
                          {item.label}
                        </p>
                        <p className="text-xs text-navy-600">{item.description}</p>
                      </div>
                      <span className="text-xs font-medium text-amber-700">
                        Buka
                      </span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="px-4 py-8 text-center text-sm text-navy-500">
                  Tidak ada halaman yang cocok dengan kata kunci tersebut.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
