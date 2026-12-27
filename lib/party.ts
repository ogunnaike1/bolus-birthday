import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { guestByToken } from './guests';

const hash = (s: string) => createHash('sha256').update(s).digest();

/** Is this the code in the invitation link? One code, shared by every guest. */
export function isParty(code: string | null | undefined) {
  const real = process.env.PARTY_CODE;
  if (!real || real.length < 12) throw new Error('PARTY_CODE must be at least 12 characters');
  return !!code && timingSafeEqual(hash(code), hash(real));
}

/** The guest who already replied on this phone, if there is one. */
export const currentGuest = async () => guestByToken((await cookies()).get('guest')?.value);

export async function rememberGuest(token: string) {
  (await cookies()).set('guest', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 86400 });
}
