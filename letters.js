/* Posición de cada letra dentro del logo (lo genera _hacer_letras.py) */
const LOGO = {"w": 1235, "h": 652, "p": {"crown": [511, 4, 318, 221], "d-e": [790, 165, 231, 233], "d-d": [291, 175, 275, 255], "d-a": [471, 188, 220, 243], "s3": [979, 234, 93, 104], "s2": [228, 256, 78, 97], "s4": [1000, 283, 129, 78], "s1": [177, 309, 107, 67], "r-n": [938, 354, 209, 245], "r-t": [771, 371, 149, 203], "r-o": [837, 372, 160, 208], "r-e2": [673, 373, 135, 198], "r-r": [95, 374, 227, 264], "r-g2": [463, 382, 156, 206], "r-g1": [352, 383, 159, 212], "r-a": [552, 384, 152, 197], "r-e1": [245, 398, 168, 205], "swoosh": [276, 553, 619, 98], "d-l": [645, 190, 188, 214]}};

/* ---------- loose letters: every piece has its own spring, so words wobble, trail and can be thrown ---------- */
class Letters {
  constructor(stage) {
    this.stage = stage; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.groups = { d: { x: 0, y: 0, a: 0, s: 1 }, r: { x: 0, y: 0, a: 0, s: 1 }, crown: { x: 0, y: 0, a: 0, s: 1 } };
    const part = k => (k === 'crown' ? 'crown' : /^(r-|swoosh)/.test(k) ? 'r' : 'd');
    const keys = Object.keys(LOGO.p);
    const add = (k, suf) => { const i = new Image(); i.src = `img/l/${k}-${suf}.webp?v=4`; i.alt = ''; i.draggable = false; stage.append(i); return i; };
    const inks = keys.map(k => add(k, 'i')), fills = keys.map(k => add(k, 'f'));
    this.ls = keys.map((k, n) => { const [x, y, w, h] = LOGO.p[k]; return { k, g: part(k), x, y, w, h, el: [inks[n], fills[n]], px: 0, py: 0, vx: 0, vy: 0, r: 0, vr: 0, deco: /^(s\d|swoosh|crown)/.test(k) }; });
    // box and centre of each word, in logo units
    this.box = {};
    for (const g of ['d', 'r', 'crown']) {
      const L = this.ls.filter(l => l.g === g && (g === 'crown' || !l.deco));
      const x0 = Math.min(...L.map(l => l.x)), y0 = Math.min(...L.map(l => l.y)), x1 = Math.max(...L.map(l => l.x + l.w)), y1 = Math.max(...L.map(l => l.y + l.h));
      this.box[g] = { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
      L.sort((a, b) => a.x - b.x).forEach((l, i) => { l.i = i; });
    }
    this.pointer = null; this.drag = null; this.t = 0;
  }
  target(l) { const g = this.groups[l.g], b = this.box[l.g], dx = (l.x + l.w / 2 - b.cx) * g.s, dy = (l.y + l.h / 2 - b.cy) * g.s, c = Math.cos(g.a), s = Math.sin(g.a); const w = this.still ? 0 : Math.sin(this.t * 1.25 - l.x * .0052) * 7 * g.s; return [g.x + dx * c - dy * s, g.y + dx * s + dy * c + w]; }   // w: a slow wave that runs through the words
  snap() { this.ls.forEach(l => { [l.px, l.py] = this.target(l); l.vx = l.vy = l.vr = 0; l.r = this.groups[l.g].a; }); this.draw(); }
  step(dt) {
    this.t += dt;
    const h = dt / 2;
    for (let n = 0; n < 2; n++) for (const l of this.ls) {
      const g = this.groups[l.g], [tx, ty] = this.target(l);
      if (this.drag && this.drag.l === l) { const p = this.pointer; l.vx = (p.x + this.drag.ox - l.px) * 18; l.vy = (p.y + this.drag.oy - l.py) * 18; }
      else {
        const K = l.k === 'crown' ? 34 : 58, D = l.k === 'crown' ? 9.5 : 12.5;
        let ax = K * (tx - l.px) - D * l.vx, ay = K * (ty - l.py) - D * l.vy;
        if (this.pointer && !this.drag && this.pointer.hover) { const dx = l.px - this.pointer.x, dy = l.py - this.pointer.y, d = Math.hypot(dx, dy) || 1, R = 170 * g.s + 30; if (d < R) { const f = (1 - d / R) ** 2 * 1500 * g.s; ax += dx / d * f; ay += dy / d * f; } }
        l.vx += ax * h; l.vy += ay * h;
      }
      l.vr += (50 * (g.a + Math.max(-.3, Math.min(.3, l.vx * .0003)) - l.r) - 12 * l.vr) * h;
      l.px += l.vx * h; l.py += l.vy * h; l.r += l.vr * h;
    }
  }
  draw() { for (const l of this.ls) { const g = this.groups[l.g], t = `translate3d(${(l.px - l.w / 2).toFixed(2)}px,${(l.py - l.h / 2).toFixed(2)}px,0) rotate(${l.r.toFixed(4)}rad) scale(${g.s.toFixed(4)})`; l.el[0].style.transform = t; l.el[1].style.transform = t; } }
  nearest(x, y, g) { let best = null, bd = 1e9; for (const l of this.ls) { if (g ? (l.g !== g || l.deco) : /^(s\d|swoosh)/.test(l.k)) continue; const d = Math.hypot(l.px - x, l.py - y); if (d < bd) { bd = d; best = l; } } return bd < Math.max(best.w, best.h) * this.groups[best.g].s ? best : null; }
  grab(x, y, g) { const l = this.nearest(x, y, g); this.pointer = { x, y }; this.drag = l && { l, ox: l.px - x, oy: l.py - y, sx: x, sy: y }; return l; }
  move(x, y, hover) { this.pointer = { x, y, hover }; }
  drop() { this.drag = null; this.pointer = null; }
}
