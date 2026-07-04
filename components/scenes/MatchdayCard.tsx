"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { getLenis } from "@/components/SmoothScroll";

// ─── Seeded particle config (generated once on mount, avoids hydration mismatch)
interface ParticleConfig {
  size: number;
  x: number;
  duration: number;
  delay: number;
}

function generateParticles(count: number): ParticleConfig[] {
  // Simple deterministic-enough pseudo-random using index as seed
  return Array.from({ length: count }, (_, i) => ({
    size: ((i * 7 + 3) % 3) + 1,
    x: (i * 37) % 100,
    duration: ((i * 13) % 8) + 6,
    delay: (i * 0.17) % 5,
  }));
}

// ─── Floating particle ────────────────────────────────────────────────────────
function Particle({ cfg }: { cfg: ParticleConfig }) {
  return (
    <motion.div
      className="absolute rounded-full bg-[var(--color-gold)] pointer-events-none"
      style={{
        width: cfg.size,
        height: cfg.size,
        left: `${cfg.x}%`,
        bottom: "-4px",
        opacity: 0,
      }}
      animate={{ y: [0, -1100], opacity: [0, 0.7, 0] }}
      transition={{
        duration: cfg.duration,
        delay: cfg.delay,
        repeat: Infinity,
        ease: "linear",
      }}
    />
  );
}

// ─── Live date ────────────────────────────────────────────────────────────────
function LiveDate() {
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    const formatted = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    setDateStr(formatted.toUpperCase());
  }, []);

  return <>{dateStr}</>;
}

// ─── Masked line reveal — text rises out of an overflow-hidden strip ─────────
function RevealLine({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: "115%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ─── Rotating circular "kick off" button ─────────────────────────────────────
function KickoffButton() {
  const scrollDown = () => {
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo("#dressing-room", { duration: 1.6 });
    } else {
      document.getElementById("dressing-room")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <button
      onClick={scrollDown}
      className="group relative w-28 h-28 sm:w-36 sm:h-36 cursor-pointer"
      aria-label="Kick off — scroll to next section"
    >
      {/* Rotating ring text */}
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      >
        <defs>
          <path id="kickoff-circle" d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
        </defs>
        <text
          fill="var(--color-gold)"
          fontSize="10.5"
          letterSpacing="3.5"
          style={{ fontFamily: "var(--font-mono)", textTransform: "uppercase" }}
        >
          <textPath href="#kickoff-circle">
            Kick off · Kick off · Kick
          </textPath>
        </text>
      </motion.svg>
      {/* Centre arrow */}
      <span className="absolute inset-0 flex items-center justify-center">
        <motion.span
          className="text-2xl sm:text-3xl text-[var(--color-gold)] group-hover:text-[var(--color-amber)] transition-colors"
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          ↓
        </motion.span>
      </span>
      {/* Hover halo */}
      <span className="absolute inset-3 rounded-full border border-[rgba(201,147,58,0.25)] group-hover:border-[rgba(201,147,58,0.7)] group-hover:scale-105 transition-all duration-300" />
    </button>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function MatchdayCard() {
  const PARTICLES = generateParticles(30);
  const sectionRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);   // direct DOM ref — no re-renders

  // Scroll-linked parallax: progress 0 → 1 as the hero scrolls out of view.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const videoY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.22]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -220]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const stripY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const exitDim = useTransform(scrollYProgress, [0.25, 1], [0, 0.85]);

  // Bypass React state entirely: mutate the glow element's style directly
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!sectionRef.current || !glowRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    glowRef.current.style.left = `${x - 350}px`;
    glowRef.current.style.top  = `${y - 350}px`;
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    el.addEventListener("mousemove", handleMouseMove);
    return () => el.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  return (
    <section
      id="matchday-card"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col overflow-hidden bg-[var(--color-pitch)]"
    >
      {/* ── Full-section background video — parallax layer ── */}
      <motion.div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{ y: videoY, scale: videoScale }}
      >
        <video
          className="w-full h-full object-cover object-center"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/image copy.png"
          style={{ opacity: 0.88, filter: "blur(2px)" }}
          aria-hidden="true"
        >
          <source src="/stadium.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* ── Gradient overlay — heavier at the bottom for the type ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(
            to bottom,
            rgba(10,10,10,0.88) 0%,
            rgba(10,10,10,0.45) 42%,
            rgba(10,10,10,0.55) 68%,
            rgba(10,10,10,0.94) 100%
          )`,
        }}
      />

      {/* ── Static floodlight glow from top ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 45% at 50% -5%, rgba(201,147,58,0.16) 0%, transparent 70%)",
        }}
      />

      {/* ── Cursor floodlight glow — ref-driven, zero React re-renders ── */}
      <div
        ref={glowRef}
        className="absolute pointer-events-none z-0"
        style={{
          width: 700,
          height: 700,
          borderRadius: "50%",
          left: -350,
          top: -350,
          background:
            "radial-gradient(circle, rgba(201,147,58,0.22) 0%, rgba(232,160,32,0.10) 35%, transparent 68%)",
        }}
      />

      {/* ── Floating particles ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {PARTICLES.map((cfg, i) => (
          <Particle key={i} cfg={cfg} />
        ))}
      </div>

      {/* ── Exit dim — darkens the whole scene as you scroll into the tunnel ── */}
      <motion.div
        className="absolute inset-0 pointer-events-none z-20 bg-black"
        style={{ opacity: exitDim }}
      />

      {/* ── Editorial masthead ── */}
      <motion.div
        className="relative z-10 flex-1 flex flex-col justify-end px-6 sm:px-12 lg:px-20 pb-10 pt-28"
        style={{ y: titleY, opacity: titleOpacity }}
      >
        {/* Kicker row */}
        <RevealLine delay={0.15} className="mb-4 sm:mb-6">
          <p className="font-[var(--font-mono)] text-[10px] sm:text-xs tracking-[0.35em] text-[var(--color-gold)] uppercase">
            Official Programme · Issue 001 &nbsp;—&nbsp; Matchday · <LiveDate />
          </p>
        </RevealLine>

        {/* Giant stacked name */}
        <h1 className="font-[var(--font-display)] font-bold uppercase leading-[0.86] tracking-tight">
          <RevealLine delay={0.3}>
            <span className="block text-[var(--color-chalk)] text-[clamp(3.5rem,13vw,11rem)]">
              Ritesh
            </span>
          </RevealLine>
          <RevealLine delay={0.42}>
            <span className="block text-stroke-gold text-[clamp(3.5rem,13vw,11rem)]">
              Chintakindi
            </span>
          </RevealLine>
        </h1>

        {/* VS line + kickoff button on one row */}
        <div className="flex items-end justify-between gap-6 mt-6 sm:mt-8">
          <RevealLine delay={0.56}>
            <div>
              <p className="font-[var(--font-display)] text-sm sm:text-base tracking-[0.5em] text-[var(--color-gold)] uppercase mb-2">
                — vs —
              </p>
              <p className="font-[var(--font-display)] text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[var(--color-text-secondary)]">
                Unsolved Problems
              </p>
              <p className="font-[var(--font-mono)] text-[10px] tracking-[0.25em] text-[var(--color-text-secondary)] uppercase mt-4 opacity-80">
                Software Engineer · Machine Learning · Fueled by Football &amp; F1
              </p>
            </div>
          </RevealLine>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="shrink-0 hidden sm:block"
          >
            <KickoffButton />
          </motion.div>
        </div>
      </motion.div>

      {/* ── Broadcast lower-third strip ── */}
      <motion.div
        className="relative z-10 border-t border-[rgba(201,147,58,0.35)]"
        style={{
          y: stripY,
          background: "rgba(10,10,10,0.65)",
          backdropFilter: "blur(10px)",
        }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-[rgba(201,147,58,0.18)]">
          {[
            { label: "Venue", value: "India" },
            { label: "Kick Off", value: "Always" },
            { label: "Season", value: "2025/26" },
          ].map(({ label, value }) => (
            <div key={label} className="px-6 py-4">
              <p className="font-[var(--font-mono)] text-[9px] tracking-[0.25em] text-[var(--color-text-secondary)] uppercase mb-1">
                {label}
              </p>
              <p className="font-[var(--font-display)] text-lg sm:text-xl font-bold uppercase tracking-wide text-[var(--color-chalk)]">
                {value}
              </p>
            </div>
          ))}
          <div className="px-6 py-4 flex items-center gap-3">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-accent-red)] opacity-70" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--color-accent-red)]" />
            </span>
            <span className="font-[var(--font-mono)] text-[10px] tracking-[0.3em] text-[var(--color-chalk)] uppercase">
              Live · Built in Public
            </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
