"use client";

import { useEffect, useRef } from "react";
import { animate } from "framer-motion";
import { humanStats, technicalStats, type Stat } from "@/data/stats";
import { usePrefersReducedMotion } from "@/lib/useMediaQuery";
import { useReplay } from "@/lib/useReplay";

/** Rolls up from zero on every visit; the final value is what's in the HTML. */
function Figure({ stat }: { stat: Stat }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useReplay(ref, 0.9);
  const reduced = usePrefersReducedMotion();
  const final = `${stat.value}${stat.suffix ?? ""}`;

  useEffect(() => {
    const el = ref.current;
    const m = stat.value.match(/^([\d,]+)$/);
    if (!el || !inView || !m || reduced) return;
    const controls = animate(0, Number(m[1].replaceAll(",", "")), {
      duration: 1.3,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = `${Math.round(v).toLocaleString("en-GB")}${stat.suffix ?? ""}`;
      },
    });
    return () => {
      controls.stop();
      el.textContent = final;
    };
  }, [inView, stat, reduced, final]);

  return (
    <span ref={ref} className="tabular-nums">
      {final}
    </span>
  );
}

function Board({ title, stats, accent }: { title: string; stats: Stat[]; accent: string }) {
  return (
    <div>
      <h3 className="font-display text-2xl font-bold text-chalk">{title}</h3>
      <dl className="mt-5">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex items-baseline justify-between gap-6 border-t border-[rgba(240,237,230,0.22)] py-2.5"
          >
            <dt className="text-[rgba(240,237,230,0.86)]">{s.label}</dt>
            <dd className={`font-display text-3xl sm:text-4xl font-extrabold leading-none ${accent}`}>
              <Figure stat={s} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ─── Scene 7: the numbers from both sides ──────────────────────────────── */
export default function HalfTime() {
  return (
    <section
      id="stats"
      className="relative px-[var(--gutter)] py-[13vh]"
      style={{ background: "linear-gradient(100deg, #12331B 0%, #0C1A0C 46%, #1A0A0B 54%, #4A0C10 100%)" }}
    >
      <div className="mx-auto max-w-[1500px]">
        <h2 className="poster type-1 text-chalk">By the numbers</h2>
        <div className="mt-[6vh] grid gap-x-[10vw] gap-y-16 md:grid-cols-2">
          <Board title="At the desk" stats={technicalStats} accent="text-accent-gold" />
          <Board title="Away from the desk" stats={humanStats} accent="text-chalk" />
        </div>
      </div>
    </section>
  );
}
