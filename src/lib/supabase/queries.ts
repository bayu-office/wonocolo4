import { cache } from "react";
import type {
  Achievement,
  AchievementCategory,
  Article,
  ArticleCategory,
  Facility,
  FacilityCategory,
  GalleryItem,
  GalleryMediaType,
  PpidCategory,
  PpidDocument,
  Program,
  ProgramType,
  SchoolProfile,
  TeacherCategory,
  TeacherStaff,
} from "@/types/database";
import { fallbackProfile } from "@/config/site.config";
import { createPublicClient } from "./server";

export const getSchoolProfile = cache(async (): Promise<SchoolProfile> => {
  const supabase = createPublicClient();
  if (!supabase) return fallbackProfile;

  try {
    const { data, error } = await supabase
      .from("school_profile")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return fallbackProfile;

    // Hardcoded (>1 tahun): identitas, alamat, visi-misi, kontak & sosmed inti dari site.config.ts.
    // Dinamis (<1 tahun / acak): pimpinan, sambutan, foto, dan statistik siswa/guru/staff dari Supabase.
    return {
      ...fallbackProfile,
      id: data.id,
      principal_name: data.principal_name || fallbackProfile.principal_name,
      principal_nip: data.principal_nip ?? fallbackProfile.principal_nip,
      principal_photo_url:
        data.principal_photo_url ?? fallbackProfile.principal_photo_url,
      principal_speech:
        data.principal_speech ?? fallbackProfile.principal_speech,
      total_students: data.total_students ?? fallbackProfile.total_students,
      total_teachers: data.total_teachers ?? fallbackProfile.total_teachers,
      total_staff: data.total_staff ?? fallbackProfile.total_staff,
      whatsapp: data.whatsapp ?? fallbackProfile.whatsapp,
      maps_embed_url: data.maps_embed_url ?? fallbackProfile.maps_embed_url,
      updated_at: data.updated_at || fallbackProfile.updated_at,
    };
  } catch {
    return fallbackProfile;
  }
});

export const getTeachers = cache(
  async (options?: {
    category?: TeacherCategory;
    limit?: number;
  }): Promise<TeacherStaff[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    try {
      let query = supabase
        .from("teachers_staff")
        .select("*")
        .eq("is_active", true);

      if (options?.category) {
        query = query.eq("category", options.category);
      }

      const ordered = query.order("display_order", { ascending: true });
      const finalQuery =
        options?.limit && options.limit > 0
          ? ordered.limit(options.limit)
          : ordered;

      const { data, error } = await finalQuery;
      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  },
);

export const getGalleryItems = cache(
  async (options?: {
    mediaType?: GalleryMediaType;
    featuredOnly?: boolean;
    limit?: number;
  }): Promise<GalleryItem[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    try {
      let query = supabase.from("gallery_items").select("*");

      if (options?.mediaType) {
        query = query.eq("media_type", options.mediaType);
      }
      if (options?.featuredOnly) {
        query = query.eq("is_featured", true);
      }

      const ordered = query
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });
      const finalQuery =
        options?.limit && options.limit > 0
          ? ordered.limit(options.limit)
          : ordered;

      const { data, error } = await finalQuery;
      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  },
);

export const getFacilities = cache(
  async (options?: {
    category?: FacilityCategory;
    highlightedOnly?: boolean;
    limit?: number;
  }): Promise<Facility[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    try {
      let query = supabase.from("facilities").select("*");

      if (options?.category) {
        query = query.eq("category", options.category);
      }
      if (options?.highlightedOnly) {
        query = query.eq("is_highlighted", true);
      }

      const ordered = query.order("display_order", { ascending: true });
      const finalQuery =
        options?.limit && options.limit > 0
          ? ordered.limit(options.limit)
          : ordered;

      const { data, error } = await finalQuery;
      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  },
);

export const getPrograms = cache(
  async (
    type?: ProgramType,
    options?: { featuredOnly?: boolean; limit?: number },
  ): Promise<Program[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    try {
      let query = supabase.from("programs").select("*");

      if (type) {
        query = query.eq("type", type);
      }
      if (options?.featuredOnly) {
        query = query.eq("is_featured", true);
      }

      const ordered = query.order("created_at", { ascending: false });
      const finalQuery =
        options?.limit && options.limit > 0
          ? ordered.limit(options.limit)
          : ordered;

      const { data, error } = await finalQuery;
      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  },
);

export const getProgramBySlug = cache(
  async (slug: string, type?: ProgramType): Promise<Program | null> => {
    const supabase = createPublicClient();
    if (!supabase) return null;

    try {
      let query = supabase.from("programs").select("*").eq("slug", slug);

      if (type) {
        query = query.eq("type", type);
      }

      const { data, error } = await query.maybeSingle();
      if (error || !data) return null;
      return data;
    } catch {
      return null;
    }
  },
);

export const getAchievements = cache(
  async (options?: {
    category?: AchievementCategory;
    featuredOnly?: boolean;
    limit?: number;
  }): Promise<Achievement[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    try {
      let query = supabase.from("achievements").select("*");

      if (options?.category) {
        query = query.eq("category", options.category);
      }
      if (options?.featuredOnly) {
        query = query.eq("is_featured", true);
      }

      const ordered = query
        .order("year", { ascending: false })
        .order("created_at", { ascending: false });
      const finalQuery =
        options?.limit && options.limit > 0
          ? ordered.limit(options.limit)
          : ordered;

      const { data, error } = await finalQuery;
      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  },
);

export const getArticles = cache(
  async (
    options?: { category?: ArticleCategory; limit?: number } | number,
  ): Promise<Article[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    const opts = typeof options === "number" ? { limit: options } : options;

    try {
      let query = supabase
        .from("articles")
        .select("*")
        .eq("status", "published");

      if (opts?.category) {
        query = query.eq("category", opts.category);
      }

      const ordered = query.order("published_at", { ascending: false });
      const finalQuery =
        opts?.limit && opts.limit > 0 ? ordered.limit(opts.limit) : ordered;

      const { data, error } = await finalQuery;
      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  },
);

export const getArticleBySlug = cache(
  async (slug: string): Promise<Article | null> => {
    const supabase = createPublicClient();
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();

      if (error || !data) return null;
      return data;
    } catch {
      return null;
    }
  },
);

export const getPpidDocuments = cache(
  async (category?: PpidCategory): Promise<PpidDocument[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    try {
      let query = supabase.from("ppid_documents").select("*");

      if (category) {
        query = query.eq("category", category);
      }

      const { data, error } = await query
        .order("published_year", { ascending: false })
        .order("created_at", { ascending: false });

      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  },
);
