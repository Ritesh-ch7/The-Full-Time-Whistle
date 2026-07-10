"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRaceMode } from "@/lib/useRaceMode";

/**
 * Custom cursor: a gold dot that sticks to the pointer and a trailing ring
 * that glides after it. The ring swells over links/buttons. Desktop only —
 * never rendered for touch/coarse pointers. The native cursor stays visible.
 *
 * After the broadcast switch (race mode) the ring gives way to a speed
 * streak: a single straight line stretching behind the pointer with motion,
 * fading out toward its tail. The ring still appears over interactive
 * elements as the hover affordance.
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hoveringLink, setHoveringLink] = useState(false);
  const raceMode = useRaceMode();

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    if (!fine.matches) return;
    setEnabled(true);

    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target as HTMLElement | null;
      setHoveringLink(
        !!target?.closest("a, button, select, [role='button'], input, textarea")
      );
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, [x, y]);

  // Slipstream trail — race mode only, skipped for reduced motion
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !raceMode || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };
    resize();
    window.addEventListener("resize", resize);

    // The streak is the line between a fast point (head, at the cursor) and
    // a lazy point (tail, catching up) — it stretches with speed, collapses
    // to nothing at rest, and is always perfectly straight.
    const head = { x: x.get(), y: y.get() };
    const tail = { x: x.get(), y: y.get() };

    let raf = 0;
    const draw = () => {
      const mx = x.get();
      const my = y.get();
      head.x += (mx - head.x) * 0.45;
      head.y += (my - head.y) * 0.45;
      tail.x += (mx - tail.x) * 0.1;
      tail.y += (my - tail.y) * 0.1;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (Math.hypot(head.x - tail.x, head.y - tail.y) > 2) {
        const grad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
        grad.addColorStop(0, "rgba(201,147,58,0.8)");
        grad.addColorStop(1, "rgba(201,147,58,0)");

        // Soft glow underneath, crisp line on top
        ctx.strokeStyle = grad;
        ctx.lineWidth = 6;
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.lineTo(tail.x, tail.y);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.lineTo(tail.x, tail.y);
        ctx.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
  }, [enabled, raceMode]);

  if (!enabled) return null;

  const showRing = !raceMode || hoveringLink;

  return (
    <>
      {/* Slipstream canvas — only painted in race mode */}
      {raceMode && (
        <canvas
          ref={canvasRef}
          className="fixed inset-0 z-[94] pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Dot — locked to the pointer */}
      <motion.div
        className="fixed top-0 left-0 z-[95] pointer-events-none rounded-full"
        style={{
          x,
          y,
          translateX: "-50%",
          translateY: "-50%",
          width: 6,
          height: 6,
          background: "var(--color-gold)",
        }}
        aria-hidden="true"
      />
      {/* Ring — trails behind, swells over interactive elements.
          In race mode it only appears as the hover affordance. */}
      <motion.div
        className="fixed top-0 left-0 z-[95] pointer-events-none rounded-full border"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
          borderColor: "rgba(201,147,58,0.6)",
        }}
        animate={{
          width: hoveringLink ? 52 : 30,
          height: hoveringLink ? 52 : 30,
          opacity: showRing ? (hoveringLink ? 1 : 0.55) : 0,
        }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        aria-hidden="true"
      />
    </>
  );
}
