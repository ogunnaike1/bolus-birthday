import type { Metadata, Viewport } from 'next';
import { event } from '@/lib/event';
import { cond, ext, sans } from '@/lib/fonts';
import { siteUrl } from '@/lib/site';
import './styles.css';
import './site.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: event.title,
  robots: { index: false, follow: false },
  icons: { icon: 'data:,' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#061A13' };

export default function Layout({ children }: { children: React.ReactNode }) {
  // suppressHydrationWarning: a script on the invitation marks <html> before React starts
  return (
    <html lang="en-GB" className={`${cond.variable} ${ext.variable} ${sans.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
