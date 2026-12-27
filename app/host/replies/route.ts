import { allGuests } from '@/lib/guests';
import { isHost } from '@/lib/host-session';

// A cell that starts with one of these would be run as a formula, so it gets an apostrophe in front.
const cell = (v: string | number) => { const s = String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };

// GET /host/replies: the guest list as a spreadsheet, for the host only.
export async function GET() {
  if (!(await isHost())) return new Response('Not found', { status: 404 });
  const rows = (await allGuests()).map((g) => [g.no, g.name, g.reply === 'yes' ? 'Coming' : 'Can’t make it', g.diet, g.song, g.note]);
  const csv = [['No.', 'Name', 'Reply', 'Food', 'Song', 'Note'], ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  // the mark at the start tells Excel this is UTF-8, so Yoruba names come out right
  return new Response('\uFEFF' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="24k-getaway-replies.csv"', 'Cache-Control': 'no-store' } });
}
