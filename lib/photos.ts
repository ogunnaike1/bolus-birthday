import 'server-only';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { event } from './event';

const BUCKET = 'album', HOUR = 3600;
const MAX_PER_GUEST = 100; // stops one phone from filling the storage
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

type Row = { id: string; guest_id: string; path: string; width: number; height: number; hidden: boolean };
export type AlbumPhoto = { id: string; url: string; mine: boolean };
export type HostPhoto = { id: string; url: string; hidden: boolean; by: string };

export const albumIsOpen = () => Date.now() >= Date.parse(event.startsAt);
/** Photos live in Supabase Storage, so there is no album without the keys. */
export const albumWorks = !!db;

/** Links that work for an hour, by path. */
async function links(paths: string[]) {
  const out = new Map<string, string>();
  if (!db || !paths.length) return out;
  const { data, error } = await db.storage.from(BUCKET).createSignedUrls(paths, HOUR);
  fail(error);
  for (const d of data ?? []) if (d.path && d.signedUrl) out.set(d.path, d.signedUrl);
  return out;
}

/** What a guest sees: everything Tife hasn't hidden, newest first. */
export async function albumFor(guestId: string | undefined): Promise<AlbumPhoto[]> {
  if (!db) return [];
  const { data, error } = await db.from('photos').select('*').eq('hidden', false).order('created_at', { ascending: false });
  fail(error);
  const rows = data as Row[], at = await links(rows.map((r) => r.path));
  return rows.flatMap((r) => (at.has(r.path) ? [{ id: r.id, url: at.get(r.path)!, mine: r.guest_id === guestId }] : []));
}

/** What Tife sees: all of them, with who added each one. */
export async function albumForHost(): Promise<HostPhoto[]> {
  if (!db) return [];
  const { data, error } = await db.from('photos').select('*, guests(name)').order('created_at', { ascending: false });
  fail(error);
  const rows = data as (Row & { guests: { name: string } | null })[], at = await links(rows.map((r) => r.path));
  return rows.flatMap((r) => (at.has(r.path) ? [{ id: r.id, url: at.get(r.path)!, hidden: r.hidden, by: r.guests?.name ?? '' }] : []));
}

/** Somewhere for the browser to put one photo. Null when this guest has added too many. */
export async function photoSlot(guestId: string) {
  if (!db) return null;
  const { count, error } = await db.from('photos').select('id', { count: 'exact', head: true }).eq('guest_id', guestId);
  fail(error);
  if ((count ?? 0) >= MAX_PER_GUEST) return null;
  const path = `${guestId}/${randomUUID()}.jpg`, slot = await db.storage.from(BUCKET).createSignedUploadUrl(path);
  fail(slot.error);
  return { path, url: slot.data!.signedUrl };
}

/** Puts an uploaded photo in the album, once it is really there. */
export async function addPhoto(guestId: string, path: string, width: number, height: number) {
  if (!db || !path.startsWith(`${guestId}/`) || !/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/.test(path)) return false;
  const { data } = await db.storage.from(BUCKET).exists(path);
  if (!data) return false;
  fail((await db.from('photos').insert({ guest_id: guestId, path, width, height })).error);
  return true;
}

export async function deleteOwnPhoto(guestId: string, id: string) {
  if (!db) return;
  const { data, error } = await db.from('photos').select('path').eq('id', id).eq('guest_id', guestId).maybeSingle();
  fail(error);
  if (!data) return;
  fail((await db.storage.from(BUCKET).remove([data.path as string])).error);
  fail((await db.from('photos').delete().eq('id', id).eq('guest_id', guestId)).error);
}

export async function setPhotoHidden(id: string, hidden: boolean) {
  if (db) fail((await db.from('photos').update({ hidden }).eq('id', id)).error);
}

/** Removing a reply removes its rows by itself; the picture files have to be deleted too. */
export async function deletePhotosOf(guestId: string) {
  if (!db) return;
  const { data, error } = await db.from('photos').select('path').eq('guest_id', guestId);
  fail(error);
  if (data?.length) fail((await db.storage.from(BUCKET).remove(data.map((r) => r.path as string))).error);
}
