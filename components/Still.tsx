import { getImageProps } from 'next/image';
import { numberText } from '@/lib/engrave';
import type { Struck } from '@/lib/live-bar';

/** The satin as a picture. */
export function StillCloth({ lazy = false }: { lazy?: boolean }) {
  return (
    <picture>
      <source media="(min-width:900px)" srcSet="/fallback/satin-desktop.jpg" />
      <img src="/fallback/satin-phone.jpg" alt="" loading={lazy ? 'lazy' : 'eager'} />
    </picture>
  );
}

/** The bar as a picture, with the guest's name set over its panel. */
export function StillBar({ label, struck, size = 104 }: { label: string; struck?: Struck; size?: number }) {
  const { props } = getImageProps({ src: struck?.yes ? '/fallback/bar-yes.png' : '/fallback/bar.png', alt: label, width: 760, height: 1240, sizes: '(min-width: 900px) 465px, 78vw', loading: 'eager' });
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- the props come from next/image already */}
      <img {...props} alt={label} className="still" />
      {struck && (
        <svg className="still" viewBox="0 0 760 1240" aria-hidden="true">
          <text x="380" y={struck.no ? 1036 : 1060} fontSize={size}>{struck.name}</text>
          {struck.no ? <text className="no" x="383" y="1102">{numberText(struck.no)}</text> : null}
        </svg>
      )}
    </>
  );
}

/** A whole page with nothing on it but the bar and one line. */
export function StillPage({ label, text }: { label: string; text: string }) {
  return (
    <main id="cover">
      <div className="cloth" aria-hidden="true"><StillCloth /></div>
      <div className="stage"><div className="barwrap"><StillBar label={label} /></div></div>
      <div className="hail"><p>{text}</p></div>
    </main>
  );
}
