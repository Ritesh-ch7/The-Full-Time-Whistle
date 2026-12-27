/** Leave the opening animation alone before doing anything heavy. */
const SETTLE_MS = 2600;

/** Resolves at the next still moment, or at once if the section is about to show. */
export type Quiet = () => Promise<void>;

/**
 * Runs `load` once, while the visitor isn't scrolling, so the long frames it
 * takes to set up a 3D scene go unseen. `load` should await `quiet()` before
 * each further heavy step, because the visitor may have moved on by then.
 * Phones wait until the section is getting close, to save data. If someone
 * scrolls there without ever pausing, everything runs just before it's needed.
 * Returns a cleanup function.
 */
export function loadWhenQuiet(el: Element, load: (quiet: Quiet) => void, quietMs: number): () => void {
  const eager = window.innerWidth >= 768;
  const born = performance.now();
  let near = false;
  let soon = false;
  let timer = 0;
  let next: (() => void) | null = null;

  const run = () => {
    clearTimeout(timer);
    const step = next;
    next = null;
    step?.();
  };
  const wait = () => {
    clearTimeout(timer);
    if (!next) return;
    if (soon) return run();
    if (!eager && !near) return;
    timer = window.setTimeout(run, Math.max(quietMs, born + SETTLE_MS + quietMs - performance.now()));
  };
  const quiet: Quiet = () =>
    new Promise((resolve) => {
      next = resolve;
      wait();
    });

  const nearby = new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      wait();
    },
    { rootMargin: "500% 0px" }
  );
  const imminent = new IntersectionObserver(
    ([e]) => {
      soon = e.isIntersecting;
      wait();
    },
    { rootMargin: "120% 0px" }
  );
  next = () => load(quiet);
  nearby.observe(el);
  imminent.observe(el);
  window.addEventListener("scroll", wait, { passive: true });

  return () => {
    next = null;
    clearTimeout(timer);
    window.removeEventListener("scroll", wait);
    nearby.disconnect();
    imminent.disconnect();
  };
}
