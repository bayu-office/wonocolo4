"use client";

import { motion, useReducedMotion } from "framer-motion";
import { siteTheme } from "@/config/theme.config";
import type { AnimatedWrapperProps } from "@/types/components";

export function AnimatedWrapper({
  children,
  className,
  delay = 0,
  immediate = false,
  as = "div",
}: AnimatedWrapperProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const MotionTag = motion[as];

  if (immediate) {
    return (
      <MotionTag
        className={className}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: siteTheme.motion.durationFast,
          ease: siteTheme.motion.easing,
          delay,
        }}
      >
        {children}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: siteTheme.motion.durationMedium,
        ease: siteTheme.motion.easing,
        delay,
      }}
    >
      {children}
    </MotionTag>
  );
}
