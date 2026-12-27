# The 24K Getaway: build instructions

You are building a private invitation website for one event, sent to many people as **one shared link**. The design is finished and lives in `prototype/`. Your job is to turn it into a production Next.js app with real guests, real replies and a guest list for the host. **Port the design; do not redesign it.** If this document and the prototype disagree about how something looks, the prototype wins.

## 1. The idea

It replaces an Apple Invites page (`reference/`), which has a stock layout, emoji for decoration and a paid subscription before it can be sent.

- **24K is gold, so the invitation is a gold bar.** Each guest types their name and it engraves on the bar as they type. It tilts under the finger and the light moves across it. When they reply they get a number, and a yes strikes a YES hallmark into the bar.
- **The palette is the dress code.** Day 1 is all white, day 2 is burgundy and black, and gold is the theme. Those are the only colours on the site, plus the lilac wall behind Tife in her portrait.
- **One numeral, three materials.** 16 is pressed into white cotton paper, 17 is cut from burgundy satin, 18 is cast in gold. This is the whole decoration of the page. Add nothing to it.

## 2. How it works for a guest

There is one link, `/p/<PARTY_CODE>`, and everybody gets the same one. There are no personal links and no guest list to type in beforehand.

1. Tife presses **Copy invitation message** on `/host` and pastes it into WhatsApp: a group, a broadcast list, or one person.
2. WhatsApp shows a picture of a gold bar engraved *You're invited*.
3. The guest opens it. The bar sits on burgundy satin and its panel says *Your name*.
4. They type their name. The bar engraves it live, letter by letter.
5. **Open your invitation**: the bar turns to the light, gold fills the screen and clears onto Tife's portrait.
6. They scroll: the invitation, three days, where they're staying, the album, the reply.
7. They reply. Only now is a row saved. Their bar gets a number, and a yes gets the YES mark. They can save it as a 1080×1920 picture for their Status or Story, and add the weekend to their calendar.
8. A cookie remembers them on that phone, so the same link shows their name and reply and lets them change it.
9. From Saturday 16 January at 12:00 the album section opens for photos.

If someone replies again from another phone or browser, it makes a second reply. That is accepted: `/host` marks replies that share a name, and Tife can remove one.

## 3. Stack

- Next.js 16.5 App Router, TypeScript strict, React 19, Tailwind 4 installed but **keep `prototype/styles.css` as the stylesheet** (import it in the root layout; port it as is). Do not rewrite it into utility classes.
- Supabase (Postgres and Storage), server side only. No Supabase client in the browser.
- `server-only`.
- No animation library, no Three.js, no UI kit. `relief.js` does all the metal, paper and satin in about 200 lines of WebGL.
- Use the newest 16.x patch release: Next.js ships security releases regularly.

Use `code/next.config.ts`. **Known trap:** `create-next-app` 16.5 turns on `cacheComponents` and `partialPrefetching`. With them on, `/host` fails the build. They are off in the supplied config; leave them off, because every page reads a cookie or private guest data.

## 4. Files

```
app/
  layout.tsx                    fonts, styles.css, metadata, <html lang="en-GB">
  page.tsx                      no-link visitors (section 9)
  not-found.tsx                 bad or old links (section 9)
  actions.ts                    from code/
  p/[code]/page.tsx             the invitation: isParty(code) or notFound(), then currentGuest()
  p/[code]/opengraph-image.jpg  from code/, a finished picture, plus its .alt.txt
  calendar/route.ts             from code/
  host/page.tsx                 passcode form or guest list
components/
  Invitation.tsx                client shell: cover, open sequence, nudge button
  GoldBar.tsx                   liveBar() from prototype/js/app.js
  LitNumeral.tsx                lit() from prototype/js/app.js, material = paper | satin | gold
  Cloth.tsx                     the satin background
  ReplyForm.tsx  Done.tsx  Album.tsx
  host/…                        ReplyRow, CopyMessage
lib/
  relief.ts  engrave.ts         port of prototype/js/relief.js and bar.js
  event.ts guests.ts party.ts host-session.ts   from code/
public/  portrait.jpg portrait-phone.jpg  maps/*.png  fallback/*
supabase/schema.sql             from code/
```

All words come from `lib/event.ts`. No event text in components.

## 5. Design system

### Colour (already in `:root`)

| Token | Value | Use |
|---|---|---|
| `--cherry` | `#16080B` | Dark ground |
| `--oxblood` | `#3D0A16` | Text on light grounds, dark buttons |
| `--garnet` | `#7A1629` | Pyjama pocket, button hover, errors in reserve |
| `--cotton` | `#F1F0EF` | Light ground, text on dark, light buttons |
| `--lilac` | `#C6B8BD` | Day 3 and album ground |
| `--gold` | `#C49A48` | Metal, the "coming" mark and focus rings only |

Never use gold for text, backgrounds or buttons. Never add a gradient wash, glow or glass effect.

### Type

Two families, self-hosted with `next/font/local` from `prototype/fonts/`. Both are open licence (SIL OFL, licence files included).

- **Sprat Condensed** for every heading, date, name and signature. Sentence case, tight tracking.
- **Sprat Extended** only for lettering struck into the bar. Nowhere on the page.
- **Grotezk** (Apfel Grotezk, Regular and Mittel) for body text, labels and buttons.

These are modified copies: ẹ ọ ṣ and their tone-marked forms were added, because the guest list will have Yoruba names and the originals don't have those letters. **Do not swap in the originals or a Google font.** Always store names as `normalize('NFC')`.

### Rules

- Radius: 14px cards, 10px buttons and choices, square everywhere else.
- No emoji, no icons, no all-caps labels, no small label above a heading, no numbered sections.
- Desktop begins at 900px: two columns, numeral left, text right, every day the same way round.
- Nothing fades or slides in on scroll. The only scroll motion is light moving across the numerals.

## 6. The surfaces

`relief.js` lights a normal map in a fragment shader. `maps/*.png` are baked, so a phone does no heavy work. Only the guest's name is computed live, by `engrave()`, on a 552×200 area.

Porting rules:

- Keep the shader source character for character.
- Load maps with `new Image()` and upload with premultiply off and colour conversion off, as the code does. Never pass them through `next/image`: any recompression ruins the surface.
- `engrave()` runs on every keystroke. Keep the latest-wins check in `rename()`, so fast typing never leaves an old name on the bar.
- Await `document.fonts.load()` before `engrave()`, or the name is drawn in Times. With `next/font/local` the family name is generated, so read it from the font object and pass it in.
- Create each WebGL context once per mount and lose it on unmount (`WEBGL_lose_context`). At most 5 live at once: cover cloth and cover bar are removed after opening.
- Draw only when something changed, and stop when off screen. Cap pixel ratio at 1.5 for cloth.
- Bar tilt is ±15° and ±11°. Phone-motion tilt works on Android. On iOS it needs a permission pop-up: **don't ask for it**; touch and the slow idle drift are enough there.
- `prefers-reduced-motion`: no idle drift, no scroll light, a plain 250ms crossfade on opening.
- Server-render `fallback/*` images under each canvas, and remove them after the first draw. They cover slow loads and phones without WebGL. When WebGL is missing, set the typed name over the panel of `fallback/bar.png` as HTML text.

If the wording on the bar changes, edit `tools/bake.js`, run `python tools/bake.py`, and make a new `opengraph-image.jpg` with `storyImage(false, 1200, 630, 560, { name: 'You’re invited', no: null })` in the prototype's console.

## 7. Screens

Screenshots are numbered in order. Phone is the main design: most guests arrive from WhatsApp.

1. **Cover** (`00` empty, `01` typed, `cover-keyboard`). Fixed, page behind is `inert` and can't scroll. Don't focus the name box on load: the keyboard would hide the bar. Tapping the bar focuses the box, or opens the invitation once there is a name. An empty name shows "Type your name first. It goes on your bar." When the phone keyboard is up, the cover shrinks to the visible area (`room()` in `app.js`) so the bar, box and button all stay on screen. If the cookie knows this guest, fill in their name.
2. **Opening.** 1150ms, ported exactly from `open()` in `app.js`. Then move focus to the `h1`. On a return visit in the same session (`sessionStorage`), skip the cover.
3. **Invitation** (`02`). Tife's real photo, in two crops: `portrait-phone.jpg` (her face and shoulders) below 900px, `portrait.jpg` (the whole picture, with her gold cuffs and clutch) from 900px. Serve them with a `<picture>` built from `getImageProps`, loaded eagerly at high priority. Don't sharpen, filter, recolour or retouch the photo; the only thing over it is the fade in `styles.css`. On phones the title sits over her black dress and never touches her face. On desktop the bottom fade stays short, so the gold stays bright.
4. **Three days** (`03` to `05`). Day 2's dress code sits in a pyjama pocket with white piping.
5. **Where you're staying** (`06`). Address, arrive, leave, Open in Maps, Add to calendar (`/calendar?c=<code>`).
6. **Album** (`07`). Section 8.
7. **Reply** (`08` to `10`). The name is filled in from the cover and can be corrected. Food and song appear only for "I'll be there"; the note appears for both. Use `useActionState` with `sendReply.bind(null, code)`, and add its hidden `website` field (`tabindex=-1`, `aria-hidden`, moved off screen) to catch bots. While sending, disable the button and label it "Sending". On success, use the `no` it returns and run the YES strike from `app.js`. The prototype always shows 012; that is a sample.
8. **Reply to Tife** button. Appears after the first screen, hides when the reply is visible or already sent, and swaps colour over light sections.

**Save your bar** uses `storyImage()`: the share sheet with a file where supported, otherwise a download.

### `/host` (`host-phone`, `host-desktop`)

A passcode form first, on the cotton ground, titled "Guest list". Then exactly `prototype/host.html`: the count as the heading, **Copy invitation message**, the replies, and what the kitchen and the playlist need. The names in the prototype are made up. The message:

> You're invited to The 24K Getaway, Saturday 16 to Monday 18 January in London. Open your invitation: {SITE_URL}/p/{PARTY_CODE}

Replies that share a name (ignoring accents and capitals) say so. **Remove** needs a second press, since it cannot be undone. Under the list: "Download as spreadsheet" (CSV, UTF-8 with BOM so Excel shows Yoruba names; prefix any cell starting with `= + - @` with an apostrophe). With no replies yet, the heading is "No replies yet" and the lists are hidden.

## 8. Album (phase 3)

- Before `event.startsAt`: the section as designed, "The album opens on Saturday".
- After it: heading "The album", an **Add photos** button, and a two-column grid (three on desktop) of real photos with the same white print border, straight, not tilted. Empty state: "No photos yet. Add the first one."
- Private Supabase Storage bucket `album`. The browser resizes to 2000px JPEG on a canvas first. That also strips the location data phones write into photos.
- Upload straight to Storage with a signed upload URL made by a server action that checks the party code, the `guest` cookie and the date. Someone who hasn't replied on this phone sees "Reply first, then add your photos." Do not send photos through a Vercel function: request bodies are size-limited.
- Accept JPEG, PNG, WebP and HEIC where the browser can decode it; if it can't, say "This photo can't be read here. Try a JPEG or a screenshot of it."
- Serve with signed URLs that last an hour. A guest can delete their own photo. `/host` can hide any photo.

## 9. Privacy

The page gives out where someone will be sleeping for two nights, so:

- Everything is behind the party code. The address, map link and calendar file must never appear without it.
- Anyone who has the link can see the address, and links get forwarded. If Tife wants it tighter, show the address only after a yes: ask her (section 13).
- If the link gets out, change `PARTY_CODE` and redeploy. The old link stops working; replies are kept.
- `/` shows the satin, `fallback/bar.png`, and: "This is a private party. Open the link Tife sent you." No date, no address.
- A wrong code shows the same page with: "This link isn't working. Ask Tife to send it again." Return a real 404.
- The list stops at 300 replies, so a leaked link can't flood it.
- `noindex` on everything (header in the config, plus metadata). No sitemap.
- No analytics, no third-party scripts, no embedded map.
- Database tables have row level security on and no policies, so the browser cannot read them.
- Food answers can include allergies. After the event, delete `diet` and `note` for everyone. Add a **Clear food and notes** button on `/host` that appears from 18 January.

## 10. Phases

1. **The invitation.** Project, config, fonts, `relief.ts`, every guest screen, with replies in memory. Match the screenshots.
2. **Guests and replies.** Schema, server actions, `/host`, calendar.
3. **Album.** Section 8.

Then deploy (section 12).

## 11. Done means

- [ ] Screenshots at 360×640, 390×844, 844×390, 820×1180 and 1440×900 match the pack
- [ ] No sideways scroll at any width from 320px
- [ ] "Ọláṣubọ̀mí" and "Oluwadamilola-Grace" are correct on the bar and the page, typed quickly and slowly
- [ ] Reply yes, reload, see the YES bar; change to no, reload, see the new reply
- [ ] `/`, a wrong code, `/calendar` without the code: none of them contain "Plaistow" anywhere in the response
- [ ] Two phones can reply with the same link and get different numbers
- [ ] With the keyboard open on a real phone, the bar, the name box and the button are all visible
- [ ] Whole site works by keyboard, with visible focus, and with reduced motion on
- [ ] Largest Contentful Paint under 2.5s on a throttled mid-range phone profile
- [ ] No console errors. `next build` and `tsc --noEmit` are clean
- [ ] Tested on a real iPhone in the WhatsApp in-app browser, and on a real Android

The prototype has been run in desktop Chrome at phone, tablet and desktop sizes. It has **not** been run on a real phone or in Safari. Treat that as the first thing to check.

## 12. Putting it on Vercel

1. Push to a private GitHub repository. `.env*` stays out of it.
2. Run `supabase/schema.sql` in the Supabase SQL editor. Create the private `album` bucket. Pick a London region.
3. Import the repository on Vercel. Add the five settings from `.env.example`. Set the function region to London (`lhr1`).
4. Add the domain, then set `NEXT_PUBLIC_SITE_URL` to it and redeploy. Do this **before** sending any link: preview pictures use that address.
5. Send the link to yourself on WhatsApp first and reply, then remove that reply on `/host`. WhatsApp remembers a preview once it has seen it, so check the picture before you send the link to everyone.
6. Supabase pauses free projects that go unused. Open `/host` a few times a week until the event, or use a paid project.

## 13. Ask the owner, but don't wait for the answers

| Question | Until then |
|---|---|
| Is the address "200 Plaistow **Road**"? The text says "200 Plaistow, London E13 0FB"; the recording shows Plaistow Road | Print it as given; the map link searches for the road |
| Flat or door number? | Leave out |
| Show the address to everyone with the link, or only after they reply yes? | Everyone with the link |
| What time is Saturday's dinner? | Leave out |
| Can guests bring someone? | Each person replies for themselves |
| Is there a date to reply by? | None shown |

## 14. Where the design comes from

- **Apple Invites**: the brief. Kept: one link, reply without an account, date, place, album, song requests. Dropped: the stock layout.
- **Le Invite** and **Wedding Invitation Y & T** (both on Awwwards): the invitation as one physical object, and big type beside one strong photo.
- **Partiful**: asking about food and songs inside the reply.
- **Minted gold bars and British hallmarks**: the frosted lettering on a mirror field, the row of small stamps, the numbered panel. The stamps are our own; don't add a real assay office mark.
