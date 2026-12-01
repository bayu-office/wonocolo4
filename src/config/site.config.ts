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
  npsn: "20501885",
  status: "Negeri",
  accreditation: "A",
  description:
    "Website resmi SD Negeri Wonocolo 4, Taman, Sidoarjo. Informasi profil sekolah, program, fasilitas, dan prestasi peserta didik.",
  url: resolveSiteUrl(),
  locale: "id-ID",
  address:
    "Jl. Stasiun No. 7, Kelurahan Wonocolo, Kecamatan Taman, Kabupaten Sidoarjo, Provinsi Jawa Timur 61257",
  motto: "Kesuksesan Akan Diraih Dengan Terus Belajar dan Berlatih",
  maklumatPelayanan: {
    date: "Sidoarjo, 17 Juli 2026",
    text: "Dengan ini kami menyatakan sanggup menyelenggarakan pelayanan sesuai dengan standar pelayanan yang telah ditetapkan serta berkomitmen memberikan pelayanan yang profesional, cepat, tepat, mudah, transparan, akuntabel, non-diskriminatif, dan berorientasi pada kepuasan masyarakat. Apabila dalam penyelenggaraan pelayanan kami tidak memenuhi standar pelayanan yang telah ditetapkan, kami siap menerima masukan, kritik, saran, dan pengaduan untuk dilakukan perbaikan secara berkelanjutan sesuai dengan ketentuan peraturan perundang-undangan.",
  },
  partners: [
    "Puskesmas Taman",
    "Polsek Taman",
    "Perpustakaan Daerah Kabupaten Sidoarjo",
    "Universitas Negeri Surabaya (UNESA)",
    "Badan Narkotika Nasional (BNN)",
    "Kelurahan Wonocolo",
  ],
  contact: {
    email: "sekolahdasarnegeriwonocolo4@gmail.com" as string | null,
    phone: "(031) 7889563",
    whatsapp: null as string | null,
    instagram: "https://www.instagram.com/sdnwonocolo4?knvt=MWFpYTQwNTRsbGg2bQ==",
    tiktok: "https://www.tiktok.com/@sdnwonocolo4?_r=1&_t=ZS-9BkvFPUs5ye",
    youtube: "https://youtube.com/@sdnwonocolo4947?si=EOc63dzrZtSH_bul",
    facebook: "https://www.facebook.com/sdnwonocoloempat" as string | null,
  },
  stats: {
    totalStudents: 86,
    totalTeachers: 10,
    totalStaff: 2,
    totalClassrooms: 6,
  },
} as const;

export const fallbackProfile: SchoolProfile = {
  id: "00000000-0000-0000-0000-000000000000",
  name: siteConfig.name,
  short_name: siteConfig.shortName,
  address: siteConfig.address,
  principal_name: "Umi Alfiyah, S.Pd., M.Pd.",
  principal_nip: "19840603 201001 2 026",
  principal_photo_url:
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80",
  principal_speech:
    "Sekolah yang baik dimulai dari rasa aman anak saat berangkat pagi dan keterbukaan kami kepada orang tua di rumah.",
  vision:
    "Terwujudnya Peserta Didik yang Beriman dan Bertaqwa kepada Tuhan Yang Maha Esa, Berakhlak Mulia, Berprestasi, Berkebinekaan Global, serta Bergotong Royong.",
  mission: [
    "Mewujudkan peserta didik yang beriman dan bertaqwa kepada Tuhan Yang Maha Esa sesuai yang mereka imani.",
    "Membangun lingkungan sekolah yang membentuk peserta didik memiliki akhlak mulia dan mampu mengamalkan ajaran agama sehingga terbangun pribadi yang berbudi pekerti luhur, dan berakhlak mulia.",
    "Meningkatkan mutu pendidikan menuju peserta didik yang cerdas dan berprestasi.",
    "Membangun karakter peserta didik yang bertoleransi dalam kebhinekaan global, mencintai budaya lokal, dan menjunjung nilai keberagaman.",
    "Mengembangkan empati peserta didik untuk memiliki rasa peduli dengan sesama dan bekerjasama, berkolaborasi serta menjunjung nilai gotong royong.",
  ],
  total_students: siteConfig.stats.totalStudents,
  total_teachers: siteConfig.stats.totalTeachers,
  total_staff: siteConfig.stats.totalStaff,
  social_media: {
    instagram: "https://www.instagram.com/sdnwonocolo4?knvt=MWFpYTQwNTRsbGg2bQ==",
    youtube: "https://youtube.com/@sdnwonocolo4947?si=EOc63dzrZtSH_bul",
    facebook: "https://www.facebook.com/sdnwonocoloempat",
  },
  email: siteConfig.contact.email,
  whatsapp: null,
  phone: siteConfig.contact.phone,
  maps_embed_url: null,
  updated_at: "2026-01-01T00:00:00.000Z",
};
