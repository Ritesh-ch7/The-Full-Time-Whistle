"use client";

import { useEffect, useState } from "react";

/** Scroll offset at which the football broadcast becomes the F1 broadcast. */
export function raceSwitchY(): number | null {
  const el = document.getElementById("broadcast-switch");
  if (!el) return null;
  return window.scrollY + el.getBoundingClientRect().top + el.offsetHeight * 0.5;
}

/**
 * True once the viewer has crossed the broadcast switch into the F1 half of
 * the page. Measured from the DOM so it survives layout shifts.
 */
export function useRaceMode(): boolean {
  const [race, setRace] = useState(false);

  useEffect(() => {
    const update = () => {
      const y = raceSwitchY();
      setRace(y !== null && window.scrollY >= y);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return race;
}
