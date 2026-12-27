'use client';
import { useActionState } from 'react';
import { hostSignIn } from '@/app/actions';

export function Passcode() {
  const [state, act, busy] = useActionState(hostSignIn, {});
  return (
    <form className="pass" action={act}>
      <label className="field"><span>Passcode</span><input name="passcode" type="password" autoComplete="current-password" required aria-describedby="passErr" /></label>
      <p className="err" id="passErr" role="alert" hidden={!state.error}>{state.error}</p>
      <button className="btn dark" disabled={busy}>{busy ? 'Opening' : 'Open guest list'}</button>
    </form>
  );
}
