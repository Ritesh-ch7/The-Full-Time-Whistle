"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import Marquee from "@/components/ui/Marquee";
import StartLights from "@/components/ui/StartLights";

const links = [
  { label: "GitHub", value: "github.com/Ritesh-ch7", href: "https://github.com/Ritesh-ch7" },
  { label: "Medium", value: "@riteshchintakindi", href: "https://medium.com/@riteshchintakindi" },
  { label: "Email", value: "riteshchintakindi@gmail.com", href: "mailto:riteshchintakindi@gmail.com" },
];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.1, ease: "easeOut" as const },
  }),
};

export default function FinalWhistle() {
  const sectionRef = useRef<HTMLElement>(null);

  // Parallax: floodlight sweeps down while the scoreboard rises to meet you
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], ["-25%", "25%"]);
  const boardY = useTransform(scrollYProgress, [0, 1], [80, -80]);

  return (
    <section
      id="post-match"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col justify-center bg-[var(--color-tunnel)] py-24 overflow-hidden"
    >
      {/* Floodlight glow from top — parallax layer */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          y: glowY,
          background:
            "radial-gradient(ellipse 50% 35% at 50% -5%, rgba(201,147,58,0.14) 0%, transparent 70%)",
        }}
      />

      {/* Full-time marquee — giant hollow type drifting across the pitch */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="mb-14 sm:mb-20 border-y border-[rgba(201,147,58,0.2)] py-4"
      >
        <Marquee
          items={["Season Complete", "Get in Touch", "Next Round: Yours", "Box Box Box"]}
          duration={22}
          className="font-[var(--font-display)] font-bold uppercase tracking-tight text-5xl sm:text-7xl leading-none text-stroke-gold"
        />
      </motion.div>

      <motion.div
        className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center"
        style={{ y: boardY }}
      >
        {/* Scoreboard */}
        <motion.div
          className="mb-12"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={0}
        >
          <p className="font-[var(--font-mono)] text-[10px] tracking-[0.4em] text-[var(--color-text-secondary)] uppercase mb-6">
            08 · End of Season · Championship Standings
          </p>
          <div className="font-[var(--font-display)] font-bold tracking-tight leading-none flex flex-col items-center gap-4 sm:gap-6">
            <div className="flex items-baseline justify-center gap-4 sm:gap-8 flex-wrap text-4xl sm:text-6xl lg:text-7xl">
              <span className="text-[var(--color-gold)]">P1</span>
              <span className="text-[var(--color-chalk)]">RITESH</span>
              <span className="font-[var(--font-mono)] text-sm sm:text-base tracking-[0.2em] text-[var(--color-text-secondary)]">
                25 PTS
              </span>
            </div>
            <div className="flex items-baseline justify-center gap-4 sm:gap-8 flex-wrap text-3xl sm:text-5xl lg:text-6xl opacity-90">
              <span className="text-stroke-chalk">P2</span>
              <span className="text-stroke-chalk">YOU</span>
              <span className="font-[var(--font-mono)] text-sm sm:text-base tracking-[0.2em] text-[var(--color-gold)]">
                24.999 PTS
              </span>
            </div>
          </div>
        </motion.div>

        {/* Tagline */}
        <motion.p
          className="font-[var(--font-body)] text-[var(--color-text-secondary)] text-base sm:text-lg max-w-md mx-auto mb-14 leading-relaxed"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={1}
        >
          Always up for a good conversation about ML, football, F1 — or ideally
          all three at once.
        </motion.p>

        {/* The next race — lights out when you are */}
        <motion.div
          className="mb-10"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={2}
        >
          <p className="font-[var(--font-mono)] text-[10px] tracking-[0.35em] uppercase text-[var(--color-text-secondary)] mb-8">
            The next Grand Prix isn&rsquo;t on the calendar yet
          </p>
          <StartLights caption="Lights out when you are — the next race is yours" />
        </motion.div>

        {/* Giant contact CTA */}
        <motion.a
          href="mailto:riteshchintakindi@gmail.com"
          className="group block mb-16"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={2}
        >
          <span className="font-[var(--font-display)] font-bold uppercase tracking-tight leading-none text-[clamp(3rem,10vw,8rem)] text-stroke-gold group-hover:text-[var(--color-gold)] transition-colors duration-300">
            Let&rsquo;s Talk
          </span>
          <span className="block mt-4 font-[var(--font-mono)] text-[11px] tracking-[0.3em] uppercase text-[var(--color-text-secondary)] group-hover:text-[var(--color-chalk)] transition-colors">
            Open team radio · riteshchintakindi@gmail.com ↗
          </span>
        </motion.a>

        {/* Contact links — tunnel interview board */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 border-t border-b border-[rgba(201,147,58,0.2)] divide-y sm:divide-y-0 sm:divide-x divide-[rgba(201,147,58,0.15)] mb-12"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
        >
          {links.map((link) => (
            <motion.a
              key={link.href}
              href={link.href}
              target={link.href.startsWith("mailto") ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="group px-6 py-5 text-left hover:bg-[rgba(201,147,58,0.05)] transition-colors duration-200"
              variants={fadeUp}
              custom={0}
            >
              <p className="font-[var(--font-mono)] text-[9px] tracking-[0.3em] uppercase text-[var(--color-text-secondary)] mb-1.5">
                {link.label}
              </p>
              <p className="font-[var(--font-mono)] text-xs sm:text-sm text-[var(--color-chalk)] group-hover:text-[var(--color-gold)] transition-colors truncate">
                {link.value} <span className="text-[var(--color-gold)]">↗</span>
              </p>
            </motion.a>
          ))}
        </motion.div>

        {/* Footer */}
        <motion.p
          className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--color-text-secondary)] opacity-50 uppercase"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={4}
        >
          © Ritesh Chintakindi · Full Time · Chequered Flag · Built with Next.js · Deployed on Vercel
        </motion.p>
      </motion.div>
    </section>
  );
}
