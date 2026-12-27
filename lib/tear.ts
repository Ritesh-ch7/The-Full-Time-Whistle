/**
 * Tears a video frame into strips on a 2D canvas, like a broadcast feed
 * dropping out. `cut` runs 0 → 1: interference first, then the strips leave.
 */
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Interference starts here; before it the film is untouched. */
export const TEAR_FROM = 0.08;
/** The last strip has left here. */
export const TEAR_TO = 0.7;
const BREAK = 0.34;

/** Uneven strip edges (0 → 1), the same on every run. */
const strips = (() => {
  const heights = Array.from({ length: 17 }, (_, i) => 0.35 + noise(i + 3) * 1.4);
  const total = heights.reduce((a, b) => a + b, 0);
  let y = 0;
  return heights.map((h) => {
    const top = y / total;
    y += h;
    return { top, bottom: y / total };
  });
})();

export function drawTear(
  canvas: HTMLCanvasElement,
  source: HTMLVideoElement | HTMLImageElement,
  cut: number,
  zoom: number
) {
  const ctx = canvas.getContext("2d");
  const sw = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const sh = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
  if (!ctx || !sw || !sh) return;

  const ratio = Math.min(1.5, window.devicePixelRatio || 1);
  const w = Math.round(canvas.clientWidth * ratio);
  const h = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  // The part of the frame that object-cover plus the camera push-in shows
  const scale = Math.max(w / sw, h / sh) * zoom;
  const vw = w / scale;
  const vh = h / scale;
  const sx = (sw - vw) / 2;
  const sy = (sh - vh) / 2;

  const jitter = clamp01((cut - TEAR_FROM) / (BREAK - TEAR_FROM));
  const leave = (cut - BREAK) / (TEAR_TO - BREAK);
  const beat = Math.floor(cut * 46);

  ctx.clearRect(0, 0, w, h);
  strips.forEach(({ top, bottom }, i) => {
    // Interference: some strips slip on each beat, more as the signal fades
    const slips = noise(i * 7.3 + beat) < 0.25 + jitter * 0.6;
    const slip = slips ? (noise(i * 3.1 + beat * 5.7) - 0.5) * jitter * jitter * 0.24 * w : 0;
    // Exit: each strip goes its own way, slow then gone
    const t = clamp01((leave - noise(i + 40) * 0.4) / 0.6);
    const x = slip * (1 - t) + (i % 2 ? 1 : -1) * t * t * t * w * 1.15;
    if (Math.abs(x) >= w) return;

    const y = Math.floor(top * h);
    const dh = Math.ceil(bottom * h) - y;
    const from = [sx, sy + (y / h) * vh, vw, (dh / h) * vh] as const;
    ctx.drawImage(source, ...from, x, y, w, dh);
    if (slips && jitter > 0.05) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.28 * jitter;
      ctx.drawImage(source, ...from, x + w * 0.014 * jitter, y, w, dh);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
  });
}
