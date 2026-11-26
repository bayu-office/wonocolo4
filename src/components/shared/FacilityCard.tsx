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
    <BaseCard className="p-6">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-navy-50 text-navy-700">
          <Icon className="size-6" aria-hidden />
        </span>
        <div>
          <h3 className="text-lg font-semibold text-navy-900">
            {facility.name}
          </h3>
          <p className="mt-1 text-sm text-navy-900/60">
            {facility.quantity} {facility.quantity === 1 ? "unit" : "unit"}
          </p>
        </div>
      </div>
    </BaseCard>
  );
}
