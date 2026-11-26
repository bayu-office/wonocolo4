"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import type { StatCounterProps } from "@/types/components";
import { cn } from "@/lib/utils";

export function StatCounter({ value, label, suffix = "", dark = true }: StatCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;

    const duration = 1200;
    const start = performance.now();
    let raf = 0;

    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduce]);

  const numClass = cn(
    "text-3xl font-extrabold tracking-tight md:text-4xl",
    dark ? "text-white" : "text-navy-900",
  );
  const labelClass = cn(
    "mt-1 text-xs font-medium",
    dark ? "text-navy-200" : "text-navy-600",
  );

  if (reduce) {
    return (
      <div>
        <p className={numClass}>{value}{suffix}</p>
        <p className={labelClass}>{label}</p>
      </div>
    );
  }

  return (
    <div ref={ref}>
      <p className={numClass}>{display}{suffix}</p>
      <p className={labelClass}>{label}</p>
    </div>
  );
}

