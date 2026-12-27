import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const NAME = 'host', DAYS = 40;
const secret = () => { const s = process.env.HOST_PASSCODE; if (!s || s.length < 12) throw new Error('HOST_PASSCODE must be at least 12 characters'); return s; };
const sign = (v: string) => createHmac('sha256', secret()).update(v).digest('base64url');
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

export async function signInHost(passcode: string) {
  if (!same(sign(`try:${passcode}`), sign(`try:${secret()}`))) return false;
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(NAME, `${exp}.${sign(exp)}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: DAYS * 86400 });
  return true;
}
export async function isHost() {
  const [exp, mac] = ((await cookies()).get(NAME)?.value ?? '').split('.');
  return !!exp && !!mac && same(mac, sign(exp)) && Number(exp) > Date.now();
}
