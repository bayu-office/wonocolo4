import type { ReactNode } from "react";

export type SectionBackground =
  | "default"
  | "muted"
  | "soft-navy"
  | "white"
  | "dark-blue"
  | "navy"
  | "cream";

export interface SectionWrapperProps {
  id?: string;
  number?: string;
  title?: string;
  eyebrow?: string;
  description?: string;
  background?: SectionBackground;
  actionButton?: ReactNode;
  children: ReactNode;
  className?: string;
}

export interface ButtonProps {
  href?: string;
  variant?: "primary" | "secondary" | "ghost" | "outline" | "white";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
  className?: string;
  external?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
}

export interface BadgeProps {
  children: ReactNode;
  tone?:
    | "navy"
    | "soft"
    | "outline"
    | "white"
    | "crimson"
    | "amber"
    | "blue"
    | "neutral";
  className?: string;
}

export interface BaseCardProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "li";
}

export interface AnimatedWrapperProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  as?: "div" | "section" | "li" | "article";
}

export interface ContainerProps {
  children: ReactNode;
  className?: string;
  size?: "default" | "narrow";
}

export interface StatCounterProps {
  value: number;
  label: string;
  suffix?: string;
  dark?: boolean;
}
