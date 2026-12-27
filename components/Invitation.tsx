'use client';
import { useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import type { Words } from '@/lib/event';
import type { BarFonts } from '@/lib/fonts';
import { isCalm } from '@/lib/motion';
import { Cover } from './Cover';
import { Nudge } from './Nudge';
import { Opened, Replied } from './opened';
import { Reply, type Saved } from './Reply';

type Props = {
  code: string; fonts: BarFonts; saved: Saved | null; children: React.ReactNode;
  words: Pick<Words, 'cover' | 'bar' | 'reply' | 'done'>;
};

/* The name they opened with, kept until the tab closes: a reload goes straight back to the page. */
const KEY = 'opened';
const session = {
  get: () => { try { return sessionStorage.getItem(KEY); } catch { return null; } },
  set: (name: string) => { try { sessionStorage.setItem(KEY, name); } catch { /* storage is off: they see the cover again */ } },
};

export function Invitation({ code, fonts, saved: before, children, words }: Props) {
  const returning = useSyncExternalStore(() => () => {}, session.get, () => null);
  const [opened, setOpened] = useState(false), [typed, setTyped] = useState<string | null>(null), [saved, setSaved] = useState(before);
  const leaf = useRef<HTMLDivElement>(null);
  const open = opened || returning !== null;
  const name = typed ?? returning ?? before?.name ?? '';

  function onOpened(name: string) {
    flushSync(() => { setTyped(name); setOpened(true); });
    session.set(name);
    scrollTo({ top: 0, behavior: 'instant' });
    if (!isCalm()) { const l = leaf.current!; l.style.transition = 'opacity .9s'; requestAnimationFrame(() => { l.style.opacity = '0'; }); }
    document.querySelector('h1')?.focus({ preventScroll: true });
  }

  return (
    <Opened value={open}>
      {!open && <Cover words={words.cover} bar={words.bar} fonts={fonts} name={name} no={before?.no ?? null} yes={before?.reply === 'yes'} leaf={leaf} onName={setTyped} onOpened={onOpened} />}
      <div id="leaf" ref={leaf} />
      <main id="main" inert={!open}>
        <Replied value={!!saved}>{children}</Replied>
        <Reply code={code} fonts={fonts} name={name} saved={saved} words={words} onSaved={(s) => { setSaved(s); setTyped(s.name); session.set(s.name); }} />
      </main>
      <Nudge text={words.reply.nudge} on={open && !saved} />
    </Opened>
  );
}
