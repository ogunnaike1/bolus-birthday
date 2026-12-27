'use client';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { sendReply, type ReplyState } from '@/app/actions';
import type { Words } from '@/lib/event';
import { clean } from '@/lib/motion';
import type { Saved } from './Reply';

type Props = { code: string; name: string; saved: Saved | null; words: Words['reply']; hidden: boolean; changing: boolean; onSaved: (s: Saved) => void };

export function ReplyForm({ code, name, saved, words, hidden, changing, onSaved }: Props) {
  const form = useRef<HTMLFormElement>(null), send = sendReply.bind(null, code);
  const [going, setGoing] = useState(saved?.reply ?? ''), [corrected, setCorrected] = useState<string | null>(null), [err, setErr] = useState('');
  const [, submit, sending] = useActionState(async (prev: ReplyState, data: FormData): Promise<ReplyState> => {
    const said = (k: string) => String(data.get(k) ?? '').trim();
    const r = await send(prev, data).catch((): ReplyState => ({ ok: false, error: words.notSent }));
    if (r.ok && r.reply && r.name && r.no) { setCorrected(null); onSaved({ reply: r.reply, name: r.name, no: r.no, diet: said('diet'), song: said('song'), note: said('note') }); }
    else setErr(r.error ?? words.notSent);
    return r;
  }, { ok: false });

  useEffect(() => { if (changing) form.current?.scrollIntoView({ block: 'center' }); }, [changing]);

  return (
    <form className="card" id="form" ref={form} noValidate hidden={hidden} onSubmit={(e) => {
      e.preventDefault();
      if (sending) return;
      const f = e.currentTarget, field = (n: string) => f.querySelector<HTMLInputElement>(`[name=${n}]`)!;
      if (!going) { setErr(words.chooseFirst); field('going').focus(); return; }
      if (!clean(field('name').value)) { setErr(words.needName); field('name').focus(); return; }
      setErr('');
      const data = new FormData(f);
      startTransition(() => submit(data)); // not action={}: React would empty the boxes if sending failed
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
      <div className="trap" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /></div>
      <p className="err" id="err" role="alert" hidden={!err}>{err}</p>
      <button className="btn dark" disabled={sending}>{sending ? words.sending : words.send}</button>
    </form>
  );
}
