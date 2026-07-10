"use client";

import { useRef } from "react";
import { motion, useMotionValueEvent } from "framer-motion";
import TacticCards from "@/components/scenes/TacticCards";
import { useViewportProgress } from "@/lib/useSectionProgress";

/* ─── The racing line — a gold circuit ribbon that draws with scroll,
       with a car-dot lapping it as you read ─────────────────────────── */
function RacingLine({ sectionRef }: { sectionRef: React.RefObject<HTMLElement | null> }) {
  const progress = useViewportProgress(sectionRef);
  const pathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);

  useMotionValueEvent(progress, "change", (v) => {
    const path = pathRef.current;
    const dot = dotRef.current;
    if (!path || !dot) return;
    const len = path.getTotalLength();
    const pt = path.getPointAtLength(Math.min(0.999, v) * len);
    dot.setAttribute("cx", String(pt.x));
    dot.setAttribute("cy", String(pt.y));
  });

  return (
    <div className="hidden lg:block absolute left-8 xl:left-16 top-0 bottom-0 w-24 pointer-events-none" aria-hidden="true">
      <svg viewBox="0 0 96 1000" preserveAspectRatio="none" className="w-full h-full">
        {/* Start/finish checker */}
        <g opacity="0.5">
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={40 + (i % 2) * 8}
              y={8 + Math.floor(i / 2) * 8}
              width="8"
              height="8"
              fill={(i === 0 || i === 3) ? "#C9933A" : "transparent"}
              stroke="rgba(201,147,58,0.5)"
              strokeWidth="0.5"
            />
          ))}
        </g>
        {/* Ghost of the full circuit */}
        <path
          d="M 48 28 C 20 140, 76 220, 48 340 S 16 520, 48 640 S 80 820, 48 972"
          fill="none"
          stroke="rgba(201,147,58,0.15)"
          strokeWidth="1.5"
        />
        {/* The lap being driven — draws with scroll */}
        <motion.path
          ref={pathRef}
          d="M 48 28 C 20 140, 76 220, 48 340 S 16 520, 48 640 S 80 820, 48 972"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ pathLength: progress }}
        />
        {/* The car */}
        <circle
          ref={dotRef}
          cx="48"
          cy="28"
          r="4"
          fill="var(--color-amber)"
          style={{ filter: "drop-shadow(0 0 6px rgba(232,160,32,0.9))" }}
        />
      </svg>
    </div>
  );
}

/* ─── Scene 05 — The Garage: skills as the machinery, black & gold ─────── */
export default function ProfessionalExperience() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      id="kickoff"
      ref={sectionRef}
      className="relative min-h-screen py-28 overflow-hidden bg-[var(--color-tunnel)]"
    >
      {/* Gold floodlight */}
      <div
        className="absolute top-0 left-0 right-0 h-64 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(201,147,58,0.10) 0%, transparent 80%)",
        }}
      />

      <RacingLine sectionRef={sectionRef} />

      <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 lg:pl-24 xl:pl-16">
        {/* Header */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="flex items-baseline gap-4 mb-4">
            <span className="font-[var(--font-display)] font-bold text-stroke-gold tracking-tight text-3xl sm:text-4xl">
              05
            </span>
            <p className="font-[var(--font-mono)] text-[10px] sm:text-xs tracking-[0.4em] text-[var(--color-gold)] uppercase">
              The Garage — Race Craft, Built In-House
            </p>
            <div className="h-px flex-1 bg-[rgba(201,147,58,0.25)]" />
          </div>
          <h2 className="font-[var(--font-display)] text-5xl sm:text-7xl font-bold text-[var(--color-chalk)] uppercase tracking-tight leading-none">
            The <span className="text-stroke-gold">Garage</span>
          </h2>
        </motion.div>

        {/* Constructor plate — one quiet line, black & gold livery */}
        <motion.p
          className="font-[var(--font-mono)] text-[10px] tracking-[0.3em] text-[var(--color-text-secondary)] uppercase mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          Constructor: Ritesh &nbsp;·&nbsp; Livery: Black &amp; Gold &nbsp;·&nbsp; Season 2025/26
        </motion.p>

        {/* The four rounds */}
        <TacticCards />

        {/* Pit exit — out of the garage, into the season review */}
        <motion.div
          className="mt-20 flex items-center gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="h-px flex-1 bg-[rgba(201,147,58,0.25)]" />
          <p className="font-[var(--font-mono)] text-[9px] tracking-[0.3em] uppercase text-[var(--color-text-secondary)] whitespace-nowrap">
            Pit exit · The season so far
          </p>
          <div className="h-px flex-1 bg-[rgba(201,147,58,0.25)]" />
        </motion.div>
      </div>
    </section>
  );
}
