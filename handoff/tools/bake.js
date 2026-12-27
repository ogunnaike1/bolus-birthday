import { buildNormalMap } from '../prototype/js/relief.js';
/* DEV TOOL. Bakes the bar and the three numerals to PNG normal maps (maps/*.png).
   Only needed again if the bar's wording or layout changes: see tools/bake.py */
const W = 760, H = 1240;
const layer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; return [c, x]; };
const track = (x, s, cx, y, ls) => { const w = [...s].reduce((a, c) => a + x.measureText(c).width + ls, -ls); let p = cx - w / 2; x.textAlign = 'left'; x.lineWidth = 1.7; x.lineJoin = 'round'; for (const c of s) { x.fillText(c, p, y); x.strokeText(c, p, y); p += x.measureText(c).width + ls; } x.textAlign = 'center'; return w; };

async function bakeBar({ attending = false }) {
  await Promise.all(['85px "Sprat Condensed"', '30px "Sprat Extended"', '700 30px "Sprat Extended"'].map(f => document.fonts.load(f, 'THE24K')));
  const [body, b] = layer(); b.beginPath(); b.roundRect(5, 5, W - 10, H - 10, 58); b.fill();
  const [field, f] = layer(); f.beginPath(); f.roundRect(44, 44, W - 88, H - 88, 28); f.fill();
  const [up, u] = layer();
  // the strike
  u.font = '470px "Sprat Condensed"'; u.save(); u.translate(W / 2, 610); const tw = u.measureText('24K').width; u.scale(588 / tw, 1.10); u.fillText('24K', 0, 0); u.restore();
  u.font = '700 41px "Sprat Extended"'; track(u, 'THE GETAWAY', W / 2, 706, 8);
  u.fillRect(86, 752, W - 172, 3);
  u.font = '700 27px "Sprat Extended"'; track(u, '16–18 JANUARY 2027', W / 2, 812, 3); track(u, 'LONDON', W / 2, 858, 8);
  // hallmarks: struck in, with raised letters inside
  const [punch, p] = layer(), [mark, m] = layer(); const my = 158;
  const marks = [['oval', 'QT'], ['rect', '24K'], ['oct', '27']]; if (attending) marks.push(['shield', 'YES']);
  const gap = 118, x0 = W / 2 - gap * (marks.length - 1) / 2;
  marks.forEach(([k, t], i) => {
    const cx = x0 + i * gap; p.beginPath();
    if (k === 'oval') p.ellipse(cx, my, 45, 33, 0, 0, 7); if (k === 'rect') p.roundRect(cx - 47, my - 30, 94, 60, 9);
    if (k === 'oct') { const r = 36; for (let a = 0; a < 8; a++) p.lineTo(cx + r * 1.08 * Math.cos((a + .5) * Math.PI / 4), my + r * Math.sin((a + .5) * Math.PI / 4)); p.closePath(); }
    if (k === 'shield') { p.moveTo(cx - 45, my - 32); p.lineTo(cx + 45, my - 32); p.lineTo(cx + 45, my + 6); p.quadraticCurveTo(cx + 40, my + 30, cx, my + 40); p.quadraticCurveTo(cx - 40, my + 30, cx - 45, my + 6); p.closePath(); }
    p.fill(); m.font = '700 31px "Sprat Extended"'; const mw = m.measureText(t).width; m.save(); m.translate(cx, my + 11); if (mw > 72) m.scale(72 / mw, 1); m.fillText(t, 0, 0); m.lineWidth = 1.4; m.strokeText(t, 0, 0); m.restore();
  });
  // the guest's panel: polished, engraved
  const [panel, a] = layer(); a.beginPath(); a.roundRect(86, 912, W - 172, 232, 16); a.fill();
  const data = buildNormalMap(W, H, [
    { canvas: body, bevel: 34, height: 30, round: true, polish: 1 },
    { canvas: field, bevel: 12, height: -9, polish: .86 },
    { canvas: up, bevel: 8, height: 9, polish: 0 },
    { canvas: punch, bevel: 6, height: -6, polish: .9 },
    { canvas: mark, bevel: 3, height: 4, polish: 0 },
    { canvas: panel, bevel: 8, height: -6, polish: .92 },
  ], body, 1);
  return { data, w: W, h: H };
}

/* a big day numeral, cut from one of the three materials */
async function cutNumeral(text, { w = 900, h = 760, bevel = 26, height = 20, round = true, soften = 2, size = 700, polish = 1, full = false } = {}) {
  await document.fonts.load('85px "Sprat Condensed"', text);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `${size}px "Sprat Condensed"`; const m = x.measureText(text), s = Math.min(1.35, (w * .92) / m.width);
  x.translate(w / 2, h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); x.scale(s, 1); x.fillText(text, 0, 0);
  let out = c; if (full) { out = document.createElement('canvas'); out.width = w; out.height = h; const o = out.getContext('2d'); o.fillRect(0, 0, w, h); }
  return { data: buildNormalMap(w, h, [{ canvas: c, bevel, height, round, polish }], out, soften), w, h };
}

window.bakeAll = async () => ({ bar: await bakeBar({}), 'bar-yes': await bakeBar({ attending: true }),
  n16: await cutNumeral('16', { full: true, bevel: 16, height: 14 }), n17: await cutNumeral('17', { bevel: 44, height: 30, soften: 4 }), n18: await cutNumeral('18', { bevel: 40, height: 26 }) });
