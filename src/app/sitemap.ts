import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site.config";
import { getArticles, getPrograms } from "@/lib/supabase/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const now = new Date();

  const staticRoutes: {
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }[] = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/tentang-kami", changeFrequency: "monthly", priority: 0.9 },
    { path: "/tenaga-pendidik", changeFrequency: "monthly", priority: 0.8 },
    { path: "/fasilitas", changeFrequency: "monthly", priority: 0.8 },
    { path: "/akademik", changeFrequency: "monthly", priority: 0.8 },
    { path: "/non-akademik", changeFrequency: "monthly", priority: 0.8 },
    { path: "/prestasi", changeFrequency: "monthly", priority: 0.8 },
    { path: "/galeri", changeFrequency: "weekly", priority: 0.8 },
    { path: "/berita", changeFrequency: "weekly", priority: 0.9 },
    { path: "/ppid", changeFrequency: "monthly", priority: 0.7 },
    { path: "/kontak", changeFrequency: "monthly", priority: 0.7 },
  ];

  const [articles, programs] = await Promise.all([
    getArticles(),
    getPrograms(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route.path === "/" ? "" : route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${baseUrl}/berita/${article.slug}`,
    lastModified: article.updated_at ? new Date(article.updated_at) : now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const programEntries: MetadataRoute.Sitemap = programs.map((program) => ({
    url: `${baseUrl}/${program.type === "akademik" ? "akademik" : "non-akademik"}/${program.slug}`,
    lastModified: program.created_at ? new Date(program.created_at) : now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...articleEntries, ...programEntries];
}
