"use client";

import { motion } from "framer-motion";

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/* ─── Interstitial — the TV coverage changes channel: football → F1 ─────── */
export default function BroadcastSwitch() {
  return (
    <section
      id="broadcast-switch"
      className="relative min-h-[80vh] py-24 bg-[var(--color-tunnel)] overflow-hidden flex items-center justify-center"
    >
      {/* Persistent faint scanlines — we are watching a feed */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.05]"
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent 0 2px, rgba(240,237,230,0.5) 2px 3px)",
        }}
        aria-hidden="true"
      />

      {/* Static burst — the channel change itself */}
      <motion.div
        className="absolute inset-0 pointer-events-none z-20"
        style={{ backgroundImage: NOISE, backgroundSize: "240px 240px" }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: [0, 0.85, 0.15, 0.65, 0.05, 0.35, 0] }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 1.1, times: [0, 0.12, 0.28, 0.42, 0.6, 0.75, 1], ease: "linear" }}
        aria-hidden="true"
      />

      {/* Glitch bars sweeping through during the burst */}
      {[
        { top: "22%", height: "34px", delay: 0.05 },
        { top: "61%", height: "12px", delay: 0.25 },
      ].map((bar) => (
        <motion.div
          key={bar.top}
          className="absolute left-0 right-0 z-20 pointer-events-none"
          style={{
            top: bar.top,
            height: bar.height,
            background: "rgba(240,237,230,0.08)",
            backdropFilter: "blur(2px)",
          }}
          initial={{ opacity: 0, x: 0 }}
          whileInView={{ opacity: [0, 1, 0, 1, 0], x: [0, -30, 20, -10, 0] }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9, delay: bar.delay, ease: "linear" }}
          aria-hidden="true"
        />
      ))}

      {/* Corner tags — broadcast furniture */}
      <div className="absolute top-6 left-6 font-[var(--font-mono)] text-[9px] tracking-[0.3em] uppercase text-[var(--color-text-secondary)] opacity-60">
        Broadcast switch
      </div>
      <div className="absolute top-6 right-6 flex items-center gap-2 font-[var(--font-mono)] text-[9px] tracking-[0.3em] uppercase text-[var(--color-text-secondary)]">
        <motion.span
          className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--color-f1-red)]"
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        />
        Live · Race Control
      </div>

      {/* The team radio card */}
      <motion.div
        className="relative z-10 w-full max-w-4xl mx-6"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ delay: 0.85, duration: 0.7, ease: "easeOut" }}
      >
        <p className="text-center font-[var(--font-mono)] text-[10px] sm:text-[11px] tracking-[0.4em] uppercase text-[var(--color-text-secondary)] mb-8">
          Full time at the ground — switching to race control
        </p>

        <div className="border border-[rgba(201,147,58,0.35)] bg-[rgba(10,10,10,0.92)] px-7 sm:px-10 py-8 sm:py-10">
          {/* Radio header — name stacked top-right, like the originals */}
          <div className="text-right mb-5" style={{ transform: "skewX(-8deg)" }}>
            <span className="block font-[var(--font-display)] text-3xl sm:text-4xl font-bold uppercase tracking-[0.08em] leading-none text-[var(--color-chalk)]">
              Ritesh
            </span>
            <span className="block font-[var(--font-display)] text-3xl sm:text-4xl font-bold uppercase tracking-[0.08em] leading-none text-[var(--color-gold)] mt-1">
              Radio
            </span>
          </div>

          {/* Car number + waveform row */}
          <div className="flex items-end gap-4 sm:gap-6 mb-10">
            <span
              className="font-[var(--font-display)] text-6xl sm:text-7xl font-bold leading-[0.85] text-stroke-gold select-none shrink-0"
              style={{ transform: "skewX(-8deg)" }}
            >
              7
            </span>

            {/* Waveform — dense bars rising off a glowing baseline */}
            <div
              className="flex-1"
              style={{ filter: "drop-shadow(0 0 6px rgba(201,147,58,0.55))" }}
              aria-hidden="true"
            >
              <div className="flex items-end justify-between gap-[2px] h-9">
                {[4, 6, 5, 8, 10, 7, 9, 12, 10, 8, 11, 14, 12, 9, 13, 11, 15, 12, 10, 14, 18, 16, 13, 17, 15, 12, 16, 20, 26, 32, 28, 22, 30, 25, 18, 22, 16, 13, 17, 14, 11, 15, 12, 9, 13, 10, 8, 11, 9, 7, 10, 8, 6, 9, 7, 5, 8, 6, 4, 5].map(
                  (h, i) => (
                    <motion.span
                      key={i}
                      className="flex-1 origin-bottom rounded-t-[1px] bg-[var(--color-gold)]"
                      style={{ height: h }}
                      animate={{ scaleY: [1, 0.7, 1] }}
                      transition={{
                        duration: 1.2 + (i % 6) * 0.13,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: (i % 9) * 0.07,
                      }}
                    />
                  )
                )}
              </div>
              <div className="h-[2px] bg-[var(--color-gold)] mt-[3px]" />
            </div>
          </div>

          {/* Driver message — from the cockpit, pinned to the right side */}
          <p className="ml-auto max-w-[85%] sm:max-w-[70%] text-right italic font-[var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight leading-[1.1] text-[var(--color-gold)]">
            &ldquo;Life is a race. Being in an F1 car just makes it more
            interesting.&rdquo;
          </p>

          {/* Pit wall reply — from the wall, pinned to the left side */}
          <div className="mr-auto max-w-[80%] sm:max-w-[55%] text-left mt-10">
            <p className="font-[var(--font-mono)] text-[9px] tracking-[0.35em] uppercase text-[var(--color-text-secondary)] mb-2">
              Pit Wall
            </p>
            <p className="italic font-[var(--font-display)] text-xl sm:text-2xl lg:text-3xl font-bold uppercase tracking-tight leading-[1.1] text-[var(--color-chalk)]">
              &ldquo;Copy that. Lights out soon.&rdquo;
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
