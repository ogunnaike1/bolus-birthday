import { buildNormalMap } from './relief.js';
import bar from '../maps/bar.png'; import barYes from '../maps/bar-yes.png'; import n16 from '../maps/n16.png'; import n17 from '../maps/n17.png'; import n18 from '../maps/n18.png';
const src = { bar, barYes, n16, n17, n18 }, cache = {};
export const loadMap = k => cache[k] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src[k]; });

/* Engrave the guest's name and number into the bar's lower panel.
   Works on a small area only, so it takes milliseconds on a phone. */
export async function engrave(name, no) {
  await Promise.all([document.fonts.load('104px "Sprat Condensed"', name), document.fonts.load('700 25px "Sprat Extended"', 'NO.0123456789')]);
  const X = 104, Y = 928, w = 552, h = 200, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.textAlign = 'center';
  let size = 104; do { x.font = `${size}px "Sprat Condensed"`; size -= 4; } while (x.measureText(name).width > w - 28 && size > 30);
  x.lineWidth = 1.5; const cy = no ? 108 : 132; x.fillText(name, w / 2, cy); x.strokeText(name, w / 2, cy);
  if (no) { x.font = '700 25px "Sprat Extended"'; x.lineWidth = 1.7; x.textAlign = 'left'; const t = 'NO. ' + String(no).padStart(3, '0'), ls = 6; let p = w / 2 - ([...t].reduce((a, g) => a + x.measureText(g).width + ls, -ls)) / 2; for (const g of t) { x.fillText(g, p, 174); x.strokeText(g, p, 174); p += x.measureText(g).width + ls; } }
  return { x: X, y: Y, w, h, data: buildNormalMap(w, h, [{ canvas: c, bevel: 6, height: -6, polish: 0 }], null, 1, .92) };
}
