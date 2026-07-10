"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

/**
 * The five red lights. On one by one… then out. Away we go.
 * Runs its sequence once, when scrolled into view.
 */
export default function StartLights({ caption }: { caption: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  // 0 → dark · 1–5 → that many columns lit · 6 → lights out
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 1; i <= 5; i++) {
      timers.push(setTimeout(() => setStage(i), 400 + i * 520));
    }
    // The hold before lights out — the longest second in sport
    timers.push(setTimeout(() => setStage(6), 400 + 5 * 520 + 1100));
    return () => timers.forEach(clearTimeout);
  }, [inView]);

  const lightsOut = stage === 6;

  return (
    <div ref={ref} aria-hidden="true">
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="h-px flex-1 bg-[rgba(201,147,58,0.25)]" />

        {/* Gantry — five columns of two lamps */}
        <div className="flex gap-2.5 sm:gap-3.5 border border-[rgba(201,147,58,0.25)] bg-[rgba(10,10,10,0.9)] px-4 py-3">
          {[0, 1, 2, 3, 4].map((col) => {
            const lit = !lightsOut && stage > col;
            return (
              <div key={col} className="flex flex-col gap-2">
                {[0, 1].map((lamp) => (
                  <span
                    key={lamp}
                    className="block w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-all duration-150"
                    style={{
                      background: lit ? "var(--color-f1-red)" : "rgba(240,237,230,0.07)",
                      boxShadow: lit
                        ? "0 0 12px rgba(225,6,0,0.9), 0 0 28px rgba(225,6,0,0.45)"
                        : "none",
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>

        <div className="h-px flex-1 bg-[rgba(201,147,58,0.25)]" />
      </div>

      {/* The call */}
      <div className="h-8 mt-5 text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={lightsOut ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="font-[var(--font-mono)] text-[10px] tracking-[0.35em] uppercase text-[var(--color-gold)]"
        >
          {caption}
        </motion.p>
      </div>
    </div>
  );
}
