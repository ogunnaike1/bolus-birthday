'use client';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { nameSize } from '@/lib/engrave';
import type { BarFonts } from '@/lib/fonts';
import { liveBar, type LiveBar, type Struck } from '@/lib/live-bar';
import { StillBar } from './Still';
import { useCanvas } from './useCanvas';

type Props = {
  label: string; fonts: BarFonts; struck: Struck;
  /** The area that tilts the bar when a finger or mouse moves over it. */
  zone: RefObject<HTMLElement | null>;
  /** Called once: with the bar when it has been drawn, or with null when this phone can't draw it. */
  onReady?: (bar: LiveBar | null) => void;
  wrap?: RefObject<HTMLDivElement | null>;
  onClick?: () => void;
};

export function GoldBar({ label, fonts, struck, zone, onReady, wrap, onClick }: Props) {
  const own = useRef<HTMLDivElement>(null), host = wrap ?? own;
  const bar = useRef<LiveBar | null>(null), latest = useRef(struck);
  const { name, no, yes } = struck;
  const [size, setSize] = useState(Math.min(104, Math.round(1150 / name.length)));

  const drawn = useCanvas(host, true, async (cv, dead) => {
    cv.width = 760; cv.height = 1240; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', label);
    const first = latest.current;
    const b = await liveBar(cv, host.current!, zone.current!, first, fonts, dead).catch((e) => { console.warn(e); return null; });
    if (dead()) { b?.stop(); return null; }
    if (b && latest.current !== first) await b.strike(latest.current); // they kept typing while it loaded
    if (dead()) { b?.stop(); return null; }
    bar.current = b; onReady?.(b);
    return b && (() => { bar.current = null; b.stop(); });
  });

  // every keystroke engraves again
  useEffect(() => { const next = { name, no, yes }; latest.current = next; bar.current?.strike(next).catch(console.warn); }, [name, no, yes]);
  useEffect(() => { if (drawn) return; let old = false; nameSize(name, fonts).then((s) => { if (!old) setSize(s); }).catch(() => {}); return () => { old = true; }; }, [name, fonts, drawn]);

  return <div className="barwrap" ref={host} onClick={onClick}>{!drawn && <StillBar label={label} struck={struck} size={size} />}</div>;
}
