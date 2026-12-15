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
/* ======================================== */

const $ = id => document.getElementById(id), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const over = Date.now() > new Date(EVENT.end);

/* ---------- intro: the logo settles over the photo, then the page opens by itself ---------- */
const intro = $('intro'); let introTimer = 0;
function closeIntro() {
  if (intro.classList.contains('out')) return;
  clearTimeout(introTimer); $('site').inert = false; root.classList.remove('open'); intro.classList.add('out');
  setTimeout(() => { intro.hidden = true; }, still ? 320 : 700); $('heroTitle').focus({ preventScroll: true });
}
intro.addEventListener('click', closeIntro);
intro.addEventListener('keydown', e => { if (e.key === 'Escape') closeIntro(); });
new IntersectionObserver(([x]) => $('bar').classList.toggle('on', !x.isIntersecting), { rootMargin: '-72px 0px 0px' }).observe($('heroLogo'));   // the small logo appears once the big one is gone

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
let people = 2, busy = false; const form = $('form'), nameI = $('name'), contactI = $('contact'), ccI = $('cc'), sendB = $('send');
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
    const res = await fetch(LIST_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: stop.signal, body: JSON.stringify({ event: EVENT.name, name: nameI.value.trim(), people, contact: tel(), news: form.news.checked, web: form.web.value }) });
    const d = await res.json(); return d.ok === true || ['repetido', 'completa', 'cerrada'].includes(d.error) ? d : null;
  } catch { return null; } finally { clearTimeout(timer); }
}
const tel = () => { const v = contactI.value.trim(), d = v.replace(/\D/g, ''); return /^(\+|00)/.test(v) ? '+' + d.replace(/^00/, '') : ccI.value + d.replace(/^0+/, ''); };   // always +31612345678, ready for WhatsApp
form.addEventListener('submit', async e => {
  e.preventDefault(); if (busy) return;
  const bad = (msg, f) => { $('nameErr').textContent = msg; f.focus(); };
  if (!nameI.value.trim()) return bad('Add your name so we can put you on the list.', nameI);
  if (LIST_API && contactI.value.replace(/\D/g, '').length < 6) return bad('Add your WhatsApp number. Your QR code is sent there.', contactI);
  $('nameErr').textContent = ''; $('dmNote').textContent = ''; $('msg').hidden = true;
  if (!LIST_API) { byDM(''); window.open('https://ig.me/m/dalereggaetoneu', '_blank', 'noopener'); return; }
  busy = true; sendB.disabled = true; sendB.textContent = 'Saving...';
  const ok = await save(), who = nameI.value.trim();
  busy = false; sendB.disabled = false; sendB.textContent = 'Put me on the list';
  if (!ok) return byDM('We could not save it just now. ');
  if (!ok.ok) return bad({ repetido: 'That contact is already signed up. Lost your code? Send us a DM and we will send it again.', completa: 'The guest list is full. You can still buy a ticket.', cerrada: 'The guest list is closed. You can still buy a ticket.' }[ok.error], contactI);
  const t = { event: EVENT.name, who, crew: crew(), code: ok.code || '', ref: ok.ref || '' };
  done(t); $('done').focus({ preventScroll: true }); $('done').scrollIntoView({ block: 'center' });
});
function done(t) {
  const qr = !t.ref && t.code && window.qrcode ? ticket(t) : '';   // pending approval: never a QR here
  $('doneT').textContent = 'You are on the list'; $('doneP').textContent = `${t.who}, ${t.crew}. ${EVENT.dm}, Club Royal. ` + (qr ? 'Take a screenshot and show this code at the door.' : 'Say your name at the door.');
  if (t.ref) {   // waiting for approval: the code only shows up on their personal page once approved
    $('doneT').textContent = 'Request sent'; $('doneP').textContent = `${t.who}, ${t.crew}. ${EVENT.dm}, Club Royal. We check every name. Your QR code shows up here once you are approved: `;
    const a = document.createElement('a'); a.href = 'https://novatv.github.io/eventos/#t=' + t.ref; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'see my code'; $('doneP').append(a);
  }
  $('qr').hidden = !qr; if (qr) { $('qr').src = qr; $('qr').alt = `QR code for ${t.who}, ${t.crew}`; } $('dl').hidden = !qr; if (qr) { $('dl').href = qr; $('dl').download = `QR Dale Reggaeton - ${t.who}.png`; }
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
try { localStorage.removeItem('dr-list'); } catch {}   // every visit starts with a clean form; their code lives on their personal page
$('again').addEventListener('click', () => { form.reset(); people = 2; paint(); $('done').hidden = true; form.hidden = false; $('small').hidden = false; nameI.focus(); });

/* ---------- photos ---------- */
const src = i => `img/g/${PHOTOS[i][0]}.webp`; let cur = 0; const lb = $('lb');
PHOTOS.forEach(([, alt], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Open photo: ' + alt); b.innerHTML = `<img src="${src(i)}" alt="" width="960" height="1200" loading="lazy">`; b.onclick = () => { show(i); lb.showModal(); }; $('grid').append(b); });
function show(i) { cur = (i + PHOTOS.length) % PHOTOS.length; $('lbImg').src = src(cur); $('lbImg').alt = PHOTOS[cur][1]; $('lbN').textContent = `${cur + 1} of ${PHOTOS.length}`; }
$('lbPrev').onclick = () => show(cur - 1); $('lbNext').onclick = () => show(cur + 1); $('lbX').onclick = () => lb.close();
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });

paint();
/* a shared link such as /#list goes straight to that part, without the intro */
const direct = /^#(list|agenda|photos)$/.test(location.hash) && (performance.getEntriesByType('navigation')[0] || {}).type === 'navigate';
if (direct) { const go = () => $(location.hash.slice(1)).scrollIntoView({ behavior: 'instant' }); go(); addEventListener('load', go, { once: true }); }
else {   // wait for the logo (2 s at most) so the opening never starts empty
  $('site').inert = true; intro.hidden = false; root.classList.add('open'); scrollTo(0, 0); intro.focus({ preventScroll: true });
  Promise.race([$('introLogo').decode().catch(() => {}), new Promise(r => setTimeout(r, 2000))]).then(() => { intro.classList.add('go'); introTimer = setTimeout(closeIntro, still ? 900 : 2300); });
}
