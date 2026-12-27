import { NextRequest } from 'next/server';
import { event } from '@/lib/event';
import { isParty } from '@/lib/party';

const stamp = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d+/, '');
const esc = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');

// GET /calendar?c=<code>: the address is only given to someone holding the invitation link.
export async function GET(req: NextRequest) {
  if (!isParty(req.nextUrl.searchParams.get('c'))) return new Response('Not found', { status: 404 });
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The 24K Getaway//EN', 'BEGIN:VEVENT', 'UID:24k-getaway-2027', `DTSTAMP:${stamp(new Date().toISOString())}`, `DTSTART:${stamp(event.startsAt)}`, `DTEND:${stamp(event.endsAt)}`, `SUMMARY:${esc(event.title)}`, `LOCATION:${esc(event.address)}`, `DESCRIPTION:${esc('Queen Tife’s birthday staycation. Saturday: all white. Sunday: pyjamas, burgundy and black.')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return new Response(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="24k-getaway.ics"' } });
}
