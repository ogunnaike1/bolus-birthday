'use server';
import { revalidatePath } from 'next/cache';
import { createGuest, deleteGuest, updateGuest, type Answers } from '@/lib/guests';
import { isHost, signInHost } from '@/lib/host-session';
import { currentGuest, isParty, rememberGuest } from '@/lib/party';

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, max);
export type ReplyState = { ok: boolean; error?: string; reply?: 'yes' | 'no'; name?: string; no?: number };

export async function sendReply(code: string, _prev: ReplyState, form: FormData): Promise<ReplyState> {
  if (!isParty(code)) return { ok: false, error: 'This link isn’t working. Ask Tife to send it again.' };
  if (form.get('website')) return { ok: false, error: 'Your reply didn’t send. Reload the page and try again.' }; // hidden field: only bots fill it
  const reply = form.get('going');
  if (reply !== 'yes' && reply !== 'no') return { ok: false, error: 'Choose “I’ll be there” or “I can’t make it” first.' };
  const name = text(form, 'name', 24);
  if (!name) return { ok: false, error: 'Add your name, so Tife knows who replied.' };
  const yes = reply === 'yes';
  const answers: Answers = { name, reply, diet: yes ? text(form, 'diet', 200) : '', song: yes ? text(form, 'song', 120) : '', note: text(form, 'note', 400) };
  try {
    const known = await currentGuest();
    if (known) { await updateGuest(known.id, answers); revalidatePath('/host'); return { ok: true, reply, name, no: known.no }; }
    const made = await createGuest(answers);
    if (!made) return { ok: false, error: 'The guest list is full. Message Tife directly.' };
    await rememberGuest(made.token);
    revalidatePath('/host');
    return { ok: true, reply, name, no: made.no };
  } catch (e) {
    console.error('sendReply', e);
    return { ok: false, error: 'Your reply didn’t send. Check your connection and press Send reply again.' };
  }
}

export async function hostSignIn(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  if (!(await signInHost(String(form.get('passcode') ?? '')))) { await new Promise((r) => setTimeout(r, 800)); return { error: 'That passcode isn’t right.' }; }
  revalidatePath('/host');
  return {};
}

export async function removeGuest(id: string): Promise<{ error?: string }> {
  if (!(await isHost())) return { error: 'Sign in again to remove a reply.' };
  await deleteGuest(id);
  revalidatePath('/host');
  return {};
}
