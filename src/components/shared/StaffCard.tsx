import Image from "next/image";
import type { TeacherStaff } from "@/types/database";
import { Badge } from "@/components/ui/Badge";

const categoryLabel: Record<TeacherStaff["category"], string> = {
  kepala_sekolah: "Kepala Sekolah",
  guru: "Guru",
  staff: "Staff",
};

interface StaffCardProps {
  member: TeacherStaff;
  onSelect?: (member: TeacherStaff) => void;
}

export function StaffCard({ member, onSelect }: StaffCardProps) {
  const isPrincipal = member.category === "kepala_sekolah";

  const cardContent = (
    <div className="group flex h-full flex-col rounded-lg border border-navy-200/80 bg-white p-5 text-left transition-colors duration-150 hover:border-navy-400">
      <div className="flex items-start gap-4">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-full border border-navy-200 bg-navy-900 text-amber-300">
          {member.photo_url ? (
            <Image
              src={member.photo_url}
              alt={member.full_name}
              fill
              sizes="64px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="grid h-full w-full place-items-center font-serif text-xl font-bold">
              {member.full_name.charAt(0)}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <Badge tone={isPrincipal ? "amber" : "soft"}>
            {categoryLabel[member.category]}
          </Badge>
          <h3 className="mt-2 font-serif text-lg font-bold leading-snug text-navy-950 group-hover:text-navy-700">
            {member.full_name}
          </h3>
          <p className="mt-0.5 text-sm text-navy-600">{member.position}</p>
        </div>
      </div>

      <dl className="mt-4 space-y-1.5 border-t border-navy-100 pt-3 text-xs">
        <div className="flex items-baseline justify-between gap-2">
          <dt className="font-medium text-navy-500">NIP</dt>
          <dd className="font-semibold text-navy-900 tabular-nums">
            {member.nip || "Belum tersedia"}
          </dd>
        </div>
        {member.subject && (
          <div className="flex items-baseline justify-between gap-2">
            <dt className="font-medium text-navy-500">Bidang</dt>
            <dd className="truncate font-medium text-navy-800">{member.subject}</dd>
          </div>
        )}
      </dl>

      {member.bio && (
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-navy-600">
          {member.bio}
        </p>
      )}

      {onSelect && (
        <div className="mt-auto pt-4 text-xs font-semibold text-navy-900 underline decoration-navy-300 underline-offset-4 group-hover:decoration-amber-500 group-hover:text-amber-700">
          Lihat profil lengkap
        </div>
      )}
    </div>
  );

  if (!onSelect) {
    return cardContent;
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(member)}
      className="h-full w-full cursor-pointer text-left focus-visible:rounded-lg"
    >
      {cardContent}
    </button>
  );
}
