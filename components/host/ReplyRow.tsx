'use client';
import { removeGuest } from '@/app/actions';
import { useAskTwice } from '../useAskTwice';
import type { ListedGuest } from './GuestList';

export function ReplyRow({ guest: g, onToast }: { guest: ListedGuest; onToast: (t: string) => void }) {
  const [asking, press] = useAskTwice(async () => {
    const { error } = await removeGuest(g.id).catch(() => ({ error: `${g.name} wasn’t removed. Try again.` }));
    onToast(error ?? `${g.name} removed`);
  });
  return (
    <li className="g">
      <b>{g.name}</b>
      <button className="btn line" aria-label={`${asking ? 'Yes, remove' : 'Remove'} ${g.name}`} onClick={press}>{asking ? 'Yes, remove' : 'Remove'}</button>
      <span className="s">{g.reply === 'yes' && <i className="yes" />}{g.reply === 'yes' ? 'Coming' : 'Can’t make it'}, no. {String(g.no).padStart(3, '0')}{g.twin && '. Same name as another reply'}</span>
    </li>
  );
}
