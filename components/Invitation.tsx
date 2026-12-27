'use client';
import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import type { Words } from '@/lib/event';
import type { BarFonts } from '@/lib/fonts';
import { isCalm } from '@/lib/motion';
import { Cover } from './Cover';
import { Nudge } from './Nudge';
import { Opened, Replied } from './opened';
import { Reply, type Saved } from './Reply';

type Props = {
  fonts: BarFonts; number: string; children: React.ReactNode;
  words: Pick<Words, 'cover' | 'bar' | 'reply' | 'done'>;
};

/* The name they opened with, kept until the tab closes: a reload goes straight back to the page. */
const KEY = 'opened';
const session = {
  get: () => { try { return sessionStorage.getItem(KEY); } catch { return null; } },
  set: (name: string) => { try { sessionStorage.setItem(KEY, name); } catch { /* storage is off: they see the cover again */ } },
};

/* What they replied, kept on this phone only. */
const REPLY = 'reply';
const kept = () => { try { return localStorage.getItem(REPLY); } catch { return null; } };
const parse = (s: string | null): Saved | null => { try { return s ? (JSON.parse(s) as Saved) : null; } catch { return null; } };

export function Invitation({ fonts, number, children, words }: Props) {
  const stored = useSyncExternalStore(() => () => {}, kept, () => null);
  const returning = useSyncExternalStore(() => () => {}, session.get, () => null);
  const [opened, setOpened] = useState(false), [typed, setTyped] = useState<string | null>(null), [sent, setSaved] = useState<Saved | null>(null);
  const before = useMemo(() => parse(stored), [stored]), saved = sent ?? before;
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
      {!open && <Cover words={words.cover} bar={words.bar} fonts={fonts} name={name} yes={before?.reply === 'yes'} leaf={leaf} onName={setTyped} onOpened={onOpened} />}
      <div id="leaf" ref={leaf} />
      <main id="main" inert={!open}>
        <Replied value={!!saved}>{children}</Replied>
        <Reply number={number} fonts={fonts} name={name} saved={saved} words={words} onSaved={(s) => { setSaved(s); setTyped(s.name); session.set(s.name); try { localStorage.setItem(REPLY, JSON.stringify(s)); } catch { /* storage is off */ } }} />
      </main>
      <Nudge text={words.reply.nudge} on={open && !saved} />
    </Opened>
  );
}
