"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import TeamRadio from "@/components/ui/TeamRadio";
import { featured, more, type FeaturedProject } from "@/data/projects";
import { loadWhenQuiet, type Quiet } from "@/lib/loadWhenQuiet";
import { usePrefersReducedMotion } from "@/lib/useMediaQuery";
import type { RaceEngine, RaceState } from "@/lib/race/engine";

gsap.registerPlugin(useGSAP);

/* Scroll script for the race, as fractions of the pinned section. */
const FIRST_LIGHT = 0.02;
const LIGHTS_OUT = 0.15;
const SECTORS: [number, number][] = [
  [0.245, 0.46],
  [0.495, 0.71],
  [0.745, 0.97],
];

const ramp = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

function raceState(p: number): RaceState {
  const go = p >= LIGHTS_OUT;
  const lights = go
    ? 0
    : Math.min(5, Math.max(0, Math.ceil(((p - FIRST_LIGHT) / (LIGHTS_OUT - 0.025 - FIRST_LIGHT)) * 5)));
  const shot =
    ramp(p, LIGHTS_OUT, LIGHTS_OUT + 0.045) +
    ramp(p, SECTORS[0][0] - 0.035, SECTORS[0][0] + 0.015) +
    ramp(p, SECTORS[0][1], SECTORS[1][0] + 0.01) +
    ramp(p, SECTORS[1][1], SECTORS[2][0] + 0.01);
  return { lights, go, shot };
}

/** Loads the WebGL race when it's about to be needed and pauses it off screen. */
function useRace(
  rootRef: React.RefObject<HTMLElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  stateRef: React.RefObject<RaceState>,
  dotRef: React.RefObject<SVGGElement | null>,
  enabled: boolean
) {
  const engineRef = useRef<RaceEngine | null>(null);
  const [outline, setOutline] = useState<string | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!enabled || !root || !canvas) return;

    let cancelled = false;
    let visible = false;

    const load = async (quiet: Quiet) => {
      try {
        const { RaceEngine } = await import("@/lib/race/engine");
        await document.fonts.ready;
        await quiet();
        if (cancelled) return;
        const engine = new RaceEngine(canvas, window.innerWidth < 768);
        engineRef.current = engine;
        await engine.ready(quiet);
        if (cancelled) return;
        engine.set(stateRef.current);
        engine.onCar = (x, y) => dotRef.current?.setAttribute("transform", `translate(${x} ${y})`);
        setOutline(`M${engine.outline.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`);
        canvas.style.opacity = "1";
        if (visible) engine.start();
      } catch (error) {
        // No WebGL: the painted backdrop and every project still show.
        console.warn("Race scene unavailable, showing the static version.", error);
      }
    };

    const cancelLoad = loadWhenQuiet(root, load, 900);
    const onScreen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) engineRef.current?.start();
      else engineRef.current?.stop();
      // Flush against the edge of the screen doesn't count as visible
    }, { rootMargin: "-2px 0px" });
    onScreen.observe(root);
    const ro = new ResizeObserver(() => engineRef.current?.resize());
    ro.observe(canvas);

    return () => {
      cancelled = true;
      cancelLoad();
      onScreen.disconnect();
      ro.disconnect();
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [enabled, rootRef, canvasRef, stateRef, dotRef]);

  return { engineRef, outline };
}

function ProjectPanel({ project, className = "" }: { project: FeaturedProject; className?: string }) {
  return (
    <article className={className}>
      <h3 className="line poster type-1 max-w-[16ch] text-chalk text-balance">
        {project.name}
      </h3>
      <p className="line mt-4 max-w-[36ch] text-lg sm:text-xl leading-snug text-chalk text-pretty">
        {project.summary}
      </p>
      <p className="line label mt-3 text-[rgba(240,237,230,0.75)]">{project.stack.join(", ")}</p>
      <p className="line mt-6 flex flex-wrap gap-4">
        {project.links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="label border border-chalk px-5 py-2.5 transition-colors hover:bg-chalk hover:text-ink"
          >
            {l.label}
            <span className="sr-only"> for {project.name}, opens in a new tab</span>
          </a>
        ))}
      </p>
    </article>
  );
}

/* ─── Scene 6: lights out. Three projects, three sectors, one lap ───────── */
export default function Kickoff() {
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const stateRef = useRef<RaceState>({ lights: 0, go: false, shot: 0 });
  const { engineRef, outline } = useRace(rootRef, canvasRef, stateRef, dotRef, !reduced);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (reduced || !root) return;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      tl.fromTo(".map", { opacity: 0 }, { opacity: 1, duration: 0.03 }, SECTORS[0][0] - 0.03);
      tl.set({}, {}, 1); // timeline positions read as scroll fractions
      // The radio comes in while the grid is still scrolling into place
      const radio = gsap.fromTo(
        ".radio-in",
        { x: 70, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 1, ease: "power2.out", paused: true }
      );
      // Then the pit wall answers, and the call comes as the lights go out
      tl.fromTo(".radio-reply", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.015, ease: "power2.out" }, 0.035)
        .to(".radio", { x: 60, autoAlpha: 0, duration: 0.015, ease: "power2.in" }, LIGHTS_OUT - 0.012)
        .fromTo(".call", { x: -90, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.02, ease: "power3.out" }, LIGHTS_OUT + 0.008)
        .to(".call", { x: 90, autoAlpha: 0, duration: 0.015, ease: "power2.in" }, SECTORS[0][0] - 0.02);
      tl.to(".grid-title", { yPercent: -60, autoAlpha: 0, duration: 0.02, ease: "power2.in" }, LIGHTS_OUT - 0.012);
      gsap.utils.toArray<HTMLElement>(".sector").forEach((panel, i) => {
        const [a, b] = SECTORS[i];
        const lines = panel.querySelectorAll(".line");
        tl.set(panel, { autoAlpha: 1 }, a - 0.001)
          .fromTo(lines, { x: -70, opacity: 0 }, { x: 0, opacity: 1, duration: 0.035, stagger: 0.007, ease: "power3.out" }, a);
        if (i < SECTORS.length - 1)
          tl.to(lines, { x: -50, opacity: 0, duration: 0.025, stagger: 0.003, ease: "power2.in" }, b - 0.012)
            .set(panel, { autoAlpha: 0 }, b + 0.028);
      });

      // Measured from the live layout every time. Scenes above change height
      // after loading, so a position worked out once would leave this late.
      let last = -1;
      const update = () => {
        const { top, height } = root.getBoundingClientRect();
        const vh = window.innerHeight;
        radio.progress(ramp(-top / vh, -0.5, -0.08));
        const p = ramp(-top, 0, height - vh);
        if (p === last) return;
        stateRef.current = raceState(p);
        engineRef.current?.set(stateRef.current);
        if (last < 0) tl.progress(p);
        else gsap.to(tl, { progress: p, duration: 0.3, ease: "power2.out", overwrite: true });
        last = p;
      };
      update();
      const layout = new ResizeObserver(update);
      layout.observe(document.body);
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      return () => {
        layout.disconnect();
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
        gsap.killTweensOf(tl);
      };
    },
    { scope: rootRef, dependencies: [reduced], revertOnUpdate: true }
  );

  return (
    <section id="projects" className="relative bg-asphalt">
      {reduced ? (
        <div className="px-[var(--gutter)] pt-[16vh] pb-[8vh]">
          <h2 className="poster type-1 text-chalk">Projects</h2>
          <TeamRadio className="mt-[6vh] max-w-[25rem]" />
          <div className="mt-[8vh] grid gap-[10vh]">
            {featured.map((p) => (
              <ProjectPanel key={p.id} project={p} />
            ))}
          </div>
        </div>
      ) : (
        <div ref={rootRef} className="relative h-[540vh]">
          <div className="sticky top-0 h-[100svh] overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 60% 45% at 68% 62%, rgba(225,6,0,0.3), transparent 70%), linear-gradient(#050507, #0C0C10)",
              }}
            />
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(to_top,rgba(5,5,7,0.92)_0%,rgba(5,5,7,0.55)_42%,transparent_64%)] md:bg-[linear-gradient(to_right,rgba(5,5,7,0.86)_0%,rgba(5,5,7,0.5)_36%,transparent_62%)]"
            />

            <div className="grid-title absolute inset-x-[var(--gutter)] bottom-[6vh]">
              <h2 className="poster type-1 text-chalk">Projects</h2>
            </div>
            <div className="radio-in invisible absolute inset-x-[var(--gutter)] bottom-[calc(6vh+4.5rem)] md:left-auto md:bottom-[6vh] md:w-[25rem]">
              <TeamRadio className="radio" />
            </div>
            <p className="call poster type-1 invisible absolute left-[var(--gutter)] bottom-[6vh] text-chalk">
              <span className="block -skew-x-6">
                Lights out and
                <br />
                away we go!
              </span>
            </p>

            {featured.map((p) => (
              <div
                key={p.id}
                className="sector invisible absolute inset-x-[var(--gutter)] bottom-[5vh] md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:max-w-[46vw]"
              >
                <ProjectPanel project={p} />
              </div>
            ))}

            {/* Live track map */}
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="map absolute right-[var(--gutter)] top-20 w-24 md:top-auto md:bottom-[6vh] md:w-40 overflow-visible opacity-0"
            >
              <path d={outline ?? ""} fill="none" stroke="rgba(240,237,230,0.9)" strokeWidth="2" strokeLinejoin="round" />
              <g ref={dotRef}>
                <circle r="6.5" fill="rgba(225,6,0,0.4)" />
                <circle r="3.2" fill="#FF2A1C" />
              </g>
            </svg>
          </div>
        </div>
      )}

      <div className="relative px-[var(--gutter)] pt-[12vh] pb-[16vh]">
        <h3 className="poster type-2 text-chalk">More projects</h3>
        <ul className="mt-7 border-b border-[rgba(240,237,230,0.2)]">
          {more.map((p) => (
            <li key={p.id} className="border-t border-[rgba(240,237,230,0.2)]">
              <a
                href={p.links[0].href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 py-3.5 overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-left scale-x-0 bg-f1-red transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
                <span className="relative font-display text-xl sm:text-2xl font-bold text-chalk transition-transform duration-500 md:group-hover:translate-x-3">
                  {p.name}
                  <span className="sr-only"> on GitHub, opens in a new tab</span>
                </span>
                <span className="relative text-[rgba(240,237,230,0.72)] transition-[color,transform] duration-500 group-hover:text-[#fff] md:group-hover:-translate-x-3">
                  {p.stack.join(", ")}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
