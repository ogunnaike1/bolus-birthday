import localFont from 'next/font/local';

/* Modified copies of two open fonts, with the Yoruba letters added. Do not swap in the originals. */
export const cond = localFont({ src: './fonts/GetawaySprat-Condensed.woff2', weight: '400', display: 'swap', variable: '--font-cond', adjustFontFallback: 'Times New Roman' });
export const ext = localFont({
  src: [{ path: './fonts/GetawaySprat-Extended.woff2', weight: '400' }, { path: './fonts/GetawaySprat-ExtendedBold.woff2', weight: '700' }],
  display: 'swap', variable: '--font-ext', adjustFontFallback: 'Times New Roman', preload: false, // only struck into the bar
});
export const sans = localFont({
  src: [{ path: './fonts/GetawayGrotezk-Regular.woff2', weight: '400' }, { path: './fonts/GetawayGrotezk-Mittel.woff2', weight: '500' }],
  display: 'swap', variable: '--font-sans',
});

/* next/font makes up the family names, so the bar has to be told what they are.
   The first name only: the generated fallback is a local font that some phones don't have. */
const first = (family: string) => family.split(',')[0].trim();
export type BarFonts = { cond: string; ext: string };
export const barFonts: BarFonts = { cond: first(cond.style.fontFamily), ext: first(ext.style.fontFamily) };
