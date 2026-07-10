"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useRaceMode } from "@/lib/useRaceMode";

const TOTAL_LAPS = 57;

/**
 * Match clock — a thin gold progress bar under the navbar plus a minute
 * counter that reaches 90' exactly at the broadcast switch (full time at
 * the ground), then becomes a lap counter: the F1 half of the page is one
 * 57-lap race.
 */
export default function MatchClock() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.4 });
  const raceMode = useRaceMode();
  const [label, setLabel] = useState("0'");

  useEffect(() => {
    const update = () => {
      const el = document.getElementById("broadcast-switch");
      const endY = document.documentElement.scrollHeight - window.innerHeight;
      // The match ends the moment the channel changes (same 0.55 threshold
      // as useRaceMode), so 90' lands exactly on the switch.
      const switchY = el
        ? window.scrollY + el.getBoundingClientRect().top - window.innerHeight * 0.55
        : endY;

      if (!el || window.scrollY < switchY) {
        const m = Math.round(90 * Math.min(1, window.scrollY / Math.max(1, switchY)));
        setLabel(`${m}'`);
      } else {
        const p = (window.scrollY - switchY) / Math.max(1, endY - switchY);
        const lap = Math.max(1, Math.min(TOTAL_LAPS, Math.ceil(Math.min(1, p) * TOTAL_LAPS)));
        setLabel(`LAP ${lap}/${TOTAL_LAPS}`);
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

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
        key={raceMode ? "race" : "match"}
        className="absolute right-4 top-[52px] font-[var(--font-mono)] text-[10px] tracking-[0.25em] text-[var(--color-gold)] opacity-70 animate-[hud-flip_0.4s_ease-out]"
        aria-hidden="true"
      >
        {label}
      </span>
    </div>
  );
}
