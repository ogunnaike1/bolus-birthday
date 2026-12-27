import { letter, PANEL } from './engrave';
import type { BarFonts } from './fonts';
import type { LiveBar, Struck } from './live-bar';

type Source = { bar: LiveBar | null; cloth: ((x: CanvasRenderingContext2D, w: number, h: number) => void) | null };
const picture = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/* 1080 x 1920 picture for WhatsApp Status and Instagram Stories */
export async function storyImage(struck: Struck, fonts: BarFonts, { bar, cloth }: Source, w = 1080, h = 1920, barH = 1300) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!;
  if (cloth) cloth(x, w, h);
  else { const i = await picture('/fallback/satin-phone.jpg'), k = Math.max(w / i.width, h / i.height); x.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); }
  const bw = barH * 760 / 1240, bx = (w - bw) / 2, by = (h - barH) / 2;
  x.shadowColor = '#050102E0'; x.shadowBlur = 80; x.shadowOffsetY = 40;
  if (bar) bar.copyTo(x, bx, by, bw, barH);
  else {
    x.drawImage(await picture(struck.yes ? '/fallback/bar-yes.png' : '/fallback/bar.png'), bx, by, bw, barH);
    x.shadowColor = 'transparent'; x.translate(bx, by); x.scale(bw / 760, bw / 760); x.translate(PANEL.x, PANEL.y);
    x.fillStyle = x.strokeStyle = '#EBD890'; letter(x, struck.name, struck.no, fonts);
  }
  return new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));
}

/** The phone's share sheet where there is one, otherwise a download. */
export async function saveFile(blob: Blob, name: string) {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
  }
  const u = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
