import { getImageProps } from 'next/image';
import { preload } from 'react-dom';
import { event, words } from '@/lib/event';
import { LitNumeral } from './LitNumeral';

/** Tife's photo and the invitation itself. The two crops are served exactly as they are. */
export function Invite() {
  const common = { alt: words.portraitAlt, unoptimized: true, loading: 'eager', fetchPriority: 'high' } as const;
  const { props: wide } = getImageProps({ ...common, src: '/portrait.jpg', width: 1248, height: 1560 });
  const { props: phone } = getImageProps({ ...common, src: '/portrait-phone.jpg', width: 760, height: 865 });
  // ahead of the scripts, and only the crop this screen will show
  preload(phone.src, { as: 'image', fetchPriority: 'high', media: '(max-width:899.98px)' });
  preload(wide.src, { as: 'image', fetchPriority: 'high', media: '(min-width:900px)' });
  return (
    <section className="invite">
      <div className="portrait"><picture><source media="(min-width:900px)" srcSet={wide.src} /><img {...phone} alt={words.portraitAlt} /></picture></div>
      <div className="words">
        <h1 tabIndex={-1}>{event.title}</h1>
        <p className="when">{words.when[0]}<br />{words.when[1]}</p>
        <p className="body">{event.intro}</p>
        <p className="from">{event.host}</p>
      </div>
    </section>
  );
}

export function Day({ day }: { day: (typeof event.days)[number] }) {
  const dark = day.material === 'satin';
  return (
    <section className={`day d${day.numeral}`} data-light={dark ? undefined : ''}>
      <LitNumeral material={day.material} />
      <div className="text">
        <p className="d">{day.date}</p><h2>{day.title}</h2><p className="plan">{day.plan}</p>
        {day.wear && <p className={`wear${dark ? ' pocket' : ''}`}><b>{day.wear.title}</b>{day.wear.body}</p>}
      </div>
    </section>
  );
}

export function Place({ code }: { code: string }) {
  const p = words.place, rows = [['Address', event.address.replace(/ (?=\S+$)/, '\u00a0')], ['Arrive', p.arrive], ['Leave', p.leave]];
  return (
    <section className="place" data-light="">
      <h2>{p.title}</h2>
      <div>
        <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="row">
          <a className="btn line" href={event.mapsUrl} target="_blank" rel="noopener">{p.maps}</a>
          <a className="btn line" href={`/calendar?c=${encodeURIComponent(code)}`}>{p.calendar}</a>
        </div>
      </div>
    </section>
  );
}
