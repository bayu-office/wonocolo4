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
  name: "SEKOLAH DASAR NEGERI 4 WONOCOLO",
  shortName: "SDN 4 WONOCOLO",
  description:
    "Website resmi SDN 4 Wonocolo, Taman, Sidoarjo. Informasi profil sekolah, program, fasilitas, dan prestasi peserta didik.",
  url: resolveSiteUrl(),
  locale: "id-ID",
  address:
    "Jl. Raya St. No.7 No 321, Wonocolo, Kec. Taman, Kabupaten Sidoarjo, Jawa Timur 61257",
  contact: {
    email: null as string | null,
    phone: null as string | null,
    whatsapp: null as string | null,
    instagram: null as string | null,
    youtube: null as string | null,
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
  principal_photo_url: null,
  principal_speech: null,
  vision: null,
  mission: null,
  total_students: siteConfig.stats.totalStudents,
  total_teachers: siteConfig.stats.totalTeachers,
  total_staff: siteConfig.stats.totalStaff,
  social_media: null,
  email: null,
  whatsapp: null,
  phone: null,
  maps_embed_url: null,
  updated_at: "2026-01-01T00:00:00.000Z",
};
