-- ==============================================================================
-- DATABASE SCHEMA: SD NEGERI WONOCOLO 4
-- Stack: Supabase (PostgreSQL 15) + Next.js App Router
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. PROFIL SEKOLAH & KONTAK (Single row config)
-- ------------------------------------------------------------------------------
create table if not exists public.school_profile (
    id uuid primary key default uuid_generate_v4(),
    name text not null default 'SD NEGERI WONOCOLO 4',
    short_name text not null default 'SDN WONOCOLO 4',
    address text not null,
    principal_name text not null,
    principal_nip text,
    principal_photo_url text,
    principal_speech text,
    vision text,
    mission text[],
    total_students integer default 180,
    total_teachers integer default 47,
    total_staff integer default 4,
    social_media jsonb default '{"instagram": "", "youtube": "", "facebook": ""}'::jsonb,
    email text,
    whatsapp text,
    phone text,
    maps_embed_url text,
    updated_at timestamp with time zone default now(),
    constraint school_profile_short_name_unique unique (short_name)
);

-- ------------------------------------------------------------------------------
-- 2. TENAGA PENDIDIK & KEPENDIDIKAN (47 Guru + 4 Staff)
-- ------------------------------------------------------------------------------
do $$ begin
    create type employee_category as enum ('kepala_sekolah', 'guru', 'staff');
exception
    when duplicate_object then null;
end $$;

create table if not exists public.teachers_staff (
    id uuid primary key default uuid_generate_v4(),
    category employee_category not null default 'guru',
    full_name text not null,
    nip text,
    position text not null,
    subject text,
    photo_url text,
    bio text,
    display_order integer default 999,
    is_active boolean default true,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create index if not exists idx_teachers_staff_category on public.teachers_staff(category);
create index if not exists idx_teachers_staff_order on public.teachers_staff(display_order);

-- ------------------------------------------------------------------------------
-- 3. FASILITAS SEKOLAH
-- ------------------------------------------------------------------------------
do $$ begin
    create type facility_category as enum ('umum', 'kelas');
exception
    when duplicate_object then null;
end $$;

create table if not exists public.facilities (
    id uuid primary key default uuid_generate_v4(),
    name text not null,
    category facility_category not null default 'umum',
    description text,
    quantity integer default 1,
    photo_url text,
    icon_name text,
    is_highlighted boolean default false,
    display_order integer default 999,
    created_at timestamp with time zone default now(),
    constraint facilities_name_unique unique (name)
);

create index if not exists idx_facilities_category on public.facilities(category);

-- ------------------------------------------------------------------------------
-- 4. PROGRAM AKADEMIK & NON-AKADEMIK
-- ------------------------------------------------------------------------------
do $$ begin
    create type program_type as enum ('akademik', 'non_akademik');
exception
    when duplicate_object then null;
end $$;

create table if not exists public.programs (
    id uuid primary key default uuid_generate_v4(),
    title text not null,
    slug text not null unique,
    type program_type not null,
    summary text not null,
    content text not null,
    schedule text,
    photo_url text,
    is_featured boolean default false,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create index if not exists idx_programs_slug on public.programs(slug);
create index if not exists idx_programs_type on public.programs(type);

-- ------------------------------------------------------------------------------
-- 5. PRESTASI (Siswa & Sekolah)
-- ------------------------------------------------------------------------------
do $$ begin
    create type achievement_category as enum ('akademik', 'non_akademik');
exception
    when duplicate_object then null;
end $$;

do $$ begin
    create type achievement_level as enum ('kecamatan', 'kabupaten', 'provinsi', 'nasional', 'internasional');
exception
    when duplicate_object then null;
end $$;

create table if not exists public.achievements (
    id uuid primary key default uuid_generate_v4(),
    title text not null,
    recipient_name text not null,
    category achievement_category not null,
    rank text not null,
    level achievement_level not null default 'kabupaten',
    year integer not null,
    description text,
    photo_url text,
    is_featured boolean default false,
    created_at timestamp with time zone default now()
);

create index if not exists idx_achievements_year on public.achievements(year desc);
create index if not exists idx_achievements_category on public.achievements(category);

-- ------------------------------------------------------------------------------
-- 6. BERITA & PENGUMUMAN
-- ------------------------------------------------------------------------------
do $$ begin
    create type article_status as enum ('draft', 'published');
exception
    when duplicate_object then null;
end $$;

do $$ begin
    create type article_category as enum ('berita', 'pengumuman', 'kegiatan');
exception
    when duplicate_object then null;
end $$;

create table if not exists public.articles (
    id uuid primary key default uuid_generate_v4(),
    title text not null,
    slug text not null unique,
    category article_category not null default 'berita',
    excerpt text not null,
    content text not null,
    cover_image_url text,
    author_name text default 'Humas SD Negeri Wonocolo 4',
    status article_status default 'published',
    published_at timestamp with time zone default now(),
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create index if not exists idx_articles_slug on public.articles(slug);

-- ------------------------------------------------------------------------------
-- 7. LAYANAN INFORMASI PUBLIK (PPID)
-- ------------------------------------------------------------------------------
do $$ begin
    create type ppid_category as enum ('informasi_berkala', 'informasi_serta_merta', 'informasi_setiap_saat');
exception
    when duplicate_object then null;
end $$;

create table if not exists public.ppid_documents (
    id uuid primary key default uuid_generate_v4(),
    title text not null,
    document_number text,
    category ppid_category not null default 'informasi_berkala',
    file_url text not null,
    file_size text,
    published_year integer not null,
    created_at timestamp with time zone default now()
);

create index if not exists idx_ppid_category on public.ppid_documents(category);

-- ------------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
alter table public.school_profile enable row level security;
alter table public.teachers_staff enable row level security;
alter table public.facilities enable row level security;
alter table public.programs enable row level security;
alter table public.achievements enable row level security;
alter table public.articles enable row level security;
alter table public.ppid_documents enable row level security;

-- Public Read-Only Policies (Website Frontend)
drop policy if exists "Allow public read school_profile" on public.school_profile;
create policy "Allow public read school_profile" on public.school_profile for select using (true);

drop policy if exists "Allow public read teachers_staff" on public.teachers_staff;
create policy "Allow public read teachers_staff" on public.teachers_staff for select using (is_active = true);

drop policy if exists "Allow public read facilities" on public.facilities;
create policy "Allow public read facilities" on public.facilities for select using (true);

drop policy if exists "Allow public read programs" on public.programs;
create policy "Allow public read programs" on public.programs for select using (true);

drop policy if exists "Allow public read achievements" on public.achievements;
create policy "Allow public read achievements" on public.achievements for select using (true);

drop policy if exists "Allow public read articles" on public.articles;
create policy "Allow public read articles" on public.articles for select using (status = 'published');

drop policy if exists "Allow public read ppid_documents" on public.ppid_documents;
create policy "Allow public read ppid_documents" on public.ppid_documents for select using (true);

-- Authenticated Users (Admin / CMS) Full Access
drop policy if exists "Allow admin all school_profile" on public.school_profile;
create policy "Allow admin all school_profile" on public.school_profile for all to authenticated using (true);

drop policy if exists "Allow admin all teachers_staff" on public.teachers_staff;
create policy "Allow admin all teachers_staff" on public.teachers_staff for all to authenticated using (true);

drop policy if exists "Allow admin all facilities" on public.facilities;
create policy "Allow admin all facilities" on public.facilities for all to authenticated using (true);

drop policy if exists "Allow admin all programs" on public.programs;
create policy "Allow admin all programs" on public.programs for all to authenticated using (true);

drop policy if exists "Allow admin all achievements" on public.achievements;
create policy "Allow admin all achievements" on public.achievements for all to authenticated using (true);

drop policy if exists "Allow admin all articles" on public.articles;
create policy "Allow admin all articles" on public.articles for all to authenticated using (true);

drop policy if exists "Allow admin all ppid_documents" on public.ppid_documents;
create policy "Allow admin all ppid_documents" on public.ppid_documents for all to authenticated using (true);

-- ------------------------------------------------------------------------------
-- 9. INITIAL DATA SEEDING (Berdasarkan informasi-sekolah.md)
-- ------------------------------------------------------------------------------
insert into public.school_profile (
    name,
    short_name,
    address,
    principal_name,
    total_teachers,
    total_staff,
    total_students
) values (
    'SD NEGERI WONOCOLO 4',
    'SDN WONOCOLO 4',
    'Jl. Raya St. No.7 No 321, Wonocolo, Kec. Taman, Kabupaten Sidoarjo, Jawa Timur 61257',
    'Dheni Oktareni, S.Pd.SD',
    47,
    4,
    180
) on conflict do nothing;

insert into public.facilities (name, category, quantity, is_highlighted) values
('Lapangan Upacara', 'umum', 1, true),
('Lapangan Sepak Bola', 'umum', 1, true),
('Lapangan Voli', 'umum', 1, true),
('Ruang Kelas', 'umum', 6, true),
('Ruang Komputer', 'umum', 1, true),
('Ruang Guru', 'umum', 1, true),
('Kamar Mandi Siswa', 'umum', 4, false),
('Kamar Mandi Guru & Staff', 'umum', 2, false),
('Proyektor dan Screen Projection', 'kelas', 6, false),
('Kipas Angin (2 unit/kelas)', 'kelas', 12, false),
('Papan Tulis & Kelengkapan KBM', 'kelas', 6, false),
('Mading Kelas', 'kelas', 6, false),
('Meja & Kursi Guru', 'kelas', 6, false),
('Meja & Kursi Siswa', 'kelas', 180, false)
on conflict do nothing;

-- ------------------------------------------------------------------------------
-- 10. GALERI FOTO & VIDEO (Foto via Supabase Storage bucket, Video via YouTube)
-- ------------------------------------------------------------------------------
do $$ begin
  create type gallery_media_type as enum ('foto', 'video');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.gallery_items (
    id uuid primary key default uuid_generate_v4(),
    title text not null,
    caption text,
    media_type gallery_media_type not null default 'foto',
    media_url text not null,
    thumbnail_url text,
    category text default 'Kegiatan',
    is_featured boolean default false,
    display_order integer default 0,
    created_at timestamp with time zone default now()
);

alter table public.gallery_items enable row level security;

drop policy if exists "Allow public read gallery_items" on public.gallery_items;
create policy "Allow public read gallery_items" on public.gallery_items for select using (true);

drop policy if exists "Allow admin all gallery_items" on public.gallery_items;
create policy "Allow admin all gallery_items" on public.gallery_items for all to authenticated using (true);

-- Supabase Storage Bucket: gallery (public read, authenticated upload/delete)
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do nothing;

drop policy if exists "Public read gallery bucket" on storage.objects;
create policy "Public read gallery bucket"
on storage.objects for select
using (bucket_id = 'gallery');

drop policy if exists "Authenticated upload gallery bucket" on storage.objects;
create policy "Authenticated upload gallery bucket"
on storage.objects for insert to authenticated
with check (bucket_id = 'gallery');

drop policy if exists "Authenticated delete gallery bucket" on storage.objects;
create policy "Authenticated delete gallery bucket"
on storage.objects for delete to authenticated
using (bucket_id = 'gallery');
