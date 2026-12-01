-- ============================================================================
-- ARSITEKTUR DATA SD NEGERI WONOCOLO 4
-- - Hardcode (> 1 tahun): Identitas NPSN, alamat, kontak/sosmed inti, Visi/Misi/Motto,
--   Maklumat Pelayanan, Kemitraan tetap, dan Rapor Pendidikan tahunan -> src/config/site.config.ts
-- - Database (< 1 tahun / acak, CRUD via Supabase Dashboard, Frontend SELECT-only):
--   school_profile (pimpinan & statistik), teachers_staff, facilities, programs,
--   achievements, articles, ppid_documents.
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. REVISI RLS & HARDENING (FRONTEND 100% READ-ONLY)
-- ============================================================================
-- Cabut semua policy write untuk role `authenticated` karena tidak ada /admin di frontend.
-- Pengelolaan data dilakukan langsung via Supabase Dashboard / SQL Editor (postgres / service_role).

DROP POLICY IF EXISTS "Allow admin all school_profile" ON public.school_profile;
DROP POLICY IF EXISTS "Allow admin all teachers_staff" ON public.teachers_staff;
DROP POLICY IF EXISTS "Allow admin all facilities" ON public.facilities;
DROP POLICY IF EXISTS "Allow admin all programs" ON public.programs;
DROP POLICY IF EXISTS "Allow admin all achievements" ON public.achievements;
DROP POLICY IF EXISTS "Allow admin all articles" ON public.articles;
DROP POLICY IF EXISTS "Allow admin all ppid_documents" ON public.ppid_documents;

-- Defense-in-depth: cabut hak tulis di level privilege PostgreSQL untuk anon & authenticated
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated;

-- Pastikan RLS aktif di semua tabel
ALTER TABLE public.school_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ppid_documents ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 2. UPDATE DATA AKTUAL: school_profile
-- ============================================================================
INSERT INTO public.school_profile (
  name,
  short_name,
  address,
  principal_name,
  principal_nip,
  vision,
  mission,
  total_students,
  total_teachers,
  total_staff,
  social_media,
  email,
  phone,
  updated_at
)
VALUES (
  'SD NEGERI WONOCOLO 4',
  'SDN WONOCOLO 4',
  'Jl. Stasiun No. 7, Kelurahan Wonocolo, Kecamatan Taman, Kabupaten Sidoarjo, Provinsi Jawa Timur 61257',
  'Umi Alfiyah, S.Pd., M.Pd.',
  '19840603 201001 2 026',
  'Terwujudnya Peserta Didik yang Beriman dan Bertaqwa kepada Tuhan Yang Maha Esa, Berakhlak Mulia, Berprestasi, Berkebinekaan Global, serta Bergotong Royong.',
  ARRAY[
    'Mewujudkan peserta didik yang beriman dan bertaqwa kepada Tuhan Yang Maha Esa sesuai yang mereka imani.',
    'Membangun lingkungan sekolah yang membentuk peserta didik memiliki akhlak mulia dan mampu mengamalkan ajaran agama sehingga terbangun pribadi yang berbudi pekerti luhur, dan berakhlak mulia.',
    'Meningkatkan mutu pendidikan menuju peserta didik yang cerdas dan berprestasi.',
    'Membangun karakter peserta didik yang bertoleransi dalam kebhinekaan global, mencintai budaya lokal, dan menjunjung nilai keberagaman.',
    'Mengembangkan empati peserta didik untuk memiliki rasa peduli dengan sesama dan bekerjasama, berkolaborasi serta menjunjung nilai gotong royong.'
  ],
  86,
  10,
  2,
  jsonb_build_object(
    'instagram', 'https://www.instagram.com/sdnwonocolo4?knvt=MWFpYTQwNTRsbGg2bQ==',
    'tiktok', 'https://www.tiktok.com/@sdnwonocolo4?_r=1&_t=ZS-9BkvFPUs5ye',
    'youtube', 'https://youtube.com/@sdnwonocolo4947?si=EOc63dzrZtSH_bul',
    'facebook', 'https://www.facebook.com/sdnwonocoloempat'
  ),
  'sekolahdasarnegeriwonocolo4@gmail.com',
  '(031) 7889563',
  now()
)
ON CONFLICT (short_name) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  principal_name = EXCLUDED.principal_name,
  principal_nip = EXCLUDED.principal_nip,
  vision = EXCLUDED.vision,
  mission = EXCLUDED.mission,
  total_students = EXCLUDED.total_students,
  total_teachers = EXCLUDED.total_teachers,
  total_staff = EXCLUDED.total_staff,
  social_media = EXCLUDED.social_media,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  updated_at = now();

-- ============================================================================
-- 3. SEED DATA AKTUAL: teachers_staff (Tanpa PII Sensitif)
-- ============================================================================
TRUNCATE TABLE public.teachers_staff;

INSERT INTO public.teachers_staff (
  category, full_name, nip, position, subject, display_order, is_active
) VALUES
  ('kepala_sekolah', 'Umi Alfiyah, S.Pd., M.Pd.', '19840603 201001 2 026', 'Kepala Sekolah', NULL, 1, true),
  ('guru', 'Dheni Oktareni, S.Pd.SD', '19831027 200801 2 005', 'Guru Kelas V (Koordinator Kurikulum)', 'Guru Kelas V', 2, true),
  ('guru', 'Khusnul Khotimah, S.Pd.', '19831119 202321 2 018', 'Guru Kelas I', 'Guru Kelas I', 3, true),
  ('guru', 'Diyah Nur Farida, S.Pd.', '19900414 202321 2 046', 'Guru Kelas II / IV', 'Guru Kelas II / IV', 4, true),
  ('guru', 'Ahbayasab, S.Pd.SD', '19661201 200604 1 011', 'Guru Kelas III', 'Guru Kelas III', 5, true),
  ('guru', 'Titik Mariani, S.Pd.', '19770907 200701 2 011', 'Guru Kelas IV / V', 'Guru Kelas IV / V', 6, true),
  ('guru', 'Dwi Mei Kurniawati, S.Pd.', '19920511 202012 2 022', 'Guru Kelas VI', 'Guru Kelas VI', 7, true),
  ('guru', 'Muhammad Choiri, S.Pd.I', '19840114 202321 1 006', 'Guru Pendidikan Agama Islam (PAI)', 'PAI', 8, true),
  ('guru', 'David Tri Sutrisno, S.Or.', '19891104 202321 1 011', 'Guru PJOK', 'PJOK', 9, true),
  ('guru', 'Ayu Anggun Astiti, S.Pd.I', NULL, 'Guru Bahasa Inggris', 'Bahasa Inggris', 10, true),
  ('staff', 'Mohammad Arif Agus Sugiono, S.E.', '19970811 202521 1 116', 'Tata Usaha & Guru TIK', 'TIK & Administrasi', 11, true),
  ('staff', 'Choirul Anam', '19741112 200902 1 003', 'Penjaga Sekolah', NULL, 12, true);

-- ============================================================================
-- 4. SEED / UPSERT DATA AKTUAL: programs
-- ============================================================================
INSERT INTO public.programs (
  title, slug, type, summary, content, schedule, is_featured
) VALUES
  (
    'Kurikulum Merdeka (Fase A, B, C)',
    'kurikulum-merdeka',
    'akademik',
    'Implementasi Kurikulum Merdeka dengan mata pelajaran inti serta muatan lokal Bahasa Jawa, BTQ, dan TIK.',
    'Pembelajaran berbasis fase (Fase A: Kelas 1-2, Fase B: Kelas 3-4, Fase C: Kelas 5-6) mencakup PAI & Budi Pekerti, Pendidikan Pancasila, Bahasa Indonesia, Matematika, IPAS (Kelas 3-6), PJOK, Seni Rupa, Bahasa Inggris, serta Muatan Lokal Bahasa Jawa, Baca Tulis Al-Qur''an (BTQ), dan TIK.',
    'Senin - Jumat (Jam Pelajaran Reguler)',
    true
  ),
  (
    'Gerakan Literasi Sekolah (GLS)',
    'gerakan-literasi-sekolah',
    'akademik',
    'Pembiasaan 15 menit membaca sebelum pelajaran, kunjungan perpustakaan terotomasi, dan antologi puisi siswa.',
    'Program penguatan budaya baca melalui pembiasaan 15 menit membaca buku non-pelajaran setiap pagi, jadwal kunjungan wajib ke perpustakaan sekolah dengan sistem otomatisasi, serta penerbitan karya antologi puisi siswa.',
    'Setiap Hari (15 Menit Sebelum KBM)',
    true
  ),
  (
    'Program Pendidikan Inklusif',
    'pendidikan-inklusif',
    'akademik',
    'Layanan belajar ramah anak, non-diskriminatif, dan anti-bullying untuk seluruh peserta didik.',
    'Komitmen sekolah menyediakan lingkungan belajar yang aman, ramah anak, non-diskriminatif, serta memberikan pendampingan adaptif bagi peserta didik reguler maupun berkebutuhan khusus.',
    'Terintegrasi dalam KBM Harian',
    false
  ),
  (
    'Projek Penguatan Profil Pelajar Pancasila (P5)',
    'projek-p5',
    'akademik',
    'Pembelajaran berbasis proyek bertema teknologi digital (Canva & Scratch) dan penguatan karakter.',
    'Pelaksanaan P5 dengan tema Berekayasa dan Berteknologi untuk Membangun NKRI (termasuk modul literasi digital Kreativitas di Ujung Jari menggunakan Canva dan Scratch) serta tema Bangunlah Jiwa dan Raganya.',
    'Terjadwal per Semester',
    true
  ),
  (
    'Pembiasaan Karakter Harian & Mingguan',
    'pembiasaan-karakter',
    'akademik',
    'Pembentukan akhlak melalui doa bersama, Sholat Dhuha & Dhuhur berjamaah, Jumat Religi, dan Senam Pagi.',
    'Kegiatan rutin pembentukan karakter religius, disiplin, dan gotong royong meliputi doa bersama, menyanyikan lagu Indonesia Raya, Sholat Dhuha & Dhuhur berjamaah, Jumat Religi (Istighosah & Surat Yasin), Jumat Berbagi, Jumat Bersih, dan Senam Pagi.',
    'Harian & Setiap Hari Jumat',
    false
  ),
  (
    'Pramuka',
    'ekstrakurikuler-pramuka',
    'non_akademik',
    'Pembinaan kemandirian, kedisiplinan, dan kepanduan bagi siswa Kelas 1 hingga Kelas 6.',
    'Kegiatan kepramukaan rutin untuk melatih kemandirian, kerja sama tim, dan kepemimpinan siswa. Kelas 1-2 dibina oleh Guru Kelas, sedangkan Kelas 3-6 dibina oleh Kak Dista.',
    'Sabtu, 10.15 - 11.00 (Kls 1-2) & 11.15 - 12.30 WIB (Kls 3-6)',
    true
  ),
  (
    'Seni Tari (Program Prioritas)',
    'ekstrakurikuler-seni-tari',
    'non_akademik',
    'Pengembangan bakat seni tari tradisional dan kreasi untuk siswa Kelas 1-6 bersama Ibu Julia.',
    'Program prioritas sekolah dalam pelestarian budaya lokal melalui latihan tari daerah dan kreasi untuk persiapan pentas seni serta lomba tingkat kecamatan hingga kabupaten.',
    'Sabtu, 09.00 - 10.15 WIB',
    true
  ),
  (
    'Al-Banjari',
    'ekstrakurikuler-al-banjari',
    'non_akademik',
    'Latihan seni musik Islami dan hadrah Al-Banjari untuk Kelas 1-6 bersama Pak Choiri.',
    'Ekstrakurikuler seni musik Islami untuk melatih kekompakan, olah vokal sholawat, dan keterampilan memainkan alat musik rebana.',
    'Sabtu, 09.00 - 10.15 WIB',
    false
  ),
  (
    'Pencak Silat',
    'ekstrakurikuler-pencak-silat',
    'non_akademik',
    'Pembinaan bela diri tradisional, kebugaran fisik, dan sportivitas untuk Kelas 1-6 bersama Pak Arif W.',
    'Latihan seni bela diri Pencak Silat yang berfokus pada ketangkasan fisik, kedisiplinan diri, dan persiapan kejuaraan pelajar.',
    'Sabtu, 10.15 - 11.30 WIB',
    false
  ),
  (
    'Melukis & Menggambar',
    'ekstrakurikuler-melukis',
    'non_akademik',
    'Wadah ekspresi kreativitas seni rupa untuk siswa Kelas 1-6 bersama Bu Dheni.',
    'Program pengembangan minat bakat seni rupa, teknik pewarnaan, dan komposisi gambar untuk mengasah imajinasi siswa serta persiapan lomba seni.',
    'Sabtu, 10.15 - 11.30 WIB',
    false
  ),
  (
    'Ekstrakurikuler Wajib Bahasa Inggris & TIK',
    'ekstrakurikuler-wajib-inggris-tik',
    'non_akademik',
    'Penguatan literasi bahasa asing (Kelas 1-2) dan keterampilan komputer dasar (Kelas 4-6).',
    'Program wajib sekolah untuk membekali siswa kelas awal dengan pengenalan Bahasa Inggris serta melatih siswa kelas atas dalam pengoperasian komputer dan literasi digital dasar.',
    'Sesuai Jadwal Mingguan Sekolah',
    false
  )
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  type = EXCLUDED.type,
  summary = EXCLUDED.summary,
  content = EXCLUDED.content,
  schedule = EXCLUDED.schedule,
  is_featured = EXCLUDED.is_featured,
  updated_at = now();

-- ============================================================================
-- 5. UPGRADE KOLOM TIERING & SEED ARTIKEL AWAL (articles)
-- ============================================================================
ALTER TABLE public.articles
  ADD COLUMN IF NOT EXISTS editorial_level text NOT NULL DEFAULT 'normal'
  CHECK (editorial_level IN ('primary', 'hot', 'highlight', 'normal'));

INSERT INTO public.articles (
  title, slug, category, editorial_level, excerpt, content, cover_image_url, author_name, status, published_at
) VALUES
  (
    'Penguatan Literasi dan Numerasi Melalui Pembiasaan 15 Menit Membaca',
    'penguatan-literasi-numerasi-pembiasaan-membaca',
    'berita',
    'primary',
    'SD Negeri Wonocolo 4 konsisten menjalankan Gerakan Literasi Sekolah sebelum jam pelajaran dimulai untuk menjaga capaian Rapor Pendidikan 92,31%.',
    'Setiap pagi sebelum kegiatan belajar mengajar dimulai, seluruh peserta didik kelas 1 hingga kelas 6 mengikuti pembiasaan membaca buku non-pelajaran selama 15 menit di kelas maupun di pojok baca perpustakaan sekolah.

Program Gerakan Literasi Sekolah (GLS) ini menjadi salah satu penopang utama capaian Kemampuan Literasi dan Numerasi SD Negeri Wonocolo 4 yang berada pada angka 92,31% dalam Rapor Pendidikan 2024.

Selain pembiasaan membaca harian, siswa juga dijadwalkan berkunjung ke perpustakaan sekolah yang telah menggunakan sistem otomatisasi serta didorong menuangkan karya tulis ke dalam antologi puisi siswa.',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&q=80',
    'Humas SD Negeri Wonocolo 4',
    'published',
    now() - interval '2 days'
  ),
  (
    'Jadwal Ekstrakurikuler Pilihan & Wajib Tahun Ajaran Berjalan',
    'jadwal-ekstrakurikuler-pilihan-dan-wajib',
    'pengumuman',
    'highlight',
    'Informasi resmi jadwal latihan Seni Tari, Al-Banjari, Pencak Silat, Melukis, serta Pramuka setiap hari Sabtu bagi orang tua dan siswa.',
    'Diberitahukan kepada seluruh orang tua/wali murid SD Negeri Wonocolo 4 bahwa kegiatan ekstrakurikuler pilihan dilaksanakan rutin setiap hari Sabtu di lingkungan sekolah.

Pada sesi pagi pukul 09.00 - 10.15 WIB berlangsung latihan Seni Tari (Program Prioritas) bersama Ibu Julia dan Al-Banjari bersama Pak Choiri. Dilanjutkan pukul 10.15 - 11.30 WIB untuk Pencak Silat bersama Pak Arif W serta Melukis & Menggambar bersama Bu Dheni.

Sementara itu, kegiatan Pramuka dilaksanakan pukul 10.15 - 11.00 WIB untuk Kelas 1-2 dan pukul 11.15 - 12.30 WIB untuk Kelas 3-6 bersama Kak Dista. Sekolah juga menyelenggarakan ekstrakurikuler wajib Bahasa Inggris untuk Kelas 1-2 serta TIK untuk Kelas 4-6.',
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200&q=80',
    'Koordinator Kurikulum',
    'published',
    now() - interval '5 days'
  ),
  (
    'Jumat Religi, Jumat Berbagi, dan Senam Pagi: Membangun Karakter Siswa',
    'jumat-religi-berbagi-dan-senam-pagi',
    'kegiatan',
    'hot',
    'Rangkaian pembiasaan pagi hari Jumat di SD Negeri Wonocolo 4 untuk menumbuhkan akhlak mulia, empati sosial, dan kebugaran jasmani.',
    'Pendidikan di SD Negeri Wonocolo 4 tidak hanya berfokus pada capaian akademik di dalam kelas, tetapi juga pembentukan karakter peserta didik melalui pembiasaan positif setiap pekan.

Setiap hari Jumat secara bergantian, siswa mengikuti kegiatan Jumat Religi (Istighosah dan pembacaan Surat Yasin), Jumat Berbagi untuk melatih kepedulian terhadap sesama, Jumat Bersih untuk menjaga keasrian taman dan green house sekolah, serta Senam Pagi bersama di lapangan sekolah.

Kegiatan ini sejalan dengan visi sekolah dalam mewujudkan peserta didik yang beriman, berakhlak mulia, berkebinekaan global, dan menjunjung tinggi nilai gotong royong.',
    'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=1200&q=80',
    'Humas SD Negeri Wonocolo 4',
    'published',
    now() - interval '9 days'
  )
ON CONFLICT (slug) DO NOTHING;

COMMIT;
