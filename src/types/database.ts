export type EmployeeCategory = "kepala_sekolah" | "guru" | "staff";
export type TeacherCategory = EmployeeCategory;
export type FacilityCategory = "umum" | "kelas";
export type ProgramType = "akademik" | "non_akademik";
export type AchievementCategory = "akademik" | "non_akademik";
export type AchievementLevel =
  | "kecamatan"
  | "kabupaten"
  | "provinsi"
  | "nasional"
  | "internasional";
export type ArticleStatus = "draft" | "published";
export type ArticleCategory = "berita" | "pengumuman" | "kegiatan";
export type ArticleEditorialLevel = "primary" | "hot" | "highlight" | "normal";
export type PpidCategory =
  | "informasi_berkala"
  | "informasi_serta_merta"
  | "informasi_setiap_saat";
export type GalleryMediaType = "foto" | "video";

export type SchoolProfile = {
  id: string;
  name: string;
  short_name: string;
  address: string;
  principal_name: string;
  principal_nip: string | null;
  principal_photo_url: string | null;
  principal_speech: string | null;
  vision: string | null;
  mission: string[] | null;
  total_students: number;
  total_teachers: number;
  total_staff: number;
  social_media: {
    instagram?: string;
    youtube?: string;
    facebook?: string;
  } | null;
  email: string | null;
  whatsapp: string | null;
  phone: string | null;
  maps_embed_url: string | null;
  updated_at: string;
};

export type SchoolProfileInsert = {
  id?: string;
  name?: string;
  short_name?: string;
  address: string;
  principal_name: string;
  principal_nip?: string | null;
  principal_photo_url?: string | null;
  principal_speech?: string | null;
  vision?: string | null;
  mission?: string[] | null;
  total_students?: number;
  total_teachers?: number;
  total_staff?: number;
  social_media?: SchoolProfile["social_media"];
  email?: string | null;
  whatsapp?: string | null;
  phone?: string | null;
  maps_embed_url?: string | null;
  updated_at?: string;
};

export type TeacherStaff = {
  id: string;
  category: EmployeeCategory;
  full_name: string;
  nip: string | null;
  position: string;
  subject: string | null;
  photo_url: string | null;
  bio: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type TeacherStaffInsert = {
  id?: string;
  category?: EmployeeCategory;
  full_name: string;
  nip?: string | null;
  position: string;
  subject?: string | null;
  photo_url?: string | null;
  bio?: string | null;
  display_order?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type Facility = {
  id: string;
  name: string;
  category: FacilityCategory;
  description: string | null;
  quantity: number;
  photo_url: string | null;
  icon_name: string | null;
  is_highlighted: boolean;
  display_order: number;
  created_at: string;
};

export type FacilityInsert = {
  id?: string;
  name: string;
  category?: FacilityCategory;
  description?: string | null;
  quantity?: number;
  photo_url?: string | null;
  icon_name?: string | null;
  is_highlighted?: boolean;
  display_order?: number;
  created_at?: string;
};

export type Program = {
  id: string;
  title: string;
  slug: string;
  type: ProgramType;
  summary: string;
  content: string;
  schedule: string | null;
  photo_url: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
};

export type ProgramInsert = {
  id?: string;
  title: string;
  slug: string;
  type: ProgramType;
  summary: string;
  content: string;
  schedule?: string | null;
  photo_url?: string | null;
  is_featured?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type Achievement = {
  id: string;
  title: string;
  recipient_name: string;
  category: AchievementCategory;
  rank: string;
  level: AchievementLevel;
  year: number;
  description: string | null;
  photo_url: string | null;
  is_featured: boolean;
  created_at: string;
};

export type AchievementInsert = {
  id?: string;
  title: string;
  recipient_name: string;
  category: AchievementCategory;
  rank: string;
  level?: AchievementLevel;
  year: number;
  description?: string | null;
  photo_url?: string | null;
  is_featured?: boolean;
  created_at?: string;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  category: ArticleCategory;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  author_name: string;
  status: ArticleStatus;
  editorial_level?: ArticleEditorialLevel;
  published_at: string;
  created_at: string;
  updated_at: string;
};

export type ArticleInsert = {
  id?: string;
  title: string;
  slug: string;
  category?: ArticleCategory;
  excerpt: string;
  content: string;
  cover_image_url?: string | null;
  author_name?: string;
  status?: ArticleStatus;
  editorial_level?: ArticleEditorialLevel;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
};

export type PpidDocument = {
  id: string;
  title: string;
  document_number: string | null;
  category: PpidCategory;
  file_url: string;
  file_size: string | null;
  published_year: number;
  created_at: string;
};

export type PpidDocumentInsert = {
  id?: string;
  title: string;
  document_number?: string | null;
  category?: PpidCategory;
  file_url: string;
  file_size?: string | null;
  published_year: number;
  created_at?: string;
};

export type GalleryItem = {
  id: string;
  title: string;
  caption: string | null;
  media_type: GalleryMediaType;
  media_url: string;
  thumbnail_url: string | null;
  category: string | null;
  is_featured: boolean;
  display_order: number;
  created_at: string;
};

export type GalleryItemInsert = {
  id?: string;
  title: string;
  caption?: string | null;
  media_type?: GalleryMediaType;
  media_url: string;
  thumbnail_url?: string | null;
  category?: string | null;
  is_featured?: boolean;
  display_order?: number;
  created_at?: string;
};

export type Database = {
  public: {
    Tables: {
      school_profile: {
        Row: SchoolProfile;
        Insert: SchoolProfileInsert;
        Update: Partial<SchoolProfile>;
        Relationships: [];
      };
      teachers_staff: {
        Row: TeacherStaff;
        Insert: TeacherStaffInsert;
        Update: Partial<TeacherStaff>;
        Relationships: [];
      };
      facilities: {
        Row: Facility;
        Insert: FacilityInsert;
        Update: Partial<Facility>;
        Relationships: [];
      };
      programs: {
        Row: Program;
        Insert: ProgramInsert;
        Update: Partial<Program>;
        Relationships: [];
      };
      achievements: {
        Row: Achievement;
        Insert: AchievementInsert;
        Update: Partial<Achievement>;
        Relationships: [];
      };
      articles: {
        Row: Article;
        Insert: ArticleInsert;
        Update: Partial<Article>;
        Relationships: [];
      };
      ppid_documents: {
        Row: PpidDocument;
        Insert: PpidDocumentInsert;
        Update: Partial<PpidDocument>;
        Relationships: [];
      };
      gallery_items: {
        Row: GalleryItem;
        Insert: GalleryItemInsert;
        Update: Partial<GalleryItem>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      employee_category: EmployeeCategory;
      facility_category: FacilityCategory;
      program_type: ProgramType;
      achievement_category: AchievementCategory;
      achievement_level: AchievementLevel;
      article_status: ArticleStatus;
      article_category: ArticleCategory;
      ppid_category: PpidCategory;
      gallery_media_type: GalleryMediaType;
    };
    CompositeTypes: Record<string, never>;
  };
};
