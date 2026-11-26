import Image from "next/image";
import { UserRound } from "lucide-react";
import type { TeacherStaff } from "@/types/database";
import { BaseCard } from "@/components/ui/BaseCard";
import { Badge } from "@/components/ui/Badge";

export function StaffCard({ member }: { member: TeacherStaff }) {
  const isPrincipal = member.category === "kepala_sekolah";

  return (
    <BaseCard className="p-6 text-center">
      <div className="relative mx-auto aspect-square w-28 overflow-hidden rounded-full bg-navy-50">
        {member.photo_url ? (
          <Image
            src={member.photo_url}
            alt={member.full_name}
            fill
            sizes="112px"
            className="object-cover"
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-navy-900/30">
            <UserRound className="size-10" aria-hidden />
          </span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-navy-900">
        {member.full_name}
      </h3>
      <p className="mt-1 text-sm text-navy-900/60">{member.position}</p>
      {member.subject && (
        <p className="mt-1 text-xs text-navy-900/50">{member.subject}</p>
      )}
      {isPrincipal && (
        <div className="mt-3">
          <Badge tone="crimson">Kepala Sekolah</Badge>
        </div>
      )}
    </BaseCard>
  );
}
