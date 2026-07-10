"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  animate,
  useInView,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import { humanStats, technicalStats, type Stat } from "@/data/stats";
import { useViewportProgress } from "@/lib/useSectionProgress";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.06, ease: "easeOut" as const },
  }),
};

/* ─── Count-up value — numbers roll up when the board scrolls into view ── */
function StatValue({ stat }: { stat: Stat }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [display, setDisplay] = useState(() =>
    /^\d/.test(stat.value) ? "0" : stat.value
  );

  useEffect(() => {
    const match = stat.value.match(/^(\d+(?:\.\d+)?)(k?)$/i);
    if (!inView || !match) return;
    const target = parseFloat(match[1]);
    const decimals = match[1].includes(".") ? 1 : 0;
    const controls = animate(0, target, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v.toFixed(decimals) + match[2]),
    });
    return () => controls.stop();
  }, [inView, stat.value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {stat.suffix && (
        <span className="text-stroke-gold">{stat.suffix}</span>
      )}
    </span>
  );
}

/* ─── One giant editorial stat cell ─────────────────────────────────────── */
function StatCell({ stat, index }: { stat: Stat; index: number }) {
  return (
    <motion.div
      className="border-t border-[rgba(201,147,58,0.25)] pt-4 pb-8 pr-4"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      variants={fadeUp}
      custom={index}
    >
      <p className="font-[var(--font-mono)] text-[10px] tracking-[0.25em] text-[var(--color-text-secondary)] uppercase mb-3">
        {stat.label}
      </p>
      <p className="font-[var(--font-display)] text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[var(--color-chalk)] leading-none">
        <StatValue stat={stat} />
      </p>
    </motion.div>
  );
}

function StatGroup({
  kicker,
  stats,
}: {
  kicker: string;
  stats: Stat[];
}) {
  return (
    <div className="mb-14 last:mb-0">
      <motion.p
        className="font-[var(--font-mono)] text-[11px] tracking-[0.35em] text-[var(--color-gold)] uppercase mb-6"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={fadeUp}
        custom={0}
      >
        {kicker}
      </motion.p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8">
        {stats.map((stat, i) => (
          <StatCell key={stat.label} stat={stat} index={i} />
        ))}
      </div>
    </div>
  );
}

/* ─── Telemetry trace — a speed line that draws itself as you scroll ────── */
function TelemetryTrace({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const progress = useViewportProgress(sectionRef);

  return (
    <div className="relative z-10 max-w-6xl mx-auto mt-20" aria-hidden="true">
      <div className="flex items-center justify-between mb-2 font-[var(--font-mono)] text-[9px] tracking-[0.3em] uppercase text-[var(--color-text-secondary)] opacity-70">
        <span className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--color-f1-red)]" />
          Speed trace — Lap 07
        </span>
        <span>Telemetry · Live</span>
      </div>
      <svg viewBox="0 0 1000 90" preserveAspectRatio="none" className="w-full h-16">
        {/* Baseline */}
        <line
          x1="0"
          y1="82"
          x2="1000"
          y2="82"
          stroke="rgba(201,147,58,0.15)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        {/* The lap — braking zones and straights */}
        <motion.path
          d="M 0 70 L 90 68 L 130 18 L 250 14 L 290 62 L 330 58 L 370 20 L 470 16 L 510 66 L 560 70 L 600 24 L 720 18 L 760 58 L 800 54 L 840 14 L 960 12 L 1000 48"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{ pathLength: progress }}
        />
      </svg>
    </div>
  );
}

/* ─── Scene — The Pit Wall: telemetry from both sides of the garage ─────── */
export default function HalfTime() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], ["-20%", "20%"]);
  const headerY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  return (
    <section
      id="half-time"
      ref={sectionRef}
      className="relative min-h-screen bg-[var(--color-concrete)] px-6 sm:px-12 lg:px-20 py-28 overflow-hidden"
    >
      {/* Floodlight sweep — parallax layer */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          y: glowY,
          background:
            "radial-gradient(ellipse 60% 45% at 50% 0%, rgba(201,147,58,0.12) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <motion.div className="mb-16" style={{ y: headerY }}>
          <div className="flex items-baseline gap-4 mb-4">
            <span className="font-[var(--font-display)] font-bold text-stroke-gold tracking-tight text-3xl sm:text-4xl">
              07
            </span>
            <p className="font-[var(--font-mono)] text-[10px] sm:text-xs tracking-[0.4em] text-[var(--color-gold)] uppercase">
              The Pit Wall
            </p>
            <div className="h-px flex-1 bg-[rgba(201,147,58,0.25)]" />
          </div>
          <h2 className="font-[var(--font-display)] text-5xl sm:text-7xl font-bold uppercase tracking-tight leading-none text-[var(--color-chalk)]">
            The <span className="text-stroke-gold">Telemetry</span> Board
          </h2>
          <p className="font-[var(--font-mono)] text-xs tracking-[0.25em] text-[var(--color-text-secondary)] uppercase mt-4">
            Data from both sides of the garage
          </p>
        </motion.div>

        <StatGroup kicker="Driver Data" stats={humanStats} />
        <StatGroup kicker="Machine Data" stats={technicalStats} />
      </div>

      <TelemetryTrace sectionRef={sectionRef} />
    </section>
  );
}
