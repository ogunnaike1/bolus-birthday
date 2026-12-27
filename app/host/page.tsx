import type { Metadata, Viewport } from 'next';
import { GuestList } from '@/components/host/GuestList';
import { Passcode } from '@/components/host/Passcode';
import { canClear, event, words } from '@/lib/event';
import { allGuests } from '@/lib/guests';
import { isHost } from '@/lib/host-session';
import { albumForHost } from '@/lib/photos';
import { siteUrl } from '@/lib/site';
import './host.css';

export const metadata: Metadata = { title: `Guest list, ${event.title}` };
export const viewport: Viewport = { themeColor: '#F1F0EF' };

/* Two names are the same if they only differ in accents or capitals. */
const key = (n: string) => n.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export default async function Host() {
  if (!(await isHost())) return <main className="wrap"><h1>Guest list</h1><Passcode /></main>;

  const all = await allGuests(), photos = await albumForHost().catch((e) => { console.error('albumForHost', e); return []; });
  const times = new Map<string, number>();
  for (const g of all) times.set(key(g.name), (times.get(key(g.name)) ?? 0) + 1);
  // only what the page shows: the token that lets a guest change their reply stays on the server
  const guests = all.map((g) => ({ id: g.id, no: g.no, name: g.name, reply: g.reply, diet: g.diet, song: g.song, note: g.note, twin: times.get(key(g.name))! > 1 }));
  return <GuestList guests={guests} photos={photos} canClear={canClear()} message={words.message(`${siteUrl()}/p/${process.env.PARTY_CODE}`)} />;
}
