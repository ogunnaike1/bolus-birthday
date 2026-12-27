import type { Metadata } from 'next';
import { Invitation } from '@/components/Invitation';
import { Day, Invite, Place } from '@/components/Sections';
import { event, words } from '@/lib/event';
import { barFonts } from '@/lib/fonts';

export const metadata: Metadata = {
  description: words.shareDescription,
  openGraph: { title: event.title, description: words.shareDescription, siteName: event.title, locale: 'en_GB', type: 'website' },
  twitter: { card: 'summary_large_image' },
};

/* Runs before the first paint. If they opened the invitation in this tab already, the cover never shows.
   And if they press the button before React has started, it waits for them instead of reloading the page. */
const early = `try{if(sessionStorage.getItem('opened')!==null)document.documentElement.dataset.opened=''}catch(e){}
addEventListener('submit',function(e){if(e.target.id==='hail'){e.preventDefault();window.__openEarly=true}},true)`;

export default function Page() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: early }} />
      <Invitation fonts={barFonts} number={event.whatsapp} words={{ cover: words.cover, bar: words.bar, reply: words.reply, done: words.done }}>
        <Invite />
        {event.days.map((d) => <Day key={d.numeral} day={d} />)}
        <Place />
      </Invitation>
    </>
  );
}
