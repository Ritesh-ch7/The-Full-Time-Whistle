"use client";

import { motion, useScroll } from "framer-motion";
import { usePathname } from "next/navigation";
import { useRaceMode } from "@/lib/useRaceMode";

/** Thin progress line along the top edge: gold for the match, red for the race. */
export default function MatchClock() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const raceMode = useRaceMode();

  if (pathname !== "/") return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left pointer-events-none transition-colors duration-500"
      style={{
        scaleX: scrollYProgress,
        backgroundColor: raceMode ? "var(--color-f1-red)" : "var(--color-gold)",
      }}
    />
  );
}
