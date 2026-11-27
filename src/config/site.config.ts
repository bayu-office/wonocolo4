import type { SchoolProfile } from "@/types/database";

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";

  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return raw;
    }
  } catch {
    // Fall back to safe localhost URL when NEXT_PUBLIC_SITE_URL is invalid
  }

  return "http://localhost:3000";
}

export const siteConfig = {
  name: "SD NEGERI WONOCOLO 4",
  shortName: "SDN WONOCOLO 4",
  description:
    "Website resmi SD Negeri Wonocolo 4, Taman, Sidoarjo. Informasi profil sekolah, program, fasilitas, dan prestasi peserta didik.",
  url: resolveSiteUrl(),
  locale: "id-ID",
  address:
    "Jl. Raya St. No.7 No 321, Wonocolo, Kec. Taman, Kabupaten Sidoarjo, Jawa Timur 61257",
  contact: {
    email: null as string | null,
    phone: "(031) 788956",
    whatsapp: null as string | null,
    instagram: "https://www.instagram.com/sdnwonocolo4?knvt=MWFpYTQwNTRsbGg2bQ==",
    tiktok: "https://www.tiktok.com/@sdnwonocolo4?_r=1&_t=ZS-9BkvFPUs5ye",
    youtube: "https://youtube.com/@sdnwonocolo4947?si=EOc63dzrZtSH_bul",
    facebook: null as string | null,
  },
  stats: {
    totalStudents: 180,
    totalTeachers: 47,
    totalStaff: 4,
    totalClassrooms: 6,
  },
} as const;

export const fallbackProfile: SchoolProfile = {
  id: "00000000-0000-0000-0000-000000000000",
  name: siteConfig.name,
  short_name: siteConfig.shortName,
  address: siteConfig.address,
  principal_name: "Dheni Oktareni, S.Pd.SD",
  principal_nip: null,
  principal_photo_url:
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80",
  principal_speech:
    "Sekolah yang baik dimulai dari rasa aman anak saat berangkat pagi dan keterbukaan kami kepada orang tua di rumah.",
  vision:
    "Terwujudnya peserta didik SD Negeri Wonocolo 4 yang berakhlak mulia, disiplin, gemar belajar, dan peduli terhadap lingkungan.",
  mission: [
    "Menyelenggarakan pembelajaran yang tertib, aman, dan ramah bagi seluruh siswa kelas 1 sampai 6.",
    "Membiasakan sikap jujur, tanggung jawab, dan saling menghormati dalam kegiatan harian sekolah.",
    "Mengembangkan potensi akademik, literasi, serta minat bakat non-akademik secara berimbang.",
    "Menjaga keterbukaan informasi dan kerja sama aktif antara pihak sekolah dengan orang tua serta masyarakat.",
  ],
  total_students: siteConfig.stats.totalStudents,
  total_teachers: siteConfig.stats.totalTeachers,
  total_staff: siteConfig.stats.totalStaff,
  social_media: {
    instagram: "https://www.instagram.com/sdnwonocolo4?knvt=MWFpYTQwNTRsbGg2bQ==",
    youtube: "https://youtube.com/@sdnwonocolo4947?si=EOc63dzrZtSH_bul",
  },
  email: null,
  whatsapp: null,
  phone: "(031) 788956",
  maps_embed_url: null,
  updated_at: "2026-01-01T00:00:00.000Z",
};
