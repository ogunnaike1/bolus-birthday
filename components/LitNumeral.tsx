'use client';
import { use, useRef } from 'react';
import { loadMap, type MapName } from '@/lib/engrave';
import { lit } from '@/lib/live-bar';
import { surface, type Material, type SurfaceOptions } from '@/lib/relief';
import { Opened } from './opened';
import { useCanvas } from './useCanvas';

const cut: Record<Material, { map: MapName; still: string; range: number; opts: SurfaceOptions }> = {
  paper: { map: 'n16', still: '/fallback/16.jpg', range: .55, opts: {} },
  satin: { map: 'n17', still: '/fallback/17.png', range: .8, opts: { zoom: 1.5, seed: [3, 1], lift: 1.7, silk: '#A11F38' } },
  gold: { map: 'n18', still: '/fallback/18.png', range: .6, opts: {} },
};

/** A day's numeral. Light moves across it as the page scrolls. */
export function LitNumeral({ material }: { material: Material }) {
  const host = useRef<HTMLDivElement>(null), { map, still, range, opts } = cut[material];
  const drawn = useCanvas(host, use(Opened), async (cv, dead) => {
    const img = await loadMap(map);
    if (dead()) return null;
    cv.width = 900; cv.height = 760; cv.setAttribute('aria-hidden', 'true');
    const s = surface(cv, material, { ...opts, map: img });
    if (!s) return null;
    const stop = lit(cv, s, range);
    return () => { stop(); s.lose(); };
  });
  return (
    <div className="num" ref={host}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a stand-in that is thrown away after the first draw */}
      {!drawn && <img className="still" src={still} alt="" width={900} height={760} loading="lazy" fetchPriority="low" />}
    </div>
  );
}
