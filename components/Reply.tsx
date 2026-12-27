'use client';
import { use, useRef, useState } from 'react';
import type { Words } from '@/lib/event';
import type { BarFonts } from '@/lib/fonts';
import { Cloth, type CopyCloth } from './Cloth';
import { Done } from './Done';
import { Opened } from './opened';
import { ReplyForm } from './ReplyForm';

export type Saved = { reply: 'yes' | 'no'; name: string; diet: string; song: string; note: string };
type Props = { number: string; fonts: BarFonts; name: string; saved: Saved | null; words: Pick<Words, 'bar' | 'reply' | 'done'>; onSaved: (s: Saved) => void };

/** The last section: the form, or what they said. */
export function Reply({ number, fonts, name, saved, words, onSaved }: Props) {
  const open = use(Opened), cloth = useRef<CopyCloth | null>(null);
  const [changing, setChanging] = useState(false), [sent, setSent] = useState(0);
  const done = saved && !changing;
  return (
    <section className="reply" id="reply">
      <Cloth scale={.6} seed={[7, 4]} zoom={[2.2, 2]} range={.4} on={open} copyRef={cloth} />
      <h2>{words.reply.title}</h2>
      <ReplyForm key={saved ? 'known' : 'new'} number={number} name={name} saved={saved} words={words.reply} hidden={!!done} changing={changing} onSaved={(s) => { onSaved(s); setChanging(false); setSent((n) => n + 1); }} />
      {saved && open && <Done key={sent} fresh={sent > 0} hidden={!done} number={number} reply={words.reply} fonts={fonts} saved={saved} words={words.done} label={words.bar.label} cloth={cloth} onChange={() => setChanging(true)} />}
    </section>
  );
}
