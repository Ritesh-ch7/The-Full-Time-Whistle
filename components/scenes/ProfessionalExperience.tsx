"use client";

import { useEffect, useRef, useState } from "react";
import TacticCards, { bays } from "@/components/scenes/TacticCards";
import { loadWhenQuiet, type Quiet } from "@/lib/loadWhenQuiet";
import { usePrefersReducedMotion } from "@/lib/useMediaQuery";
import { useReplay } from "@/lib/useReplay";
import type { GarageEngine } from "@/lib/garage/engine";
import type { CarPart } from "@/lib/race/car";

/** Sitting flush against the edge of the screen doesn't count as visible. */
const OFF_EDGE = { rootMargin: "-2px 0px" };

/* ─── Scene 5: the garage. Every skill is a part of the car ─────────────── */
export default function ProfessionalExperience() {
  const reduced = usePrefersReducedMotion();
  const [part, setPart] = useState<CarPart>("cover");
  const [live, setLive] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markerRefs = useRef<Partial<Record<CarPart, HTMLButtonElement | null>>>({});
  const engineRef = useRef<GarageEngine | null>(null);
  const open = useReplay(stageRef, 0.45);

  // Set the car up ahead of time; draw only while it's on screen
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let cancelled = false;
    let visible = false;

    const load = async (quiet: Quiet) => {
      try {
        const { GarageEngine } = await import("@/lib/garage/engine");
        await document.fonts.ready;
        await quiet();
        if (cancelled) return;
        const engine = new GarageEngine(canvas, reduced);
        engineRef.current = engine;
        await engine.ready(quiet);
        if (cancelled) return;
        engine.onMarkers = (m) =>
          bays.forEach(({ part: p }) => {
            const el = markerRefs.current[p];
            if (el) el.style.transform = `translate(${m[p].x}px, ${m[p].y}px)`;
          });
        engine.setVisible(visible);
        setLive(true);
      } catch (error) {
        // No WebGL: the skills list stands on its own.
        console.warn("Garage scene unavailable, showing the list only.", error);
      }
    };

    const cancelLoad = loadWhenQuiet(stage, load, 400);
    const onScreen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      engineRef.current?.setVisible(visible);
    }, OFF_EDGE);
    onScreen.observe(stage);
    const ro = new ResizeObserver(() => engineRef.current?.resize());
    ro.observe(canvas);

    return () => {
      cancelled = true;
      cancelLoad();
      onScreen.disconnect();
      ro.disconnect();
      engineRef.current?.dispose();
      engineRef.current = null;
      setLive(false);
    };
  }, [reduced]);

  useEffect(() => {
    if (live) engineRef.current?.select(part);
  }, [live, part]);
  useEffect(() => {
    if (live) engineRef.current?.setOpen(open);
  }, [live, open]);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    engineRef.current?.point(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <section
      id="work"
      onPointerMove={onPointerMove}
      className="relative overflow-hidden bg-asphalt lg:min-h-[max(100svh,40rem)]"
    >
      <div ref={stageRef} className="relative h-[58svh] lg:absolute lg:inset-0 lg:h-auto">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full transition-opacity duration-500"
          style={{ opacity: live ? 1 : 0 }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_bottom,#08080A,transparent_22%,transparent_78%,#08080A)] lg:bg-[linear-gradient(to_bottom,#08080A,transparent_18%,transparent_84%,#08080A),linear-gradient(to_right,#08080A_10%,rgba(8,8,10,0.88)_32%,transparent_50%)]"
        />
        {/* The same choice as the list, made on the car itself */}
        <div
          aria-hidden="true"
          className={`transition-opacity duration-700 ${live && open ? "opacity-100 delay-1000" : "opacity-0"}`}
        >
          {bays.map(({ part: p, name }) => (
            <button
              key={p}
              type="button"
              tabIndex={-1}
              ref={(el) => {
                markerRefs.current[p] = el;
              }}
              onClick={() => setPart(p)}
              className="group absolute left-0 top-0 z-10"
            >
              <span className="absolute -left-6 -top-6 flex size-12 items-center justify-center">
                <span
                  className={`size-3.5 rounded-full border-2 transition-all duration-300 group-hover:scale-125 ${
                    p === part ? "border-accent-gold bg-accent-gold" : "border-chalk bg-[rgba(8,8,10,0.7)]"
                  }`}
                />
              </span>
              <span
                className={`label absolute bottom-3.5 left-0 -translate-x-1/2 whitespace-nowrap px-1.5 transition-colors ${
                  p === part ? "bg-accent-gold text-ink" : "text-chalk [text-shadow:0_1px_6px_#000]"
                }`}
              >
                {name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="pointer-events-none relative px-[var(--gutter)] pb-[8vh] lg:flex lg:min-h-[max(100svh,40rem)] lg:flex-col lg:justify-center lg:pt-[12vh]">
        <div className="pointer-events-auto lg:w-[min(34%,29rem)]">
          <h2 className="poster type-1 text-chalk">The garage</h2>
          <p className="mt-4 mb-6 text-lg text-[rgba(240,237,230,0.86)]">
            What I build with those skills, part by part.
          </p>
          <TacticCards selected={part} onSelect={setPart} />
        </div>
      </div>
    </section>
  );
}
