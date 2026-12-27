'use client';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Words } from '@/lib/event';
import { clean } from '@/lib/motion';
import { whatsappLink } from '@/lib/whatsapp';
import type { Saved } from './Reply';

type Props = { number: string; name: string; saved: Saved | null; words: Words['reply']; hidden: boolean; changing: boolean; onSaved: (s: Saved) => void };

export function ReplyForm({ number, name, saved, words, hidden, changing, onSaved }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [going, setGoing] = useState(saved?.reply ?? ''), [corrected, setCorrected] = useState<string | null>(null), [err, setErr] = useState('');

  useEffect(() => { if (changing) form.current?.scrollIntoView({ block: 'center' }); }, [changing]);

  return (
    <form className="card" id="form" ref={form} noValidate hidden={hidden} onSubmit={(e) => {
      e.preventDefault();
      const f = e.currentTarget, field = (n: string) => f.querySelector<HTMLInputElement>(`[name=${n}]`)!;
      const said = (n: string) => field(n)?.value.trim() ?? '';
      if (!going) { setErr(words.chooseFirst); field('going').focus(); return; }
      const who = clean(field('name').value);
      if (!who) { setErr(words.needName); field('name').focus(); return; }
      setErr('');
      const yes = going === 'yes';
      const answers: Saved = { reply: yes ? 'yes' : 'no', name: who, diet: yes ? said('diet') : '', song: yes ? said('song') : '', note: f.querySelector('textarea')!.value.trim() };
      flushSync(() => { setCorrected(null); onSaved(answers); });
      location.assign(whatsappLink(number, words, answers)); // straight from the press, so phones let WhatsApp open
    }}>
      <h3>{name}, {words.question}</h3>
      <fieldset className="choice" aria-label="Your reply">
        {(['yes', 'no'] as const).map((v) => (
          <label key={v}><input type="radio" name="going" value={v} checked={going === v} onChange={() => { setGoing(v); setErr(''); }} /><span>{words[v]}</span></label>
        ))}
      </fieldset>
      <label className="field" id="nameField" hidden={!going}><span>{words.name}</span><input name="name" value={corrected ?? name} onChange={(e) => setCorrected(e.target.value)} maxLength={24} autoComplete="given-name" autoCapitalize="words" /></label>
      <div id="more" hidden={going !== 'yes'}>
        <label className="field"><span>{words.diet}</span><input name="diet" defaultValue={saved?.diet} placeholder={words.dietHint} maxLength={200} /></label>
        <label className="field"><span>{words.song}</span><input name="song" defaultValue={saved?.song} placeholder={words.songHint} maxLength={120} /></label>
      </div>
      <label className="field" id="noteField" hidden={!going}><span>{words.note}</span><textarea name="note" defaultValue={saved?.note} rows={2} maxLength={400} /></label>
      <p className="err" id="err" role="alert" hidden={!err}>{err}</p>
      <button className="btn dark">{words.send}</button>
    </form>
  );
}
