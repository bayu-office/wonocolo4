import Image from "next/image";
import { Flag, Goal, Volleyball, DoorOpen, Monitor, Users, Boxes } from "lucide-react";
import type { Facility } from "@/types/database";
import { BaseCard } from "@/components/ui/BaseCard";

const iconMap = {
  flag: Flag,
  goal: Goal,
  volleyball: Volleyball,
  "door-open": DoorOpen,
  monitor: Monitor,
  users: Users,
  boxes: Boxes,
} as const;

export function FacilityCard({ facility }: { facility: Facility }) {
  const Icon = iconMap[facility.icon_name as keyof typeof iconMap] ?? Boxes;

  return (
    <BaseCard className="overflow-hidden">
      {facility.photo_url && (
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-50">
          <Image
            src={facility.photo_url}
            alt={facility.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="flex items-start gap-4 p-5">
        {!facility.photo_url && (
          <span className="grid size-11 shrink-0 place-items-center rounded-md bg-navy-50 text-navy-700">
            <Icon className="size-5" aria-hidden />
          </span>
        )}
        <div className="min-w-0">
          <h3 className="text-base font-bold text-navy-950">{facility.name}</h3>
          <p className="mt-1 text-xs font-medium text-navy-500 tabular-nums">
            {facility.quantity} unit
          </p>
        </div>
      </div>
    </BaseCard>
  );
}
