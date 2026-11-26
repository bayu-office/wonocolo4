import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Program } from "@/types/database";
import { BaseCard } from "@/components/ui/BaseCard";
import { Badge } from "@/components/ui/Badge";

export function ProgramCard({ program }: { program: Program }) {
  return (
    <BaseCard className="flex flex-col p-6">
      <Badge tone={program.type === "akademik" ? "blue" : "crimson"}>
        {program.type === "akademik" ? "Akademik" : "Non-Akademik"}
      </Badge>
      <h3 className="mt-4 text-xl font-semibold text-navy-900">
        {program.title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-navy-900/70">
        {program.summary}
      </p>
      <Link
        href={`/${program.type === "akademik" ? "akademik" : "non-akademik"}/${program.slug}`}
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy-700 hover:underline"
      >
        Selengkapnya
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </BaseCard>
  );
}
