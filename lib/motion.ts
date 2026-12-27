export const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Calls draw with 0 to 1 on every frame for ms. */
export const animate = (ms: number, draw: (k: number) => void) => new Promise<void>((done) => {
  const t0 = performance.now();
  const step = (t: number) => { const k = clamp((t - t0) / ms, 0, 1); draw(k); if (k < 1) requestAnimationFrame(step); else done(); };
  requestAnimationFrame(step);
});

/** A guest's name, tidied the same way the server does it. */
export const clean = (v: string) => v.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 24);
