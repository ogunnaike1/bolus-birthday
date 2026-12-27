'use client';
import { useRouter } from 'next/navigation';
import { use, useEffect, useRef, useState, useTransition } from 'react';
import { deletePhoto, finishPhoto, startPhoto } from '@/app/album-actions';
import type { Words } from '@/lib/event';
import type { AlbumPhoto } from '@/lib/photos';
import { shrink } from '@/lib/shrink';
import { Replied } from './opened';
import { useAskTwice } from './useAskTwice';

type Props = { code: string; open: boolean; photos: AlbumPhoto[]; words: Words['album'] };
const NOT_ADDED = 'This photo didn’t upload. Check your connection and try again.';

export function Album({ code, open, photos, words }: Props) {
  if (open) return <OpenAlbum code={code} photos={photos} words={words} />;
  return (
    <section className="album" data-light="">
      <div><h2>{words.closedTitle}</h2><p>{words.closedText}</p></div>
      <div className="prints" aria-hidden="true"><i /><i /><i /></div>
    </section>
  );
}

function OpenAlbum({ code, photos, words }: Omit<Props, 'open'>) {
  const replied = use(Replied), router = useRouter(), pick = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(''), [err, setErr] = useState(''), [, start] = useTransition();
  const refresh = () => start(() => router.refresh());

  /* the picture links last an hour: ask for new ones when someone comes back to an old tab */
  useEffect(() => {
    let since = Date.now();
    const back = () => { if (document.visibilityState === 'visible' && Date.now() - since > 50 * 60e3) { since = Date.now(); router.refresh(); } };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [router]);

  async function add(files: File[]) {
    setErr('');
    let failed = '';
    for (const [i, file] of files.entries()) {
      setBusy(files.length > 1 ? `Adding ${i + 1} of ${files.length}` : 'Adding');
      const small = await shrink(file).catch(() => null);
      if (!small) { failed = words.unreadable; continue; }
      try {
        const slot = await startPhoto(code);
        if (!slot.url || !slot.path) { failed = slot.error ?? NOT_ADDED; break; }
        const body = new FormData();
        body.append('cacheControl', '3600'); body.append('', small.blob);
        const sent = await fetch(slot.url, { method: 'PUT', body });
        if (!sent.ok) throw new Error(`storage said ${sent.status}`);
        const { error } = await finishPhoto(code, slot.path, small.width, small.height);
        if (error) failed = error;
      } catch (e) { console.warn(e); failed = NOT_ADDED; }
    }
    setBusy(''); setErr(failed); refresh();
  }

  return (
    <section className="album open" data-light="">
      <h2>{words.title}</h2>
      {replied
        ? <>
            <input ref={pick} type="file" accept="image/*" multiple hidden onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; if (files.length) void add(files); }} />
            <button className="btn dark" disabled={!!busy} onClick={() => pick.current?.click()}><span role="status">{busy || words.add}</span></button>
          </>
        : <p className="note">{words.replyFirst}</p>}
      {err && <p className="err" role="alert">{err}</p>}
      {photos.length
        ? <ul className="grid">{photos.map((p) => <Print key={p.id} photo={p} code={code} onError={setErr} onGone={refresh} />)}</ul>
        : replied && <p>{words.empty}</p>}
    </section>
  );
}

function Print({ photo, code, onError, onGone }: { photo: AlbumPhoto; code: string; onError: (e: string) => void; onGone: () => void }) {
  const [asking, press] = useAskTwice(async () => { const { error } = await deletePhoto(code, photo.id).catch(() => ({ error: 'That photo wasn’t deleted. Try again.' })); onError(error ?? ''); onGone(); });
  return (
    <li className="print">
      {/* eslint-disable-next-line @next/next/no-img-element -- a private link that changes every hour can't go through the image optimiser */}
      <img src={photo.url} alt="A photo from the weekend" loading="lazy" decoding="async" />
      <div>{photo.mine && <button onClick={press}>{asking ? 'Yes, delete' : 'Delete'}</button>}</div>
    </li>
  );
}
