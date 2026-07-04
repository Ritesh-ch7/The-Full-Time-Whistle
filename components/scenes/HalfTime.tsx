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

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.07, ease: "easeOut" as const },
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
        <span className="text-[var(--color-gold)]">{stat.suffix}</span>
      )}
    </span>
  );
}

function StatBoard({
  title,
  stats,
  delayOffset = 0,
}: {
  title: string;
  stats: Stat[];
  delayOffset?: number;
}) {
  return (
    <div className="flex-1 min-w-[280px]">
      <motion.p
        className="font-[var(--font-mono)] text-[11px] tracking-[0.35em] text-[var(--color-gold)] uppercase mb-6 text-center"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={fadeUp}
        custom={delayOffset}
      >
        {title}
      </motion.p>
      <div className="border border-[rgba(201,147,58,0.25)] divide-y divide-[rgba(201,147,58,0.15)] bg-[rgba(10,10,10,0.5)] backdrop-blur-sm">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="flex items-center justify-between px-6 py-4"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            variants={fadeUp}
            custom={delayOffset + i}
          >
            <span className="font-[var(--font-body)] text-sm text-[var(--color-text-secondary)] uppercase tracking-[0.12em]">
              {stat.label}
            </span>
            <span className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--color-chalk)]">
              <StatValue stat={stat} />
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ─── Scene 7 — Half Time: The Stats Board ──────────────────────────────── */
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
      className="relative min-h-screen flex flex-col items-center justify-center bg-[var(--color-concrete)] px-6 py-24 overflow-hidden"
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

      <motion.div className="relative z-10 text-center mb-14" style={{ y: headerY }}>
        <motion.p
          className="font-[var(--font-display)] text-xs tracking-[0.4em] text-[var(--color-gold)] uppercase mb-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={0}
        >
          Half Time
        </motion.p>
        <motion.h2
          className="font-[var(--font-display)] text-5xl sm:text-6xl font-bold text-[var(--color-chalk)] uppercase tracking-tight leading-none"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={1}
        >
          The Stats Board
        </motion.h2>
        <motion.p
          className="font-[var(--font-mono)] text-xs tracking-[0.25em] text-[var(--color-text-secondary)] uppercase mt-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={2}
        >
          Numbers from both halves of life
        </motion.p>
      </motion.div>

      <div className="relative z-10 w-full max-w-4xl flex flex-col md:flex-row gap-10 md:gap-8">
        <StatBoard title="On the Pitch" stats={humanStats} delayOffset={1} />
        <StatBoard title="In the Code" stats={technicalStats} delayOffset={2} />
      </div>
    </section>
  );
}
