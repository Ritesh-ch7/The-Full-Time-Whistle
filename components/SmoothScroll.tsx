"use client";

import { useEffect } from "react";
import Lenis from "lenis";

let lenisInstance: Lenis | null = null;

/** Current Lenis instance (null when reduced motion disables smoothing). */
export function getLenis(): Lenis | null {
  return lenisInstance;
}

/**
 * Site-wide inertial smooth scrolling.
 * Lenis drives the real window scroll, so every scroll-linked animation
 * (framer-motion useScroll, the tunnel video scrub) inherits the smoothing.
 */
export default function SmoothScroll() {
  useEffect(() => {
    // Respect users who ask for less motion — native scrolling stays.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.09,          // lower = more glide
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      anchors: true,       // smooth-scroll #hash links too
    });
    lenisInstance = lenis;

    let rafId = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    });

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);

  return null;
}
