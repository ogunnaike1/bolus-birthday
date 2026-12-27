'use client';

export function CopyMessage({ message, onToast }: { message: string; onToast: (t: string) => void }) {
  async function copy() {
    try { await navigator.clipboard.writeText(message); onToast('Message copied. Paste it in WhatsApp.'); }
    catch { onToast('Copying is blocked in this browser'); }
  }
  return <button className="btn dark" id="copy" onClick={() => void copy()}>Copy invitation message</button>;
}
