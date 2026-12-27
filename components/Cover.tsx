'use client';
import { useEffect, useRef, useState, type RefObject } from 'react';
import type { BarFonts } from '@/lib/fonts';
import type { LiveBar, Struck } from '@/lib/live-bar';
import { animate, clamp, clean, ease, isCalm, pause } from '@/lib/motion';
import type { Words } from '@/lib/event';
import { Cloth } from './Cloth';
import { GoldBar } from './GoldBar';

declare global { interface Window { __openEarly?: boolean } }
type Props = {
  words: Words['cover']; bar: Words['bar']; fonts: BarFonts;
  name: string; no: number | null; yes: boolean;
  leaf: RefObject<HTMLDivElement | null>;
  onName: (name: string) => void; onOpened: (name: string) => void;
};

export function Cover({ words, bar, fonts, name, no, yes, leaf, onName, onOpened }: Props) {
  const cover = useRef<HTMLElement>(null), hail = useRef<HTMLFormElement>(null), who = useRef<HTMLInputElement>(null), wrap = useRef<HTMLDivElement>(null);
  const live = useRef<LiveBar | null>(null), opening = useRef(false);
  const [need, setNeed] = useState(false);
  const [ready] = useState(() => { let done = () => {}; const wait = new Promise<void>((r) => { done = r; }); return { wait, done }; });
  const struck: Struck = { name: name || bar.blank, no, yes };

  async function open() {
    if (opening.current) return;
    const typed = clean(who.current!.value);
    if (!typed) { setNeed(true); who.current!.focus(); return; }
    opening.current = true; who.current!.blur();
    if (isCalm()) await animate(250, (k) => { cover.current!.style.opacity = String(1 - k); }); // a plain crossfade
    else {
      await Promise.race([ready.wait, pause(1500)]); // a slow phone still gets in
      await animate(1150, (k) => {
        const e = ease(k), b = live.current;
        if (b) { b.extra.dirty = true; b.extra.scale = 1 + e * 1.9; b.extra.sweep = -1.1 + e * 2.2; b.extra.flash = Math.pow(k, 5) * 1.4; }
        else wrap.current!.style.transform = `scale(${1 + e * 1.9})`;
        hail.current!.style.opacity = String(1 - k * 3);
        leaf.current!.style.opacity = String(clamp((k - .62) / .38, 0, 1));
      });
    }
    onOpened(typed);
  }

  /* keep the bar and the box above the phone's keyboard */
  useEffect(() => {
    const vv = window.visualViewport, c = cover.current;
    document.body.classList.add('sealed');
    const room = () => {
      if (opening.current || !vv || !c) return;
      const up = innerHeight - vv.height > 120;
      c.classList.toggle('typing', up); c.style.height = up ? vv.height + 'px' : ''; c.style.top = up ? vv.offsetTop + 'px' : ''; c.style.bottom = up ? 'auto' : ''; c.style.setProperty('--room', up ? vv.height + 'px' : '100svh');
    };
    vv?.addEventListener('resize', room); vv?.addEventListener('scroll', room);
    return () => { document.body.classList.remove('sealed'); vv?.removeEventListener('resize', room); vv?.removeEventListener('scroll', room); };
  }, []);

  /* a guest on a slow phone may have typed, or pressed the button, before this script arrived */
  const caughtUp = useRef(false);
  useEffect(() => {
    if (caughtUp.current) return;
    caughtUp.current = true;
    const typed = clean(who.current!.value);
    if (typed && typed !== name) onName(typed);
    if (window.__openEarly) void open();
  });

  return (
    <section id="cover" aria-label={words.label} ref={cover}>
      <Cloth scale={.75} seed={[0, 0]} zoom={[1.7, 2]} />
      <div className="stage">
        <GoldBar label={bar.label} fonts={fonts} struck={struck} zone={cover} wrap={wrap} onReady={(b) => { live.current = b; ready.done(); }} onClick={() => void open()} />
      </div>
      <form className="hail" id="hail" ref={hail} noValidate onSubmit={(e) => { e.preventDefault(); void open(); }}>
        <p>{words.invited}</p>
        <label className="sr" htmlFor="who">{words.nameLabel}</label>
        <input id="who" ref={who} defaultValue={name} maxLength={24} autoComplete="given-name" autoCapitalize="words" spellCheck={false} enterKeyHint="go" placeholder={words.placeholder} aria-describedby="whoErr" onInput={(e) => { setNeed(false); onName(clean(e.currentTarget.value)); }} />
        <button className="btn light" id="open">{words.open}</button>
        <p className="need" id="whoErr" role="alert" hidden={!need}>{words.needName}</p>
      </form>
    </section>
  );
}
