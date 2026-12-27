"use client";

import { useEffect, useRef } from "react";
import { useBandProgress } from "@/lib/useSectionProgress";

const heading = "I build things that learn.";
const paragraphs = [
  "I'm an AI engineer. Most days that means finding out why something that worked yesterday doesn't work today.",
  "On weekends I'm a football manager and an F1 strategist, both from my sofa.",
];

const UNLIT = 0.16;
/** How many letters are part-way lit at any moment. */
const EDGE = 5;
/** Heading letters are big and few, so each takes a larger share of the scroll. */
const HEADING_WEIGHT = 2.5;

/** Text split into letters, which stay grouped so words never break. */
function Letters({ text, weight = 1 }: { text: string; weight?: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter, j) => (
                <span key={j} data-letter={weight}>
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

/* ─── Scene 2: the talk before the match ────────────────────────────────── */
export default function TheTunnel() {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useBandProgress(ref, 0.88, 0.62);

  // One line of light runs through every letter in reading order. It follows
  // the scroll position, so scrolling up puts them out again in reverse.
  useEffect(() => {
    const letters = [...(ref.current?.querySelectorAll<HTMLElement>("[data-letter]") ?? [])];
    let total = 0;
    const starts = letters.map((el) => {
      const at = total;
      total += Number(el.dataset.letter);
      return at;
    });
    const shown: number[] = [];
    const light = (p: number) => {
      const reach = p * (total + EDGE);
      letters.forEach((el, i) => {
        const lit = Math.min(1, Math.max(0, (reach - starts[i]) / EDGE));
        if (lit === shown[i]) return;
        shown[i] = lit;
        el.style.opacity = String(UNLIT + (1 - UNLIT) * lit);
      });
    };
    light(progress.get());
    return progress.on("change", light);
  }, [progress]);

  return (
    <section
      id="dressing-room"
      className="relative overflow-hidden bg-tunnel px-[var(--gutter)] pt-[22vh] pb-[20vh]"
    >
      <div ref={ref} className="relative mx-auto grid max-w-[1500px] gap-x-12 gap-y-10 lg:grid-cols-2">
        <h2 className="poster type-1 max-w-[11ch] text-chalk">
          <Letters text={heading} weight={HEADING_WEIGHT} />
        </h2>
        <div className="grid gap-7">
          {paragraphs.map((text) => (
            <p
              key={text}
              className="max-w-[38ch] text-[clamp(1.2rem,1rem+0.75vw,1.6rem)] leading-[1.45] font-medium text-chalk text-pretty"
            >
              <Letters text={text} />
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
