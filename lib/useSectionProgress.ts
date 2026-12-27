"use client";

import { useEffect, type RefObject } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";

/**
 * Scroll progress (0 → 1) through a tall pinned section, measured from live
 * DOM geometry on every scroll/resize event. Unlike useScroll's element
 * tracking, this can never go stale when layout shifts after mount — same
 * technique as the tunnel-walk video scrub, which is why that scene works.
 *
 * 0 = section top hits viewport top (sticky child pins)
 * 1 = section bottom hits viewport bottom (sticky child releases)
 */
export function useSectionProgress(
  ref: RefObject<HTMLElement | null>
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      // Not pinned at this size: treat the scene as already played out.
      if (scrollable <= 40) {
        progress.set(1);
        return;
      }
      progress.set(Math.min(1, Math.max(0, -rect.top / scrollable)));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, progress]);

  return progress;
}

/**
 * Progress (0 → 1) of a normal (non-pinned) section travelling through the
 * viewport: 0 when its top enters at the bottom edge, 1 when its bottom
 * leaves at the top edge. Live-measured, for decorative parallax.
 */
export function useViewportProgress(
  ref: RefObject<HTMLElement | null>
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const range = window.innerHeight + rect.height;
      if (range <= 0) return;
      progress.set(
        Math.min(1, Math.max(0, (window.innerHeight - rect.top) / range))
      );
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, progress]);

  return progress;
}

/**
 * Progress (0 → 1) of an element crossing a band of the viewport: 0 when its
 * top reaches `from` (fraction of viewport height), 1 when its bottom reaches
 * `to`. Used for text that lights up as you read down the page.
 */
export function useBandProgress(
  ref: RefObject<HTMLElement | null>,
  from = 0.85,
  to = 0.5
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const travel = rect.height + (from - to) * vh;
      progress.set(Math.min(1, Math.max(0, (from * vh - rect.top) / travel)));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, progress, from, to]);

  return progress;
}
