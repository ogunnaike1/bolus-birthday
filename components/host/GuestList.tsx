'use client';
import { useEffect, useRef, useState } from 'react';
import { clearFoodAndNotes } from '@/app/actions';
import { hidePhoto } from '@/app/album-actions';
import type { HostPhoto } from '@/lib/photos';
import { useAskTwice } from '../useAskTwice';
import { CopyMessage } from './CopyMessage';
import { ReplyRow } from './ReplyRow';

export type ListedGuest = { id: string; no: number; name: string; reply: 'yes' | 'no'; diet: string; song: string; note: string; twin: boolean };
type Props = { guests: ListedGuest[]; photos: HostPhoto[]; canClear: boolean; message: string };
const answers = [['food', 'For the kitchen', 'diet'], ['songs', 'For the playlist', 'song'], ['notes', 'Notes for you', 'note']] as const;

export function GuestList({ guests, photos, canClear, message }: Props) {
  const [said, setSaid] = useState(''), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = (t: string) => { setSaid(t); clearTimeout(timer.current); timer.current = setTimeout(() => setSaid(''), 2600); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const [asking, clear] = useAskTwice(async () => {
    const { error } = await clearFoodAndNotes().catch(() => ({ error: 'Nothing was cleared. Try again.' }));
    toast(error ?? 'Food and notes cleared');
  });
  const count = (r: 'yes' | 'no') => guests.filter((g) => g.reply === r).length;

  return (
    <>
      <main className="wrap">
        <h1 id="sum">{guests.length ? `${count('yes')}\u00a0coming, ${count('no')}\u00a0can’t\u00a0make\u00a0it` : 'No replies yet'}</h1>
        <div className="send"><CopyMessage message={message} onToast={toast} /><p>Send the same message to everyone. Each person types their own name when they open it.</p></div>
        {guests.length > 0 && (
          <div className="cols">
            <section>
              <h2>Replies</h2>
              <ul id="list">{guests.map((g) => <ReplyRow key={g.id} guest={g} onToast={toast} />)}</ul>
              <div className="under">
                <a className="btn line" href="/host/replies">Download as spreadsheet</a>
                {canClear && <button className="btn line" onClick={clear}>{asking ? 'Yes, clear food and notes' : 'Clear food and notes'}</button>}
              </div>
            </section>
            <div className="side">
              {answers.map(([id, title, k]) => {
                const given = guests.filter((g) => g[k]);
                return given.length > 0 && <section key={id}><h2>{title}</h2><ul id={id}>{given.map((g) => <li key={g.id}>{g[k]}<span>{g.name}</span></li>)}</ul></section>;
              })}
            </div>
          </div>
        )}
        {photos.length > 0 && (
          <section className="photos">
            <h2>Photos</h2>
            <ul>{photos.map((p) => (
              <li key={p.id} className={p.hidden ? 'off' : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a private link that changes every hour can't go through the image optimiser */}
                <img src={p.url} alt={`Photo from ${p.by}`} loading="lazy" />
                <p>{p.by}<button aria-label={`${p.hidden ? 'Show' : 'Hide'} this photo from ${p.by}`} onClick={async () => { const { error } = await hidePhoto(p.id, !p.hidden).catch(() => ({ error: 'That didn’t work. Try again.' })); toast(error ?? (p.hidden ? 'Photo is back in the album' : 'Photo hidden from the album')); }}>{p.hidden ? 'Show' : 'Hide'}</button></p>
              </li>
            ))}</ul>
          </section>
        )}
      </main>
      <div className="toast" id="toast" role="status" hidden={!said}>{said}</div>
    </>
  );
}
