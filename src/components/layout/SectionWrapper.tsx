import { cn } from "@/lib/utils";
import { siteTheme } from "@/config/theme.config";
import { Container } from "./Container";
import type { SectionWrapperProps } from "@/types/components";

const backgrounds: Record<NonNullable<SectionWrapperProps["background"]>, string> = {
  default: "bg-background",
  muted: "bg-navy-50/40",
  "soft-navy": "bg-navy-50",
  white: "bg-white",
  "dark-blue": "bg-navy-950 text-white",
  navy: "bg-navy-900 text-white",
  cream: "bg-navy-50",
};

export function SectionWrapper({
  id,
  number,
  title,
  eyebrow,
  description,
  background = "default",
  actionButton,
  children,
  className,
}: SectionWrapperProps) {
  const isDark = background === "dark-blue" || background === "navy";

  return (
    <section
      id={id}
      className={cn(
        siteTheme.layout.sectionPaddingY,
        backgrounds[background],
        className,
      )}
    >
      <Container>
        {(eyebrow || number || title || description) && (
          <div className="mb-10 md:mb-14">
            {(eyebrow || number) && (
              <div className="mb-3 flex items-center gap-3">
                {number && (
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      isDark ? "text-navy-200" : "text-navy-600",
                    )}
                  >
                    {number}
                  </span>
                )}
                {eyebrow && (
                  <span
                    className={cn(
                      "text-xs font-semibold uppercase tracking-widest",
                      isDark ? "text-navy-200" : "text-navy-600",
                    )}
                  >
                    {eyebrow}
                  </span>
                )}
              </div>
            )}
            {title && (
              <h2
                className={cn(
                  "text-3xl font-bold leading-tight text-balance md:text-5xl",
                  isDark ? "text-white" : "text-navy-900",
                )}
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                className={cn(
                  "mt-4 max-w-2xl text-base leading-relaxed",
                  isDark ? "text-navy-200" : "text-navy-700",
                )}
              >
                {description}
              </p>
            )}
            {actionButton && <div className="mt-6">{actionButton}</div>}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
