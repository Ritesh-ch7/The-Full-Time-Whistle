"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useTransform, type MotionValue } from "framer-motion";
import {
  formationOptions,
  formations,
  techStackByRole,
  type FormationKey,
  type Player,
} from "@/data/squad";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/useMediaQuery";
import { useBandProgress } from "@/lib/useSectionProgress";

/* ─── Pitch geometry ─────────────────────────────────────────────────────
 * The turf is one CSS plane tilted with rotateX. The players live in a flat
 * layer above it and are placed with the same projection worked out by hand,
 * so their shirts and names stay upright, crisp and easy to tap.
 * Everything is relative to the board width, so it scales without measuring.
 * ─────────────────────────────────────────────────────────────────────── */
interface Camera {
  /** Plane height as a multiple of its width */
  depth: number;
  /** Tilt in degrees */
  tilt: number;
  /** Perspective distance as a multiple of the width */
  distance: number;
}

const WIDE: Camera = { depth: 1.02, tilt: 52, distance: 1.7 };
const TALL: Camera = { depth: 1.5, tilt: 24, distance: 2.6 };

function project(cam: Camera, x: number, y: number) {
  const rad = (cam.tilt * Math.PI) / 180;
  const py = (y - 0.5) * cam.depth;
  const scale = cam.distance / (cam.distance - py * Math.sin(rad));
  return { x: 0.5 + (x - 0.5) * scale, y: py * Math.cos(rad) * scale, scale };
}

function boardMetrics(cam: Camera) {
  const top = project(cam, 0.5, 0).y;
  const bottom = project(cam, 0.5, 1).y;
  // The near touchline is wider than the board itself, so leave room for it
  return { top, height: bottom - top, spread: project(cam, 1, 1).x * 2 - 1 };
}

/* ─── Shirt ─────────────────────────────────────────────────────────────── */
function Shirt({ number, keeper, lit }: { number: number; keeper: boolean; lit: boolean }) {
  const body = keeper ? "#D4A843" : lit ? "#E21B26" : "#B3131C";
  const sleeve = keeper ? "#A67C22" : "#F0EDE6";
  return (
    <svg viewBox="0 0 100 92" className="block w-full" aria-hidden="true">
      <path d="M27 9 4 25l11 21 13-7V20Z" fill={sleeve} />
      <path d="m73 9 23 16-11 21-13-7V20Z" fill={sleeve} />
      <path d="M27 9 38 4c4 7 20 7 24 0l11 5v79c-14 4-32 4-46 0Z" fill={body} />
      <path d="M27 9v79c4 1.2 8 2 12 2.5V6Z" fill="#000" opacity="0.14" />
      <path d="M38 4c4 7 20 7 24 0l3 1.5c-5 9.5-25 9.5-30 0Z" fill={sleeve} />
      <text
        x="50"
        y="63"
        textAnchor="middle"
        fontSize="42"
        fontWeight="800"
        fill={keeper ? "#17130F" : "#F0EDE6"}
        className="font-display"
      >
        {number}
      </text>
    </svg>
  );
}

function PitchLines({ depth }: { depth: number }) {
  const h = 100 * depth;
  const m = 3.5;
  const box = { w: 44, d: h * 0.16 };
  const six = { w: 20, d: h * 0.06 };
  return (
    <svg
      viewBox={`0 0 100 ${h}`}
      className="absolute inset-0 h-full w-full"
      fill="none"
      stroke="rgba(240,237,230,0.72)"
      strokeWidth="0.42"
      aria-hidden="true"
    >
      <rect x={m} y={m} width={100 - 2 * m} height={h - 2 * m} />
      <path d={`M${m} ${h / 2}H${100 - m}`} />
      <circle cx="50" cy={h / 2} r="10.5" />
      <circle cx="50" cy={h / 2} r="0.7" fill="rgba(240,237,230,0.8)" />
      {[0, 1].map((end) => (
        <g key={end} transform={end ? `translate(0 ${h}) scale(1 -1)` : undefined}>
          <path d={`M${50 - box.w / 2} ${m}v${box.d}h${box.w}v${-box.d}`} />
          <path d={`M${50 - six.w / 2} ${m}v${six.d}h${six.w}v${-six.d}`} />
          <path d={`M42 ${m + box.d}a10 10 0 0 0 16 0`} />
          <circle cx="50" cy={m + box.d * 0.68} r="0.6" fill="rgba(240,237,230,0.8)" />
        </g>
      ))}
    </svg>
  );
}

/* ─── Scene 3: the starting eleven, on a floodlit pitch ─────────────────── */
export default function SquadSheet() {
  const [formation, setFormation] = useState<FormationKey>("4-3-3");
  const [role, setRole] = useState("ML/AI");
  const boardRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const cam = wide ? WIDE : TALL;

  // The pitch tips back and the team walks on with the scroll, so scrolling
  // up plays the same entrance in reverse.
  const scrolled = useBandProgress(boardRef, 0.96, 0.94);
  const entrance = useTransform(scrolled, (v) => (reduced ? 1 : v));
  const tilt = useTransform(entrance, [0, 0.5], [12, cam.tilt]);
  const turf = useTransform(entrance, [0, 0.22], [0, 1]);
  const { top, height, spread } = boardMetrics(cam);
  const headroom = wide ? 0.05 : 0.09;
  const rows = formations[formation];

  const placed = rows.flatMap((row, r) => {
    // Rows run attack → keeper; spread them from the far box to the near goal.
    const y = r === rows.length - 1 ? 0.93 : 0.17 + (r / (rows.length - 1)) * 0.78;
    return row.map((player, i) => {
      const width = row.length > 4 ? 0.86 : row.length === 4 ? 0.8 : row.length === 3 ? 0.66 : 0.34;
      const x = row.length === 1 ? 0.5 : 0.5 - width / 2 + (i / (row.length - 1)) * width;
      // Forwards first: their end of the pitch is the first to scroll into view
      const order = rows.slice(0, r).reduce((n, ahead) => n + ahead.length, 0) + i;
      return { player, row: r, order, ...project(cam, x, y) };
    });
  });
  const selected = placed.find((p) => p.player.role === role)?.player as Player;

  return (
    <section
      id="squad"
      className="relative overflow-hidden px-[var(--gutter)] pt-[14vh] pb-[16vh]"
      style={{ background: "linear-gradient(to bottom, #0A0A0A 0%, #1A4522 20%, #123018 42%, #0C1A0C 80%, #060A06 100%)" }}
    >
      <div className="mx-auto grid max-w-[1500px] gap-x-12 gap-y-10 lg:grid-cols-[minmax(300px,0.75fr)_minmax(0,1.7fr)] lg:items-center">
        <div className="lg:self-start lg:pt-6">
          <h2 className="poster type-1 text-chalk">
            Starting eleven
          </h2>
          <p className="mt-4 text-lg text-[rgba(240,237,230,0.86)]">
            My skills as a lineup. Pick a player to see the tools.
          </p>
          <div
            className="mt-6 flex flex-wrap gap-x-5 gap-y-1 lg:justify-between lg:gap-x-2"
            role="group"
            aria-label="Formation"
          >
            {formationOptions.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={f === formation}
                onClick={() => setFormation(f)}
                className={`label min-h-11 border-b-2 text-xl tabular-nums lg:text-lg 2xl:text-xl transition-colors ${
                  f === formation
                    ? "border-accent-gold text-accent-gold"
                    : "border-transparent text-[rgba(240,237,230,0.72)] hover:text-chalk"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="mt-8 hidden lg:block min-h-[15rem]" aria-live="polite">
            <Report player={selected} />
          </div>
        </div>

        <div
          ref={boardRef}
          className="relative mx-auto"
          style={{ width: `${100 / spread}%`, aspectRatio: `1 / ${height + headroom}`, containerType: "inline-size" }}
        >
          {/* Turf */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-x-0"
            style={{
              aspectRatio: `1 / ${cam.depth}`,
              top: `${(-(top + cam.depth / 2) + headroom) * 100}cqw`,
              transformPerspective: `${cam.distance * 100}cqw`,
              backgroundImage:
                "radial-gradient(ellipse 75% 65% at 50% 42%, rgba(214,255,190,0.26), transparent 72%), repeating-linear-gradient(to bottom, #2C7337 0 8.333%, #246330 8.333% 16.666%)",
              boxShadow: "0 0 140px 30px rgba(60,140,70,0.22)",
              rotateX: tilt,
              opacity: turf,
            }}
          >
            <PitchLines depth={cam.depth} />
          </motion.div>

          {/* Players */}
          {placed.map(({ player, row, order, x, y, scale }) => {
            const lit = player.role === role;
            const w = (wide ? 9.2 : 14) * (0.55 + scale * 0.45);
            return (
              <WalkOn
                key={player.role}
                entrance={entrance}
                order={order}
                type="button"
                onClick={() => setRole(player.role)}
                aria-pressed={lit}
                aria-label={`${player.role}, number ${player.number}, ${player.position}`}
                className="group absolute flex flex-col items-center"
                style={{ width: `${wide ? 16 : 25}cqw`, marginLeft: `${wide ? -8 : -12.5}cqw`, zIndex: 20 - row }}
                initial={false}
                animate={{ left: `${x * 100}cqw`, top: `${(y - top + headroom) * 100 - w * 0.95}cqw` }}
                transition={{ type: "spring", stiffness: 130, damping: 20 }}
              >
                <span
                  className="relative block transition-transform duration-300 group-hover:-translate-y-1.5"
                  style={{ width: `${w}cqw` }}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-[88%] h-[26%] w-[150%] -translate-x-1/2 rounded-[50%] blur-[5px] transition-colors duration-300 ${
                      lit ? "bg-[rgba(255,214,120,0.75)]" : "bg-[rgba(0,0,0,0.42)]"
                    }`}
                  />
                  <span className="relative block">
                    <Shirt number={player.number} keeper={player.position === "GK"} lit={lit} />
                  </span>
                </span>
                <span
                  className={`relative mt-1 px-1.5 font-display font-bold leading-[1.05] text-center text-[clamp(0.8125rem,2.3cqw,1.375rem)] transition-colors ${
                    lit ? "bg-accent-gold text-ink" : "text-chalk [text-shadow:0_1px_6px_rgba(0,0,0,0.75)]"
                  }`}
                >
                  {player.role}
                </span>
              </WalkOn>
            );
          })}
        </div>

        <div className="lg:hidden min-h-[14rem]" aria-live="polite">
          <Report player={selected} />
        </div>
      </div>
    </section>
  );
}

/** A player's button. It steps onto the pitch when the scroll reaches its turn. */
function WalkOn({
  entrance,
  order,
  style,
  ...props
}: React.ComponentProps<typeof motion.button> & { entrance: MotionValue<number>; order: number }) {
  const from = 0.34 + (order / 11) * 0.54;
  const opacity = useTransform(entrance, [from, from + 0.1], [0, 1]);
  const y = useTransform(entrance, [from, from + 0.12], [34, 0]);
  return <motion.button {...props} style={{ ...style, opacity, y }} />;
}

function Report({ player }: { player: Player }) {
  const stack = techStackByRole[player.role] ?? [];
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={player.role}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="border-t border-[rgba(240,237,230,0.3)] pt-5"
      >
        <h3 className="font-display text-3xl font-bold leading-none text-chalk">{player.role}</h3>
        <p className="mt-3 max-w-[38ch] text-[rgba(240,237,230,0.82)] leading-relaxed">
          {player.trait}.
        </p>
        <p className="label mt-4 max-w-[40ch] text-accent-gold text-lg leading-snug">
          {stack.join(", ")}
        </p>
      </motion.div>
    </AnimatePresence>
  );
}
