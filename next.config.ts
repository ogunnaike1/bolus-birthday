import type { NextConfig } from 'next';

// create-next-app 16.5 turns on cacheComponents and partialPrefetching. They are off here on purpose:
// every page reads a cookie or private guest data, so nothing should be prerendered or cached.
const nextConfig: NextConfig = {
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } } },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      { key: 'Referrer-Policy', value: 'no-referrer' }, // keeps the private link out of other sites' logs
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
    ] }];
  },
};
export default nextConfig;
