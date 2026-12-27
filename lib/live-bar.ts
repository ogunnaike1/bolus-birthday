import { engrave, loadMap } from './engrave';
import type { BarFonts } from './fonts';
import { clamp, isCalm } from './motion';
import { surface } from './relief';

export type Struck = { name: string; no: number | null; yes: boolean };
export type LiveBar = {
  extra: { scale: number; sweep: number; flash: number; dirty: boolean };
  paint: () => void;
  /** Engrave a new name, number or YES mark. */
  strike: (next: Struck) => Promise<void>;
  /** The bar facing forward, painted onto another canvas without opening a second WebGL context. */
  copyTo: (x: CanvasRenderingContext2D, dx: number, dy: number, dw: number, dh: number) => void;
  stop: () => void;
};

/* a bar the visitor can tilt with a finger, a mouse or (Android) the phone itself */
export async function liveBar(cv: HTMLCanvasElement, wrap: HTMLElement, zone: HTMLElement, first: Struck, fonts: BarFonts, dead: () => boolean): Promise<LiveBar | null> {
  const [map, patch] = await Promise.all([loadMap(first.yes ? 'barYes' : 'bar'), engrave(first.name, first.no, fonts)]);
  if (dead()) return null;
  const s = surface(cv, 'gold', { map, patch });
  if (!s) return null;
  const calm = isCalm(), ctl = new AbortController();
  const aim = { x: 0, y: 0 }, now = { x: -.35, y: .2 }, extra = { scale: 1, sweep: 0, flash: 0, dirty: false };
  let turn = 0, idle = true, on = true, stopped = false; const t0 = performance.now();
  const move = (x: number, y: number) => { idle = false; aim.x = clamp(x, -1, 1); aim.y = clamp(y, -1, 1); };
  zone.addEventListener('pointermove', (e) => { const r = zone.getBoundingClientRect(); move((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }, { signal: ctl.signal });
  addEventListener('deviceorientation', (e) => { if (e.gamma == null || e.beta == null) return; move(e.gamma / 32, (e.beta - 45) / 32); }, { signal: ctl.signal });
  const paint = () => {
    if (stopped) return;
    s.state.tilt = [now.x * .20, now.y * .16]; s.state.sweep = now.x * .35 + extra.sweep; s.state.flash = extra.flash; s.draw();
    wrap.style.transform = `rotateY(${now.x * 15}deg) rotateX(${-now.y * 11}deg) scale(${extra.scale})`;
  };
  const loop = (t: number) => {
    if (!on || stopped) return;
    if (idle && !calm) { const k = (t - t0) / 1000; aim.x = Math.sin(k * .55) * .55; aim.y = Math.cos(k * .42) * .3; }
    const dx = aim.x - now.x, dy = aim.y - now.y; now.x += dx * .07; now.y += dy * .07;
    if (Math.abs(dx) + Math.abs(dy) > .0008 || extra.dirty) paint();
    requestAnimationFrame(loop);
  };
  if (calm) { now.x = -.1; now.y = .05; aim.x = now.x; aim.y = now.y; }
  paint(); requestAnimationFrame(loop);
  const seen = new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(loop); });
  seen.observe(wrap);
  return {
    extra, paint,
    async strike({ name, no, yes }) {
      const mine = ++turn, [m, p] = await Promise.all([loadMap(yes ? 'barYes' : 'bar'), engrave(name, no, fonts)]);
      if (mine !== turn || stopped) return; // a newer name is already on its way
      s.setMap(m, p); paint();
    },
    copyTo(x, dx, dy, dw, dh) {
      s.state.tilt = [-.03, .02]; s.state.sweep = 0; s.state.flash = 0; s.draw();
      x.drawImage(cv, dx, dy, dw, dh);
      paint();
    },
    stop() { stopped = true; on = false; ctl.abort(); seen.disconnect(); s.lose(); },
  };
}

/* light rolls across a surface as it moves up the screen */
export function lit(cv: HTMLCanvasElement, s: ReturnType<typeof surface>, range = .5) {
  if (!s) return () => {};
  const calm = isCalm(); let last: number | null = null, queued = false;
  const f = () => {
    const r = cv.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return;
    const k = clamp((r.top + r.height / 2) / innerHeight * 2 - 1, -1.2, 1.2) * (calm ? 0 : 1);
    if (last !== null && Math.abs(k - last) < .004) return;
    last = k; s.state.tilt = [k * range * .5, k * range * .35]; s.state.sweep = k * range; s.draw();
  };
  const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; f(); }); };
  s.draw(); f(); addEventListener('scroll', onScroll, { passive: true });
  return () => removeEventListener('scroll', onScroll);
}

export function fit(cv: HTMLCanvasElement, scale = 1, max = 1.5) {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, max) * scale;
  cv.width = Math.max(2, r.width * d); cv.height = Math.max(2, r.height * d);
}
