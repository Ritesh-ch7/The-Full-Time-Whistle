"use client";

import { useEffect, useState } from "react";

/**
 * True while an element is on stage. It turns on once `amount` of it is
 * visible and off only when it has left the screen completely, so entrances
 * play again on every visit without anything vanishing while still in view.
 */
export function useReplay(ref: React.RefObject<Element | null>, amount = 0.25): boolean {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        // Tall elements on short screens can never show `amount` of themselves
        const fills = e.intersectionRect.height >= (e.rootBounds?.height ?? Infinity) * 0.5;
        if (!e.isIntersecting) setOn(false);
        else if (e.intersectionRatio >= amount || fills) setOn(true);
      },
      { threshold: [0, amount / 2, amount, 0.5, 0.75, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, amount]);

  return on;
}
