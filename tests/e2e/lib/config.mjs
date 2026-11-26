export const DEFAULT_BASE_URL = "http://localhost:3000";

export const PUBLIC_ROUTES = [
  "/",
  "/tentang-kami",
  "/akademik",
  "/non-akademik",
  "/tenaga-pendidik",
  "/fasilitas",
  "/prestasi",
  "/berita",
  "/ppid",
  "/kontak",
];

export const NOT_FOUND_PROBES = [
  "/halaman-yang-tidak-ada",
  "/tidak-ada",
  "/berita/a/b/c",
  "/unknown-path?foo=bar",
];

export const VERIFIED_SCHOOL_FACTS = {
  name: "SEKOLAH DASAR NEGERI 4 WONOCOLO",
  shortName: "SDN 4 WONOCOLO",
  address:
    "Jl. Raya St. No.7 No 321, Wonocolo, Kec. Taman, Kabupaten Sidoarjo, Jawa Timur 61257",
  principalName: "Dheni Oktareni, S.Pd.SD",
  totalStudents: 180,
  totalTeachers: 47,
  totalStaff: 4,
  totalClassrooms: 6,
  studentsPerClass: 30,
  generalFacilities: [
    "Lapangan Upacara",
    "Lapangan Sepak Bola",
    "Lapangan Voli",
    "Ruang Kelas",
    "Ruang Komputer",
    "Ruang Guru",
    "Kamar Mandi Siswa",
    "Kamar Mandi Guru & Staff",
  ],
  classroomFacilities: [
    "Proyektor",
    "Kipas Angin",
    "Meja",
    "Papan Tulis",
    "Mading",
  ],
};

export const BANNED_UNVERIFIED_CLAIMS = [
  "Kurikulum Merdeka",
  "Akreditasi Baik",
  "180+ Prestasi",
  "ribuan keluarga",
  "25+ Tahun",
  "3 Langkah PPDB",
];

export const PALETTE = {
  canvasRgb: "rgb(247, 249, 252)",
  whiteRgb: "rgb(255, 255, 255)",
  footerRgb: "rgb(10, 27, 42)",
  navyInks: new Set([
    "rgb(10, 27, 42)",
    "rgb(18, 49, 74)",
    "rgb(22, 64, 95)",
    "rgb(27, 78, 115)",
    "rgb(36, 97, 139)",
  ]),
  bannedLegacyHex: [
    "#250001",
    "#590004",
    "#A91314",
    "#FFB607",
    "#FCECBB",
  ],
  bannedLegacyRgb: [
    "rgb(37, 0, 1)",
    "rgb(89, 0, 4)",
    "rgb(169, 19, 20)",
    "rgb(255, 182, 7)",
    "rgb(252, 236, 187)",
  ],
  bannedBlueprintTokens: [
    "#250001",
    "#590004",
    "#A91314",
    "#FFB607",
    "#FCECBB",
    "brand-black",
    "brand-cream",
    "brand-crimson",
    "brand-amber",
    "font-serif",
    "src/styles/globals.css",
    "tailwind.config.ts",
    "emas antik",
    "Playfair Display",
  ],
  bannedFontPatterns: [
    /playfair/i,
    /lora/i,
    /merriweather/i,
    /times new roman/i,
  ],
};

export const MEDIA_HOSTS = {
  allowedExact: ["images.unsplash.com"],
  allowedSuffixes: [".supabase.co"],
  bannedHosts: ["picsum.photos", "i.pravatar.cc"],
};

export const VIEWPORTS = {
  mobileSmall: { width: 320, height: 568, mobile: true },
  mobile: { width: 375, height: 812, mobile: true },
  tablet: { width: 768, height: 1024, mobile: true },
  desktop: { width: 1280, height: 800, mobile: false },
  wide: { width: 1440, height: 900, mobile: false },
  fullhd: { width: 1920, height: 1080, mobile: false },
  ultraWide: { width: 2560, height: 1440, mobile: false },
};

export const HERO_SEARCH_TARGETS = [
  { value: "akademik", route: "/akademik", labelPattern: /akademik/i },
  { value: "non_akademik", route: "/non-akademik", labelPattern: /non[- ]?akademik/i },
  { value: "berita", route: "/berita", labelPattern: /berita/i },
  { value: "prestasi", route: "/prestasi", labelPattern: /prestasi/i },
  { value: "fasilitas", route: "/fasilitas", labelPattern: /fasilitas/i },
  { value: "tenaga_pendidik", route: "/tenaga-pendidik", labelPattern: /tenaga pendidik|guru/i },
  { value: "ppid", route: "/ppid", labelPattern: /ppid/i },
];

export const NAV_EXPECTATIONS = {
  primaryLabels: [
    "Beranda",
    "Profil",
    "Program",
    "Prestasi",
    "Berita",
    "PPID",
    "Kontak",
  ],
  profilChildren: [
    { label: "Tentang Kami", href: "/tentang-kami" },
    { label: "Tenaga Pendidik", href: "/tenaga-pendidik" },
    { label: "Fasilitas", href: "/fasilitas" },
  ],
  programChildren: [
    { label: "Akademik", href: "/akademik" },
    { label: "Non-Akademik", href: "/non-akademik" },
  ],
  footerColumns: ["Profil", "Program", "Informasi"],
  ctaLabel: "Hubungi Kami",
  ctaHref: "/kontak",
};

export const NO_MATCH_QUERY = "__e2e_no_match_999__";
