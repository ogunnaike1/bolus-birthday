import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Album } from '@/components/Album';
import { Invitation } from '@/components/Invitation';
import { Day, Invite, Place } from '@/components/Sections';
import { event, words } from '@/lib/event';
import { barFonts } from '@/lib/fonts';
import type { Guest } from '@/lib/guests';
import { currentGuest, isParty } from '@/lib/party';
import { albumIsOpen, albumFor, type AlbumPhoto } from '@/lib/photos';

export const metadata: Metadata = {
  description: words.shareDescription,
  openGraph: { title: event.title, description: words.shareDescription, siteName: event.title, locale: 'en_GB', type: 'website' },
  twitter: { card: 'summary_large_image' },
};

/* Runs before the first paint. If they opened the invitation in this tab already, the cover never shows.
   And if they press the button before React has started, it waits for them instead of reloading the page. */
const early = `try{if(sessionStorage.getItem('opened')!==null)document.documentElement.dataset.opened=''}catch(e){}
addEventListener('submit',function(e){if(e.target.id==='hail'){e.preventDefault();window.__openEarly=true}},true)`;

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!isParty(code)) notFound();

  // If the database is asleep they can still read the invitation. Sending a reply reports its own errors.
  let guest: Guest | null = null, photos: AlbumPhoto[] = [];
  const open = albumIsOpen();
  try {
    guest = await currentGuest();
    if (open) photos = await albumFor(guest?.id);
  } catch (e) { console.error('invitation', e); }

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: early }} />
      <Invitation
        code={code} fonts={barFonts}
        saved={guest && { reply: guest.reply, name: guest.name, no: guest.no, diet: guest.diet, song: guest.song, note: guest.note }}
        words={{ cover: words.cover, bar: words.bar, reply: words.reply, done: words.done }}
      >
        <Invite />
        {event.days.map((d) => <Day key={d.numeral} day={d} />)}
        <Place code={code} />
        <Album code={code} open={open} photos={photos} words={words.album} />
      </Invitation>
    </>
  );
}
