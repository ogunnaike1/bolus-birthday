# The 24K Getaway

The birthday invitation for Queen Tife, 16 to 18 January 2027. The front page is the invitation: send guests the site's address.

## Run it on your computer

You need Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open `http://localhost:3001`. There are no settings to fill in.

## Replies

**Send on WhatsApp** opens WhatsApp with the guest's reply typed out, to the number in `lib/event.ts`. The guest presses send there. There is no database, guest list or photo album. Each phone remembers its own reply.

Anyone who has the site's address can see the party address and the WhatsApp number.

## Where things are

- `lib/event.ts`: the event's words, facts and WhatsApp number
- `lib/relief.ts`, `lib/engrave.ts`: the gold, paper and satin, and the live engraving
- `app/styles.css`: the design's stylesheet. `app/site.css` holds the few additions
- `handoff/`: the original design pack. The app does not use it, and it is not uploaded to Vercel
