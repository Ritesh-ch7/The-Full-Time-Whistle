"use client";

import { useRef } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { useSectionProgress } from "@/lib/useSectionProgress";

const headline = "I build things that learn.";

const paragraphs = [
  "I'm a software engineer working in machine learning — the kind of work where you spend three days debugging a pipeline, and the moment it finally works feels like a last-minute winner.",
  "I watch football the way most people watch films. Tactical, emotional, occasionally shouting at the screen. I play it too — badly enough to stay humble, good enough to keep coming back.",
  "F1 is my other obsession. Not just the racing — the data, the strategy, the margins. There's a reason I ended up in ML.",
  "This site is my corner of the internet. Projects I've built, thoughts I've had, and the occasional post that's half technical write-up, half match analysis.",
];

const quote = "The best players make the people around them better.";

/* ─── One word that brightens as scroll passes its slot ─────────────────── */
function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.28em]">
      {children}
    </motion.span>
  );
}

/* ─── Scene 2 — pinned manifesto, revealed word by word with scroll ──────── */
export default function TheTunnel() {
  const sectionRef = useRef<HTMLElement>(null);
  // Live-measured progress through the pinned section — immune to the stale
  // element-offset issue that froze the word reveal partway through.
  const scrollYProgress = useSectionProgress(sectionRef);

  // Assign every word a slice of scroll progress
  const headlineWords = headline.split(" ");
  const bodyWords = paragraphs.map((p) => p.split(" "));
  const totalWords =
    headlineWords.length + bodyWords.reduce((n, w) => n + w.length, 0);

  const REVEAL_START = 0.06;
  const REVEAL_END = 0.82;
  const step = (REVEAL_END - REVEAL_START) / totalWords;
  let wordIndex = 0;
  const nextRange = (): [number, number] => {
    const start = REVEAL_START + wordIndex * step;
    wordIndex += 1;
    return [start, start + step * 1.6];
  };

  // Ambience tied to the walk: pitch-light ahead brightens, quote lands last
  const lightBleed = useTransform(scrollYProgress, [0.4, 0.95], [0.25, 1]);
  const quoteOpacity = useTransform(scrollYProgress, [0.84, 0.94], [0, 1]);
  const quoteY = useTransform(scrollYProgress, [0.84, 0.94], [36, 0]);

  return (
    <section ref={sectionRef} id="dressing-room" className="relative h-[340vh] bg-[var(--color-tunnel)]">
      <div className="sticky top-0 h-screen overflow-hidden flex items-center">
        {/* Tunnel vignette — left and right walls */}
        <div
          className="absolute inset-0 pointer-events-none vignette"
          style={{
            boxShadow:
              "inset 120px 0 160px rgba(0,0,0,0.85), inset -120px 0 160px rgba(0,0,0,0.85)",
          }}
        />

        {/* Warm light bleed at the bottom — the pitch ahead, brightening */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none"
          style={{
            opacity: lightBleed,
            background:
              "linear-gradient(to top, rgba(201,147,58,0.16) 0%, transparent 100%)",
          }}
        />

        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 sm:px-10">
          {/* Editorial section label */}
          <div className="flex items-baseline gap-4 mb-10 sm:mb-14">
            <span className="font-[var(--font-display)] text-sm font-bold text-stroke-gold tracking-tight text-3xl sm:text-4xl">
              02
            </span>
            <p className="font-[var(--font-mono)] text-[10px] sm:text-xs tracking-[0.4em] text-[var(--color-gold)] uppercase">
              The Dressing Room
            </p>
            <div className="h-px flex-1 bg-[rgba(201,147,58,0.25)]" />
          </div>

          {/* Headline — big display type, word by word */}
          <p className="font-[var(--font-display)] text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[var(--color-chalk)] leading-[1.02] mb-8 sm:mb-10">
            {headlineWords.map((word, i) => (
              <Word key={`h-${i}`} progress={scrollYProgress} range={nextRange()}>
                {word}
              </Word>
            ))}
          </p>

          {/* Body — reads itself to you as you scroll */}
          <div className="space-y-5">
            {bodyWords.map((words, pIdx) => (
              <p
                key={pIdx}
                className="font-[var(--font-body)] text-base sm:text-xl leading-relaxed text-[var(--color-chalk)]"
              >
                {words.map((word, i) => (
                  <Word key={`${pIdx}-${i}`} progress={scrollYProgress} range={nextRange()}>
                    {word}
                  </Word>
                ))}
              </p>
            ))}
          </div>

          {/* Quote — the last thing to land before the pitch */}
          <motion.blockquote
            className="mt-10 sm:mt-12 border-l-2 border-[var(--color-gold)] pl-5 font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--color-gold)] leading-snug tracking-wide"
            style={{ opacity: quoteOpacity, y: quoteY }}
          >
            &ldquo;{quote}&rdquo;
          </motion.blockquote>
        </div>
      </div>
    </section>
  );
}
