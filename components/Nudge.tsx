'use client';
import { useEffect, useState } from 'react';

/** "Reply to Tife": appears after the first screen, hides once the reply is on screen or already sent. */
export function Nudge({ text, on }: { text: string; on: boolean }) {
  const [far, setFar] = useState(false), [near, setNear] = useState(false), [light, setLight] = useState(false);
  useEffect(() => {
    if (!on) return;
    const look = () => {
      setFar(scrollY > innerHeight * .7);
      const y = innerHeight - 50;
      setLight([...document.querySelectorAll('[data-light]')].some((e) => { const r = e.getBoundingClientRect(); return r.top < y && r.bottom > y; }));
    };
    const seen = new IntersectionObserver(([e]) => setNear(e.isIntersecting));
    seen.observe(document.getElementById('reply')!);
    look(); addEventListener('scroll', look, { passive: true });
    return () => { seen.disconnect(); removeEventListener('scroll', look); };
  }, [on]);
  return <a className={`btn light${on && far && !near ? ' on' : ''}${light ? ' on-light' : ''}`} id="nudge" href="#reply">{text}</a>;
}
