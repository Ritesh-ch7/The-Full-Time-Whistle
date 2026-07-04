"use client";

import { motion, useScroll, useSpring, useTransform, useMotionValueEvent } from "framer-motion";
import { usePathname } from "next/navigation";
import { useState } from "react";

/**
 * Match clock — a thin gold progress bar under the navbar plus a minute
 * counter (0' → 90') that tracks how far through the "match" (page) you are.
 */
export default function MatchClock() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.4 });
  const minute = useTransform(progress, [0, 1], [0, 90]);
  const [label, setLabel] = useState("0'");

  useMotionValueEvent(minute, "change", (v) => setLabel(`${Math.round(v)}'`));

  // Only meaningful on the matchday (home) page
  if (pathname !== "/") return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] pointer-events-none">
      <motion.div
        className="h-[2px] origin-left"
        style={{
          scaleX: progress,
          background:
            "linear-gradient(to right, var(--color-gold), var(--color-amber))",
          boxShadow: "0 0 8px rgba(232,160,32,0.55)",
        }}
      />
      <span
        className="absolute right-4 top-[52px] font-[var(--font-mono)] text-[10px] tracking-[0.25em] text-[var(--color-gold)] opacity-70"
        aria-hidden="true"
      >
        {label}
      </span>
    </div>
  );
}
