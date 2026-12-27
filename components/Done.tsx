'use client';
import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Words } from '@/lib/event';
import type { BarFonts } from '@/lib/fonts';
import type { LiveBar } from '@/lib/live-bar';
import { animate, isCalm, pause } from '@/lib/motion';
import { saveFile, storyImage } from '@/lib/story';
import { whatsappLink } from '@/lib/whatsapp';
import type { CopyCloth } from './Cloth';
import { GoldBar } from './GoldBar';
import type { Saved } from './Reply';

type Props = {
  number: string; reply: Words['reply']; fonts: BarFonts; saved: Saved; words: Words['done']; label: string; hidden: boolean;
  /** They have just pressed Send, so the YES is struck in front of them. Otherwise it is already there. */
  fresh: boolean;
  cloth: RefObject<CopyCloth | null>; onChange: () => void;
};

export function Done({ number, reply, fonts, saved, words, label, hidden, fresh, cloth, onChange }: Props) {
  const box = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), bar = useRef<LiveBar | null>(null), struck = useRef(false);
  const [marked, setMarked] = useState(!fresh);
  const yes = saved.reply === 'yes', { name } = saved, no = null;

  useEffect(() => {
    if (!fresh) return;
    box.current?.scrollIntoView({ block: 'center', behavior: isCalm() ? 'auto' : 'smooth' }); box.current?.focus({ preventScroll: true });
  }, [fresh]);

  async function onReady(b: LiveBar | null) {
    bar.current = b;
    if (marked || struck.current) return;
    struck.current = true;
    const calm = isCalm();
    if (!calm) await pause(650);
    if (b) {
      await b.strike({ name, no, yes: true });
      if (!calm) {
        await animate(420, (k) => { b.extra.dirty = true; b.extra.scale = 1 - .05 * Math.sin(Math.min(1, k * 2.2) * Math.PI) * (1 - k); b.extra.flash = .7 * Math.pow(1 - k, 3); });
        b.extra.dirty = false; b.extra.scale = 1; b.extra.flash = 0; b.paint();
      }
    }
    setMarked(true);
  }

  async function save() {
    await saveFile(await storyImage({ name, no, yes: true }, fonts, { bar: bar.current, cloth: cloth.current }), '24k-getaway.png');
  }

  return (
    <div className="done" id="done" ref={box} hidden={hidden} tabIndex={-1}>
      {yes && <div className="stage" id="doneStage" ref={stage}><GoldBar label={label} fonts={fonts} struck={{ name, no, yes: marked }} zone={stage} onReady={(b) => void onReady(b)} /></div>}
      <h3 id="doneTitle">{yes ? words.yesTitle : words.noTitle}, {name}</h3>
      <p id="doneText">{yes ? words.yesText : words.noText}</p>
      {yes && <div className="row" id="doneRow"><button className="btn light" id="save" onClick={() => void save()}>{words.save}</button><a className="btn light" href="/calendar">{words.calendar}</a></div>}
      <a className="link" href={whatsappLink(number, reply, saved)}>{words.again}</a>
      <button className="link" id="change" onClick={onChange}>{words.change}</button>
    </div>
  );
}
