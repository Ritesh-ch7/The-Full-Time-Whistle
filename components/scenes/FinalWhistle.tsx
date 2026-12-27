"use client";

import { useRef, useState } from "react";
import { motion, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/useMediaQuery";
import { useBandProgress } from "@/lib/useSectionProgress";

const EMAIL = "riteshchintakindi@gmail.com";
const links = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ritesh-chintakindi-9b03a223b/" },
  { label: "GitHub", href: "https://github.com/Ritesh-ch7" },
  { label: "Medium", href: "https://medium.com/@riteshchintakindi" },
];

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="label border-2 border-chalk px-6 py-3 transition-colors hover:bg-chalk hover:text-ink"
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy email address"}</span>
    </button>
  );
}

/* ─── Scene 9: full time ────────────────────────────────────────────────── */
export default function FinalWhistle() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const reduced = usePrefersReducedMotion();
  const progress = useBandProgress(titleRef, 1, 0.75);
  const left = useTransform(progress, [0, 1], ["-22%", "0%"]);
  const right = useTransform(progress, [0, 1], ["22%", "0%"]);

  return (
    <section
      id="contact"
      className="relative overflow-hidden px-[var(--gutter)] pt-[14vh] pb-8 text-chalk"
      style={{ background: "radial-gradient(ellipse 90% 70% at 50% 0%, #B9141E 0%, #9A1019 45%, #6B0B12 100%)" }}
    >
      <div className="mx-auto max-w-[1500px]">
        <h2 ref={titleRef} className="poster type-hero flex flex-wrap gap-x-[0.22em]">
          <motion.span className="block" style={{ x: reduced ? 0 : left }}>
            Let&rsquo;s
          </motion.span>
          <motion.span className="block" style={{ x: reduced ? 0 : right }}>
            talk
          </motion.span>
        </h2>

        <div className="mt-[6vh] grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="max-w-[34ch] text-xl sm:text-2xl leading-snug font-medium text-balance">
              Always up for a good conversation about ML, football or F1. Ideally
              all three at once.
            </p>
            <p className="mt-8">
              <a
                href={`mailto:${EMAIL}`}
                className="sweep font-display font-bold text-[clamp(1.45rem,1.2rem+1.2vw,2.4rem)] leading-tight break-all"
              >
                {EMAIL}
              </a>
            </p>
            <div className="mt-8">
              <CopyEmail />
            </div>
          </div>

          <ul className="lg:text-right">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sweep inline-block font-display text-2xl sm:text-3xl font-bold leading-[1.35]"
                >
                  {l.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <footer className="mt-[12vh] border-t border-[rgba(240,237,230,0.4)] pt-5">
          <p>Designed and built by Ritesh Chintakindi</p>
        </footer>
      </div>
    </section>
  );
}
