import { cn } from "@/lib/utils";
import { siteTheme } from "@/config/theme.config";
import type { BaseCardProps } from "@/types/components";

export function BaseCard({
  children,
  className,
  as: Tag = "div",
}: BaseCardProps) {
  return (
    <Tag
      className={cn(
        siteTheme.card.borderRadius,
        siteTheme.card.borderWidth,
        siteTheme.card.borderColor,
        siteTheme.card.shadow,
        siteTheme.card.transition,
        "bg-white",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
