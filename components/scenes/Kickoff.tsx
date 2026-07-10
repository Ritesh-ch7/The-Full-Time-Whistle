"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useTransform } from "framer-motion";
import { projects, type Project } from "@/data/projects";
import { useSectionProgress } from "@/lib/useSectionProgress";

/* ─── Circuit library — every round gets its own track layout ───────────── */
const circuits = [
  {
    type: "Street Circuit",
    laps: 57,
    km: "5.412",
    path: "M 24 96 L 18 40 Q 17 30 27 30 L 58 34 Q 66 35 66 27 L 66 22 Q 66 14 74 15 L 96 22 Q 104 25 102 33 L 92 62 Q 90 69 97 72 L 100 74 Q 107 78 102 85 L 92 98 Q 88 104 80 101 L 32 102 Q 24 103 24 96 Z",
  },
  {
    type: "Power Circuit",
    laps: 53,
    km: "5.793",
    path: "M 20 100 L 20 30 Q 20 22 28 22 L 88 22 Q 96 22 96 30 L 96 46 L 84 52 L 96 58 L 96 90 Q 96 100 86 100 Z",
  },
  {
    type: "Flowing Circuit",
    laps: 44,
    km: "7.004",
    path: "M 30 104 Q 14 100 18 84 L 30 48 Q 34 36 46 40 L 60 46 Q 70 50 74 40 L 78 26 Q 82 14 94 20 Q 106 26 100 38 L 84 88 Q 78 104 62 100 Z",
  },
  {
    type: "Technical Circuit",
    laps: 53,
    km: "5.807",
    path: "M 26 90 Q 14 84 20 72 L 34 48 Q 40 38 52 42 L 66 48 Q 76 52 80 42 L 84 32 Q 90 18 102 26 Q 110 32 104 44 L 94 66 Q 88 78 96 84 Q 102 90 94 96 L 60 106 Q 40 110 26 90 Z",
  },
  {
    type: "High-Speed Circuit",
    laps: 58,
    km: "5.278",
    path: "M 22 76 Q 14 60 26 50 L 52 30 Q 62 22 74 26 L 96 36 Q 108 42 102 54 L 88 84 Q 82 96 68 94 L 34 88 Q 24 86 22 76 Z",
  },
];

/* ─── One Grand Prix on the calendar ─────────────────────────────────────── */
function RailCard({ project, index }: { project: Project; index: number }) {
  const circuit = circuits[index % circuits.length];

  return (
    <a
      href={project.githubUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative shrink-0 w-[82vw] sm:w-[460px] h-[62vh] min-h-[420px] border border-[rgba(201,147,58,0.22)] bg-[rgba(10,10,10,0.55)] backdrop-blur-sm px-7 sm:px-9 py-8 flex flex-col justify-between overflow-hidden transition-colors duration-300 hover:border-[rgba(201,147,58,0.75)]"
    >
      {/* Giant ghost index */}
      <span
        className="absolute -bottom-8 -right-3 font-[var(--font-display)] font-bold leading-none text-[9rem] sm:text-[11rem] text-stroke-gold opacity-25 group-hover:opacity-60 transition-opacity duration-300 pointer-events-none select-none"
        aria-hidden="true"
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      {/* Track map — draws itself as the card rolls in */}
      <svg
        viewBox="0 0 120 120"
        className="absolute top-6 right-6 w-24 h-24 sm:w-28 sm:h-28 pointer-events-none opacity-30 group-hover:opacity-70 transition-opacity duration-300"
        aria-hidden="true"
      >
        <motion.path
          d={circuit.path}
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="2"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        />
        {/* Start/finish marker */}
        <circle cx="24" cy="96" r="3" fill="var(--color-amber)" />
      </svg>

      {/* Top row */}
      <div className="relative z-10">
        <div className="mb-6">
          <span className="font-[var(--font-mono)] text-[10px] tracking-[0.3em] text-[var(--color-text-secondary)] uppercase">
            Round {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <h3 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[var(--color-chalk)] leading-[0.95] mb-3 break-words pr-24 sm:pr-28 group-hover:text-[var(--color-gold)] transition-colors duration-300">
          {project.name.replace(/[-_]/g, " ")}
        </h3>
        <p className="font-[var(--font-display)] text-sm sm:text-base font-semibold uppercase tracking-[0.14em] text-[var(--color-gold)] opacity-90">
          {project.problem}
        </p>
        <p className="font-[var(--font-mono)] text-[9px] tracking-[0.25em] uppercase text-[var(--color-text-secondary)] mt-3 opacity-80">
          {circuit.type} · {circuit.laps} laps · {circuit.km} km
        </p>
      </div>

      {/* Bottom block */}
      <div className="relative z-10">
        <p className="font-[var(--font-body)] text-sm text-[var(--color-text-secondary)] leading-relaxed mb-6 max-w-[34ch]">
          {project.description}
        </p>
        <div className="flex flex-wrap gap-2 mb-6">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="font-[var(--font-mono)] text-[9px] tracking-wider text-[var(--color-text-secondary)] border border-[rgba(201,147,58,0.2)] px-2 py-1 uppercase"
            >
              {tech}
            </span>
          ))}
        </div>
        <span className="inline-flex items-center gap-2 font-[var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[var(--color-chalk)]">
          Race report
          <span className="inline-block transition-transform duration-300 group-hover:translate-x-2 text-[var(--color-gold)]">
            →
          </span>
        </span>
      </div>
    </a>
  );
}

/* ─── Scene — pinned horizontal race calendar ────────────────────────────── */
export default function Kickoff() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [railRange, setRailRange] = useState(0);

  // How far the rail must travel: its full width minus one viewport
  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      setRailRange(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Live-measured progress — same fix as the tunnel manifesto; the rail's
  // own height also changes after mount when railRange is measured, which
  // makes stale-offset tracking especially likely here.
  const scrollYProgress = useSectionProgress(sectionRef);
  const x = useTransform(scrollYProgress, [0, 1], [0, -railRange]);

  return (
    <section
      id="halftime"
      ref={sectionRef}
      className="relative bg-[var(--color-tunnel)]"
      // 1px of vertical scroll = 1px of horizontal glide
      style={{ height: `calc(100vh + ${railRange}px)` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
        {/* Chequered handoff from the start lights */}
        <div
          className="absolute top-0 left-0 right-0 h-2 opacity-20 pointer-events-none"
          style={{
            background:
              "repeating-conic-gradient(var(--color-gold) 0% 25%, transparent 0% 50%) 0 0 / 10px 10px",
          }}
        />

        {/* Floodlight ambience */}
        <div
          className="absolute top-0 left-0 right-0 h-48 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 100% at 50% 0%, rgba(201,147,58,0.12) 0%, transparent 80%)",
          }}
        />

        {/* Header row */}
        <div className="px-6 sm:px-12 lg:px-20 mb-8 sm:mb-10">
          <div className="flex items-baseline gap-4 mb-4">
            <span className="font-[var(--font-display)] font-bold text-stroke-gold tracking-tight text-3xl sm:text-4xl">
              06
            </span>
            <p className="font-[var(--font-mono)] text-[10px] sm:text-xs tracking-[0.4em] text-[var(--color-gold)] uppercase">
              The Season So Far — Every Project, A Grand Prix
            </p>
            <div className="h-px flex-1 bg-[rgba(201,147,58,0.25)]" />
            <p className="hidden sm:block font-[var(--font-mono)] text-[10px] tracking-[0.25em] text-[var(--color-text-secondary)] uppercase">
              Scroll — DRS is open
            </p>
          </div>
          <h2 className="font-[var(--font-display)] text-5xl sm:text-7xl font-bold uppercase tracking-tight leading-none text-[var(--color-chalk)]">
            The <span className="text-stroke-gold">Projects</span>
          </h2>
        </div>

        {/* The rail */}
        <motion.div
          ref={trackRef}
          className="flex gap-5 sm:gap-8 px-6 sm:px-12 lg:px-20 items-stretch"
          style={{ x }}
        >
          {projects.map((project, i) => (
            <RailCard key={project.id} project={project} index={i} />
          ))}

          {/* End card — the full championship */}
          <a
            href="https://github.com/Ritesh-ch7"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative shrink-0 w-[70vw] sm:w-[380px] h-[62vh] min-h-[420px] border border-dashed border-[rgba(201,147,58,0.35)] flex flex-col items-center justify-center gap-4 transition-colors duration-300 hover:border-[var(--color-gold)] hover:bg-[rgba(201,147,58,0.04)]"
          >
            <span className="font-[var(--font-display)] text-4xl sm:text-5xl font-bold uppercase tracking-tight text-stroke-chalk group-hover:text-stroke-gold transition-all text-center leading-none">
              Full
              <br />
              Season
            </span>
            <span className="font-[var(--font-mono)] text-[11px] tracking-[0.25em] uppercase text-[var(--color-text-secondary)] group-hover:text-[var(--color-gold)] transition-colors">
              Full championship on GitHub →
            </span>
          </a>
        </motion.div>

        {/* Lap progress — split into three sectors */}
        <div className="px-6 sm:px-12 lg:px-20 mt-8 sm:mt-10">
          <div className="flex justify-between mb-2 font-[var(--font-mono)] text-[9px] tracking-[0.3em] uppercase text-[var(--color-text-secondary)] opacity-70">
            <span>S1</span>
            <span>S2</span>
            <span>S3</span>
            <span className="text-[var(--color-gold)]">Season review</span>
          </div>
          <div className="h-px bg-[rgba(201,147,58,0.15)] relative">
            <motion.div
              className="absolute inset-y-0 left-0 origin-left bg-[var(--color-gold)]"
              style={{ scaleX: scrollYProgress, width: "100%" }}
            />
            {/* Sector splits */}
            {["33.333%", "66.666%"].map((left) => (
              <span
                key={left}
                className="absolute top-1/2 -translate-y-1/2 w-px h-2.5 bg-[rgba(201,147,58,0.5)]"
                style={{ left }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
