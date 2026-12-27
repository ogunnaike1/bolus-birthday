import type { BarFonts } from './fonts';
import { buildNormalMap, type Patch } from './relief';

/* Baked normal maps. Never pass these through next/image: any recompression ruins the surface. */
const src = { bar: '/maps/bar.png', barYes: '/maps/bar-yes.png', n16: '/maps/n16.png', n17: '/maps/n17.png', n18: '/maps/n18.png' };
export type MapName = keyof typeof src;
const cache: Partial<Record<MapName, Promise<HTMLImageElement>>> = {};
export const loadMap = (k: MapName) => (cache[k] ??= new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = () => { delete cache[k]; no(new Error(`${src[k]} did not load`)); };
  i.src = src[k];
}));

const loadFonts = (name: string, fonts: BarFonts) =>
  Promise.all([document.fonts.load(`104px ${fonts.cond}`, name), document.fonts.load(`700 25px ${fonts.ext}`, 'NO.0123456789')]);

export const PANEL = { x: 104, y: 928, w: 552, h: 200 };
export const numberText = (no: number) => 'NO. ' + String(no).padStart(3, '0');

/* sets x.font to the largest size at which the name fits the panel */
function fitName(x: CanvasRenderingContext2D, name: string, fonts: BarFonts) {
  let size = 104;
  do { x.font = `${size}px ${fonts.cond}`; size -= 4; } while (x.measureText(name).width > PANEL.w - 28 && size > 30);
  return size + 4;
}

/** The size engrave() would use, for the plain-text name on phones without WebGL. */
export async function nameSize(name: string, fonts: BarFonts) {
  await loadFonts(name, fonts);
  return fitName(document.createElement('canvas').getContext('2d')!, name, fonts);
}

/* Draws the name and number in the panel, in the current fill and stroke. */
export function letter(x: CanvasRenderingContext2D, name: string, no: number | null, fonts: BarFonts) {
  const { w } = PANEL;
  x.lineJoin = 'round'; x.textAlign = 'center';
  fitName(x, name, fonts);
  x.lineWidth = 1.5; const cy = no ? 108 : 132; x.fillText(name, w / 2, cy); x.strokeText(name, w / 2, cy);
  if (no) { x.font = `700 25px ${fonts.ext}`; x.lineWidth = 1.7; x.textAlign = 'left'; const t = numberText(no), ls = 6; let p = w / 2 - ([...t].reduce((a, g) => a + x.measureText(g).width + ls, -ls)) / 2; for (const g of t) { x.fillText(g, p, 174); x.strokeText(g, p, 174); p += x.measureText(g).width + ls; } }
}

/* Engrave the guest's name and number into the bar's lower panel.
   Works on a small area only, so it takes milliseconds on a phone. */
export async function engrave(name: string, no: number | null, fonts: BarFonts): Promise<Patch> {
  await loadFonts(name, fonts);
  const { x: X, y: Y, w, h } = PANEL, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true })!; x.fillStyle = x.strokeStyle = '#fff';
  letter(x, name, no, fonts);
  return { x: X, y: Y, w, h, data: buildNormalMap(w, h, [{ canvas: c, bevel: 6, height: -6, polish: 0 }], null, 1, .92) };
}
