"use client";

import { useEffect, useState } from "react";

/**
 * True once the viewer has crossed the broadcast switch into the F1 half of
 * the matchday page. Drives the site-wide HUD flip (MATCHDAY → RACE DAY,
 * match minute → lap counter). Live-measured from DOM so it survives layout
 * shifts, same rationale as useSectionProgress.
 */
export function useRaceMode(): boolean {
  const [race, setRace] = useState(false);

  useEffect(() => {
    const update = () => {
      const el = document.getElementById("broadcast-switch");
      if (!el) {
        setRace(false);
        return;
      }
      // Channel changes once the static burst is mid-screen
      setRace(el.getBoundingClientRect().top <= window.innerHeight * 0.55);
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
