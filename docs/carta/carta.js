/* The map of the site. The lines are computed when the site is built (docs/carta): here they are only drawn,
   on a canvas, and the names over them are links of the page. Nothing runs while nothing moves. */
window.MPCarta = D => {
const root = document.querySelector('.carta'), doc = document.documentElement, canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), names = root.querySelector('.names'), panel = root.querySelector('.panel'), grades = root.querySelector('.grades'), says = grades.querySelector('p');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('v5-' + k)) ?? d; } catch { return d; } };
const wide = matchMedia('(min-width: 901px)'), calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const page = new Map(D.pages.map(p => [p.id, p])), topic = new Map(D.topics.map(t => [t.id, t])), GRADES = ['', 'T', 'E', 'EE', 'EE/F', 'F', 'PD', 'AD', 'D', 'TD', 'ED'], [MW, MH] = D.size;

/* ---- the drawing, in steps of half a unit ---- */
const points = d => { const n = d.match(/-?\d+/g).map(Number), out = [[n[0], n[1]]]; for (let i = 2; i < n.length; i += 2) out.push([out.at(-1)[0] + n[i], out.at(-1)[1] + n[i + 1]]); return out; };
/** The points of a line are few: a curve goes from the middle of a side to the middle of the next */
const trace = (l, closed, p = new Path2D()) => { const n = l.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...(closed ? mid(l[n - 1], l[0]) : l[0])); for (let i = closed ? 0 : 1; i < n - (closed ? 0 : 1); i++) p.quadraticCurveTo(...l[i], ...(closed || i < n - 2 ? mid(l[i], l[(i + 1) % n]) : l[i + 1])); if (n === 2) p.lineTo(...l[1]); if (closed) p.closePath(); return p; };
const P = d => { const p = new Path2D(); for (const l of d.match(/M[^M]+/g) || []) trace(points(l), l.endsWith('z'), p); return p; }, border = P(D.border);
/* every contour line with its size: one too small to read on the screen is not drawn */
const rings = D.lines.map(l => l.map(d => { const q = points(d), side = k => { const v = q.map(a => a[k]); return Math.max(...v) - Math.min(...v); }; return { p: P(d), r: Math.min(side(0), side(1)) / 4 }; }));
const band = D.bands.map(([a, b], i) => P(a.map(k => D.lines[i][k]).join('') + b.map(k => D.lines[i + 1][k]).join('')));                      // from the line of a grade to the next: its exercises
const vie = P(D.trails.filter(t => !t.k).map(t => t.d).join('')), sale = P(D.trails.filter(t => t.k && page.get(t.b).k !== 2).map(t => t.d).join(''));
/* where the trails pass, in cells of six units: a name looks for a place beside them */
const CELL = 6, cols = Math.ceil(MW / CELL) + 1, rows = Math.ceil(MH / CELL) + 1, busy = new Uint8Array(cols * rows), table = () => new Uint32Array((cols + 1) * (rows + 1)), afar = table(), close = table();
const pass = (l, w) => { for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4) || 1; for (let k = 0; k <= n; k++) busy[Math.floor((a[1] + (b[1] - a[1]) * k / n) / CELL) * cols + Math.floor((a[0] + (b[0] - a[0]) * k / n) / CELL)] = w; } };
for (const [a, b] of D.lifts) pass([[page.get(a).x, page.get(a).y], [page.get(b).x, page.get(b).y]], 2); pass(points(D.border).map(q => [q[0] / 2, q[1] / 2]).filter(q => q[0] > 0 && q[1] > 0 && q[0] < MW && q[1] < MH), 1);
for (const w of [4, 1, 3]) for (const t of D.trails) if (w === (!t.k ? 3 : page.get(t.b).k === 2 ? 1 : 4)) for (const l of t.d.match(/M[^M]+/g) || []) pass(points(l).map(q => [q[0] / 2, q[1] / 2]), w);
for (const p of D.pages) p.f = p.n ? Math.min(1, load('done-' + p.id, []).length / p.n) : 0;
/* the climb to a summit: black, then red from the line of F. Dashes to do, one full line where it is done */
const route = (pts, f) => { let l = 0; const len = pts.map((p, i) => l += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), t = l * f, k = len.findIndex(v => v >= t), a = pts[Math.max(0, k - 1)], b = pts[k < 0 ? pts.length - 1 : k], q = k > 0 ? (t - len[k - 1]) / (len[k] - len[k - 1] || 1) : 0, to = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; return { at: to, done: [...pts.slice(0, Math.max(1, k)), to] }; };
for (const p of D.pages) if (D.climbs[p.id]) { const [a, b] = D.climbs[p.id].map(d => d ? points(d).map(q => [q[0] / 2, q[1] / 2]) : []); p.climb = [...a, ...b.slice(1)]; p.up = [a, b].map(l => l.length > 1 ? trace(l) : null); pass(p.climb, 1); if (p.f) p.done = trace(route(p.climb, p.f).done); }
/* how much of a trail a rectangle covers, in four reads whatever its size. From far away the trails to the small marks are not drawn, and do not count */
const count = (sums, far) => { for (let j = 0; j < rows; j++) for (let i = 0, n = 0; i < cols; i++) { const c = busy[j * cols + i]; n += c === 4 ? far ? 0 : 1 : c; sums[(j + 1) * (cols + 1) + i + 1] = sums[j * (cols + 1) + i + 1] + n; } };
count(afar, true); count(close);
const ups = new Map(D.topics.map(t => [t.id, P(D.trails.filter(r => r.k && r.a === t.id && page.get(r.b).k === 2).map(r => r.d).join(''))]));   // from the start of a topic to the foot of its summits
/* where you are. From a page you open the map on that page; otherwise it marks where you stopped, or where the study starts */
const last = load('last', null), asked = location.hash.slice(1), YOU = new Map(), sign = (p, w) => { if (p && !YOU.has(p)) YOU.set(p, w); };
sign(page.get(asked), 'Sei qui'); sign(page.get(last?.n), 'Riprendi'); if (!YOU.size) { const t = D.topics.find(t => t.road.length < 2).id; sign(D.pages.find(p => p.k < 2 && p.t.includes(t)) || D.pages.find(p => p.t.includes(t)), 'Si parte da qui'); }
const me = [...YOU.keys()][0];
let grade = 0, open = null, hot = null, way = [], hike = null, over = null, here = null, C = {};
const colours = () => { const s = getComputedStyle(root), probe = document.createElement('i'); root.append(probe); for (const [k, v] of Object.entries({ paper: 'surface', hi: 'accent', ink: 'ink' })) { probe.style.color = `var(--mp-${v})`; C[k] = getComputedStyle(probe).color; } probe.remove(); C.font = s.getPropertyValue('--mp-font-title'); };

let W = 0, H = 0, dpr = 1, x = MW / 2, y = MH / 2, s = 1, raf = 0;
/** What the panel does not cover */
const FOOT = 64;   // the scale
const room = () => { if (!open) return [0, 0, W, H - FOOT]; const r = panel.getBoundingClientRect(); return wide.matches ? [0, 0, W - r.width, H] : [0, 0, W, H - r.height]; };
const whole = () => Math.min(W / (MW + 20), (H - FOOT) / (MH + 20)), least = () => Math.min(whole(), .5), MOST = 3.2, NEAR = () => clamp(whole() * 1.22, .86, 1.5);   // from here on, the detail: every line, every trail, the names of the pages
const bound = () => { s = clamp(s, least(), MOST); const [, , r, d] = room(), u = open ? (W - r) / 2 / s : 0, v = open ? (H - d) / 2 / s : 0; x = clamp(x, 40, MW - 40 + u); y = clamp(y, 40, MH - 40 + v); };   // what the panel covers can be brought out
const X = u => (u - x) * s + W / 2, Y = v => (v - y) * s + H / 2;
const ask = () => { raf ||= requestAnimationFrame(draw); };

function draw() {
  raf = 0; near = clamp((s / NEAR() - .84) / .16, 0, 1); ready(); label(); const k = dpr * s / 2, px = 2 / s;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.paper; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(k, 0, 0, k, dpr * (W / 2 - x * s), dpr * (H / 2 - y * s)); ctx.lineJoin = 'round';
  const line = (p, c, w, a = 1, dash = []) => { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w * px; ctx.setLineDash(dash.map(v => v * px)); ctx.stroke(p); }, thick = (a, b, c) => clamp(a * s ** .4, b, c);
  /* the ground, in pale ink: crosses every hundred units, and the lines of the grades. What is small on the screen comes with the zoom */
  { const p = new Path2D(), c = 3.5 * px; for (let i = 50; i < MW; i += 100) for (let j = 50; j < MH; j += 100) { if (Math.abs(X(i) - W / 2) > W / 2 + 9 || Math.abs(Y(j) - H / 2) > H / 2 + 9) continue; p.moveTo(i * 2 - c, j * 2); p.lineTo(i * 2 + c, j * 2); p.moveTo(i * 2, j * 2 - c); p.lineTo(i * 2, j * 2 + c); } line(p, C.ink, 1, .28); }
  const big = (r, i) => clamp((r.r * s - 13) / 5, 0, 1) * (FAR.includes(i) ? 1 : near);
  rings.forEach((l, i) => { for (const r of l) { const a = big(r, i); if (a) line(r.p, i > 3 ? C.hi : C.ink, i === 4 ? 1.3 : .9, a * (i > 3 ? i === 4 ? .5 : .38 : .3)); } });
  if (grade) { const c = grade > 4 ? C.hi : C.ink; ctx.globalAlpha = .16; ctx.fillStyle = c; ctx.fill(band[grade - 1], 'evenodd'); line(band[grade - 1], c, 1.2, .7); }
  /* the grade written on its line, as a height on the lines of any map */
  if (near && !grade) { ctx.font = `600 ${9.5 * px}px ${C.font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (const [g, u, v, a, d] of D.marks) { if (d * s < 9 || Math.abs(X(u) - W / 2) > W / 2 + 20 || Math.abs(Y(v) - H / 2) > H / 2 + 20) continue; if (taken.some(r => u > r[0] && u < r[2] && v > r[1] && v < r[3])) continue; const t = GRADES[g], w = ctx.measureText(t).width / 2 + 2.5 * px; ctx.save(); ctx.translate(u * 2, v * 2); ctx.rotate(a); ctx.globalAlpha = near; ctx.fillStyle = C.paper; ctx.fillRect(-w, -4 * px, w * 2, 8 * px); ctx.globalAlpha = near * .75; ctx.fillStyle = g > 4 ? C.hi : C.ink; ctx.fillText(t, 0, .6 * px); ctx.restore(); } }
  /* as on a printed map, a line stops where a name is written */
  const free = new Path2D(); free.rect(-400, -400, MW * 2 + 800, MH * 2 + 800); for (const l of L) if (l.show) { const [a, b, c, d] = l.room; free.rect(a * 2, b * 2, (c - a) * 2, (d - b) * 2); } ctx.save(); ctx.clip(free, 'evenodd');
  line(border, C.ink, .9, .55, [14, 5, 2, 5]);
  /* a cableway: straight over the ground, on its pylons, from a page to another */
  if (!grade && !hike) for (const [a, b] of D.lifts) { const A = page.get(a), B = page.get(b), l = Math.hypot(B.x - A.x, B.y - A.y), u = (B.x - A.x) / l, v = (B.y - A.y) / l, own = A === hot || B === hot || A.t.includes(open) || B.t.includes(open), p = new Path2D(), n = Math.round(l / 46); p.moveTo(A.x * 2, A.y * 2); p.lineTo(B.x * 2, B.y * 2); line(p, C.ink, own ? 1.3 : .9, own ? 1 : .5); ctx.fillStyle = C.ink; for (let i = 1; i < n; i++) { const t = l * i / n, q = (own ? 2.6 : 2) * px; ctx.save(); ctx.translate((A.x + u * t) * 2, (A.y + v * t) * 2); ctx.rotate(Math.atan2(v, u)); ctx.fillRect(-q, -q, q * 2, q * 2); ctx.restore(); } }
  /* the trails: what the map is about */
  const road = hike ? .22 : 1; line(vie, C.ink, thick(1.7, 1.3, 2.5), road); for (const p of way) line(p, C.ink, thick(3.2, 2.8, 4.6));
  const foot = thick(1.15, 1, 1.7), climb = thick(1.5, 1.3, 2.3); if (!grade) for (const t of hike ? hike.topics : ups.keys()) line(ups.get(t), C.ink, foot, .75, [4, 3.2]); if (!grade && !hike && near) line(sale, C.ink, foot, .75 * near, [4, 3.2]);
  if (!grade) for (const p of D.pages) if (p.up && (!hike || hike.has(p.id))) { p.up.forEach((q, i) => { if (q) line(q, i ? C.hi : C.ink, climb, 1, [5.5, 2.6]); }); if (p.done) line(p.done, C.ink, climb + 1.2); }
  ctx.restore();
  /* the marks keep their size on the screen, and a little room around them */
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.setLineDash([]); ctx.globalAlpha = 1; const z = clamp(.75 + s * .35, .85, 1.3);
  const dot = (u, v, r, c) => { ctx.beginPath(); ctx.arc(u, v, r, 0, 7); ctx.fillStyle = c; ctx.fill(); }, peak = (u, v, r) => { ctx.beginPath(); ctx.moveTo(u, v - 6.5 * r); ctx.lineTo(u + 5.8 * r, v + 4 * r); ctx.lineTo(u - 5.8 * r, v + 4 * r); ctx.closePath(); };
  for (const t of D.topics) if (t.bare || near < 1) { dot(X(t.hub[0]), Y(t.hub[1]), 4.6 * z, C.paper); dot(X(t.hub[0]), Y(t.hub[1]), 2.6 * z, C.ink); }
  for (const p of D.pages) {
    if (!drawn(p)) continue; const u = X(p.x), v = Y(p.y); if (u < -20 || v < -20 || u > W + 20 || v > H + 20) continue; const you = YOU.has(p), lit = you || p === hot, q = lit ? 1 : p.k === 2 ? 1 : near;
    ctx.strokeStyle = lit ? C.hi : C.ink; if (you) { dot(u, v, 14 * z, C.paper); ctx.beginPath(); ctx.arc(u, v, 11.5 * z, 0, 7); ctx.lineWidth = 2; ctx.stroke(); }
    if (p.k === 2) { if (!you) { peak(u, v, 1.7 * z); ctx.fillStyle = C.paper; ctx.fill(); } peak(u, v, z); } else { dot(u, v, 5 * z * q, C.paper); ctx.beginPath(); ctx.arc(u, v, 3.1 * z * q, 0, 7); }
    ctx.fillStyle = lit ? C.hi : p.k === 2 && p.f === 1 ? C.ink : C.paper; ctx.lineWidth = 1.6; ctx.fill(); ctx.stroke();
  }
  if (here) { dot(X(here[0]), Y(here[1]), 7, C.paper); dot(X(here[0]), Y(here[1]), 5, C.hi); }   // the point of the altimetry you are on
}
const FAR = [0, 2, 4, 6];   // from far away, the lines of T, EE, F and AD
let near = 0;
/** The marks that are on the map now. Only what is drawn answers to a press */
const drawn = p => YOU.has(p) || p === hot || (p.k === 2 || near > 0) && !(grade && !p.by?.[grade]) && !(hike && !(p.k === 2 && hike.has(p.id)));

/* ---- the names: real links. Those that fit are shown, the most important first ---- */
/** A phone gives a touch to the nearest link: only the name that is really under the finger counts */
let under = null; const nameAt = e => { const n = e.target.closest('.names a, .names button'), r = n && (n.querySelector('span') || n).getBoundingClientRect(); if (!r || e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom) return null; const m = mark(spot(e), 11); return m && m.e !== n ? null : n; }; const meant = (ev, e) => ev.detail === 0 || under === e;
const icons = {}; for (const dt of panel.querySelectorAll('dt')) icons[dt.textContent] ??= dt.firstElementChild;
const KINDS = ['Teoria', 'Attività', 'Esercizi', 'Domande', 'Facsimile'], L = [], node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
for (const [sub, side] of [['Matematica', -1], ['Fisica', 1]]) { const e = node('span', 'big', sub); names.append(e); L.push({ e, box: e, x: D.top + side * 19, y: 40, big: side }); }
for (const t of D.topics) { const e = node('button', '', t.name); e.type = 'button'; e.onclick = ev => { if (!moved && meant(ev, e)) show(t.id, ev.detail === 0); }; names.append(e); L.push({ e, box: e, t, x: t.at[0], y: t.at[1], low: t.at[2], first: t.at[3] }); }
const href = (p, g) => p.id + '.html' + (g && p.at?.[g] ? '#e' + p.at[g] : YOU.get(p) === 'Riprendi' && last.id ? '#' + last.id : '');
for (const p of [...D.pages].sort((a, b) => (b.k === 2) - (a.k === 2) || b.n - a.n)) {
  const e = node('a'), box = node('span'), c = node('b'); e.href = href(p); e.title = p.title; e.draggable = false; if (YOU.has(p)) box.append(node('em', '', YOU.get(p))); box.append(c, node('i', '', p.name)); const what = p.k === 2 ? p.n ? p.n + ' esercizi' : 'Esercizi' : p.k > 2 ? KINDS[p.k] : ''; if (what) box.append(node('small', '', what));
  if (p.k !== 2 && !YOU.has(p)) e.append(icons[KINDS[p.k]].cloneNode(true)); e.append(box); e.classList.toggle('you', YOU.has(p)); names.append(e); p.e = e; p.c = c; L.push({ e, box, p, x: p.x, y: p.y });
  e.onclick = ev => { if (moved || !meant(ev, e)) ev.preventDefault(); }; e.onpointerenter = ev => { if (ev.pointerType === 'mouse') heat(p); };
}
let far = null, stale = true, set = '', scale = 1, rest = 0, taken = [];
/** A name has no outline: it goes where no trail passes and no other mark stands. The choice depends on the zoom only, so nothing moves while you drag */
function place() {
  const marks = D.pages.filter(drawn).map(p => { const r = (YOU.has(p) ? 13 : 7) / s; return [p.x - r, p.y - r, p.x + r, p.y + r, p]; }), put = taken = [], out = (r, a, b, c, d) => c < r[0] || a > r[2] || d < r[1] || b > r[3];
  const sums = near ? close : afar, at = (i, j) => sums[clamp(j, 0, rows) * (cols + 1) + clamp(i, 0, cols)], trails = (a, b, c, d) => { const i = Math.floor(a / CELL), j = Math.floor(b / CELL), k = Math.floor(c / CELL) + 1, l = Math.floor(d / CELL) + 1; return (at(k, l) - at(i, l) - at(k, j) + at(i, j)) * CELL * s; };
  const want = l => YOU.has(l.p) || l.p && l.p === hot ? 0 : l.t ? 1 : l.p ? 2 : 3;
  for (const l of [...L].sort((a, b) => want(a) - want(b))) {
    const w = l.w / s, h = l.h / s, g = (YOU.has(l.p) ? 17 : 12) / s, need = !want(l);
    l.on = need || (l.big ? !grade && s < 1.2 : l.t ? true : grade ? l.p.by?.[grade] : !far && !hike); if (!l.on) { l.at = null; continue; }
    const spots = l.big ? [[l.big < 0 ? -w : 0, -h]] : l.t ? [0, -.3, .3, -.6, .6].flatMap(k => [[-w / 2 + k * w, -h], [-w / 2 + k * w, l.low - l.y]].map((q, i) => [...q, Math.abs(k) * 90 + (i === l.first ? 0 : 14)])).map(q => [...q.slice(0, 2), q[2] + 70 * D.topics.filter(t => t !== l.t && l.x + q[0] + w > t.box[0] + 12 && l.x + q[0] < t.box[2] - 12 && l.y + q[1] + h > t.box[1] + 12 && l.y + q[1] < t.box[3] - 12).length]) : [[g, -h / 2, 0], [-w - g, -h / 2, 8], [g * .7, -h - 1 / s, 12], [g * .7, 1 / s, 12], [-w / 2, g * .8, 16], [-w / 2, -h - g * .8, 20]];
    let best = null; spots.forEach(([a, b, c = 0], i) => { const u = l.x + a, v = l.y + b, box = [u + 3 / s, v + 3 / s, u + w - 3 / s, v + h - 3 / s]; let k = c + trails(...box) * 1.4 - (l.at === i ? 14 : 0); const over = marks.filter(r => r[4] !== l.p && !out(r, ...box)).length; if (over) k += need ? 2000 * over : 1e6; if (!put.every(r => out(r, ...box))) k += need ? 4000 : 1e6; if (k < 1e6 && (!best || k < best[0])) best = [k, i, a, b, box]; });
    l.on = !!best; if (!best) { l.at = null; continue; } [, l.at, l.dx, l.dy] = best; l.dx *= s; l.dy = l.t && l.at % 2 ? null : l.dy * s; put.push(l.room = best[4]); if (l.p) l.e.dataset.at = 'rluvbt'[l.at];
  }
}
function ready() {
  const f = s < NEAR(); if (f !== far) { far = f; root.classList.toggle('far', f); stale = true; } if (stale) for (const l of L) { l.w = l.box.offsetWidth; l.h = l.box.offsetHeight; }
  /* while you zoom, the names keep their side for a while: they choose again every few steps and when you stop */
  const key = [grade, hot?.id, !!hike, open, !!near].join(), k = Math.abs(Math.log(s / scale)); if (!stale && key === set && k < .06) { if (k > 1e-4) { clearTimeout(rest); rest = setTimeout(() => { stale = true; ask(); }, 90); } return; }
  clearTimeout(rest); place(); set = key; scale = s; stale = false;
}
function label() {
  const g = grades.getBoundingClientRect(), o = root.getBoundingClientRect(), box = [g.left - o.left, g.top - o.top, g.right - o.left];
  for (const l of L) {
    const u = Math.round(X(l.x)), v = Math.round(Y(l.y)), a = u + l.dx, b = l.dy === null ? Math.round(Y(l.low)) : v + l.dy, show = l.on && a + l.w > 0 && a < W && b + l.h > 0 && b < H && !(a < box[2] && a + l.w > box[0] && b + l.h > box[1]);
    l.e.classList.toggle('in', l.show = !!show); if (show || document.activeElement === l.e) l.e.style.transform = l.p ? `translate(${u}px, ${v}px)` : `translate(${Math.round(a)}px, ${Math.round(b)}px)`;
  }
}
/** The topic under the mouse */
const aim = t => { if (t === over) return; for (const l of L) if (l.t) l.e.classList.toggle('over', l.t.id === t); over = t; };
const heat = p => { if (p === hot) return; hot?.e.classList.remove('hot'); hot = p; p?.e.classList.add('hot'); root.classList.toggle('aim', !!p); stale = true; ask(); };

/* ---- moving. A jump is short, so the eye can follow it ---- */
let trip = 0;
function goTo(a, b, c) {
  cancelAnimationFrame(trip); trip = 0; const from = [x, y, s], keep = [x, y, s]; [x, y, s] = [a, b, c]; bound(); const to = [x, y, s];
  if (calm.matches) { ask(); return; } [x, y, s] = keep; const t0 = performance.now();
  const step = t => { const q = clamp((t - t0) / 120, 0, 1), e = 1 - (1 - q) ** 2; s = from[2] * (to[2] / from[2]) ** e; x = from[0] + (to[0] - from[0]) * e; y = from[1] + (to[1] - from[1]) * e; draw(); trip = q < 1 ? requestAnimationFrame(step) : 0; }; trip = requestAnimationFrame(step);
}
const zoomAt = (f, u, v) => { cancelAnimationFrame(trip); const a = (u - W / 2) / s + x, b = (v - H / 2) / s + y; s = clamp(s * f, least(), MOST); x = a - (u - W / 2) / s; y = b - (v - H / 2) / s; bound(); ask(); };
/** A box of the map in the middle of what is free, not closer than needed to read the names */
const frame = (b, c = 1.35) => { const [l, t, r, d] = room(), w = b[2] - b[0] + 130, h = b[3] - b[1] + 90, q = clamp(Math.min((r - l) / w, (d - t) / h), least(), Math.max(c, NEAR() * 1.1)); goTo((b[0] + b[2]) / 2 - ((l + r) / 2 - W / 2) / q, (b[1] + b[3]) / 2 - ((t + d) / 2 - H / 2) / q, q); };

/* ---- a topic: its list, and the way that leads there ---- */
let back = null;
function show(id, focus) {
  over = null;  const t = topic.get(id); if (!t) return; if (!open) back = [x, y, s]; const first = open !== id; open = id;
  for (const q of panel.querySelectorAll('section')) q.classList.toggle('on', q.id === 't-' + id); panel.scrollTop = 0; root.classList.add('open');
  for (const l of L) if (l.t) l.e.classList.toggle('sel', l.t === t);
  if (first) { walkTo(t, false); frame(t.box); history.replaceState(null, '', '#t-' + id); } if (focus) panel.querySelector('section.on h2').focus(); ask();
}
function hide() { if (!open) return; open = null; way = []; hike = here = null; root.classList.remove('open'); for (const l of L) l.e.classList.remove('sel', 'without'); history.replaceState(null, '', location.pathname + location.search); if (back) goTo(...back); back = null; ask(); }
panel.querySelector('.ib').onclick = hide;
panel.addEventListener('click', e => { const a = e.target.closest('.road a'); if (a) { e.preventDefault(); show(a.hash.slice(3), e.detail === 0); } });
panel.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const a = e.target.closest('.kinds a'); heat(a ? page.get(a.getAttribute('href').slice(0, -5)) : null); });

/* ---- its altimetry: the bars of the home, one page after the other, each from its easiest exercise. Point at it and you are on the trail ---- */
let walk = [];
const bars = new Map(); for (const m of panel.querySelectorAll('.kinds [data-n] + .mini')) bars.set(m.previousElementSibling.dataset.n, m.dataset.b.split(' ').map(b => b.split('x').map(Number)));
/** All that comes before a topic, and the topic */
const before = t => t.road.map(id => topic.get(id));
function walkTo(t, all) {
  const sec = panel.querySelector('section.on'), box = sec.querySelector('.alt-bars'), btn = sec.querySelector('.alt .tx'), stages = all ? before(t) : [t]; if (!box) return; btn?.setAttribute('aria-pressed', all);
  const ids = [...new Set(stages.flatMap(q => q.steps))], n = ids.reduce((c, id) => c + page.get(id).n, 0), wide = panel.clientWidth - 48; walk = [];
  const gap = ids.length > 1 ? Math.min(n * 3 / wide, n / ids.length / 4) : 0; let u = 0; const d = ['', ''], full = ['', ''], area = ['', ''];   // black, red: the line of the ground, what is under it, and what is done
  for (const id of ids) { const p = page.get(id), made = Math.round(p.f * p.n); let i = 0, was = 0, side = -1; walk.push([u, p]);
    for (const [v, c] of bars.get(id)) { const r = +(v >= 5), k = Math.min(c, made - i); d[r] += (r === side ? '' : `M${u} ${11.5 - was}`) + `V${11.5 - v}H${u + c}`; area[r] += `M${u} 11.5v${-v}h${c}v${v}z`; if (k > 0) full[r] += `M${u} 11.5v${-v}h${k}v${v}z`; u += c; i += c; was = v; side = r; } u += gap; }
  box.classList.toggle('none', !n); box.innerHTML = n ? `<svg viewBox="0 0 ${u - gap} 11.5" preserveAspectRatio="none" shape-rendering="crispEdges"><path class="ground" d="${area[0]}"/><path class="ground red" d="${area[1]}"/><path class="full" d="${full[0]}"/><path class="full red" d="${full[1]}"/><path class="top" d="${d[0]}"/><path class="top red" d="${d[1]}"/><rect width="0" height="11.5"/></svg>` : ''; walk.end = u - gap;
  walk.rest = all ? stages.length > 1 ? `${stages.length} argomenti, ${n} esercizi` : `${n} esercizi` : n ? `${n} esercizi${ids.length > 1 ? ` in ${ids.length} schede` : ''}` : ''; tell();
  hike = all ? new Set(D.pages.filter(p => p.t.some(q => t.road.includes(q))).map(p => p.id)) : null; if (hike) hike.topics = stages.map(q => q.id);
  way = all ? D.trails.filter(r => !r.k && t.road.includes(r.a) && t.road.includes(r.b)).map(r => P(r.w)) : [];
  for (const l of L) if (l.t) l.e.classList.toggle('without', !!hike && !t.road.includes(l.t.id));
  if (all) { const b = stages.map(q => q.box); frame([0, 1, 2, 3].map(i => Math[i < 2 ? 'min' : 'max'](...b.map(q => q[i])))); } ask();
}
/** Under the bars: what there is, or the exercise you point at */
function tell(k) {
  const says = panel.querySelector('section.on .alt-says > span'), cur = panel.querySelector('section.on .alt-bars rect'); if (!says) return; says.textContent = ''; here = null;
  if (k === undefined) { says.textContent = walk.rest; cur?.setAttribute('width', 0); heat(null); ask(); return; }
  const at = clamp(k, 0, .9999) * walk.end, [u, p] = walk.findLast(w => w[0] <= at), i = Math.min(p.n - 1, Math.floor(at - u)); let c = 0; const v = bars.get(p.id).find(b => (c += b[1]) > i)[0], g = Math.round(v);
  const tag = node('span', 'difficulty-tag diff-' + (GRADES[g] || 'abo').toLowerCase().replace('/', '-'), GRADES[g] || 'ABO'), a = node('a'); a.textContent = p.name; a.href = p.id + '.html' + (p.at?.[g] ? '#e' + p.at[g] : ''); says.append(tag, a);
  cur.setAttribute('x', u + i); cur.setAttribute('width', Math.max(1, walk.end / 176)); heat(p); here = route(p.climb, (i + .5) / p.n).at.map(v => v / 2); ask();
}
{ let held = false; const k = (e, b) => { const r = b.getBoundingClientRect(); return (e.clientX - r.left) / r.width; }, on = e => { const b = e.target.closest?.('.alt-bars:not(.none)'); return b; };
  panel.addEventListener('pointerdown', e => { const b = on(e); if (!b || e.button) return; held = e.pointerType !== 'mouse'; if (held) b.setPointerCapture(e.pointerId); tell(k(e, b)); });
  panel.addEventListener('pointermove', e => { const b = on(e); if (b && (held || e.pointerType === 'mouse')) tell(k(e, b)); });
  panel.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && on(e) && !on(e).contains(e.relatedTarget)) tell(); }); for (const t of ['pointerup', 'pointercancel']) panel.addEventListener(t, () => { held = false; });
  /* a mouse opens the exercise it points at. Under a finger the name that appears is the link */
  panel.addEventListener('click', e => { const b = on(e), t = e.target.closest('.alt .tx'); if (t) walkTo(topic.get(open), t.getAttribute('aria-pressed') !== 'true'); if (t && !hike) { show(open); frame(topic.get(open).box); } if (b && e.pointerType === 'mouse') location.href = panel.querySelector('section.on .alt-says a').href; }); }

/* ---- a grade: the ground between its line and the next, and how many exercises are there. Slide along the scale and the ground follows ---- */
let pinned = 0;
function flood(g) {
  if (g === grade) return; grade = g; root.classList.toggle('graded', !!g); let n = 0, tops = 0;
  for (const p of D.pages) { const c = p.by?.[g] || 0; n += c; tops += c > 0; p.e.classList.toggle('has', !!c); p.c.textContent = g && c ? c : ''; p.e.href = href(p, c && g); }
  for (const l of L) if (l.t) l.e.classList.toggle('without', !!g && !D.pages.some(p => p.by?.[g] && p.t.includes(l.t.id)));
  for (const b of grades.querySelectorAll('button')) { const on = +b.dataset.g === g; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  says.textContent = g ? `${GRADES[g]}: ${n} ${n === 1 ? 'esercizio' : 'esercizi'} su ${tops} ${tops === 1 ? 'vetta' : 'vette'}` : ''; stale = true; ask();
}
const row = grades.querySelector('div'), at = e => { const b = document.elementFromPoint(e.clientX, row.getBoundingClientRect().top + 20)?.closest('.grades button'); return b ? +b.dataset.g : 0; };
let slide = null;
row.addEventListener('pointerdown', e => { slide = { was: pinned, x: e.clientX, far: false }; row.setPointerCapture(e.pointerId); flood(at(e) || grade); });
row.addEventListener('pointermove', e => { if (slide) { if (Math.abs(e.clientX - slide.x) > 6) slide.far = true; flood(at(e) || grade); } else if (e.pointerType === 'mouse') flood(at(e) || grade); });
row.addEventListener('pointerup', () => { if (!slide) return; pinned = !slide.far && grade === slide.was ? 0 : grade; slide = null; flood(pinned); }); row.addEventListener('pointercancel', () => { slide = null; flood(pinned); });
row.addEventListener('pointerleave', () => { if (!slide) flood(pinned); });
row.addEventListener('click', e => { if (e.detail) return; const g = +e.target.dataset.g; pinned = pinned === g ? 0 : g; flood(pinned); });   // from the keyboard

/* ---- a finger, two fingers, a mouse, the keys ---- */
const touch = new Map(); let moved = false, start = null, pinch = null;
const spot = e => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const mark = ([u, v], reach) => { let best = null, d0 = reach; for (const p of D.pages) { if (!drawn(p) || p.k !== 2 && near < .5 && !YOU.has(p) && p !== hot) continue; const d = Math.hypot(X(p.x) - u, Y(p.y) - v); if (d < d0) { d0 = d; best = p; } } return best; };
/* a mountain is what its lowest line holds, not the box around it. A finger may touch the line from outside. A topic with no mountain has its dot */
const hills = rings[0].map(({ p: r }) => [r, D.topics.filter(t => D.pages.some(p => p.climb && p.t.includes(t.id) && ctx.isPointInPath(r, p.x * 2, p.y * 2)))]).filter(h => h[1].length);
const hill = ([u, v], finger) => {
  const a = (u - W / 2) / s + x, b = (v - H / 2) / s + y, off = t => Math.hypot(a - (t.box[0] + t.box[2]) / 2, b - (t.box[1] + t.box[3]) / 2); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.setLineDash([]); ctx.lineWidth = 40 / s;
  for (const [r, of] of hills) if (ctx.isPointInPath(r, a * 2, b * 2) || finger && ctx.isPointInStroke(r, a * 2, b * 2)) return [...of].sort((p, q) => off(p) - off(q))[0] || null;
  return D.topics.find(t => t.bare && Math.hypot(X(t.hub[0]) - u, Y(t.hub[1]) - v) < (finger ? 22 : 10)) || null;
};
const outside = e => e.target.closest('.panel, .grades');
root.addEventListener('pointerdown', e => { under = nameAt(e); if (outside(e) || e.button) return; cancelAnimationFrame(trip); touch.set(e.pointerId, spot(e)); if (touch.size === 1) { moved = false; start = spot(e); } else moved = true; pinch = null; });
root.addEventListener('pointermove', e => {
  if (!touch.has(e.pointerId)) { if (e.pointerType === 'mouse' && !outside(e)) { const n = e.target.closest('.names button'), t = n ? L.find(l => l.e === n).t : hill(spot(e)); aim(t && t.id !== open ? t.id : null); if (!e.target.closest('.names a')) heat(mark(spot(e), 13)); root.classList.toggle('aim', !!hot || !!t && t.id !== open); } return; }
  const p = spot(e), old = touch.get(e.pointerId);
  if (touch.size === 1) { if (!moved && Math.hypot(p[0] - start[0], p[1] - start[1]) < (e.pointerType === 'mouse' ? 4 : 9)) return; if (!moved) { moved = true; root.setPointerCapture(e.pointerId); root.classList.add('drag'); heat(null); } x -= (p[0] - old[0]) / s; y -= (p[1] - old[1]) / s; back &&= [x, y, s]; bound(); ask(); }
  touch.set(e.pointerId, p);
  if (touch.size === 2) { const [a, b] = [...touch.values()], now = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1])]; if (pinch) { x -= (now[0] - pinch[0]) / s; y -= (now[1] - pinch[1]) / s; zoomAt(now[2] / pinch[2], now[0], now[1]); back &&= [x, y, s]; } pinch = now; }
});
const up = e => {
  if (!touch.delete(e.pointerId)) return; pinch = null; root.classList.remove('drag'); if (touch.size || moved || e.type !== 'pointerup' || under) return;
  const p = spot(e), finger = e.pointerType !== 'mouse', m = mark(p, finger ? far ? 14 : 24 : 13);
  /* a finger cannot point: on a mark without its name the first touch says the name, the second opens the page */
  if (m) { if (finger && m !== hot && !m.e.classList.contains('in')) heat(m); else location.href = m.e.href; return; }
  const t = hill(p, finger); if (finger && hot) heat(null); else if (t) show(t.id); else hide();
};
root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up); root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { heat(null); aim(null); } }); panel.addEventListener('pointerenter', () => aim(null));
root.addEventListener('dblclick', e => { if (!outside(e) && !e.target.closest('.names') && !hill(spot(e))) zoomAt(1.8, ...spot(e)); });
root.addEventListener('wheel', e => { if (outside(e)) return; e.preventDefault(); zoomAt(Math.exp(-(e.deltaMode ? e.deltaY * 30 : e.deltaY) * (e.ctrlKey ? .01 : .0018)), ...spot(e)); }, { passive: false });
names.addEventListener('focusin', e => { const l = L.find(l => l.e === e.target); if (l && e.target.matches(':focus-visible')) { const u = X(l.x), v = Y(l.y); if (u < 60 || v < 60 || u > W - 200 || v > H - 120) goTo(l.x, l.y, s); else ask(); } });
document.addEventListener('keydown', e => {
  if (e.target.closest('input') || e.metaKey || e.ctrlKey || e.altKey || doc.classList.contains('menu-open')) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (d && !e.target.closest('.panel')) { e.preventDefault(); x += d[0] * 90 / s; y += d[1] * 90 / s; bound(); ask(); }
  else if (e.key === '+' || e.key === '=') zoomAt(1.3, W / 2, H / 2); else if (e.key === '-') zoomAt(1 / 1.3, W / 2, H / 2); else if (e.key === '0') goTo(MW / 2, MH / 2 + FOOT / 2 / whole(), whole());
  else if (e.key === 'Escape') { if (open) { const t = L.find(l => l.t?.id === open); hide(); t.e.focus({ preventScroll: true }); } else if (pinned) flood(pinned = 0); }
});

function fit() { const r = root.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2.5); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
colours(); fit();
/* where it opens: the whole of it on a desktop. A phone starts near the page you come from, or where the study starts */
s = whole();
if (page.has(asked)) { x = me.x; y = me.y; s = 1.15; } else if (!wide.matches) { const t = topic.get('equazioni'), p = me || { x: t.box[2], y: t.box[1] }; x = p.x; s = Math.max(s, (H - FOOT) / (MH + 20)); y = MH / 2 + FOOT / 2 / s; } else y += FOOT / 2 / s;
bound(); draw(); if (asked.startsWith('t-')) show(asked.slice(2));
new ResizeObserver(() => { const w = W; fit(); if (w !== W) stale = true; bound(); draw(); }).observe(root);
addEventListener('matephis-theme-change', () => { colours(); ask(); }); document.fonts?.ready.then(() => { stale = true; ask(); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h.startsWith('t-')) show(h.slice(2)); });
};
