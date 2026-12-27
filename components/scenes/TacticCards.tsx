"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import type { CarPart } from "@/lib/race/car";

export interface Bay {
  part: CarPart;
  /** what the part is called on the car */
  name: string;
  title: string;
  points: string[];
  tools: string[];
}

export const bays: Bay[] = [
  {
    part: "cover",
    name: "Power unit",
    title: "Agentic & generative AI",
    points: [
      "Enterprise agents that work with company data",
      "Real-time voice agents for customer support",
      "Avatar chatbots in Arabic and English",
    ],
    tools: ["CrewAI", "Pipecat", "MCP", "Langfuse", "Twilio"],
  },
  {
    part: "front",
    name: "Front wing",
    title: "Predictive modelling",
    points: ["Payment default prediction", "Financial risk from past behaviour"],
    tools: ["Scikit-learn", "XGBoost", "Feature engineering"],
  },
  {
    part: "cockpit",
    name: "Cockpit",
    title: "NLP & automation",
    points: ["Automatic ticket routing", "Rules and ML combined for network operations"],
    tools: ["NLP", "Classification", "Automation"],
  },
  {
    part: "rear",
    name: "Gearbox",
    title: "Backend & APIs",
    points: ["APIs for AI workflows and data", "Access control and workflow automation"],
    tools: ["FastAPI", "REST", "Docker", "Auth"],
  },
];

/* ─── The four skill areas. One is always open, and off the car ─────────── */
export default function TacticCards({
  selected,
  onSelect,
}: {
  selected: CarPart;
  onSelect: (part: CarPart) => void;
}) {
  const id = useId();
  return (
    <div className="border-b border-[rgba(212,168,67,0.4)]">
      {bays.map((bay) => {
        const open = bay.part === selected;
        return (
          <div key={bay.part} className="border-t border-[rgba(212,168,67,0.4)]">
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${id}-${bay.part}`}
                onClick={() => onSelect(bay.part)}
                className={`flex min-h-12 w-full items-center justify-between gap-4 py-2 text-left transition-colors ${
                  open ? "text-accent-gold" : "text-chalk hover:text-accent-gold"
                }`}
              >
                <span className="font-display text-2xl font-bold leading-none -skew-x-6 sm:text-[1.75rem]">
                  {bay.title}
                </span>
                <span className="label shrink-0 text-[rgba(240,237,230,0.72)]">{bay.name}</span>
              </button>
            </h3>
            <motion.div
              id={`${id}-${bay.part}`}
              initial={false}
              animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0, visibility: open ? "visible" : "hidden" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <ul className="grid gap-1 leading-relaxed text-[rgba(240,237,230,0.88)]">
                {bay.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p className="label pt-2 pb-4 text-accent-gold">{bay.tools.join(", ")}</p>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
