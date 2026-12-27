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
