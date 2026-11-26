import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ButtonProps } from "@/types/components";

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "bg-navy-900 text-white hover:bg-navy-800 shadow-sm",
  secondary: "bg-navy-700 text-white hover:bg-navy-600 shadow-sm",
  ghost: "text-navy-800 hover:bg-navy-50",
  outline:
    "border border-navy-500 text-navy-900 hover:bg-navy-50 hover:border-navy-600",
  white: "bg-white text-navy-900 hover:bg-navy-50 shadow-sm",
};

const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-3.5 py-2 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  href,
  variant = "primary",
  size = "md",
  children,
  className,
  external,
  type = "button",
  disabled = false,
  ariaLabel,
  onClick,
}: ButtonProps) {
  const classes = cn(
    "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl font-semibold transition-colors duration-200 cursor-pointer",
    disabled && "pointer-events-none opacity-50",
    variants[variant],
    sizes[size],
    className,
  );

  if (href) {
    if (disabled) {
      return (
        <span
          role="link"
          aria-disabled="true"
          aria-label={ariaLabel}
          className={classes}
        >
          {children}
        </span>
      );
    }
    if (external) {
      return (
        <a
          href={href}
          className={classes}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        href={href}
        className={classes}
        aria-label={ariaLabel}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      className={classes}
    >
      {children}
    </button>
  );
}
