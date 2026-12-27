import 'server-only';
import { randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

export type Answers = { name: string; reply: 'yes' | 'no'; diet: string; song: string; note: string };
export type Guest = Answers & { id: string; no: number; token: string; replied_at: string };

const MAX_GUESTS = 300; // stops a leaked link from filling the database
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

// With no keys, `npm run dev` still works and keeps replies in memory. Never in production.
const g = globalThis as unknown as { __guests?: Guest[] };
const memory = (g.__guests ??= []);
function store() {
  if (!db && process.env.NODE_ENV === 'production' && !process.env.ALLOW_MEMORY_GUESTS) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are not set');
  return db;
}
const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

export async function guestByToken(token: string | undefined): Promise<Guest | null> {
  if (!token || !/^[A-Za-z0-9_-]{12,40}$/.test(token)) return null;
  const c = store();
  if (!c) return memory.find((x) => x.token === token) ?? null;
  const { data, error } = await c.from('guests').select('*').eq('token', token).maybeSingle();
  fail(error);
  return data as Guest | null;
}

export async function allGuests(): Promise<Guest[]> {
  const c = store();
  if (!c) return memory;
  const { data, error } = await c.from('guests').select('*').order('no');
  fail(error);
  return data as Guest[];
}

/** Returns null when the list is full. */
export async function createGuest(a: Answers): Promise<Guest | null> {
  const token = randomBytes(18).toString('base64url'), replied_at = new Date().toISOString();
  const c = store();
  if (!c) {
    if (memory.length >= MAX_GUESTS) return null;
    const n: Guest = { ...a, id: crypto.randomUUID(), no: (memory.at(-1)?.no ?? 0) + 1, token, replied_at };
    memory.push(n);
    return n;
  }
  const { count, error: e } = await c.from('guests').select('id', { count: 'exact', head: true });
  fail(e);
  if ((count ?? 0) >= MAX_GUESTS) return null;
  const { data, error } = await c.from('guests').insert({ ...a, token, replied_at }).select().single();
  fail(error);
  return data as Guest;
}

export async function updateGuest(id: string, a: Answers): Promise<void> {
  const patch = { ...a, replied_at: new Date().toISOString() };
  const c = store();
  if (!c) { const x = memory.find((s) => s.id === id); if (x) Object.assign(x, patch); return; }
  fail((await c.from('guests').update(patch).eq('id', id)).error);
}

export async function deleteGuest(id: string): Promise<void> {
  const c = store();
  if (!c) { const i = memory.findIndex((s) => s.id === id); if (i >= 0) memory.splice(i, 1); return; }
  fail((await c.from('guests').delete().eq('id', id)).error);
}

/** Empties the food and note answers for everyone. */
export async function clearDietAndNote(): Promise<void> {
  const c = store();
  if (!c) { for (const x of memory) Object.assign(x, { diet: '', note: '' }); return; }
  fail((await c.from('guests').update({ diet: '', note: '' }).gte('no', 0)).error);
}
