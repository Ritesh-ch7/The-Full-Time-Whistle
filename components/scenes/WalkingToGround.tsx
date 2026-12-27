"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useTransform,
} from "framer-motion";
import careerData from "@/data/career.json";
import { getLenis } from "@/components/SmoothScroll";
import { drawTear, TEAR_FROM, TEAR_TO } from "@/lib/tear";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/useMediaQuery";
import { useSectionProgress } from "@/lib/useSectionProgress";

interface Entry {
  id: string;
  institution: string;
  role: string;
  period: string;
  season: string;
}

/** The football name for each step, and one line on what it involved. */
const chapters: Record<string, { name: string; line?: string }> = {
  "edu-01": { name: "Grassroots", line: "Four years of computer science fundamentals." },
  "exp-01": { name: "Youth system", line: "Ran technical events and student activities in Hyderabad." },
  "exp-02": { name: "Vice-captain", line: "Led the student chapter and guided its organisers." },
  "exp-03": { name: "On trial", line: "Hands-on model and data work." },
  "exp-04": { name: "First contract", line: "Full-time, supporting project and product delivery." },
  "exp-05": { name: "Promoted", line: "Built software from development through to delivery." },
  "exp-06": { name: "New signing", line: "Building AI at the home of Hot Wheels." },
};

const entries = careerData as Entry[];

/** Drops the "· 11 mos" tail: durations go stale, dates don't. */
const dates = (period: string) => period.split("·")[0].trim();

/* One slot of scroll per chapter plus an opening beat, then the switch. */
const SLOTS = entries.length + 1;
const WALK_VH = SLOTS * 72;
const SWITCH_VH = 170;
const WALK_END = WALK_VH / (WALK_VH + SWITCH_VH);

/** The player steps onto the grass here, in seconds of footage. */
const PITCH_AT = 3.1;
/** …and that moment lands on the first professional contract. */
const PITCH_SLOT = (entries.findIndex((e) => e.season === "First Team") + 1) / SLOTS;
/** How far the camera has pushed in by the end of the walk. */
const FINAL_ZOOM = 1.1;

function footageTime(walk: number, duration: number) {
  return walk < PITCH_SLOT
    ? (walk / PITCH_SLOT) * PITCH_AT
    : PITCH_AT + ((walk - PITCH_SLOT) / (1 - PITCH_SLOT)) * (duration - 0.05 - PITCH_AT);
}

/**
 * Scrubs the film with scroll, then tears its last frame apart. Scroll only
 * sets a target; one frame loop eases towards it and never queues a seek while
 * the last is decoding. The film is fetched when the section is getting close.
 */
function useCareerFilm(
  sectionRef: RefObject<HTMLElement | null>,
  filmRef: RefObject<HTMLDivElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  src: string,
  tearing: boolean
) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    const film = filmRef.current;
    const canvas = canvasRef.current;
    if (!video || !section || !film || !canvas) return;

    let raf = 0;
    let shown = -1;
    let eased: number | null = null;
    let drawn = "";
    // Stands in for the last frame if the film hasn't loaded
    const still = new Image();

    const seek = (walk: number) => {
      if (video.readyState < 2 || video.seeking) return;
      const target = footageTime(walk, video.duration || 8);
      eased = eased === null ? target : eased + (target - eased) * 0.35;
      if (Math.abs(eased - shown) < 1 / 48) return;
      shown = eased;
      video.currentTime = eased;
    };

    const tear = (cut: number) => {
      const active = tearing && cut > TEAR_FROM;
      film.style.visibility = active ? "hidden" : "visible";
      canvas.style.visibility = active && cut < TEAR_TO ? "visible" : "hidden";
      if (!active || cut >= TEAR_TO) return;
      const key = `${cut.toFixed(4)} ${shown} ${video.seeking} ${canvas.clientWidth}x${canvas.clientHeight}`;
      if (key === drawn) return;
      drawn = key;
      drawTear(canvas, video.readyState >= 2 ? video : still, cut, FINAL_ZOOM);
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const rect = section.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / (rect.height - window.innerHeight)));
      seek(Math.min(1, p / WALK_END));
      tear(Math.max(0, (p - WALK_END) / (1 - WALK_END)));
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf);
        if (!entry.isIntersecting) return;
        if (video.getAttribute("src") !== src) {
          video.src = src;
          video.load();
          still.src = "/media/pitch.webp";
        }
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "150% 0px" }
    );
    io.observe(section);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [sectionRef, filmRef, canvasRef, src, tearing]);

  return videoRef;
}

/* ─── Scene 4: the career, walked from the tunnel to the pitch, until the
 *     football feed tears apart and race day is behind it ──────────────── */
export default function WalkingToGround() {
  const sectionRef = useRef<HTMLElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const tall = useMediaQuery("(max-width: 767px)");
  const videoRef = useCareerFilm(
    sectionRef,
    filmRef,
    canvasRef,
    tall ? "/media/tunnel-mobile.mp4" : "/media/tunnel.mp4",
    !reduced
  );
  const [active, setActive] = useState<number | null>(null);

  const progress = useSectionProgress(sectionRef);
  const walk = useTransform(progress, [0, WALK_END], [0, 1]);
  const cut = useTransform(progress, [WALK_END, 1], [0, 1]);

  useMotionValueEvent(walk, "change", (p) => {
    const i = Math.floor(p * SLOTS) - 1;
    setActive(i < 0 || i >= entries.length ? null : i);
  });

  // Academy years play as faded archive film; colour arrives with the pitch.
  const gray = useTransform(walk, [0, PITCH_SLOT * 0.75, PITCH_SLOT], [0.75, 0.6, 0]);
  const filter = useMotionTemplate`grayscale(${gray})`;
  const scale = useTransform(walk, [0, 1], [1.02, FINAL_ZOOM]);
  const introOpacity = useTransform(walk, [0, 0.7 / SLOTS, 1 / SLOTS], [1, 1, 0]);
  const introY = useTransform(walk, [0, 1 / SLOTS], [0, -40]);
  // The shade and the rail leave with the last chapter, before anything tears
  const furniture = useTransform(cut, [0, TEAR_FROM], [1, 0]);
  const railVisibility = useTransform(cut, (c) => (c >= TEAR_FROM ? "hidden" : "visible"));
  const feedOpacity = useTransform(cut, [0.1, 0.4], [1, reduced ? 0 : 1]);
  const wordScale = useTransform(cut, [0.3, 0.85], [1.18, 1]);

  const jumpTo = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    const y = top + ((i + 1.5) / SLOTS) * WALK_END * (el.offsetHeight - window.innerHeight);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y });
  };

  const entry = active === null ? null : entries[active];

  return (
    <section
      id="career"
      ref={sectionRef}
      className="relative bg-asphalt"
      style={{ height: `${WALK_VH + SWITCH_VH + 100}vh` }}
    >
      {/* Marks where football becomes Formula 1, for the menu bar and clock */}
      <div
        id="broadcast-switch"
        aria-hidden="true"
        className="absolute inset-x-0"
        style={{ top: `${WALK_VH}vh`, height: `${SWITCH_VH}vh` }}
      />

      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Behind the film the whole time */}
        <div className="absolute inset-0 grid place-items-center">
          <motion.p
            className="poster -skew-x-[8deg] whitespace-nowrap text-[min(17vw,42svh)] text-f1-red"
            style={{ scale: reduced ? 1 : wordScale }}
          >
            Race day
          </motion.p>
        </div>

        <motion.div ref={filmRef} className="absolute inset-0 bg-black" style={{ opacity: feedOpacity }}>
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{ filter, scale, backgroundImage: "url(/media/tunnel-start.webp)" }}
          >
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              preload="none"
              muted
              playsInline
              disablePictureInPicture
            />
          </motion.div>
          {/* Shade only where the words sit */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              opacity: furniture,
              background:
                "linear-gradient(to top, rgba(4,5,4,0.92) 0%, rgba(4,5,4,0.5) 30%, transparent 58%), linear-gradient(to right, rgba(4,5,4,0.5) 0%, transparent 50%)",
            }}
          />
        </motion.div>
        <canvas ref={canvasRef} aria-hidden="true" className="invisible absolute inset-0 h-full w-full" />

        <motion.h2
          className="poster type-1 absolute left-[var(--gutter)] bottom-[9vh] text-chalk"
          style={{ opacity: introOpacity, y: introY }}
        >
          Career journey
        </motion.h2>

        <AnimatePresence mode="wait">
          {entry && (
            <motion.article
              key={entry.id}
              className="absolute left-[var(--gutter)] right-[calc(var(--gutter)+2.5rem)] bottom-[8vh] max-w-[44rem]"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16, transition: { duration: 0.18 } }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="font-display text-xl sm:text-2xl font-bold leading-tight text-accent-gold">
                {chapters[entry.id]?.name ?? entry.season}
              </p>
              <h3 className="poster type-2 mt-2 text-chalk text-balance">{entry.role}</h3>
              <p className="mt-3 text-chalk sm:text-lg">
                {entry.institution}, {dates(entry.period)}
              </p>
              {chapters[entry.id]?.line && (
                <p className="mt-1 text-[rgba(240,237,230,0.8)]">{chapters[entry.id].line}</p>
              )}
            </motion.article>
          )}
        </AnimatePresence>

        {/* Chapter rail */}
        <motion.ol
          className="absolute right-[calc(var(--gutter)-0.9rem)] top-1/2 -translate-y-1/2 flex flex-col"
          style={{ opacity: furniture, visibility: railVisibility }}
        >
          {entries.map((e, i) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => jumpTo(i)}
                aria-label={`${chapters[e.id]?.name ?? e.season}: ${e.role}, ${e.institution}`}
                aria-current={active === i ? "step" : undefined}
                className="group grid h-11 w-11 place-items-center"
              >
                <span
                  className={`block w-[3px] transition-all duration-300 ${
                    active === i
                      ? "h-9 bg-accent-gold"
                      : "h-4 bg-[rgba(240,237,230,0.55)] group-hover:h-7 group-hover:bg-chalk"
                  }`}
                />
              </button>
            </li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
