"use client";

import { useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useSectionProgress } from "@/lib/useSectionProgress";

interface Player {
  number: number;
  position: string;
  role: string;
  trait: string;
}

type FormationKey = "4-3-3" | "4-2-3-1" | "3-5-2" | "4-4-2" | "3-4-3" | "5-3-2" | "4-1-4-1";

const formations: Record<FormationKey, Player[][]> = {
  "4-3-3": [
    [
      { number: 10, position: "LW", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 9, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
      { number: 11, position: "RW", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
    ],
    [
      { number: 17, position: "LM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "CM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 7, position: "RM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 3, position: "LB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "4-2-3-1": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
    ],
    [
      { number: 10, position: "LAM", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
      { number: 11, position: "CAM", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
      { number: 7, position: "RAM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 17, position: "CDM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "CDM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
    ],
    [
      { number: 3, position: "LB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "3-5-2": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 10, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
    ],
    [
      { number: 11, position: "LWB", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "CM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 7, position: "RCM", role: "LLMs", trait: "Generates reasoning and language at the core" },
      { number: 2, position: "RWB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 3, position: "LCB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "RCB", role: "DBs", trait: "Data integrity and performance under pressure" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "4-4-2": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 10, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
    ],
    [
      { number: 11, position: "LM", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "RCM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 7, position: "RM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 3, position: "LB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "3-4-3": [
    [
      { number: 10, position: "LW", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 9, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
      { number: 11, position: "RW", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
    ],
    [
      { number: 3, position: "LM", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "RCM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 2, position: "RM", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 5, position: "LCB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 7, position: "RCB", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "5-3-2": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
      { number: 10, position: "ST", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
    ],
    [
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "CM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 7, position: "RCM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 3, position: "LWB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "LCB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RCB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
      { number: 11, position: "RWB", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
  "4-1-4-1": [
    [
      { number: 9, position: "ST", role: "Backend APIs", trait: "Delivery layer for reliable user-facing services" },
    ],
    [
      { number: 10, position: "LM", role: "HuggingFace", trait: "Puts model capabilities into real-world workflows" },
      { number: 17, position: "LCM", role: "Agentic Frameworks", trait: "Orchestrates agents and distributed flows" },
      { number: 8, position: "RCM", role: "ML/AI", trait: "Builds intelligence that powers decision-making" },
      { number: 11, position: "RM", role: "MCP Tooling", trait: "Connects tools end to end so things ship" },
    ],
    [
      { number: 7, position: "CDM", role: "LLMs", trait: "Generates reasoning and language at the core" },
    ],
    [
      { number: 3, position: "LB", role: "Cloud", trait: "Scalable infrastructure that holds the shape" },
      { number: 5, position: "CB", role: "DevOps", trait: "Automation and deployment discipline" },
      { number: 6, position: "CB", role: "DBs", trait: "Data integrity and performance under pressure" },
      { number: 2, position: "RB", role: "Speech", trait: "Voice interfaces anchored to the platform" },
    ],
    [
      { number: 1, position: "GK", role: "Core Languages", trait: "Python and Java are the foundation that holds everything together" },
    ],
  ],
};

const formationOptions: FormationKey[] = ["4-3-3", "4-2-3-1", "3-5-2", "4-4-2", "3-4-3", "5-3-2", "4-1-4-1"];

const techStackByRole: Record<string, string[]> = {
  "Core Languages": ["Python API Development", "Python OOP", "Java OOP", "Java Multithreading", "Exception Handling"],
  Cloud: ["AWS Bedrock", "AWS Lambda", "AWS EC2", "Azure OpenAI", "Azure AI Search"],
  DevOps: ["Git", "JIRA", "Docker", "CI/CD"],
  DBs: ["MySQL", "Oracle DB", "Pinecone", "ChromaDB"],
  Speech: ["Azure AI Speech Services", "PipeCat", "FastMCP"],
  "Agentic Frameworks": ["CrewAI", "LangChain", "LangGraph", "FastMCP", "MCP Server Building"],
  "ML/AI": ["Scikit-learn", "BERT", "Prompt Engineering", "MLOps", "MLFlow"],
  LLMs: ["OpenAI", "Anthropic", "Gemini", "Llama", "Fine-tuning"],
  "Backend APIs": ["Python API Development", "Java Collections", "Java Multithreading", "FastMCP"],
  HuggingFace: ["Hugging Face", "BERT", "Fine-tuning", "Prompt Engineering"],
  "MCP Tooling": ["MCP Server Building", "FastMCP", "PipeCat", "Prompt Engineering"],
};

/* ─── FUT-style attribute profiles per role ──────────────────────────────── */
const ATTR_LABELS = ["Speed", "Impact", "Integration", "Craft", "Reliability", "Scale"] as const;

const roleProfiles: Record<string, { rating: number; attrs: number[] }> = {
  "Core Languages":     { rating: 91, attrs: [88, 86, 90, 92, 95, 89] },
  Cloud:                { rating: 86, attrs: [82, 84, 88, 80, 89, 93] },
  DevOps:               { rating: 84, attrs: [85, 78, 88, 79, 92, 87] },
  DBs:                  { rating: 85, attrs: [80, 82, 86, 81, 94, 90] },
  Speech:               { rating: 83, attrs: [84, 86, 82, 85, 78, 76] },
  "Agentic Frameworks": { rating: 90, attrs: [89, 91, 94, 92, 84, 86] },
  "ML/AI":              { rating: 92, attrs: [86, 94, 89, 93, 90, 87] },
  LLMs:                 { rating: 93, attrs: [90, 95, 91, 94, 85, 88] },
  "Backend APIs":       { rating: 88, attrs: [91, 87, 92, 86, 93, 90] },
  HuggingFace:          { rating: 89, attrs: [88, 90, 87, 91, 86, 82] },
  "MCP Tooling":        { rating: 90, attrs: [92, 88, 95, 89, 87, 84] },
};

/* ─── FUT-style shirt card: rating, cursor-tracking 3D tilt, shine sweep ── */
function PlayerCard({
  player,
  selected,
  onSelect,
}: {
  player: Player;
  selected: boolean;
  onSelect: () => void;
}) {
  const profile = roleProfiles[player.role];
  const mvX = useMotionValue(0);
  const mvY = useMotionValue(0);
  const rotateY = useSpring(mvX, { stiffness: 260, damping: 18 });
  const rotateX = useSpring(mvY, { stiffness: 260, damping: 18 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mvX.set(((e.clientX - rect.left) / rect.width - 0.5) * 24);
    mvY.set(-((e.clientY - rect.top) / rect.height - 0.5) * 24);
  };
  const handleLeave = () => {
    mvX.set(0);
    mvY.set(0);
  };

  return (
    <motion.button
      layout
      layoutId={`player-${player.role}`}
      onClick={onSelect}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      whileHover={{ scale: 1.12, zIndex: 10 }}
      whileTap={{ scale: 0.95 }}
      transition={{ layout: { type: "spring", stiffness: 420, damping: 34 } }}
      className="group relative cursor-pointer p-[1.5px] w-[58px] h-[82px] sm:w-[76px] sm:h-[106px]"
      style={{
        rotateX,
        rotateY,
        transformPerspective: 600,
        background: selected
          ? "linear-gradient(160deg, var(--color-amber) 0%, rgba(201,147,58,0.5) 45%, var(--color-gold) 100%)"
          : "linear-gradient(160deg, rgba(201,147,58,0.85) 0%, rgba(201,147,58,0.15) 45%, rgba(201,147,58,0.55) 100%)",
        boxShadow: selected
          ? "0 0 30px rgba(232,160,32,0.45), 0 8px 22px rgba(0,0,0,0.5)"
          : "0 6px 16px rgba(0,0,0,0.45)",
        clipPath: "polygon(0 0, 100% 0, 100% 84%, 50% 100%, 0 84%)",
      }}
      aria-pressed={selected}
      aria-label={`${player.role} — ${player.position}, rated ${profile?.rating}`}
    >
      <span
        className="absolute inset-[1.5px] flex flex-col items-center justify-between pt-1.5 pb-2 px-0.5 overflow-hidden"
        style={{
          background: "linear-gradient(180deg, #10240F 0%, #0A140A 100%)",
          clipPath: "polygon(0 0, 100% 0, 100% 84%, 50% 100%, 0 84%)",
        }}
      >
        {/* Shine sweep on hover */}
        <span className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute top-[-60%] bottom-[-60%] w-1/2 rotate-[18deg] -translate-x-[220%] group-hover:translate-x-[320%] transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[rgba(240,237,230,0.14)] to-transparent" />
        </span>

        {/* Rating / position / shirt number */}
        <span className="w-full flex items-start justify-between px-1 leading-none">
          <span className="flex flex-col items-center">
            <span className="font-[var(--font-display)] font-bold text-base sm:text-xl text-[var(--color-gold)]">
              {profile?.rating}
            </span>
            <span className="font-[var(--font-mono)] text-[7px] sm:text-[8px] tracking-[0.15em] text-[var(--color-text-secondary)]">
              {player.position}
            </span>
          </span>
          <span className="font-[var(--font-mono)] text-[7px] sm:text-[8px] text-[var(--color-text-secondary)] opacity-70 pt-0.5">
            #{player.number}
          </span>
        </span>

        {/* Role */}
        <span className="font-[var(--font-display)] font-bold uppercase text-[8px] sm:text-[9.5px] leading-[1.15] tracking-wide text-[var(--color-chalk)] text-center pb-1.5 sm:pb-2.5">
          {player.role}
        </span>
      </span>
    </motion.button>
  );
}

/* ─── Chalk pitch markings that draw themselves in ───────────────────────── */
function PitchMarkings() {
  const draw = (delay: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 1.1, delay, ease: "easeInOut" as const },
  });

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 600 900"
      preserveAspectRatio="none"
      fill="none"
      stroke="rgba(201,147,58,0.3)"
      strokeWidth="2"
      aria-hidden="true"
    >
      <motion.path d="M 20 20 H 580 V 880 H 20 Z" {...draw(0.2)} />
      <motion.path d="M 20 450 H 580" {...draw(0.55)} />
      <motion.path d="M 300 370 a 80 80 0 1 1 -0.01 0" {...draw(0.7)} />
      <motion.path d="M 150 20 V 150 H 450 V 20" {...draw(0.9)} />
      <motion.path d="M 225 20 V 70 H 375 V 20" {...draw(1.05)} />
      <motion.path d="M 150 880 V 750 H 450 V 880" {...draw(0.9)} />
      <motion.path d="M 225 880 V 830 H 375 V 880" {...draw(1.05)} />
      <motion.circle cx="300" cy="105" r="3" fill="rgba(201,147,58,0.4)" stroke="none" {...draw(1.2)} />
      <motion.circle cx="300" cy="795" r="3" fill="rgba(201,147,58,0.4)" stroke="none" {...draw(1.2)} />
      <motion.circle cx="300" cy="450" r="3" fill="rgba(201,147,58,0.4)" stroke="none" {...draw(1.2)} />
    </svg>
  );
}

/* ─── One animated attribute bar ─────────────────────────────────────────── */
function AttrBar({ label, value, index }: { label: string; value: number; index: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-[76px] shrink-0 font-[var(--font-mono)] text-[9px] tracking-[0.18em] uppercase text-[var(--color-text-secondary)]">
        {label}
      </span>
      <div className="flex-1 h-[3px] bg-[rgba(240,237,230,0.08)]">
        <motion.div
          className="h-full origin-left"
          style={{
            width: `${value}%`,
            background:
              value >= 90
                ? "linear-gradient(to right, var(--color-gold), var(--color-amber))"
                : "var(--color-gold)",
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.7, delay: 0.15 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <span className="w-7 shrink-0 text-right font-[var(--font-display)] font-bold text-sm text-[var(--color-gold)]">
        {value}
      </span>
    </div>
  );
}

/* ─── Scout report — full dossier panel for the selected player ──────────── */
function ScoutReport({ player }: { player: Player | null }) {
  const profile = player ? roleProfiles[player.role] : null;
  const stack = player ? techStackByRole[player.role] ?? [] : [];

  return (
    <div className="w-full max-h-[36vh] lg:max-h-none overflow-y-auto lg:overflow-visible">
      <AnimatePresence mode="wait">
        {player && profile ? (
          <motion.div
            key={player.role}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="border-l-2 border-[var(--color-gold)] bg-[rgba(10,10,10,0.65)] backdrop-blur-md px-5 sm:px-6 py-5"
          >
            {/* Header */}
            <div className="flex items-center gap-4 mb-4">
              <span className="font-[var(--font-display)] font-bold text-6xl leading-none text-stroke-gold">
                {profile.rating}
              </span>
              <div>
                <p className="font-[var(--font-mono)] text-[9px] tracking-[0.3em] text-[var(--color-gold)] uppercase mb-1">
                  {player.position} · #{player.number} · Scout Report
                </p>
                <h3 className="font-[var(--font-display)] text-xl sm:text-2xl font-bold uppercase tracking-tight text-[var(--color-chalk)] leading-none">
                  {player.role}
                </h3>
              </div>
            </div>

            {/* Attribute bars */}
            <div className="space-y-2 mb-4">
              {ATTR_LABELS.map((label, i) => (
                <AttrBar key={label} label={label} value={profile.attrs[i]} index={i} />
              ))}
            </div>

            <p className="font-[var(--font-body)] text-[13px] italic text-[var(--color-text-secondary)] mb-3">
              &ldquo;{player.trait}&rdquo;
            </p>
            <div className="flex flex-wrap gap-1.5">
              {stack.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 border border-[rgba(201,147,58,0.35)] text-[8px] leading-none tracking-[0.08em] uppercase text-[var(--color-chalk)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.p
            key="hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-[var(--font-mono)] text-[10px] tracking-[0.3em] uppercase text-[var(--color-text-secondary)] py-10 text-center"
          >
            Select a shirt for the scout report
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Formation row that flies in on scroll (GK first, attack last) ─────── */
function FormationRow({
  children,
  progress,
  window: [a, b],
}: {
  children: React.ReactNode;
  progress: MotionValue<number>;
  window: [number, number];
}) {
  const opacity = useTransform(progress, [a, b], [0, 1]);
  const y = useTransform(progress, [a, b], [44, 0]);
  return (
    <motion.div style={{ opacity, y }}>
      <motion.div layout className="flex gap-2 sm:gap-6 justify-center">
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ─── Scene 3 — The Squad Sheet: pinned broadcast lineup reveal ──────────── */
export default function SquadSheet() {
  const [selectedFormation, setSelectedFormation] = useState<FormationKey>("4-3-3");
  const [selectedRole, setSelectedRole] = useState<string | null>("ML/AI");
  const sectionRef = useRef<HTMLElement>(null);

  const progress = useSectionProgress(sectionRef);

  // Camera choreography: title compresses, pitch tilts down from a
  // broadcast angle, right panel slides in once the lineup is out
  const titleScale = useTransform(progress, [0, 0.16], [1.9, 1]);
  const titleYvh = useTransform(progress, [0, 0.16], ["16vh", "0vh"]);
  const kickerOpacity = useTransform(progress, [0.1, 0.2], [0, 1]);
  const pitchRotateX = useTransform(progress, [0.06, 0.44], [52, 0]);
  const pitchOpacity = useTransform(progress, [0.06, 0.24], [0, 1]);
  const pitchScale = useTransform(progress, [0.06, 0.44], [0.9, 1]);
  const panelOpacity = useTransform(progress, [0.5, 0.66], [0, 1]);
  const panelX = useTransform(progress, [0.5, 0.66], [40, 0]);

  const rows = formations[selectedFormation];
  const selectedPlayer =
    rows.flat().find((p) => p.role === selectedRole) ?? null;

  // Row reveal windows: back line first (GK at rows.length-1), attack last
  const rowWindow = (rowIdx: number): [number, number] => {
    const order = rows.length - 1 - rowIdx;
    const start = 0.3 + order * 0.09;
    return [start, start + 0.12];
  };

  return (
    <section
      id="squad-sheet"
      ref={sectionRef}
      className="relative h-[280vh]"
      style={{ background: "var(--color-pitch)" }}
    >
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col items-center justify-center px-4 sm:px-8 pt-16 pb-6">
        {/* Floodlight from above */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 65% 40% at 50% 0%, rgba(201,147,58,0.10) 0%, transparent 70%)",
          }}
        />

        {/* Title — announced huge, then settles into the header slot */}
        <motion.div
          className="relative z-10 text-center mb-5"
          style={{ scale: titleScale, y: titleYvh }}
        >
          <motion.p
            className="font-[var(--font-mono)] text-[10px] sm:text-xs tracking-[0.4em] text-[var(--color-gold)] uppercase mb-2"
            style={{ opacity: kickerOpacity }}
          >
            03 · The Squad Sheet · Tonight&rsquo;s Lineup
          </motion.p>
          <h2 className="font-[var(--font-display)] text-4xl sm:text-6xl font-bold text-[var(--color-chalk)] uppercase tracking-tight leading-none">
            Starting <span className="text-stroke-gold">XI</span>
          </h2>
        </motion.div>

        {/* Board: pitch left, control room right */}
        <div className="relative z-10 w-full max-w-5xl flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,1fr)] gap-5 lg:gap-10 items-center">
          {/* The pitch — tilts down from broadcast camera angle */}
          <motion.div
            className="relative mx-auto h-[40vh] sm:h-[48vh] lg:h-[64vh] aspect-[3/4] max-w-full border border-[rgba(201,147,58,0.3)]"
            style={{
              rotateX: pitchRotateX,
              opacity: pitchOpacity,
              scale: pitchScale,
              transformPerspective: 1400,
              background:
                "repeating-linear-gradient(0deg, #0C1A0C 0px, #0C1A0C 48px, #0E1F0E 48px, #0E1F0E 96px)",
              boxShadow:
                "0 24px 80px rgba(0,0,0,0.55), inset 0 0 100px rgba(0,0,0,0.45)",
            }}
          >
            <PitchMarkings />

            {/* Formation stamp — flashes on every switch */}
            <AnimatePresence>
              <motion.div
                key={selectedFormation}
                className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
                initial={{ opacity: 0, scale: 1.4 }}
                animate={{ opacity: [0, 0.9, 0], scale: [1.35, 1, 0.98] }}
                transition={{ duration: 1.2, times: [0, 0.35, 1], ease: "easeOut" }}
              >
                <span className="font-[var(--font-display)] font-bold text-6xl sm:text-7xl text-stroke-chalk">
                  {selectedFormation}
                </span>
              </motion.div>
            </AnimatePresence>

            {/* Lineup — rows fly in with scroll, keeper first */}
            <LayoutGroup>
              <div className="absolute inset-0 z-10 flex flex-col justify-evenly items-center py-[4%]">
                {rows.map((row, rowIdx) => (
                  <FormationRow key={rowIdx} progress={progress} window={rowWindow(rowIdx)}>
                    {row.map((player) => (
                      <PlayerCard
                        key={player.role}
                        player={player}
                        selected={selectedRole === player.role}
                        onSelect={() =>
                          setSelectedRole((cur) => (cur === player.role ? null : player.role))
                        }
                      />
                    ))}
                  </FormationRow>
                ))}
              </div>
            </LayoutGroup>
          </motion.div>

          {/* Control room: formation switcher + scout dossier */}
          <motion.div
            className="w-full flex flex-col gap-4 min-h-0"
            style={{ opacity: panelOpacity, x: panelX }}
          >
            <div className="flex flex-wrap gap-1 border border-[rgba(201,147,58,0.25)] bg-[rgba(10,10,10,0.5)] backdrop-blur-sm p-1 self-start max-w-full">
              {formationOptions.map((formation) => {
                const active = formation === selectedFormation;
                return (
                  <button
                    key={formation}
                    onClick={() => setSelectedFormation(formation)}
                    className={`relative px-2.5 sm:px-3.5 py-1.5 font-[var(--font-mono)] text-[9px] sm:text-[11px] tracking-[0.15em] whitespace-nowrap transition-colors duration-200 ${
                      active
                        ? "text-[var(--color-gold)]"
                        : "text-[var(--color-text-secondary)] hover:text-[var(--color-chalk)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="formation-pill"
                        className="absolute inset-0 border border-[var(--color-gold)] bg-[rgba(201,147,58,0.12)]"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{formation}</span>
                  </button>
                );
              })}
            </div>

            <ScoutReport player={selectedPlayer} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
