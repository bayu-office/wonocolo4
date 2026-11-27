"use client";

import { motion } from "framer-motion";
import { siteTheme } from "@/config/theme.config";
import type { AnimatedWrapperProps } from "@/types/components";

export function AnimatedWrapper({
  children,
  className,
  delay = 0,
  immediate = false,
  as = "div",
}: AnimatedWrapperProps) {
  const MotionTag = motion[as];

  if (immediate) {
    return (
      <MotionTag
        className={className}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.45,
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
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.55,
        ease: siteTheme.motion.easing,
        delay,
      }}
    >
      {children}
    </MotionTag>
  );
}
