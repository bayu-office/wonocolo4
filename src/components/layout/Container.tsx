import { cn } from "@/lib/utils";
import { siteTheme } from "@/config/theme.config";
import type { ContainerProps } from "@/types/components";

export function Container({
  children,
  className,
  size = "default",
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        size === "narrow" ? "max-w-3xl" : siteTheme.layout.containerMaxWidth,
        className,
      )}
    >
      {children}
    </div>
  );
}
