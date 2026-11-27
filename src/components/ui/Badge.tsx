import { cn } from "@/lib/utils";
import type { BadgeProps } from "@/types/components";

const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
  navy: "bg-navy-900 text-white",
  soft: "bg-navy-50 text-navy-800",
  outline: "border border-navy-200 bg-white text-navy-800",
  white: "bg-white text-navy-900 shadow-xs",
  crimson: "border border-amber-400/40 bg-navy-900 text-amber-300",
  amber: "border border-amber-200 bg-amber-100 text-amber-900",
  blue: "bg-navy-700 text-white",
  neutral: "bg-navy-50 text-navy-800",
};

export function Badge({ children, tone = "soft", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
