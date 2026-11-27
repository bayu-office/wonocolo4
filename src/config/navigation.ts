export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

export const primaryNav: NavItem[] = [
  { label: "Beranda", href: "/" },
  {
    label: "Profil",
    href: "/tentang-kami",
    children: [
      { label: "Tentang Kami", href: "/tentang-kami" },
      { label: "Tenaga Pendidik", href: "/tenaga-pendidik" },
      { label: "Fasilitas", href: "/fasilitas" },
    ],
  },
  {
    label: "Program",
    href: "/akademik",
    children: [
      { label: "Akademik", href: "/akademik" },
      { label: "Non-Akademik", href: "/non-akademik" },
    ],
  },
  { label: "Prestasi", href: "/prestasi" },
  { label: "Galeri", href: "/galeri" },
  { label: "Berita", href: "/berita" },
  { label: "PPID", href: "/ppid" },
];

export const footerColumns = [
  {
    title: "Profil",
    links: [
      { label: "Tentang Kami", href: "/tentang-kami" },
      { label: "Tenaga Pendidik", href: "/tenaga-pendidik" },
      { label: "Fasilitas", href: "/fasilitas" },
    ],
  },
  {
    title: "Program",
    links: [
      { label: "Program Akademik", href: "/akademik" },
      { label: "Program Non-Akademik", href: "/non-akademik" },
      { label: "Prestasi", href: "/prestasi" },
    ],
  },
  {
    title: "Informasi",
    links: [
      { label: "Galeri Foto & Video", href: "/galeri" },
      { label: "Berita & Kegiatan", href: "/berita" },
      { label: "PPID", href: "/ppid" },
      { label: "Hubungi Kami", href: "/kontak" },
    ],
  },
] as const;

export const ctaNav = {
  label: "Hubungi Kami",
  href: "/kontak",
} as const;
