# The 24K Getaway

The birthday invitation for Queen Tife, 16 to 18 January 2027. One link for everybody: `/p/PARTY_CODE`. Tife's guest list is at `/host`.

## Run it on your computer

You need Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open `http://localhost:3001/p/` followed by the `PARTY_CODE` in `.env.local`, or `http://localhost:3001/host` for the guest list.

Without the Supabase settings, replies are kept in memory until you stop the server, and the album can't take photos.

## Settings

Copy `.env.example` to `.env.local` and fill it in. On Vercel, add the same five under Settings, Environment Variables.

| Setting | What it is |
|---|---|
| `PARTY_CODE` | The secret end of the link, 12 characters or more. Change it and redeploy to stop an old link working |
| `HOST_PASSCODE` | Opens `/host`, 12 characters or more |
| `SUPABASE_URL` | The Supabase project's address |
| `SUPABASE_SECRET_KEY` | The secret key, never the publishable one |
| `NEXT_PUBLIC_SITE_URL` | The live address. It is built into the site, so redeploy after changing it |

## Supabase

Run `supabase/schema.sql`, then `supabase/album.sql`, in the SQL editor. The second one makes the private place photos are kept.

## Where things are

- `lib/event.ts`: the event's words and facts. Server only, so the address never reaches a public file
- `lib/relief.ts`, `lib/engrave.ts`: the gold, paper and satin, and the live engraving
- `app/styles.css`: the design's stylesheet. `app/site.css` holds the few additions
- `handoff/`: the original design pack. The app does not use it, and it is not uploaded to Vercel
