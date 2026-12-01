-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.school_profile (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  name text NOT NULL DEFAULT 'SD NEGERI WONOCOLO 4'::text,
  short_name text NOT NULL DEFAULT 'SDN WONOCOLO 4'::text UNIQUE,
  address text NOT NULL,
  principal_name text NOT NULL,
  principal_nip text,
  principal_photo_url text,
  principal_speech text,
  vision text,
  mission ARRAY,
  total_students integer DEFAULT 86,
  total_teachers integer DEFAULT 10,
  total_staff integer DEFAULT 2,
  social_media jsonb DEFAULT '{"youtube": "", "facebook": "", "instagram": ""}'::jsonb,
  email text,
  whatsapp text,
  phone text,
  maps_embed_url text,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT school_profile_pkey PRIMARY KEY (id)
);
CREATE TABLE public.teachers_staff (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  category USER-DEFINED NOT NULL DEFAULT 'guru'::employee_category,
  full_name text NOT NULL,
  nip text,
  position text NOT NULL,
  subject text,
  photo_url text,
  bio text,
  display_order integer DEFAULT 999,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT teachers_staff_pkey PRIMARY KEY (id)
);
CREATE TABLE public.facilities (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  name text NOT NULL UNIQUE,
  category USER-DEFINED NOT NULL DEFAULT 'umum'::facility_category,
  description text,
  quantity integer DEFAULT 1,
  photo_url text,
  icon_name text,
  is_highlighted boolean DEFAULT false,
  display_order integer DEFAULT 999,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT facilities_pkey PRIMARY KEY (id)
);
CREATE TABLE public.programs (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  type USER-DEFINED NOT NULL,
  summary text NOT NULL,
  content text NOT NULL,
  schedule text,
  photo_url text,
  is_featured boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT programs_pkey PRIMARY KEY (id)
);
CREATE TABLE public.achievements (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  recipient_name text NOT NULL,
  category USER-DEFINED NOT NULL,
  rank text NOT NULL,
  level USER-DEFINED NOT NULL DEFAULT 'kabupaten'::achievement_level,
  year integer NOT NULL,
  description text,
  photo_url text,
  is_featured boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT achievements_pkey PRIMARY KEY (id)
);
CREATE TABLE public.articles (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  category USER-DEFINED NOT NULL DEFAULT 'berita'::article_category,
  excerpt text NOT NULL,
  content text NOT NULL,
  cover_image_url text,
  author_name text DEFAULT 'Humas SD Negeri Wonocolo 4'::text,
  status USER-DEFINED DEFAULT 'published'::article_status,
  published_at timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT articles_pkey PRIMARY KEY (id)
);
CREATE TABLE public.ppid_documents (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  document_number text,
  category USER-DEFINED NOT NULL DEFAULT 'informasi_berkala'::ppid_category,
  file_url text NOT NULL,
  file_size text,
  published_year integer NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT ppid_documents_pkey PRIMARY KEY (id)
);