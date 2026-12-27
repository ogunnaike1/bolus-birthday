import { surface } from './relief.js';
import { loadMap, engrave } from './bar.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const form = $('#form');
const q = new URLSearchParams(location.search);
const BLANK = 'Your name'; /* what the bar says until someone types */
const clean = v => v.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 24);
const guest = { name: clean(q.get('name') || ''), no: null }; /* the number is given when they reply */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const showName = () => $$('[data-name]').forEach(e => e.textContent = guest.name);
showName();
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function fit(cv, scale = 1, max = 1.5) { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, max) * scale; cv.width = Math.max(2, r.width * d); cv.height = Math.max(2, r.height * d); }

/* a bar the visitor can tilt with a finger, a mouse or (Android) the phone itself */
async function liveBar(wrap, zone, opts) {
  const cv = $('canvas', wrap), s = surface(cv, 'gold', { map: await loadMap(opts.attending ? 'barYes' : 'bar'), patch: await engrave(guest.name || BLANK, guest.no) });
  cv.setAttribute('aria-label', `A gold bar struck with 24K The Getaway, 16 to 18 January 2027, London, with a panel for your name`);
  if (!s) return null;
  let turn = 0; const aim = { x: 0, y: 0 }, now = { x: -.35, y: .2 }; let idle = true, on = true, t0 = performance.now(), extra = { scale: 1 };
  const move = (x, y) => { idle = false; aim.x = clamp(x, -1, 1); aim.y = clamp(y, -1, 1); };
  zone.addEventListener('pointermove', e => { const r = zone.getBoundingClientRect(); move((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; move(e.gamma / 32, (e.beta - 45) / 32); });
  const paint = () => {
    s.state.tilt = [now.x * .20, now.y * .16]; s.state.sweep = now.x * .35 + (extra.sweep || 0); s.state.flash = extra.flash || 0; s.draw();
    wrap.style.transform = `rotateY(${now.x * 15}deg) rotateX(${-now.y * 11}deg) scale(${extra.scale})`;
  };
  const loop = t => { if (!on) return; if (idle && !calm) { const k = (t - t0) / 1000; aim.x = Math.sin(k * .55) * .55; aim.y = Math.cos(k * .42) * .3; }
    const dx = aim.x - now.x, dy = aim.y - now.y; now.x += dx * .07; now.y += dy * .07; if (Math.abs(dx) + Math.abs(dy) > .0008 || extra.dirty) paint(); requestAnimationFrame(loop); };
  if (calm) { now.x = -.1; now.y = .05; aim.x = now.x; aim.y = now.y; }
  paint(); requestAnimationFrame(loop);
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(loop); }).observe(wrap);
  return { extra, paint, s, stop() { on = false; }, async rename() { const mine = ++turn, m = await loadMap('bar'), p = await engrave(guest.name || BLANK, guest.no); if (mine !== turn) return; s.setMap(m, p); paint(); },
    async strikeYes() { s.setMap(await loadMap('barYes'), await engrave(guest.name || BLANK, guest.no)); paint(); } };
}

/* light rolls across a surface as it moves up the screen */
function lit(cv, s, range = .5) {
  if (!s) return; let last = null;
  const f = () => { const r = cv.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return; const k = clamp((r.top + r.height / 2) / innerHeight * 2 - 1, -1.2, 1.2) * (calm ? 0 : 1); if (last !== null && Math.abs(k - last) < .004) return; last = k; s.state.tilt = [k * range * .5, k * range * .35]; s.state.sweep = k * range; s.draw(); };
  s.draw(); f(); let q = false; addEventListener('scroll', () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; f(); }); }, { passive: true });
  return () => { last = null; f(); };
}

const cloth = $('#cover .cloth'); fit(cloth, .75, 1); const cs = surface(cloth, 'satin', { zoom: innerWidth < 900 ? 1.7 : 2.0, seed: [0, 0] }); cs && cs.draw();
let bar; const barReady = liveBar($('#bar'), $('#cover'), {}).then(b => bar = b);

let opened = false;
async function open() {
  if (opened) return; opened = true; await barReady;
  const cover = $('#cover'), leaf = $('#leaf'), D = calm ? 250 : 1150, t0 = performance.now();
  await new Promise(done => { const step = t => { const k = clamp((t - t0) / D, 0, 1), e = ease(k);
    if (!calm && bar) { bar.extra.dirty = true; bar.extra.scale = 1 + e * 1.9; bar.extra.sweep = -1.1 + e * 2.2; bar.extra.flash = Math.pow(k, 5) * 1.4; $('.hail').style.opacity = 1 - k * 3; }
    leaf.style.opacity = clamp((k - .62) / .38, 0, 1); k < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); });
  cover.remove(); bar && bar.stop(); document.body.classList.remove('sealed'); $('#main').inert = false; scrollTo(0, 0);
  leaf.style.transition = 'opacity .9s'; requestAnimationFrame(() => leaf.style.opacity = 0); numerals(); watch();
}
/* the name engraves itself as they type */
const hail = $('#hail'), who = $('#who'), whoErr = $('#whoErr'); who.value = guest.name;
who.addEventListener('input', () => { guest.name = clean(who.value); whoErr.hidden = true; showName(); barReady.then(() => bar && bar.rename()); });
hail.addEventListener('submit', e => { e.preventDefault(); if (!guest.name) { whoErr.hidden = false; who.focus(); return; } who.blur(); form.name.value = guest.name; open(); });
$('#bar').addEventListener('click', () => guest.name ? hail.requestSubmit() : who.focus());
/* keep the bar and the box above the phone's keyboard */
const vv = window.visualViewport, cover = $('#cover');
const room = () => { if (opened || !vv) return; const up = innerHeight - vv.height > 120; cover.classList.toggle('typing', up); cover.style.height = up ? vv.height + 'px' : ''; cover.style.top = up ? vv.offsetTop + 'px' : ''; cover.style.bottom = up ? 'auto' : ''; cover.style.setProperty('--room', up ? vv.height + 'px' : '100svh'); };
if (vv) { vv.addEventListener('resize', room); vv.addEventListener('scroll', room); }

let started = false;
async function numerals() {
  if (started) return; started = true; const [a, b, c] = $$('.day .num canvas');
  lit(a, surface(a, 'paper', { map: await loadMap('n16') }), .55);
  lit(b, surface(b, 'satin', { map: await loadMap('n17'), zoom: 1.5, seed: [3, 1], lift: 1.7, silk: '#A11F38' }), .8);
  lit(c, surface(c, 'gold', { map: await loadMap('n18') }), .6);
  const r = $('.reply>.cloth'); fit(r, .6, 1); lit(r, surface(r, 'satin', { zoom: innerWidth < 900 ? 2.2 : 2, seed: [7, 4] }), .4);
}
function watch() { const n = $('#nudge'); let far = false, near = false; const set = () => n.classList.toggle('on', far && !near);
  addEventListener('scroll', () => { far = scrollY > innerHeight * .7; set(); const y = innerHeight - 50; n.classList.toggle('on-light', $$('[data-light]').some(e => { const r = e.getBoundingClientRect(); return r.top < y && r.bottom > y; })); }, { passive: true }); new IntersectionObserver(([e]) => { near = e.isIntersecting; set(); }).observe($('#reply')); }

/* reply (prototype keeps it in memory; the real site posts to a server action) */
const done = $('#done'), err = $('#err'); let bar2;
form.addEventListener('change', () => { const g = form.going.value; $('#more').hidden = g !== 'yes'; $('#noteField').hidden = !g; $('#nameField').hidden = !g; err.hidden = true; });
form.addEventListener('submit', async e => {
  e.preventDefault(); const g = form.going.value;
  if (!g) { err.textContent = 'Choose “I’ll be there” or “I can’t make it” first.'; err.hidden = false; form.going[0].focus(); return; }
  const name = clean(form.name.value); if (!name) { err.textContent = 'Add your name, so Tife knows who replied.'; err.hidden = false; form.name.focus(); return; }
  guest.name = name; guest.no ||= 12; showName(); /* sample number: the real one comes from the database */
  const yes = g === 'yes'; form.hidden = true; done.hidden = false; $('#doneStage').hidden = !yes; $('#doneRow').hidden = !yes;
  $('#doneTitle').textContent = yes ? `See you on Saturday 16 January, ${guest.name}` : `We’ll miss you, ${guest.name}`;
  $('#doneText').textContent = yes ? 'Your bar now carries the YES mark. Save it, and show it off.' : 'Tife has your reply. If your plans change, you can change it here.';
  done.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); done.focus({ preventScroll: true });
  if (yes) { if (!bar2) bar2 = await liveBar($('#bar2'), $('#doneStage'), {}); if (!bar2) return; await bar2.rename(); if (!calm) await new Promise(r => setTimeout(r, 650)); await bar2.strikeYes();
    if (!calm) { const t0 = performance.now(); const hit = t => { const k = clamp((t - t0) / 420, 0, 1); bar2.extra.dirty = true; bar2.extra.scale = 1 - .05 * Math.sin(Math.min(1, k * 2.2) * Math.PI) * (1 - k); bar2.extra.flash = .7 * Math.pow(1 - k, 3); if (k < 1) requestAnimationFrame(hit); else { bar2.extra.dirty = false; bar2.extra.scale = 1; bar2.extra.flash = 0; bar2.paint(); } }; requestAnimationFrame(hit); } }
});
$('#change').addEventListener('click', () => { done.hidden = true; form.hidden = false; form.scrollIntoView({ block: 'center' }); });

/* 1080 x 1920 picture for WhatsApp Status and Instagram Stories */
export async function storyImage(attending = true, w = 1080, h = 1920, barH = 1300, who = guest) {
  await barReady; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const a = document.createElement('canvas'); a.width = w; a.height = h; surface(a, 'satin', { keep: true, zoom: w > h ? 2 : 1.7 }).draw(); x.drawImage(a, 0, 0);
  const b = document.createElement('canvas'); b.width = 760; b.height = 1240; const s = surface(b, 'gold', { keep: true, map: await loadMap(attending ? 'barYes' : 'bar'), patch: who && await engrave(who.name, who.no) }); s.state.tilt = [-.03, .02]; s.draw();
  const bw = barH * 760 / 1240; x.shadowColor = '#050102E0'; x.shadowBlur = 80; x.shadowOffsetY = 40; x.drawImage(b, (w - bw) / 2, (h - barH) / 2, bw, barH); return c;
}
window.storyImage = storyImage;
$('#save').addEventListener('click', async () => { const c = await storyImage(true); c.toBlob(async b => { const f = new File([b], '24k-getaway.png', { type: 'image/png' }); if (!framed && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } dl(b, '24k-getaway.png'); }); });
const framed = window !== window.top; /* a sandboxed preview blocks downloads: say so instead of doing nothing */
const dl = (b, n) => { if (framed) { let t = $('#hint'); if (!t) { t = document.createElement('p'); t.id = 'hint'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = 'Downloads are off in this preview. This works on the real site.'; clearTimeout(t._t); t._t = setTimeout(() => t.remove(), 3200); return; } const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
$$('[data-ics]').forEach(b => b.addEventListener('click', () => dl(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The 24K Getaway//EN', 'BEGIN:VEVENT', 'UID:24k-getaway-2027', 'DTSTAMP:20261226T000000Z', 'DTSTART:20270116T120000Z', 'DTEND:20270118T110000Z', 'SUMMARY:The 24K Getaway', 'LOCATION:200 Plaistow\\, London E13 0FB', 'DESCRIPTION:Queen Tife’s birthday staycation. Day 1: all white. Day 2: pyjamas\\, burgundy and black.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' }), '24k-getaway.ics')));
if (q.has('open')) open();
