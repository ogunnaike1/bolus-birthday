# The 24K Getaway: handoff pack

The birthday invitation for Queen Tife, 16 to 18 January 2027. **One link for everybody:** each guest types their own name and it engraves on their gold bar. Built with Next.js, hosted on Vercel.

**See it first:** open `prototype/index.html` in Chrome or Safari. Type any name and watch the bar. `prototype/host.html` is Tife's guest list, filled with made-up replies.

## Start in VS Code

1. Unzip this into an empty folder and open that folder in VS Code.
2. Start Claude Code and paste this:

> Read HANDOFF.md fully, then look at every image in screenshots/ and open prototype/index.html, prototype/styles.css and prototype/js/. The prototype is the finished design, not a suggestion: match it exactly on phone and desktop. Tife's real photo is already in prototype/img/, cropped for phone and desktop: use both files as they are. Build phases 1 to 3 in one go, without stopping to ask. After each phase take Playwright screenshots at 390×844 and 1440×900, compare them with screenshots/, and fix every difference before moving on. Then tell me what is left for me to do.

## What you need for the live site

| Setting | Where it comes from |
|---|---|
| `PARTY_CODE` | You make it up, 12 characters or more, like `golden-7k2m9x-tife`. It is the end of the link everyone gets |
| `HOST_PASSCODE` | You make it up, 12 characters or more. Tife uses it to open `/host` |
| `SUPABASE_URL` | Supabase, project settings |
| `SUPABASE_SECRET_KEY` | Supabase, API keys, the secret one. Never the publishable key |
| `NEXT_PUBLIC_SITE_URL` | The live address, for example `https://24kgetaway.com` |

The link to send is then `https://24kgetaway.com/p/golden-7k2m9x-tife`.

Without the Supabase keys, `npm run dev` still works and keeps replies in memory until you stop it.

## In this pack

- `HANDOFF.md`: the full build instructions
- `prototype/`: the working design. `js/` is the readable source, `bundle.js` is what the page loads
- `screenshots/`: every screen on phone and desktop, plus the share images
- `code/`: server code already compiled and tested on Next.js 16.5.3
- `assets/`: still images for old phones and slow connections
- `tools/`: rebuilds the metal surfaces if the wording on the bar changes
- `reference/`: the Apple Invites screens this replaces
