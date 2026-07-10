"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Data ─────────────────────────────────────────────────────────────────────
const rounds = [
  {
    number: "01",
    title: "Agentic & Generative AI",
    description:
      "Agents that understand intent, speak languages, and act autonomously across systems.",
    tags: ["CrewAI", "Pipecat", "MCP", "Langfuse", "Twilio"],
    bullets: [
      "CrewAI-based enterprise agents with organisational data access",
      "Multilingual avatar chatbots with real-time STT/TTS (Arabic & English)",
      "Real-time voice agents for customer support via Twilio & Pipecat",
      "MCP servers for modular, reusable AI tooling across solutions",
      "Agent traceability & LLM cost monitoring via Langfuse",
    ],
  },
  {
    number: "02",
    title: "Predictive Modelling",
    description:
      "Credit risk, payment default — turning behavioural and historical data into real decisions.",
    tags: ["Scikit-learn", "XGBoost", "Feature Eng.", "Risk Models"],
    bullets: [
      "Classification & regression for payment default prediction",
      "Financial risk assessment from historical & behavioural data",
      "Data cleaning, outlier treatment, log transforms, feature encoding",
      "Proactive credit risk management, reduced manual intervention",
    ],
  },
  {
    number: "03",
    title: "NLP & Automation",
    description:
      "Ticket routing, workflow optimisation — rule-ML hybrids that cut manual intervention.",
    tags: ["NLP", "Classification", "Automation", "NOC"],
    bullets: [
      "NLP-based classification for automated ticket routing",
      "Hybrid rule-ML systems for NOC workflow optimisation",
      "Significantly reduced manual intervention and resolution time",
    ],
  },
  {
    number: "04",
    title: "Backend & APIs",
    description:
      "Scalable FastAPI services and pipelines — the engineering layer that makes AI production-ready.",
    tags: ["FastAPI", "REST", "Docker", "Auth"],
    bullets: [
      "Scalable RESTful APIs for AI workflows, data retrieval & automation",
      "Secure access controls, business logic & workflow automation",
      "Modular FastAPI design interfacing models, DBs & frontends",
    ],
  },
];

/* ─── Double gold pinstripe — classic black & gold livery detail ────────── */
function Pinstripe() {
  return (
    <div aria-hidden="true">
      <div className="h-px bg-[rgba(201,147,58,0.35)]" />
      <div className="h-[3px]" />
      <div className="h-px bg-[rgba(201,147,58,0.18)]" />
    </div>
  );
}

/* ─── One garage bay — a department of the constructor ──────────────────── */
function Round({
  round,
  index,
  isOpen,
  onToggle,
}: {
  round: (typeof rounds)[number];
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.65, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="py-9 sm:py-11"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Meta row */}
      <div className="flex items-center justify-between mb-4">
        <span
          className="font-[var(--font-mono)] text-[10px] tracking-[0.35em] uppercase transition-colors duration-300"
          style={{ color: hovered || isOpen ? "var(--color-gold)" : "var(--color-text-secondary)" }}
        >
          Bay {round.number}
        </span>
        <span className="font-[var(--font-mono)] text-[9px] tracking-[0.25em] uppercase text-[var(--color-text-secondary)] opacity-70">
          {round.bullets.length} upgrades
        </span>
      </div>

      {/* Racing-italic title — the whole row toggles */}
      <button
        onClick={onToggle}
        aria-expanded={isOpen}
        className="group block w-full text-left cursor-pointer"
      >
        <span className="relative inline-block overflow-visible">
          <motion.span
            className="block font-[var(--font-display)] text-3xl sm:text-5xl font-bold uppercase tracking-tight leading-none text-[var(--color-chalk)] transition-colors duration-300 group-hover:text-[var(--color-gold)]"
            style={{ transform: "skewX(-6deg)", transformOrigin: "left bottom" }}
            animate={{ x: hovered || isOpen ? 10 : 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {round.title}
          </motion.span>
          {/* Speed underline sweeps in */}
          <motion.span
            className="absolute -bottom-2 left-0 h-[2px] bg-gradient-to-r from-[var(--color-gold)] to-transparent"
            animate={{ width: hovered || isOpen ? "100%" : "0%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </span>
      </button>

      <p className="font-[var(--font-body)] text-sm sm:text-base text-[var(--color-text-secondary)] leading-relaxed mt-5 mb-5 max-w-2xl">
        {round.description}
      </p>

      {/* Tags + toggle */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex flex-wrap gap-2">
          {round.tags.map((tag) => (
            <span
              key={tag}
              className="font-[var(--font-mono)] text-[10px] tracking-[0.08em] uppercase px-2.5 py-1 border border-[rgba(201,147,58,0.25)] text-[var(--color-text-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>
        <button
          onClick={onToggle}
          aria-expanded={isOpen}
          className="font-[var(--font-mono)] text-[11px] tracking-[0.2em] uppercase cursor-pointer transition-colors duration-200"
          style={{ color: isOpen ? "var(--color-gold)" : "var(--color-text-secondary)" }}
        >
          {isOpen ? "Close ↑" : "Upgrades →"}
        </button>
      </div>

      {/* Race notes */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="notes"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <ul className="mt-6 pl-4 border-l border-[rgba(201,147,58,0.3)] flex flex-col gap-2.5">
              {round.bullets.map((bullet, bi) => (
                <motion.li
                  key={bi}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.08 + bi * 0.06 }}
                  className="flex gap-3 items-start"
                >
                  <span className="shrink-0 text-[var(--color-gold)] text-[13px] leading-relaxed" aria-hidden="true">
                    —
                  </span>
                  <span className="font-[var(--font-body)] text-[13px] sm:text-sm text-[rgba(240,237,230,0.65)] leading-relaxed">
                    {bullet}
                  </span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function TacticCards() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div>
      <Pinstripe />
      {rounds.map((round, i) => (
        <div key={round.number}>
          <Round
            round={round}
            index={i}
            isOpen={openIndex === i}
            onToggle={() => setOpenIndex(openIndex === i ? null : i)}
          />
          <Pinstripe />
        </div>
      ))}
    </div>
  );
}
