'use client';
import { useEffect, useEffectEvent, useState, type RefObject } from 'react';

export type Setup = (canvas: HTMLCanvasElement, dead: () => boolean) => Promise<(() => void) | null>;

/* Puts a fresh canvas in the host, hands it to setup, and takes it away again.
   A canvas whose WebGL context has been given back can't be used twice, so each mount makes its own.
   Returns true once something has been drawn, which is when the still picture can go. */
export function useCanvas(host: RefObject<HTMLElement | null>, on: boolean, setup: Setup) {
  const [drawn, setDrawn] = useState(false), [turn, setTurn] = useState(0);
  const start = useEffectEvent(setup);
  useEffect(() => {
    const el = host.current;
    if (!on || !el) return;
    const cv = document.createElement('canvas');
    let dead = false, stop: (() => void) | null = null;
    // phones take contexts away from pages left in the background: start again with a new one
    const lost = () => setTurn((n) => n + 1);
    cv.addEventListener('webglcontextlost', lost);
    el.append(cv);
    start(cv, () => dead)
      .then((s) => { if (dead) s?.(); else if (s) { stop = s; setDrawn(true); } else cv.remove(); })
      .catch((e) => { console.warn(e); cv.remove(); });
    return () => { dead = true; cv.removeEventListener('webglcontextlost', lost); stop?.(); cv.remove(); setDrawn(false); };
  }, [host, on, turn]);
  return drawn;
}
