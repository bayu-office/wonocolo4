import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Compass,
  HeartHandshake,
  Laptop,
  Music,
  Palette,
  Shield,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { Program } from "@/types/database";
import { Badge } from "@/components/ui/Badge";

function getProgramIcon(slug: string, type: Program["type"]) {
  const s = slug.toLowerCase();
  if (s.includes("kurikulum")) return BookOpen;
  if (s.includes("literasi")) return Sparkles;
  if (s.includes("inklusif")) return HeartHandshake;
  if (s.includes("p5") || s.includes("tik")) return Laptop;
  if (s.includes("karakter")) return Compass;
  if (s.includes("pramuka")) return Compass;
  if (s.includes("tari")) return Sparkles;
  if (s.includes("banjari")) return Music;
  if (s.includes("silat")) return Shield;
  if (s.includes("lukis")) return Palette;
  return type === "akademik" ? BookOpen : Trophy;
}

interface ProgramCardProps {
  program: Program;
  index?: number;
}

export function ProgramCard({ program, index }: ProgramCardProps) {
  const Icon = getProgramIcon(program.slug, program.type);
  const href = `/${program.type === "akademik" ? "akademik" : "non-akademik"}/${program.slug}`;
  const orderLabel =
    typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  return (
    <Link
      href={href}
      className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-navy-200/80 bg-white p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-navy-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
    >
      <span
        className="absolute inset-x-0 top-0 h-1 bg-transparent transition-colors duration-200 group-hover:bg-amber-400"
        aria-hidden
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-navy-950 text-amber-400 transition-transform duration-200 group-hover:scale-105">
            <Icon className="size-5" aria-hidden />
          </span>
          {orderLabel && (
            <span className="font-mono text-xs font-semibold tracking-wider text-navy-400 tabular-nums">
              {orderLabel}
            </span>
          )}
        </div>

        {program.is_featured && (
          <Badge tone="amber" className="shrink-0">
            <Award className="mr-1 size-3" aria-hidden />
            Unggulan
          </Badge>
        )}
      </div>

      <h3 className="mt-5 font-serif text-xl font-bold leading-snug text-navy-950 transition-colors group-hover:text-navy-700">
        {program.title}
      </h3>

      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-navy-700">
        {program.summary}
      </p>

      {program.schedule && (
        <div className="mt-4 flex items-center gap-2 rounded-md bg-navy-50/80 px-3 py-2 text-xs font-medium text-navy-800">
          <Clock className="size-3.5 shrink-0 text-amber-600" aria-hidden />
          <span className="truncate">{program.schedule}</span>
        </div>
      )}

      <div className="mt-5 flex items-center gap-1.5 border-t border-navy-100 pt-4 text-xs font-bold uppercase tracking-wider text-navy-900 group-hover:text-amber-700">
        <span>Pelajari Program</span>
        <ArrowRight
          className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden
        />
      </div>
    </Link>
  );
}
