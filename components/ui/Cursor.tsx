"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * Custom cursor: a gold dot that sticks to the pointer and a trailing ring
 * that glides after it. The ring swells over links/buttons. Desktop only —
 * never rendered for touch/coarse pointers. The native cursor stays visible.
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hoveringLink, setHoveringLink] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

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

  if (!enabled) return null;

  return (
    <>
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
      {/* Ring — trails behind, swells over interactive elements */}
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
          opacity: hoveringLink ? 1 : 0.55,
        }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        aria-hidden="true"
      />
    </>
  );
}
