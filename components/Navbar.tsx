"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getLenis } from "@/components/SmoothScroll";
import { raceSwitchY, useRaceMode } from "@/lib/useRaceMode";

const TOTAL_LAPS = 57;

const links = [
  { label: "Career", href: "/#career" },
  { label: "Work", href: "/#work" },
  { label: "Projects", href: "/#projects" },
  { label: "Writing", href: "/#press-box" },
  { label: "Contact", href: "/#contact" },
];

/** Match minute (0–90) before the broadcast switch, lap count after it. */
function useClock(enabled: boolean) {
  const [clock, setClock] = useState("0'");

  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const y = raceSwitchY() ?? end;
      if (window.scrollY < y) {
        setClock(`${Math.round(90 * Math.min(1, window.scrollY / Math.max(1, y)))}'`);
      } else {
        const p = Math.min(1, (window.scrollY - y) / Math.max(1, end - y));
        setClock(`Lap ${Math.max(1, Math.ceil(p * TOTAL_LAPS))}/${TOTAL_LAPS}`);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [enabled]);

  return clock;
}

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const raceMode = useRaceMode();
  const clock = useClock(isHome);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const brand = isHome && raceMode ? "Race day" : "Matchday";

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // While the full-screen menu is open: hold the page still, close on Escape.
  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      getLenis()?.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled || !isHome || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 text-chalk transition-colors duration-500 ${
        solid ? "bg-[rgba(8,8,10,0.86)] backdrop-blur-md" : ""
      }`}
    >
      <nav
        aria-label="Main"
        className="flex items-center justify-between px-[var(--gutter)] h-14"
      >
        <Link href="/" className="flex items-baseline gap-3" onClick={() => setOpen(false)}>
          <span
            key={brand}
            className="font-display font-bold text-xl uppercase animate-[hud-flip_0.4s_ease-out]"
          >
            {brand}
          </span>
          {isHome && (
            <span
              aria-hidden="true"
              className={`font-mono text-[13px] tabular-nums transition-colors duration-500 ${
                raceMode ? "text-[#FF5A4F]" : "text-accent-gold"
              }`}
            >
              {clock}
            </span>
          )}
        </Link>

        <ul className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="label sweep pb-0.5">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          ref={toggleRef}
          type="button"
          className="md:hidden label h-11 -mr-2 px-2"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {open && (
        <div
          id="site-menu"
          className="md:hidden h-[calc(100dvh-3.5rem)] overflow-y-auto px-[var(--gutter)] pt-8 pb-12"
        >
          <ul className="flex flex-col gap-4">
            {links.map((l, i) => (
              <li key={l.href} className="overflow-hidden">
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="poster rise block text-[17vw] py-[0.04em]"
                  style={{ animationDelay: `${i * 45}ms`, animationDuration: "0.7s" }}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
