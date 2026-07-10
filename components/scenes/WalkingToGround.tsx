"use client";

import { useRef, useEffect, RefObject, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type Variants,
} from "framer-motion";
import careerData from "@/data/career.json";
import { useSectionProgress } from "@/lib/useSectionProgress";
import { getLenis } from "@/components/SmoothScroll";

/* ─── Types ──────────────────────────────────────────────────────────── */
interface Entry {
  id: string;
  type: "education" | "experience";
  institution: string;
  role: string;
  period: string;
  season: string;
  badge: string;
  description: string;
}

/* ─── Chapter titles — the giant words that own each phase ───────────── */
const chapters: Record<string, { big: string; year: string }> = {
  "edu-01": { big: "Grassroots", year: "2020" },
  "exp-01": { big: "Youth System", year: "2022" },
  "exp-02": { big: "Youth Elite", year: "2023" },
  "exp-03": { big: "First Contract", year: "2024" },
  "exp-04": { big: "Second Contract", year: "2024" },
  "exp-05": { big: "Promoted", year: "Now" },
};

/* ─── Scroll → video.currentTime ─────────────────────────────────────
 * The smoothness trick:
 *  1. A passive scroll listener writes only to a targetTime ref (no DOM touch).
 *  2. A requestAnimationFrame loop reads targetTime and seeks the video.
 *  3. We skip a seek if the delta is < half a frame (1/48 s) to avoid
 *     flooding the decoder with near-identical seek requests.
 * ─────────────────────────────────────────────────────────────────── */
function useTunnelVideo(sectionRef: RefObject<HTMLElement | null>) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    // Keep the video paused — we drive it manually
    video.pause();

    const target = { time: 0 };
    const FPS = 24; // Source clip is authored at 24fps
    const FRAME = 1 / FPS;
    const HALF_FRAME = FRAME / 2;
    let raf: number;

    const tick = () => {
      if (video.readyState >= 2) {
        const delta = target.time - video.currentTime;
        if (Math.abs(delta) > HALF_FRAME) {
          video.currentTime = target.time;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      const duration = video.duration || 8;
      const rawTime = progress * duration;
      const snappedTime = Math.round(rawTime / FRAME) * FRAME;
      target.time = Math.min(duration, snappedTime);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [sectionRef]);

  return videoRef;
}

/* ─── Phase card — staggered field reveal ────────────────────────────── */
const cardStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
  exit: {},
};

const field: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.18 } },
};

function PhaseCard({ entry }: { entry: Entry }) {
  return (
    <motion.div
      className="absolute bottom-[9vh] sm:bottom-[11vh] left-4 sm:left-14 z-20 w-[92%] max-w-[420px] text-left"
      variants={cardStagger}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <div
        className="relative border-l-2 border-[var(--color-gold)] px-5 sm:px-7 py-5"
        style={{
          background:
            "linear-gradient(to right, rgba(4,8,6,0.85) 0%, rgba(4,8,6,0.55) 80%, rgba(4,8,6,0.2) 100%)",
          backdropFilter: "blur(14px)",
        }}
      >
        <motion.div variants={field} className="flex items-center gap-3 mb-3 flex-wrap">
          <span className="font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F6DEB0] font-bold uppercase px-2.5 py-1 bg-[rgba(201,147,58,0.12)] border border-[rgba(201,147,58,0.45)]">
            {entry.badge}
          </span>
          <span className="font-[var(--font-mono)] text-[9px] tracking-[0.25em] text-[var(--color-gold)] uppercase opacity-80">
            {entry.season}
          </span>
        </motion.div>

        <motion.h3
          variants={field}
          className="font-[var(--font-display)] text-2xl sm:text-[1.7rem] font-bold text-white uppercase tracking-tight leading-[1.02] mb-1.5"
        >
          {entry.institution}
        </motion.h3>

        <motion.p
          variants={field}
          className="font-[var(--font-display)] text-base sm:text-lg font-semibold uppercase tracking-[0.08em] text-[var(--color-gold)] mb-3"
        >
          {entry.role}
        </motion.p>

        <motion.p
          variants={field}
          className="font-[var(--font-body)] text-[13px] sm:text-sm text-gray-300 leading-relaxed mb-3"
        >
          {entry.description}
        </motion.p>

        <motion.p
          variants={field}
          className="font-[var(--font-mono)] text-[10px] text-gray-400 tracking-[0.15em] uppercase"
        >
          {entry.period}
        </motion.p>
      </div>
    </motion.div>
  );
}

/* ─── Giant chapter title — masked slide reveal on every phase change ── */
function ChapterTitle({ entry }: { entry: Entry }) {
  const chapter = chapters[entry.id] ?? { big: entry.season, year: "" };
  return (
    <div className="absolute right-10 sm:right-28 top-[16%] sm:top-[18%] z-20 text-right pointer-events-none max-w-[70vw]">
      <div className="overflow-hidden">
        <motion.p
          initial={{ y: "110%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-110%", transition: { duration: 0.25, ease: "easeIn" } }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="font-[var(--font-mono)] text-xs sm:text-sm tracking-[0.5em] text-[var(--color-gold)] uppercase mb-2"
        >
          {chapter.year}
        </motion.p>
      </div>
      <div className="overflow-hidden pb-1">
        <motion.h3
          initial={{ y: "115%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-115%", transition: { duration: 0.3, ease: "easeIn" } }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
          className="font-[var(--font-display)] font-bold uppercase leading-[0.9] tracking-tight text-stroke-chalk text-[clamp(2.6rem,8vw,7rem)]"
          style={{ textShadow: "0 4px 40px rgba(0,0,0,0.6)" }}
        >
          {chapter.big}
        </motion.h3>
      </div>
    </div>
  );
}

/* ─── Main ───────────────────────────────────────────────────────────── */
export default function WalkingToGround() {
  const sectionRef = useRef<HTMLElement>(null);
  const entries = careerData as Entry[];
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);
  const [minute, setMinute] = useState(0);

  const slots = entries.length + 2;
  const progress = useSectionProgress(sectionRef);

  useMotionValueEvent(progress, "change", (latest) => {
    setMinute(Math.min(90, Math.round(latest * 90)));

    const firstCardStart = 1 / slots;
    const lastCardEnd = (entries.length + 1) / slots;

    if (latest < firstCardStart || latest > lastCardEnd) {
      setActiveCardIndex(null);
      return;
    }

    const nextIndex = Math.floor(latest * slots) - 1;
    const clamped = Math.max(0, Math.min(entries.length - 1, nextIndex));
    setActiveCardIndex(clamped);
  });

  /* Cinema choreography */
  // Slow push-in: the camera creeps forward the whole walk
  const videoScale = useTransform(progress, [0, 1], [1.02, 1.12]);
  // Colour grade arc: academy years play as desaturated archive footage,
  // the present is warm, saturated live broadcast
  const gradeGray = useTransform(progress, [0, 0.72], [0.8, 0]);
  const gradeSat = useTransform(progress, [0, 0.85], [0.85, 1.14]);
  const gradeBright = useTransform(progress, [0, 0.9], [0.92, 1.05]);
  // Rack focus: a quick blur pull on every chapter cut
  const focusBlur = useMotionValue(0);
  const videoFilter = useMotionTemplate`grayscale(${gradeGray}) saturate(${gradeSat}) brightness(${gradeBright}) blur(${focusBlur}px)`;
  // Archive scanlines dissolve as the footage becomes "live"
  const scanOpacity = useTransform(progress, [0, 0.55], [0.16, 0]);
  const archiveTagOpacity = useTransform(progress, [0.02, 0.08, 0.5, 0.58], [0, 1, 1, 0]);
  const liveTagOpacity = useTransform(progress, [0.58, 0.66], [0, 1]);
  // Warm light leak as the pitch gets close
  const leakOpacity = useTransform(progress, [0.6, 0.95], [0, 0.55]);
  // Anamorphic curtain: the letterbox opens wide, then settles
  const barHeight = useTransform(progress, [0, 0.09], ["15vh", "6vh"]);
  // Hard cut to black at the final frame
  const endCut = useTransform(progress, [0.982, 1], [0, 1]);
  // Tunnel vignette opens up as the pitch light gets closer
  const vignette = useTransform(progress, [0, 0.85], [0.8, 0.25]);
  // Header steps aside once the walk begins
  const headerOpacity = useTransform(progress, [0, 0.07, 0.13], [1, 1, 0]);
  const headerY = useTransform(progress, [0.07, 0.13], [0, -30]);
  // Narrative bookends
  const introOpacity = useTransform(progress, [0.01, 0.05, 1 / slots], [0, 1, 0]);
  const introY = useTransform(progress, [0.01, 1 / slots], [20, -30]);
  const outroStart = (entries.length + 1) / slots;
  const outroOpacity = useTransform(progress, [outroStart, outroStart + 0.05, 0.97, 1], [0, 1, 1, 0]);
  const outroScale = useTransform(progress, [outroStart, 1], [0.94, 1.04]);
  // Season rail fill
  const railFill = useTransform(
    progress,
    [1 / slots, (entries.length + 1) / slots],
    ["0%", "100%"]
  );

  // Rack focus: pull the lens on every chapter cut
  useEffect(() => {
    if (activeCardIndex === null) return;
    const controls = animate(focusBlur, [0, 5, 0], {
      duration: 0.6,
      times: [0, 0.3, 1],
      ease: "easeOut",
    });
    return () => controls.stop();
  }, [activeCardIndex, focusBlur]);

  const videoRef = useTunnelVideo(sectionRef);
  const sectionHeight = `${(entries.length + 3) * 100}vh`;

  const jumpToPhase = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    const scrollable = el.offsetHeight - window.innerHeight;
    const target = sectionTop + ((idx + 1.5) / slots) * scrollable;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  };

  const activeEntry = activeCardIndex !== null ? entries[activeCardIndex] : null;
  const activeChapter = activeEntry ? chapters[activeEntry.id] : null;

  return (
    <section id="walking-to-ground" ref={sectionRef} style={{ height: sectionHeight }}>
      <div className="sticky top-0 h-screen overflow-hidden bg-black">
        {/* Full-bleed film frame — push-in + scroll-graded colour */}
        <motion.div
          className="absolute inset-0"
          style={{ scale: videoScale, filter: videoFilter }}
        >
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover object-center"
            src="/footenter.mp4"
            preload="auto"
            muted
            playsInline
            disablePictureInPicture
          />
        </motion.div>

        {/* Archive scanlines — dissolve as the footage goes live */}
        <motion.div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            opacity: scanOpacity,
            background:
              "repeating-linear-gradient(0deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 1px, transparent 1px, transparent 3px)",
          }}
        />

        {/* Warm light leak — the pitch bleeding into the tunnel */}
        <motion.div className="absolute inset-0 z-10 pointer-events-none" style={{ opacity: leakOpacity }}>
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 55% 45% at 50% 28%, rgba(255,214,140,0.4) 0%, transparent 70%)",
            }}
            animate={{ opacity: [0.75, 1, 0.75], x: [-14, 14, -14] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>

        {/* Tunnel vignette — heavy at kickoff, opens toward the light */}
        <motion.div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            opacity: vignette,
            background:
              "radial-gradient(ellipse 70% 60% at 50% 45%, transparent 30%, rgba(0,0,0,0.9) 100%)",
          }}
        />

        {/* Legibility gradients */}
        <div
          className="absolute bottom-0 left-0 right-0 h-72 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)" }}
        />
        <div
          className="absolute inset-y-0 left-0 w-[42%] z-10 pointer-events-none"
          style={{ background: "linear-gradient(to right, rgba(0,0,0,0.5) 0%, transparent 100%)" }}
        />

        {/* Camera flash at every phase change — paparazzi in the tunnel */}
        <AnimatePresence>
          {activeCardIndex !== null && (
            <motion.div
              key={`flash-${activeCardIndex}`}
              className="absolute inset-0 z-20 pointer-events-none bg-white"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.22, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, times: [0, 0.12, 1], ease: "easeOut" }}
            />
          )}
        </AnimatePresence>

        {/* ── Film letterbox bars with broadcast HUD ── */}
        <motion.div
          className="absolute top-0 left-0 right-0 min-h-[42px] z-30 bg-black border-b border-[rgba(201,147,58,0.25)] flex items-end justify-between px-4 sm:px-8 pb-1.5"
          initial={{ y: "-100%" }}
          whileInView={{ y: "0%" }}
          viewport={{ margin: "-10% 0px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: barHeight }}
        >
          <span className="font-[var(--font-mono)] text-[9px] tracking-[0.3em] text-[rgba(240,237,230,0.5)] uppercase">
            Matchday — The Career Film
          </span>
          <span className="font-[var(--font-mono)] text-[9px] tracking-[0.3em] text-[var(--color-gold)] uppercase tabular-nums">
            {String(minute).padStart(2, "0")}&rsquo;00
          </span>
        </motion.div>
        <motion.div
          className="absolute bottom-0 left-0 right-0 min-h-[42px] z-30 bg-black border-t border-[rgba(201,147,58,0.25)] flex items-start justify-between px-4 sm:px-8 pt-1.5"
          initial={{ y: "100%" }}
          whileInView={{ y: "0%" }}
          viewport={{ margin: "-10% 0px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: barHeight }}
        >
          <span className="flex items-center gap-2 font-[var(--font-mono)] text-[9px] tracking-[0.3em] text-[rgba(240,237,230,0.5)] uppercase">
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent-red)]"
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
            Rec · Tunnel Cam 04
          </span>
          <span className="font-[var(--font-mono)] text-[9px] tracking-[0.3em] text-[var(--color-gold)] uppercase">
            {activeEntry && activeChapter
              ? `Phase ${String((activeCardIndex ?? 0) + 1).padStart(2, "0")} / ${String(entries.length).padStart(2, "0")} — ${activeChapter.big}`
              : "Pre-Match"}
          </span>
        </motion.div>

        {/* Footage status tags — archive years become a live broadcast */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 z-30 pt-2.5 pointer-events-none"
          style={{ top: barHeight }}
        >
          <motion.span
            className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-[var(--font-mono)] text-[9px] tracking-[0.35em] uppercase text-[rgba(240,237,230,0.55)] border border-[rgba(240,237,230,0.2)] px-3 py-1"
            style={{ opacity: archiveTagOpacity }}
          >
            Archive Footage · Academy Years
          </motion.span>
          <motion.span
            className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap flex items-center gap-2 font-[var(--font-mono)] text-[9px] tracking-[0.35em] uppercase text-[var(--color-chalk)] border border-[rgba(178,34,34,0.6)] bg-[rgba(178,34,34,0.15)] px-3 py-1"
            style={{ opacity: liveTagOpacity }}
          >
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent-red)]"
              animate={{ opacity: [1, 0.25, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            Live · First Team
          </motion.span>
        </motion.div>

        {/* Editorial header — steps aside once the walk begins */}
        <motion.div
          className="absolute top-[9vh] left-4 sm:left-14 z-20 pointer-events-none max-w-xl"
          style={{ opacity: headerOpacity, y: headerY }}
        >
          <div className="flex items-baseline gap-4 mb-2">
            <span className="font-[var(--font-display)] font-bold text-stroke-gold tracking-tight text-3xl sm:text-4xl">
              04
            </span>
            <p className="font-[var(--font-mono)] text-[10px] sm:text-xs tracking-[0.4em] text-[var(--color-gold)] uppercase">
              The Tunnel Walk
            </p>
          </div>
          <h2 className="font-[var(--font-display)] text-4xl sm:text-5xl font-bold text-white uppercase tracking-tight leading-none">
            Career <span className="text-stroke-chalk">Journey</span>
          </h2>
        </motion.div>

        {/* Narrative bookends */}
        <motion.p
          className="absolute inset-x-0 top-[42%] z-20 text-center pointer-events-none font-[var(--font-display)] text-2xl sm:text-4xl font-bold uppercase tracking-[0.08em] text-[var(--color-chalk)]"
          style={{ opacity: introOpacity, y: introY, textShadow: "0 4px 30px rgba(0,0,0,0.8)" }}
        >
          Every career starts in a tunnel.
        </motion.p>
        <motion.div
          className="absolute inset-x-0 top-[40%] z-20 text-center pointer-events-none"
          style={{ opacity: outroOpacity, scale: outroScale }}
        >
          <p className="font-[var(--font-display)] text-3xl sm:text-5xl font-bold uppercase tracking-tight text-stroke-gold leading-none mb-3">
            The walk continues
          </p>
          <p className="font-[var(--font-mono)] text-[10px] tracking-[0.4em] text-[var(--color-chalk)] uppercase opacity-80">
            Next — The Work
          </p>
        </motion.div>

        {/* Giant chapter title */}
        <AnimatePresence mode="wait">
          {activeEntry && <ChapterTitle key={activeEntry.id} entry={activeEntry} />}
        </AnimatePresence>

        {/* Season rail — dots only, clickable */}
        <div className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 z-20">
          <div className="relative flex flex-col justify-between items-center h-[38vh] py-1">
            <div className="absolute inset-y-1 w-px bg-[rgba(201,147,58,0.25)]" />
            <motion.div
              className="absolute top-1 w-px bg-[var(--color-gold)]"
              style={{ height: railFill, boxShadow: "0 0 8px rgba(232,160,32,0.6)" }}
            />
            {entries.map((entry, i) => (
              <button
                key={entry.id}
                onClick={() => jumpToPhase(i)}
                aria-label={`Jump to ${chapters[entry.id]?.big ?? entry.season} — ${entry.institution}`}
                className="relative z-10 p-1.5 cursor-pointer"
              >
                <motion.span
                  className="block w-2 h-2 rotate-45 border"
                  animate={
                    activeCardIndex === i
                      ? {
                          scale: 1.5,
                          backgroundColor: "var(--color-gold)",
                          borderColor: "var(--color-amber)",
                          boxShadow: "0 0 12px rgba(232,160,32,0.8)",
                        }
                      : {
                          scale: 1,
                          backgroundColor: "rgba(10,10,10,0.8)",
                          borderColor: "rgba(201,147,58,0.5)",
                          boxShadow: "0 0 0px rgba(232,160,32,0)",
                        }
                  }
                  transition={{ duration: 0.25 }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Phase card */}
        <AnimatePresence mode="wait">
          {activeEntry && <PhaseCard key={activeEntry.id} entry={activeEntry} />}
        </AnimatePresence>

        {/* Hard cut to black on the final frame */}
        <motion.div
          className="absolute inset-0 z-40 bg-black pointer-events-none"
          style={{ opacity: endCut }}
        />
      </div>
    </section>
  );
}
