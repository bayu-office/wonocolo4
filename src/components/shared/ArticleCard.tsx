import Link from "next/link";
import Image from "next/image";
import { CalendarDays } from "lucide-react";
import type { Article } from "@/types/database";
import { BaseCard } from "@/components/ui/BaseCard";
import { Badge } from "@/components/ui/Badge";

const categoryTone = {
  berita: "blue",
  pengumuman: "crimson",
  kegiatan: "amber",
} as const;

export function ArticleCard({ article }: { article: Article }) {
  return (
    <BaseCard as="article" className="overflow-hidden">
      {article.cover_image_url ? (
        <div className="relative aspect-video">
          <Image
            src={article.cover_image_url}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="aspect-video bg-navy-50" />
      )}
      <div className="p-6">
        <div className="flex items-center gap-2">
          <Badge tone={categoryTone[article.category]}>
            {article.category}
          </Badge>
          <span className="flex items-center gap-1 text-xs text-navy-900/50">
            <CalendarDays className="size-3.5" aria-hidden />
            {new Date(article.published_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
        <h3 className="mt-3 text-lg font-semibold leading-snug text-navy-900">
          <Link href={`/berita/${article.slug}`} className="hover:underline">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-navy-900/70 line-clamp-3">
          {article.excerpt}
        </p>
      </div>
    </BaseCard>
  );
}
