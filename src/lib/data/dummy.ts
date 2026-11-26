import type {
  Achievement,
  Article,
  Facility,
  Program,
  TeacherStaff,
} from "@/types/database";

export const dummyFacilities: Facility[] = [
  { id: "f1", name: "Lapangan Upacara", category: "umum", description: null, quantity: 1, photo_url: null, icon_name: "flag", is_highlighted: true, display_order: 1, created_at: "" },
  { id: "f2", name: "Lapangan Sepak Bola", category: "umum", description: null, quantity: 1, photo_url: null, icon_name: "goal", is_highlighted: true, display_order: 2, created_at: "" },
  { id: "f3", name: "Lapangan Voli", category: "umum", description: null, quantity: 1, photo_url: null, icon_name: "volleyball", is_highlighted: true, display_order: 3, created_at: "" },
  { id: "f4", name: "Ruang Kelas", category: "umum", description: null, quantity: 6, photo_url: null, icon_name: "door-open", is_highlighted: true, display_order: 4, created_at: "" },
  { id: "f5", name: "Ruang Komputer", category: "umum", description: null, quantity: 1, photo_url: null, icon_name: "monitor", is_highlighted: true, display_order: 5, created_at: "" },
  { id: "f6", name: "Ruang Guru", category: "umum", description: null, quantity: 1, photo_url: null, icon_name: "users", is_highlighted: true, display_order: 6, created_at: "" },
  { id: "f7", name: "Kamar Mandi Siswa", category: "umum", description: null, quantity: 4, photo_url: null, icon_name: "boxes", is_highlighted: false, display_order: 7, created_at: "" },
  { id: "f8", name: "Kamar Mandi Guru & Staff", category: "umum", description: null, quantity: 2, photo_url: null, icon_name: "boxes", is_highlighted: false, display_order: 8, created_at: "" },
  { id: "f9", name: "Proyektor dan Screen Projection", category: "kelas", description: null, quantity: 6, photo_url: null, icon_name: "monitor", is_highlighted: false, display_order: 9, created_at: "" },
  { id: "f10", name: "Kipas Angin (2 unit/kelas)", category: "kelas", description: null, quantity: 12, photo_url: null, icon_name: "boxes", is_highlighted: false, display_order: 10, created_at: "" },
  { id: "f11", name: "Meja & Kursi Guru", category: "kelas", description: null, quantity: 6, photo_url: null, icon_name: "boxes", is_highlighted: false, display_order: 11, created_at: "" },
  { id: "f12", name: "Meja & Kursi Siswa", category: "kelas", description: null, quantity: 180, photo_url: null, icon_name: "boxes", is_highlighted: false, display_order: 12, created_at: "" },
  { id: "f13", name: "Mading Kelas", category: "kelas", description: null, quantity: 6, photo_url: null, icon_name: "boxes", is_highlighted: false, display_order: 13, created_at: "" },
  { id: "f14", name: "Papan Tulis & Kelengkapan KBM", category: "kelas", description: null, quantity: 6, photo_url: null, icon_name: "boxes", is_highlighted: false, display_order: 14, created_at: "" },
];

export const dummyPrograms: Program[] = [];

export const dummyAchievements: Achievement[] = [];

export const dummyArticles: Article[] = [];

export const dummyTeachers: TeacherStaff[] = [];
