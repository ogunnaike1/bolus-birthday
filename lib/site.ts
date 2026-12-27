import 'server-only';

/** The live address, without a slash at the end. */
export function siteUrl() {
  const set = process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'http://localhost:3000';
  return (/^https?:\/\//.test(set) ? set : `https://${set}`).replace(/\/+$/, '');
}
