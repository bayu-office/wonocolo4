import type { Metadata } from "next";
import { siteConfig } from "@/config/site.config";
import type { Article, SchoolProfile } from "@/types/database";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
}: PageMetadataOptions): Metadata {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const fullUrl = canonicalPath === "/" ? baseUrl : `${baseUrl}${canonicalPath}`;
  const ogImage = image || `${baseUrl}/Logo-Sekolah.ico`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} - ${siteConfig.shortName}`,
      description,
      url: fullUrl,
      siteName: siteConfig.name,
      locale: "id_ID",
      type,
      images: [{ url: ogImage, alt: title }],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} - ${siteConfig.shortName}`,
      description,
      images: [ogImage],
    },
  };
}

export function buildSchoolJsonLd(profile?: Pick<SchoolProfile, "name" | "short_name" | "address" | "email" | "phone">) {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const schoolName = profile?.name || siteConfig.name;
  const shortName = profile?.short_name || siteConfig.shortName;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "School",
        "@id": `${baseUrl}/#school`,
        name: "SD Negeri Wonocolo 4",
        alternateName: [schoolName, shortName],
        url: baseUrl,
        logo: `${baseUrl}/Logo-Sekolah.ico`,
        description: siteConfig.description,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Jl. Raya St. No.7 No 321, Wonocolo",
          addressLocality: "Taman",
          addressRegion: "Jawa Timur",
          postalCode: "61257",
          addressCountry: "ID",
        },
        ...(profile?.email ? { email: profile.email } : {}),
        ...(profile?.phone ? { telephone: profile.phone } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: "SD Negeri Wonocolo 4",
        alternateName: shortName,
        inLanguage: "id-ID",
        publisher: {
          "@id": `${baseUrl}/#school`,
        },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[],
) {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? baseUrl : `${baseUrl}${item.path}`,
    })),
  };
}

export function buildArticleJsonLd(article: Article) {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const articleUrl = `${baseUrl}/berita/${article.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt,
    url: articleUrl,
    mainEntityOfPage: articleUrl,
    datePublished: article.published_at,
    dateModified: article.updated_at || article.published_at,
    inLanguage: "id-ID",
    ...(article.cover_image_url ? { image: [article.cover_image_url] } : {}),
    author: {
      "@type": "Organization",
      name: article.author_name || "Humas SD Negeri Wonocolo 4",
    },
    publisher: {
      "@id": `${baseUrl}/#school`,
    },
  };
}
