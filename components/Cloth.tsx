'use client';
import { useRef, type RefObject } from 'react';
import { fit, lit } from '@/lib/live-bar';
import { surface, type SurfaceOptions } from '@/lib/relief';
import { StillCloth } from './Still';
import { useCanvas } from './useCanvas';

/** Paints the cover's satin onto another canvas, using this cloth's own WebGL context. */
export type CopyCloth = (x: CanvasRenderingContext2D, w: number, h: number) => void;
type Props = {
  scale: number; seed: [number, number];
  /** [phone, desktop] */
  zoom: [number, number];
  /** How far the light travels as the page scrolls. Leave out for a cloth that never moves. */
  range?: number;
  on?: boolean;
  copyRef?: RefObject<CopyCloth | null>;
};

export function Cloth({ scale, seed, zoom, range, on = true, copyRef }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const drawn = useCanvas(host, on, async (cv) => {
    fit(cv, scale, 1);
    const opts: SurfaceOptions = { seed, zoom: zoom[innerWidth < 900 ? 0 : 1] };
    const s = surface(cv, 'satin', opts);
    if (!s) return null;
    let still = () => {};
    if (range) still = lit(cv, s, range); else s.draw();
    let width = innerWidth;
    const turned = () => { if (innerWidth === width) return; width = innerWidth; fit(cv, scale, 1); opts.zoom = zoom[innerWidth < 900 ? 0 : 1]; s.draw(); };
    addEventListener('resize', turned);
    if (copyRef) copyRef.current = (x, w, h) => {
      const was = { w: cv.width, h: cv.height, tilt: s.state.tilt, sweep: s.state.sweep, seed: opts.seed, zoom: opts.zoom };
      cv.width = w; cv.height = h; s.state.tilt = [0, 0]; s.state.sweep = 0; opts.seed = [0, 0]; opts.zoom = w > h ? 2 : 1.7;
      s.draw(); x.drawImage(cv, 0, 0);
      cv.width = was.w; cv.height = was.h; s.state.tilt = was.tilt; s.state.sweep = was.sweep; opts.seed = was.seed; opts.zoom = was.zoom;
      s.draw();
    };
    return () => { still(); removeEventListener('resize', turned); if (copyRef) copyRef.current = null; s.lose(); };
  });
  return <div className="cloth" aria-hidden="true" ref={host}>{!drawn && <StillCloth lazy={!!range} />}</div>;
}
