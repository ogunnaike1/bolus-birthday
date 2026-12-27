import 'server-only'; // the address must never end up in a file the browser can fetch without the link

// Every word and fact on the site lives here. Change it once, it changes everywhere.
export const event = {
  title: 'The 24K Getaway',
  host: 'Queen Tife',
  hostShort: 'Tife',
  // London is on GMT in January, so these UTC times are also the local times.
  startsAt: '2027-01-16T12:00:00Z',
  endsAt: '2027-01-18T11:00:00Z',
  timeZone: 'Europe/London',
  address: '200 Plaistow, London E13 0FB',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=200%20Plaistow%20Road%2C%20London%20E13%200FB',
  intro:
    'You’re invited to celebrate my birthday with a fun-filled 3-day staycation! Three days of good vibes, beautiful memories, laughter, partying and unforgettable moments.',
  days: [
    { numeral: '16', material: 'paper', date: 'Saturday 16 January', title: 'The Golden Night', plan: 'All-White Birthday Dinner, followed by a night out at LA Lounge.', wear: { title: 'Wear all white', body: 'Come dressed in your best all-white outfit.' } },
    { numeral: '17', material: 'satin', date: 'Sunday 17 January', title: 'The Fun Day', plan: 'Outdoor activities, games and movie night.', wear: { title: 'Bring your pyjamas', body: 'For movie and games night, preferably burgundy and black.' } },
    { numeral: '18', material: 'gold', date: 'Monday 18 January', title: 'The Farewell', plan: 'Check-out and departures by 11:00 am.', wear: null },
  ],
} as const;

const day = event.days;

/** The rest of the wording. Client components are handed the parts they need. */
export const words = {
  when: ['Saturday 16 January 2027, 12:00 pm', 'to Monday 18 January, 11:00 am'],
  portraitAlt: 'Queen Tife in a long-sleeved black dress with gold cuffs, looking straight at the camera beside a row of round lights',
  shareDescription: 'You’re invited. Saturday 16 to Monday 18 January 2027, London.',
  place: {
    title: 'Where you’re staying',
    arrive: 'Saturday 16 January, from 12:00\u00a0pm',
    leave: 'Monday 18 January, by 11:00\u00a0am',
    maps: 'Open in Maps',
    calendar: 'Add to calendar',
  },
  cover: {
    label: 'Your invitation',
    invited: 'You’re invited',
    nameLabel: 'Your name',
    placeholder: 'Type your name',
    open: 'Open your invitation',
    needName: 'Type your name first. It goes on your bar.',
  },
  bar: {
    blank: 'Your name', // what the bar says until someone types
    label: 'A gold bar struck with 24K The Getaway, 16 to 18 January 2027, London, with a panel for your name',
  },
  album: {
    closedTitle: 'The album opens on Saturday',
    closedText: 'From 16 January, add your photos here and see everyone else’s.',
    title: 'The album',
    add: 'Add photos',
    empty: 'No photos yet. Add the first one.',
    replyFirst: 'Reply first, then add your photos.',
    unreadable: 'This photo can’t be read here. Try a JPEG or a screenshot of it.',
  },
  reply: {
    title: 'Let’s\u00a0make it a weekend to remember',
    question: 'will you be there?',
    yes: 'I’ll be there',
    no: 'I can’t make it',
    name: 'Your name',
    diet: 'Anything you don’t eat?',
    dietHint: 'Allergies, halal, vegetarian',
    song: 'One song you need to hear',
    songHint: 'Song and artist',
    note: `A note for ${event.hostShort}`,
    send: 'Send reply',
    sending: 'Sending',
    chooseFirst: 'Choose “I’ll be there” or “I can’t make it” first.',
    needName: `Add your name, so ${event.hostShort} knows who replied.`,
    notSent: 'Your reply didn’t send. Check your connection and press Send reply again.',
    nudge: `Reply to ${event.hostShort}`,
  },
  done: {
    yesTitle: `See you on ${day[0].date}`, // followed by their name
    yesText: 'Your bar now carries the YES mark. Save it, and show it off.',
    noTitle: 'We’ll miss you', // followed by their name
    noText: `${event.hostShort} has your reply. If your plans change, you can change it here.`,
    save: 'Save your bar',
    calendar: 'Add to calendar',
    change: 'Change my reply',
  },
  privateParty: `This is a private party. Open the link ${event.hostShort} sent you.`,
  badLink: `This link isn’t working. Ask ${event.hostShort} to send it again.`,
  message: (link: string) => `You’re invited to ${event.title}, Saturday 16 to Monday 18 January in London. Open your invitation: ${link}`,
} as const;
export type Words = typeof words;

/** Food and notes can be cleared from the morning everyone leaves. */
export const canClear = () => Date.now() >= Date.parse(`${event.endsAt.slice(0, 10)}T00:00:00Z`);
