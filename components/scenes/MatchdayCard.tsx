"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/useMediaQuery";
import { seasonLabel } from "@/lib/season";

/** "Wednesday 23 December · Season 2026/27", filled in on the client. */
function Fixture() {
  const [text, setText] = useState("");
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const now = new Date();
      const day = now.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });
      setText(`${day}, season ${seasonLabel(now)}`);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return <span className="inline-block min-h-[1.25em]">{text || "\u00a0"}</span>;
}

const teamSheet = [
  { term: "Now playing for", detail: "Mattel, AI Engineer" },
  { term: "Position", detail: "Generative AI, voice agents, backend APIs" },
  { term: "Home ground", detail: "Hyderabad, India" },
];

/* ─── Scene 1: the floodlights come on over a night match ───────────────── */
export default function MatchdayCard() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const portrait = useMediaQuery("(max-width: 767px)");
  const [ready, setReady] = useState(false);

  // Pick the video only after hydration so phones never fetch the wide cut.
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const filmY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const filmScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.16]);
  const firstX = useTransform(scrollYProgress, [0, 1], ["0%", "-14%"]);
  const lastX = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const dim = useTransform(scrollYProgress, [0.2, 0.95], [0, 1]);

  return (
    <section
      id="matchday-card"
      ref={sectionRef}
      className="relative h-[100svh] min-h-[620px] overflow-hidden bg-pitch"
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{
          y: reduced ? 0 : filmY,
          scale: reduced ? 1 : filmScale,
          backgroundImage: "url(/media/stadium.webp)",
        }}
      >
        {ready && !reduced && (
          <video
            key={portrait ? "tall" : "wide"}
            className="h-full w-full object-cover"
            src={portrait ? "/media/stadium-mobile.mp4" : "/media/stadium.mp4"}
            poster="/media/stadium.webp"
            autoPlay
            muted
            loop
            playsInline
          />
        )}
      </motion.div>

      {/* Night grade: keeps the stands and lights, sinks the pitch for the type */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(6,10,6,0.55) 0%, rgba(6,10,6,0.12) 26%, rgba(6,10,6,0.5) 58%, rgba(6,8,6,0.95) 100%)",
        }}
      />
      <div aria-hidden="true" className="floodlights absolute inset-0 bg-[#030503]" />

      <div className="relative z-10 flex h-full flex-col justify-end px-[var(--gutter)] pb-6 sm:pb-8">
        <h1 className="poster type-hero text-chalk">
          <span className="sr-only">Ritesh Chintakindi</span>
          <motion.span
            aria-hidden="true"
            className="flex items-end gap-[3vw]"
            style={{ x: reduced ? 0 : firstX }}
          >
            <span className="block overflow-hidden pt-[0.06em] -mt-[0.06em]">
              <span className="rise block" style={{ animationDelay: "0.55s" }}>
                Ritesh
              </span>
            </span>
          </motion.span>
          <motion.span
            aria-hidden="true"
            className="block overflow-hidden pt-[0.06em] -mt-[0.02em]"
            style={{ x: reduced ? 0 : lastX }}
          >
            <span className="rise block" style={{ animationDelay: "0.68s" }}>
              Chintakindi
            </span>
          </motion.span>
        </h1>

        <div
          className="settle mt-6 sm:mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)] lg:items-end"
          style={{ animationDelay: "1.15s" }}
        >
          <div>
            <p className="max-w-[34ch] text-lg sm:text-xl leading-snug font-medium text-chalk text-pretty">
              I build AI agents, voice systems and the APIs that keep them running.
            </p>
            <div className="mt-5 flex items-center gap-7">
              <a
                href="#work"
                className="label bg-arsenal px-6 py-3 text-[#fff] transition-colors hover:bg-chalk hover:text-ink"
              >
                See my work
              </a>
              <a href="#contact" className="label sweep pb-0.5">
                Get in touch
              </a>
            </div>
          </div>

          <dl className="hidden sm:grid grid-cols-3 gap-6 border-t border-[rgba(240,237,230,0.3)] pt-4">
            {teamSheet.map(({ term, detail }) => (
              <div key={term}>
                <dt className="text-sm text-[rgba(240,237,230,0.72)]">{term}</dt>
                <dd className="label mt-1 text-balance">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <p
        className="settle label absolute z-10 top-[4.75rem] left-[var(--gutter)] text-chalk"
        style={{ animationDelay: "1.3s" }}
      >
        <Fixture />
      </p>

      <motion.div
        aria-hidden="true"
        className="absolute inset-0 z-20 bg-tunnel pointer-events-none"
        style={{ opacity: dim }}
      />
    </section>
  );
}
