/* ===== EDIT HERE for the next party ===== */
const EVENT = { start: '2026-12-18T23:00:00+01:00', end: '2026-12-19T04:00:00+01:00', dm: 'Fri 18 Dec', name: '2026-12-18 Club Royal' };
/* Address of the Google Sheet that stores the guest list. Empty = the visitor sends the message by Instagram. */
const LIST_API = 'https://script.google.com/macros/s/AKfycbxdINsl_jki9W-S4Poqc4QwKYZePbRM4VitIfh5ojUYjz_Jb1cX12OHZ9Lg0VIiARRqLQ/exec';
/* Agenda: add a line per Dale Reggaeton night. When "end" passes, it moves to the past list by itself. "link" is optional. */
const AGENDA = [
  { start: '2026-12-18T23:00:00+01:00', end: '2026-12-19T04:00:00+01:00', name: 'Full Perreo Edition', where: 'Club Royal, Rembrandtplein 44, Amsterdam', lineup: ['Casanova', 'Diego Alviarez', 'Caribbean Jay'], link: 'https://es.ra.co/events/2600173', cta: 'Buy tickets' },
  { start: '2026-10-31T23:00:00+01:00', end: '2026-11-01T03:00:00+01:00', name: 'Día de los Muertos', where: 'De Kroon, Amsterdam' },
  { start: '2026-10-30T22:00:00+01:00', end: '2026-10-31T03:00:00+01:00', name: 'Un Halloween Sin Ti', where: 'De Kroon, Amsterdam' }];
const PHOTOS = [['02', 'Hands up on the dance floor'], ['05', 'Friends smiling in purple light'], ['09', 'Gold confetti over the crowd'], ['10', 'Packed floor in red light'], ['06', 'Silhouettes with hands up'], ['01', 'Blue light over a full room']];
const SIDES = { old: 'Old school it is.', new: 'New school it is.' };
/* ======================================== */

const $ = id => document.getElementById(id), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get: () => { try { return localStorage.getItem('dale_side'); } catch { return null; } }, set: v => { try { localStorage.setItem('dale_side', v); } catch {} } };
const over = Date.now() > new Date(EVENT.end);

/* ---------- intro ---------- */
const intro = $('intro'), L = new Letters($('introStage')), G = L.groups, B = L.box;
const pick = { d: $('pickOld'), r: $('pickNew') };
let W, H, tall, S, t = 0, state = 'off', crown = 'd', press = null;
const word = { d: { x: 0, y: 0, vx: 0, vy: 0 }, r: { x: 0, y: 0, vx: 0, vy: 0 } };

function size() {
  W = innerWidth; H = innerHeight; tall = W < H * .95;
  S = tall ? Math.min(W * .9 / B.r.w, H * .3 / B.r.h) : Math.min(W * .48 / B.r.w, H * .31 / B.r.h);
  if (state === 'on') Object.values(G).forEach(g => { g.s = S; });
}
function home(k) {
  const a = t * Math.PI * 2, sw = Math.sin(a / 16), br = .5 + .5 * Math.sin(a / 13 + 1), sg = k === 'd' ? -1 : 1;
  const cx = W / 2, cy = H * (tall ? .43 : .455);
  return tall ? [cx + sg * W * .035 * sw, cy + sg * H * (.112 + .03 * br)] : [cx + sg * W * (.15 + .05 * sw), cy + sg * H * (.1 + .035 * br)];
}
function crownSpot() { const g = G[crown], b = B[crown], off = crown === 'd' ? 16 : 30; return [g.x + (crown === 'd' ? 14 : 40) * g.s, g.y - (b.h / 2 + B.crown.h / 2 - off - 14) * g.s]; }
function setCrown(k) { if (state !== 'on') return; crown = k; pick.d.classList.toggle('on', k === 'd'); pick.r.classList.toggle('on', k === 'r'); }

/* opening: the letters float in one after another, the crown settles, then the logo opens into the two words */
const opening = { q: [], at: 0, end: 2.7 };
function startOpening() {
  state = 'opening'; opening.at = 0; intro.classList.add('opening');
  const s = Math.min(W * .9 / LOGO.w, H * .62 / LOGO.h), x0 = W / 2 - LOGO.w * s / 2, y0 = H * .48 - LOGO.h * s / 2;
  for (const g of ['d', 'r', 'crown']) Object.assign(G[g], { s, a: 0, x: x0 + B[g].cx * s, y: y0 + B[g].cy * s });
  const by = g => L.ls.filter(l => l.g === g && !l.deco).sort((p, q) => p.i - q.i), one = k => L.ls.find(l => l.k === k);
  opening.q = [...by('d').map((l, i) => [.2 + i * .08, l]), ...by('r').map((l, i) => [.46 + i * .065, l]), [1.05, one('swoosh')], [1.1, one('crown')], ...['s1', 's2', 's3', 's4'].map(k => [1.45, one(k)])];
  L.snap(); L.ls.forEach(l => fade(l, 0, 0));
}
const fade = (l, o, sec) => l.el.forEach(e => { e.style.transition = sec ? `opacity ${sec}s ease` : 'none'; e.style.opacity = o; });
function openingStep(dt) {
  opening.at += dt;
  opening.q = opening.q.filter(([at, l]) => {
    if (opening.at < at) return true;
    fade(l, 1, .7); if (l.k === 'crown') l.py -= 110 * G.crown.s; else if (!l.deco) l.py += 70 * G[l.g].s;
    return false;
  });
  L.step(dt); L.draw();
  if (opening.at > opening.end) endOpening();
}
function endOpening() {
  if (state !== 'opening') return;
  opening.q.forEach(([, l]) => fade(l, 1, .4)); opening.q = [];
  for (const k of ['d', 'r']) Object.assign(word[k], { x: G[k].x, y: G[k].y, vx: 0, vy: 0 });
  state = 'on'; t = 0; intro.classList.remove('opening'); setCrown(store.get() === 'new' ? 'r' : 'd');
}

function introStep(dt) {
  if (state === 'opening') return openingStep(dt);
  t += dt;
  if (state === 'on') {
    for (const k of ['d', 'r']) G[k].s += (S - G[k].s) * Math.min(1, dt * 3);
    for (const k of ['d', 'r']) { const w = word[k], [hx, hy] = home(k); w.vx += (5 * (hx - w.x) - 4.2 * w.vx) * dt; w.vy += (5 * (hy - w.y) - 4.2 * w.vy) * dt; w.x += w.vx * dt; w.y += w.vy * dt; G[k].x = w.x; G[k].y = w.y; G[k].a = Math.max(-.12, Math.min(.12, w.vx * .00035)) + (still ? 0 : Math.sin(t * .5 + (k === 'd' ? 0 : 2)) * .014); }
  }
  [G.crown.x, G.crown.y] = crownSpot(); G.crown.a = crown === 'd' ? .0 : .12; G.crown.s += ((crown === 'd' ? S : S * .9) * (state === 'go' ? G[crown].s / S : 1) - G.crown.s) * Math.min(1, dt * 4);
  if (still) L.snap(); else { L.step(dt); L.draw(); }
  if (state === 'on') for (const k of ['d', 'r']) { const b = B[k], w = b.w * S, h = b.h * S; pick[k].style.cssText = `width:${w}px;height:${h}px;transform:translate(${G[k].x - w / 2}px,${G[k].y - h / 2}px)`; }
}
function openIntro(first) {
  state = 'on'; size(); t = 0; intro.classList.remove('out'); delete intro.dataset.go; intro.hidden = false; root.classList.add('open'); $('site').inert = true; scrollTo(0, 0);
  const seen = store.get();
  setCrown(seen === 'new' ? 'r' : 'd');
  for (const k of ['d', 'r']) { const [x, y] = home(k), w = word[k]; w.vx = w.vy = 0; w.y = y; w.x = still ? x : k === 'd' ? -B.d.w * S : W + B.r.w * S; G[k].x = w.x; G[k].y = w.y; }
  [G.crown.x, G.crown.y] = crownSpot(); L.snap();
  if (!still) { const c = L.ls.find(l => l.k === 'crown'); c.px = W / 2; c.py = -H * .6; }
  L.ls.forEach(l => l.el.forEach(e => { e.style.opacity = ''; e.style.transition = ''; }));
  if (first === true && !still) startOpening();
  intro.focus({ preventScroll: true });
}
function closeIntro() {
  $('site').inert = false; root.classList.remove('open'); intro.classList.add('out');
  setTimeout(() => { intro.hidden = true; intro.classList.remove('opening'); state = 'off'; }, still ? 320 : 820); $('heroTitle').focus({ preventScroll: true });
}
function choose(side) {
  if (state !== 'on') return;
  const k = side === 'old' ? 'd' : 'r'; setCrown(k); store.set(side); state = 'go'; intro.dataset.go = side; $('verdict').textContent = SIDES[side];
  const g = G[k]; g.s = Math.min(S * 1.5, W * (k === 'd' ? .72 : .88) / B[k].w, H * .42 / B[k].h); g.x = W / 2; g.y = H * .46; g.a = 0;
  L.ls.forEach(l => { if (l.g !== k && l.g !== 'crown') l.el.forEach(e => { e.style.transition = 'opacity .45s ease'; e.style.opacity = 0; }); });
  setTimeout(() => closeIntro(), still ? 900 : 2000);
}
for (const k of ['d', 'r']) {
  const b = pick[k], side = b.dataset.side;
  b.addEventListener('pointerenter', () => setCrown(k)); b.addEventListener('focus', () => setCrown(k));
  b.addEventListener('pointerdown', e => { if (e.button) return; setCrown(k); press = { x: e.clientX, y: e.clientY, far: false }; b.setPointerCapture(e.pointerId); L.grab(e.clientX, e.clientY, k); });
  b.addEventListener('pointermove', e => { if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) press.far = true; });
  const up = () => { L.drop(); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  b.addEventListener('click', () => { const far = press && press.far; press = null; if (!far) choose(side); });   // a throw is not a choice
}
intro.addEventListener('pointermove', e => L.move(e.clientX, e.clientY, e.pointerType === 'mouse' && !L.drag));
intro.addEventListener('pointerleave', () => { if (!L.drag) L.pointer = null; });
intro.addEventListener('keydown', e => { if (e.key === 'Escape' && (state === 'on' || state === 'opening')) { state = 'go'; closeIntro(); } });
intro.addEventListener('pointerdown', e => { if (state === 'opening' && !e.target.closest('.intro-bar')) endOpening(); });
$('skip').addEventListener('click', () => { if (state === 'on' || state === 'opening') { state = 'go'; closeIntro(); } });

/* ---------- live logo in the hero ---------- */
const hs = $('heroStage'), HL = new Letters(hs); let heroSeen = true;
function heroSize() {
  const s = hs.clientWidth / LOGO.w;
  for (const g of ['d', 'r', 'crown']) Object.assign(HL.groups[g], { s, a: 0, x: HL.box[g].cx * s, y: HL.box[g].cy * s });
  HL.snap();
}
const at = e => { const r = hs.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
hs.addEventListener('pointerdown', e => { if (HL.grab(...at(e))) hs.setPointerCapture(e.pointerId); });
hs.addEventListener('pointermove', e => HL.move(...at(e), e.pointerType === 'mouse' && !HL.drag));
['pointerup', 'pointercancel', 'pointerleave'].forEach(n => hs.addEventListener(n, () => HL.drop()));
new IntersectionObserver(([x]) => { heroSeen = x.isIntersecting; }).observe(hs);
new IntersectionObserver(([x]) => $('bar').classList.toggle('on', !x.isIntersecting), { rootMargin: '-72px 0px 0px' }).observe(hs);   // the small logo appears once the big one is gone

/* ---------- one loop for everything ---------- */
let prev = performance.now();
function frame(now) {
  const dt = Math.min(.033, (now - prev) / 1000); prev = now;
  if (state !== 'off') introStep(dt); else if (heroSeen && !still) { HL.step(dt); HL.draw(); }
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { if (state === 'opening') { size(); endOpening(); } else if (state === 'on') size(); heroSize(); });

/* ---------- page ---------- */
$('yr').textContent = new Date().getFullYear();
if (over) { $('heroDate').textContent = 'New date soon'; $('heroLine').textContent = 'Follow @dalereggaetoneu for the next one.'; $('list').hidden = true; document.querySelectorAll('a[href="#list"]').forEach(a => { a.hidden = true; }); $('tix').hidden = true; }

/* ---------- agenda ---------- */
(() => {
  const part = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', ...o }).format(new Date(d));
  const short = d => `${part(d, { day: 'numeric' })} ${part(d, { month: 'short' })}`, hour = d => part(d, { hour: '2-digit', minute: '2-digit' });
  const z = d => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, ''), esc = s => s.replace(/,/g, '\\,');
  const ics = e => 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dale Reggaeton//EN', 'BEGIN:VEVENT', 'UID:' + z(e.start) + '@dalereggaeton', 'DTSTAMP:' + z(Date.now()), 'DTSTART:' + z(e.start), 'DTEND:' + z(e.end), 'SUMMARY:' + esc('Dale Reggaeton, ' + e.name), 'LOCATION:' + esc(e.where), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'));
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const link = (text, href, cls) => { const n = el('a', text, cls); n.href = href; if (/^http/.test(href)) { n.target = '_blank'; n.rel = 'noopener'; } return n; };
  const row = (e, past) => {
    const li = el('li'), tm = el('time', short(e.start)), box = el('div'); tm.dateTime = e.start;
    box.append(el('h3', e.name)); li.append(tm, box);
    if (past) { box.append(el('p', e.where)); return li; }
    box.append(el('p', `${part(e.start, { weekday: 'long' })}, ${hour(e.start)} to ${hour(e.end)}`), el('p', e.where));
    const cal = link('Add to calendar', ics(e)); cal.download = `dale-reggaeton-${e.start.slice(0, 10)}.ics`;
    const more = el('p', '', 'more'); more.append(cal, link('Open in Maps', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.where))); box.append(more);
    if (e.link) box.append(link(e.cta || 'More info', e.link, 'btn btn-main'));
    if (e.lineup) { const ul = el('ul', '', 'who'); ul.setAttribute('aria-label', 'DJs'); e.lineup.forEach(n => ul.append(el('li', n))); li.append(ul); }
    return li;
  };
  const by = (a, b) => new Date(a.start) - new Date(b.start), up = AGENDA.filter(e => new Date(e.end) > Date.now()).sort(by), past = AGENDA.filter(e => new Date(e.end) <= Date.now()).sort(by).reverse();
  up.forEach(e => $('next').append(row(e))); past.slice(0, 6).forEach(e => $('past').append(row(e, true)));
  $('next').hidden = !up.length; $('past').hidden = !past.length;
})();

/* ---------- guest list message ---------- */
let people = 2, busy = false; const form = $('form'), nameI = $('name'), contactI = $('contact'), sendB = $('send');
const crew = () => `${people} ${people === 1 ? 'person' : 'people'}`, text = () => `GUESTLIST\n${EVENT.dm}, ${nameI.value.trim()}, ${crew()}.`;
function paint() { $('ppl').textContent = people; $('less').disabled = people === 1; }
$('less').addEventListener('click', () => { people = Math.max(1, people - 1); paint(); });
$('more').addEventListener('click', () => { people = Math.min(20, people + 1); paint(); });
form.addEventListener('input', () => { $('nameErr').textContent = ''; });
if (!LIST_API) { contactI.closest('label').hidden = true; form.querySelector('.news').hidden = true; $('small').hidden = true; $('lede').textContent = 'Leave your name. We write the message, you send it to us on Instagram.'; sendB.textContent = 'Copy and open Instagram'; }
function byDM(why) {   // the old way, also the safety net when the sheet cannot be reached
  const go = ok => { $('msg').textContent = text(); $('msg').hidden = false; $('dmNote').innerHTML = ''; const a = document.createElement('a'); a.href = 'https://ig.me/m/dalereggaetoneu'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '@dalereggaetoneu'; $('dmNote').append(why + (ok ? 'We copied this message. Paste it in the chat with ' : 'Copy this message and send it to '), a, '. You are on the list once we reply.'); };
  if (navigator.clipboard) navigator.clipboard.writeText(text()).then(() => go(true), () => go(false)); else go(false);
}
async function save() {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
  try {   // text/plain keeps it a simple request, which is what Apps Script accepts
    const res = await fetch(LIST_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: stop.signal, body: JSON.stringify({ event: EVENT.name, name: nameI.value.trim(), people, contact: contactI.value.trim(), news: form.news.checked, web: form.web.value }) });
    const d = await res.json(); return d.ok === true ? d : null;
  } catch { return null; } finally { clearTimeout(timer); }
}
form.addEventListener('submit', async e => {
  e.preventDefault(); if (busy) return;
  const bad = (msg, f) => { $('nameErr').textContent = msg; f.focus(); };
  if (!nameI.value.trim()) return bad('Add your name so we can put you on the list.', nameI);
  if (LIST_API && contactI.value.replace(/\W/g, '').length < 3) return bad('Add your Instagram or phone so we can reach you if something changes.', contactI);
  $('nameErr').textContent = ''; $('dmNote').textContent = ''; $('msg').hidden = true;
  if (!LIST_API) { byDM(''); window.open('https://ig.me/m/dalereggaetoneu', '_blank', 'noopener'); return; }
  busy = true; sendB.disabled = true; sendB.textContent = 'Saving...';
  const ok = await save(), who = nameI.value.trim();
  busy = false; sendB.disabled = false; sendB.textContent = 'Put me on the list';
  if (!ok) return byDM('We could not save it just now. ');
  const t = { event: EVENT.name, who, crew: crew(), code: ok.code || '' };
  try { localStorage.setItem('dr-list', JSON.stringify(t)); } catch {}
  done(t); $('done').focus({ preventScroll: true }); $('done').scrollIntoView({ block: 'center' });
});
function done(t) {
  const qr = t.code && window.qrcode ? ticket(t) : '';
  $('doneT').textContent = 'You are on the list'; $('doneP').textContent = `${t.who}, ${t.crew}. ${EVENT.dm}, Club Royal. ` + (qr ? 'Take a screenshot and show this code at the door.' : 'Say your name at the door.');
  $('qr').hidden = !qr; if (qr) { $('qr').src = qr; $('qr').alt = `QR code for ${t.who}, ${t.crew}`; }
  form.hidden = true; $('small').hidden = true; $('done').hidden = false;
}
function ticket(t) {   // white card with the code and the name, so one screenshot says it all
  const q = qrcode(0, 'M'); q.addData('DR-' + t.code); q.make();
  const n = q.getModuleCount(), s = Math.floor(720 / (n + 8)), w = s * (n + 8), c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = w; c.height = w + 92; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#08070c';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + 4) * s, (i + 4) * s, s, s);
  x.textAlign = 'center'; x.font = '600 38px Kanit, sans-serif'; x.fillText(t.who, w / 2, w + 10, w - 60); x.font = '400 30px Kanit, sans-serif'; x.fillText(`${EVENT.dm}, ${t.crew}`, w / 2, w + 54, w - 60);
  return c.toDataURL();
}
if (LIST_API) try { const t = JSON.parse(localStorage.getItem('dr-list')); if (t && t.event === EVENT.name && t.who) done(t); } catch {}
$('again').addEventListener('click', () => { form.reset(); people = 2; paint(); $('done').hidden = true; form.hidden = false; $('small').hidden = false; nameI.focus(); });

/* ---------- photos ---------- */
const src = i => `img/g/${PHOTOS[i][0]}.webp`; let cur = 0; const lb = $('lb');
PHOTOS.forEach(([, alt], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Open photo: ' + alt); b.innerHTML = `<img src="${src(i)}" alt="" width="960" height="1200" loading="lazy">`; b.onclick = () => { show(i); lb.showModal(); }; $('grid').append(b); });
function show(i) { cur = (i + PHOTOS.length) % PHOTOS.length; $('lbImg').src = src(cur); $('lbImg').alt = PHOTOS[cur][1]; $('lbN').textContent = `${cur + 1} of ${PHOTOS.length}`; }
$('lbPrev').onclick = () => show(cur - 1); $('lbNext').onclick = () => show(cur + 1); $('lbX').onclick = () => lb.close();
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });

paint(); heroSize();
/* wait for the letters (2 s at most) so the opening never starts half empty */
const ready = Promise.all(L.ls.flatMap(l => l.el.map(e => e.decode().catch(() => {}))));
$('site').inert = true; intro.hidden = false; intro.classList.add('opening');
/* a shared link such as /#list goes straight to that part, without the intro */
const direct = /^#(list|agenda|photos)$/.test(location.hash) && (performance.getEntriesByType('navigation')[0] || {}).type === 'navigate';
if (direct) { $('site').inert = false; intro.hidden = true; intro.classList.remove('opening'); prev = performance.now(); requestAnimationFrame(frame); $(location.hash.slice(1)).scrollIntoView(); }
else Promise.race([ready, new Promise(r => setTimeout(r, 2000))]).then(() => { intro.classList.remove('opening'); openIntro(true); prev = performance.now(); requestAnimationFrame(frame); });
