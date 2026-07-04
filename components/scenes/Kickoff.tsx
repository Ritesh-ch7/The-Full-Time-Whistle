"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { projects, type Project } from "@/data/projects";

/* ─── One fixture card on the rail ───────────────────────────────────────── */
function RailCard({ project, index }: { project: Project; index: number }) {
  const statusColour =
    project.status === "Shipped"
      ? "text-[var(--color-gold)]"
      : project.status === "In Progress"
      ? "text-[var(--color-amber)]"
      : "text-[var(--color-text-secondary)]";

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

      {/* Top row */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <span className="font-[var(--font-mono)] text-[10px] tracking-[0.3em] text-[var(--color-text-secondary)] uppercase">
            Fixture {String(index + 1).padStart(2, "0")}
          </span>
          <span className={`font-[var(--font-mono)] text-[10px] tracking-[0.2em] uppercase ${statusColour}`}>
            {project.status}
          </span>
        </div>

        <h3 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[var(--color-chalk)] leading-[0.95] mb-3 break-words group-hover:text-[var(--color-gold)] transition-colors duration-300">
          {project.name.replace(/[-_]/g, " ")}
        </h3>
        <p className="font-[var(--font-display)] text-sm sm:text-base font-semibold uppercase tracking-[0.14em] text-[var(--color-gold)] opacity-90">
          {project.problem}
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
          Match report
          <span className="inline-block transition-transform duration-300 group-hover:translate-x-2 text-[var(--color-gold)]">
            →
          </span>
        </span>
      </div>
    </a>
  );
}

/* ─── Scene — pinned horizontal fixture rail ─────────────────────────────── */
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

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -railRange]);

  return (
    <section
      id="halftime"
      ref={sectionRef}
      className="relative bg-[var(--color-pitch)]"
      // 1px of vertical scroll = 1px of horizontal glide
      style={{ height: `calc(100vh + ${railRange}px)` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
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
              The Fixture List
            </p>
            <div className="h-px flex-1 bg-[rgba(201,147,58,0.25)]" />
            <p className="hidden sm:block font-[var(--font-mono)] text-[10px] tracking-[0.25em] text-[var(--color-text-secondary)] uppercase">
              Scroll — the rail does the rest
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

          {/* End card — all fixtures */}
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
              All repos on GitHub →
            </span>
          </a>
        </motion.div>

        {/* Rail progress line */}
        <div className="px-6 sm:px-12 lg:px-20 mt-8 sm:mt-10">
          <div className="h-px bg-[rgba(201,147,58,0.15)] relative">
            <motion.div
              className="absolute inset-y-0 left-0 origin-left bg-[var(--color-gold)]"
              style={{ scaleX: scrollYProgress, width: "100%" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
