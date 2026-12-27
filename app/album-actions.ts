'use server';
import { revalidatePath } from 'next/cache';
import { isHost } from '@/lib/host-session';
import { currentGuest, isParty } from '@/lib/party';
import { words } from '@/lib/event';
import { addPhoto, albumIsOpen, albumWorks, deleteOwnPhoto, photoSlot, setPhotoHidden } from '@/lib/photos';

const LATER = 'This photo didn’t upload. Check your connection and try again.';
const side = (n: number) => Number.isInteger(n) && n > 0 && n <= 2000;

async function guestAt(code: string) {
  if (!isParty(code) || !albumIsOpen()) return null;
  return currentGuest();
}

/** Step 1: a private address the browser can send one photo to. The photo never passes through this server. */
export async function startPhoto(code: string): Promise<{ path?: string; url?: string; error?: string }> {
  try {
    const guest = await guestAt(code);
    if (!guest) return { error: words.album.replyFirst };
    if (!albumWorks) return { error: 'Photos need the Supabase settings. Add them and restart.' };
    return (await photoSlot(guest.id)) ?? { error: 'You’ve added the most photos one person can. Delete one to add another.' };
  } catch (e) { console.error('startPhoto', e); return { error: LATER }; }
}

/** Step 2: the photo has arrived, so put it in the album. */
export async function finishPhoto(code: string, path: string, width: number, height: number): Promise<{ error?: string }> {
  try {
    const guest = await guestAt(code);
    if (!guest) return { error: words.album.replyFirst };
    if (!side(width) || !side(height) || !(await addPhoto(guest.id, String(path), width, height))) return { error: LATER };
    return {};
  } catch (e) { console.error('finishPhoto', e); return { error: LATER }; }
}

export async function deletePhoto(code: string, id: string): Promise<{ error?: string }> {
  try {
    const guest = await guestAt(code);
    if (!guest) return { error: words.album.replyFirst };
    await deleteOwnPhoto(guest.id, String(id));
    return {};
  } catch (e) { console.error('deletePhoto', e); return { error: 'That photo wasn’t deleted. Try again.' }; }
}

export async function hidePhoto(id: string, hidden: boolean): Promise<{ error?: string }> {
  if (!(await isHost())) return { error: 'Sign in again to hide a photo.' };
  await setPhotoHidden(String(id), !!hidden);
  revalidatePath('/host');
  return {};
}
