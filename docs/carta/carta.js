/* The map of the site. The lines are computed when the site is built (docs/carta): here they become paths
   of the page, and the names over them are links. Nothing runs while nothing moves. */
window.MPCarta = D => {
const root = document.querySelector('.carta'), doc = document.documentElement, svg = root.querySelector('.draw'), names = root.querySelector('.names'), panel = root.querySelector('.panel'), grades = root.querySelector('.grades'), says = grades.querySelector('p');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('v5-' + k)) ?? d; } catch { return d; } };
const wide = matchMedia('(min-width: 901px)'), calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const page = new Map(D.pages.map(p => [p.id, p])), topic = new Map(D.topics.map(t => [t.id, t])), GRADES = ['', 'T', 'E', 'EE', 'EE/F', 'F', 'PD', 'AD', 'D', 'TD', 'ED'], [MW, MH] = D.size;

/* ---- the drawing: paths of the page, in steps of half a unit. Moving changes one transform; the lines keep their weight by themselves ---- */
const SVG = (tag, at = {}, into) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); into?.append(e); return e; };
const points = d => { const n = d.match(/-?\d+/g).map(Number), out = [[n[0], n[1]]]; for (let i = 2; i < n.length; i += 2) out.push([out.at(-1)[0] + n[i], out.at(-1)[1] + n[i + 1]]); return out; };
/** The points of a line are few: a curve goes from the middle of a side to the middle of the next */
const trace = (l, closed) => { const n = l.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let p = 'M' + (closed ? mid(l[n - 1], l[0]) : l[0]); for (let i = closed ? 0 : 1; i < n - (closed ? 0 : 1); i++) p += 'Q' + l[i] + ' ' + (closed || i < n - 2 ? mid(l[i], l[(i + 1) % n]) : l[i + 1]); return p + (n === 2 ? 'L' + l[1] : '') + (closed ? 'z' : ''); };
const parts = d => d.match(/M[^M]+/g) || [], P = d => parts(d).map(l => trace(points(l), l.endsWith('z'))).join('');
const grid = SVG('pattern', { id: 'grid', patternUnits: 'userSpaceOnUse' }, SVG('defs', {}, svg)), cross = SVG('path', { class: 'cross' }, grid); SVG('rect', { width: '100%', height: '100%', fill: 'url(#grid)' }, svg);
const world = SVG('g', {}, svg), pins = SVG('g', {}, svg), put = (cls, d, into = world) => SVG('path', { class: cls, d }, into);
/* every contour line with its size: one too small to read on the screen is not drawn. From far away, only the lines of T, EE, F and AD */
const FAR = [0, 2, 4, 6], levels = D.lines.map((l, i) => { const g = SVG('g', { class: 'line' + (i > 3 ? ' hi' : '') + (i === 4 ? ' main' : '') }, world); g.rings = l.map(d => { const q = points(d), side = k => { const v = q.map(a => a[k]); return Math.max(...v) - Math.min(...v); }; return { e: put('', P(d), g), r: Math.min(side(0), side(1)) / 4, q: q.map(a => [a[0] / 2, a[1] / 2]) }; }); g.far = FAR.includes(i); return g; });
const bands = D.bands.map(([a, b], i) => put('band' + (i > 3 ? ' hi' : ''), P(a.map(k => D.lines[i][k]).join('') + b.map(k => D.lines[i + 1][k]).join(''))));   // from the line of a grade to the next: its exercises
put('border', P(D.border)); const cable = D.lifts.map(([a, b]) => { const A = page.get(a), B = page.get(b), n = Math.round(Math.hypot(B.x - A.x, B.y - A.y) / 46), g = SVG('g', { class: 'cable' }, world); put('', `M${A.x * 2} ${A.y * 2}L${B.x * 2} ${B.y * 2}`, g); return { g, A, B, n }; });
/* the trails: what the map is about. Then the climbs: black, then red from the line of F. Dashes to do, one full line where it is done */
const vie = put('via', P(D.trails.filter(t => !t.k).map(t => t.d).join(''))), road = put('via on', ''), sale = put('foot', P(D.trails.filter(t => t.k && page.get(t.b).k !== 2).map(t => t.d).join('')));
const ups = new Map(D.topics.map(t => [t.id, put('foot', P(D.trails.filter(r => r.k && r.a === t.id && page.get(r.b).k === 2).map(r => r.d).join('')))]));   // from the start of a topic to the foot of its summits
for (const p of D.pages) p.f = p.n ? Math.min(1, load('done-' + p.id, []).length / p.n) : 0;
const route = (pts, f) => { let l = 0; const len = pts.map((p, i) => l += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), t = l * f, k = len.findIndex(v => v >= t), a = pts[Math.max(0, k - 1)], b = pts[k < 0 ? pts.length - 1 : k], q = k > 0 ? (t - len[k - 1]) / (len[k] - len[k - 1] || 1) : 0, to = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; return { at: to, done: [...pts.slice(0, Math.max(1, k)), to] }; };
for (const p of D.pages) if (D.climbs[p.id]) { const [a, b] = D.climbs[p.id].map(d => d ? points(d).map(q => [q[0] / 2, q[1] / 2]) : []); p.climb = [...a, ...b.slice(1)]; p.up = SVG('g', { class: 'up' }, world); if (a.length > 1) put('', trace(a), p.up); if (b.length > 1) put('hi', trace(b), p.up); if (p.f) put('done', trace(route(p.climb, p.f).done), p.up); }
/* where you are. From a page you open the map on that page; otherwise it marks where you stopped, or where the study starts */
const last = load('last', null), hash = location.hash.slice(1), asked = page.has(hash) ? hash : history.state?.from, YOU = new Map(), sign = (p, w) => { if (p && !YOU.has(p)) YOU.set(p, w); };
sign(page.get(asked), 'Sei qui'); sign(page.get(last?.n), 'Riprendi'); if (!YOU.size) { const t = D.topics.find(t => t.road.length < 2).id; sign(D.pages.find(p => p.k < 2 && p.t.includes(t)) || D.pages.find(p => p.t.includes(t)), 'Si parte da qui'); }
const me = [...YOU.keys()][0], keep = h => history.replaceState(asked ? { from: asked } : null, '', h || location.pathname + location.search);
/* what keeps its size on the screen: the marks, the pylons, the point of the altimetry you are on */
const pin = (x, y, e, size = true) => { const q = { x, y, e, size }; all.push(q); return q; }, all = [], PEAK = 'M0-6.5L5.8 4H-5.8Z', dot = (r, cls) => SVG('circle', { r, class: cls }, pins);
for (const c of cable) { const a = Math.atan2(c.B.y - c.A.y, c.B.x - c.A.x) * 180 / Math.PI; for (let i = 1; i < c.n; i++) { const g = SVG('g', {}, pins); SVG('rect', { x: -2, y: -2, width: 4, height: 4, transform: `rotate(${a})`, class: 'pylon' }, g); (c.pins ??= []).push(g); pin(c.A.x + (c.B.x - c.A.x) * i / c.n, c.A.y + (c.B.y - c.A.y) * i / c.n, g, false); } }
for (const t of D.topics) { t.dot = dot(2.8, 'hub'); pin(...t.hub, t.dot); }
for (const p of [...D.pages].sort((a, b) => YOU.has(a) - YOU.has(b) || (a.k === 2) - (b.k === 2))) { const g = p.g = SVG('g', { class: 'mark' + (p.k === 2 ? ' peak' : '') + (YOU.has(p) ? ' me' : '') + (p.k === 2 && p.f === 1 ? ' whole' : '') }, pins); if (YOU.has(p)) SVG('circle', { r: 11.5, class: 'ring' }, g); if (p.k === 2) put('', PEAK, g); else SVG('circle', { r: 3.3 }, g); pin(p.x, p.y, g); }
const walker = pin(0, 0, dot(5, 'here'), false);

let grade = 0, open = null, hot = null, hike = null, over = null, here = null;
let W = 0, H = 0, dpr = 1, x = MW / 2, y = MH / 2, s = 1, raf = 0, near = 0;
/** What the panel does not cover */
const FOOT = 54, LOW = 26;   // the scale, at the bottom of the frame, and the names under the last mountains
const room = () => { if (!open) return [0, 0, W, H - FOOT]; const r = panel.getBoundingClientRect(); return wide.matches ? [0, 0, W - r.width, H] : [0, 0, W, H - r.height]; };
const whole = () => Math.min((W - (wide.matches ? 90 : 0)) / (MW + 20), (H - FOOT - LOW) / (MH + 20)), opening = () => wide.matches ? whole() : Math.max(whole(), (H - FOOT - LOW) / (MH + 20)), least = () => Math.min(whole(), .5), MOST = 3.2, NEAR = () => clamp(whole() * 1.22, .86, 1.5);   // from here on, the detail: every line, every trail, the names of the pages
const bound = () => { s = clamp(s, least(), MOST); const [, , r, d] = room(), u = open ? (W - r) / 2 / s : 0, v = open ? (H - d) / 2 / s : 0; x = clamp(x, 40, MW - 40 + u); y = clamp(y, 40, MH - 40 + v); };   // what the panel covers can be brought out
const X = u => (u - x) * s + W / 2, Y = v => (v - y) * s + H / 2;
const ask = () => { raf ||= requestAnimationFrame(draw); };

const show1 = (e, on) => { if (e.on1 !== on) { e.on1 = on; e.style.display = on ? '' : 'none'; } };
let was = 0, state = '';
function draw() {
  raf = 0; near = clamp((s / NEAR() - .84) / .16, 0, 1);
  world.setAttribute('transform', `translate(${W / 2 - x * s} ${H / 2 - y * s}) scale(${s / 2})`);
  const step = 200 * s, z = clamp(.75 + s * .35, .85, 1.3); for (const [k, v] of Object.entries({ width: step, height: step, patternTransform: `translate(${X(0)} ${Y(0)})` })) grid.setAttribute(k, v);
  if (s !== was) {   // what changes with the zoom only
    was = s; const thick = (a, b, c) => clamp(a * s ** .4, b, c), m = step / 2; cross.setAttribute('d', `M${m - 3.5} ${m}h7M${m} ${m - 3.5}v7`);
    svg.style.setProperty('--via', thick(1.7, 1.3, 2.5) + 'px'); svg.style.setProperty('--foot', thick(1.15, 1, 1.7) + 'px'); svg.style.setProperty('--up', thick(1.5, 1.3, 2.3) + 'px'); svg.style.setProperty('--near', near);
    for (const g of levels) { g.style.opacity = g.far ? '' : near; show1(g, g.far || near > 0); for (const r of g.rings) show1(r.e, r.r * s > 15); }
  }
  const now = [near > 0, near === 1, grade, hot?.id, open, hike && open].join();
  if (now !== state) {   // what is there, and what is not
    state = now; for (const p of D.pages) { show1(p.g, drawn(p)); p.g.classList.toggle('hot', p === hot); if (p.up) show1(p.up, !grade && (!hike || hike.has(p.id))); }
    for (const t of D.topics) { show1(t.dot, (!!t.bare || near < 1) && (!hike || hike.topics.includes(t.id))); show1(ups.get(t.id), !grade && (!hike || hike.topics.includes(t.id))); } show1(sale, !grade && !hike && near > 0);
    for (const c of cable) { const on = !grade && !hike; show1(c.g, on); const own = c.A === hot || c.B === hot || c.A.t.includes(open) || c.B.t.includes(open); c.g.classList.toggle('on', own); for (const q of c.pins) { show1(q, on); q.classList.toggle('on', own); } }
    bands.forEach((b, i) => show1(b, grade === i + 1));
  }
  show1(walker.e, !!here); if (here) [walker.x, walker.y] = here;
  for (const q of all) if (q.e.on1 !== false) q.e.setAttribute('transform', `translate(${X(q.x)} ${Y(q.y)})` + (q.size ? ` scale(${z})` : ''));
  label();
}
/** The marks that are on the map now. Only what is drawn answers to a press */
const drawn = p => YOU.has(p) || p === hot || (p.k === 2 || near > 0) && !(grade && !p.by?.[grade]) && !(hike && !(p.k === 2 && hike.has(p.id)));

/* ---- the names: real links. Each has one place and keeps it: zooming in only brings more of them ---- */
/** A phone gives a touch to the nearest link: only the name that is really under the finger counts */
let under = null; const nameAt = e => { const n = e.target.closest('.names a, .names button'), r = n && (n.querySelector('span') || n).getBoundingClientRect(); if (!r || e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom) return null; const m = mark(spot(e), 11); return m && m.e !== n ? null : n; }; const meant = (ev, e) => ev.detail === 0 || under === e;
const KINDS = ['Teoria', 'Attività', 'Esercizi', 'Domande', 'Facsimile'], L = [], node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
for (const [sub, side] of [['Matematica', -1], ['Fisica', 1]]) { const e = node('span', 'big', sub); names.append(e); L.push({ e, box: e, x: D.top + side * 19, y: 40, big: side }); }
for (const t of D.topics) { const e = node('button', '', t.name); e.type = 'button'; e.onclick = ev => { if (!moved && meant(ev, e)) show(t.id, ev.detail === 0); }; names.append(e); L.push({ e, box: e, t, x: t.at[0], y: t.at[1], low: t.at[2], first: t.at[3] }); }
const href = (p, g) => p.id + '.html' + (g && p.at?.[g] ? '#e' + p.at[g] : YOU.get(p) === 'Riprendi' && last.id ? '#' + last.id : '');
/** Under the name: how many exercises, of the grade you chose if you chose one, or what the page is. Where you are it is not needed */
const sub = (p, g) => p.k === 2 ? g ? `${p.by?.[g] || 0} ${p.by?.[g] === 1 ? 'esercizio' : 'esercizi'}` : YOU.has(p) ? '' : p.n ? p.n + ' esercizi' : 'Esercizi' : YOU.has(p) ? '' : KINDS[p.k];
for (const p of [...D.pages].sort((a, b) => YOU.has(b) - YOU.has(a) || (b.k === 2) - (a.k === 2) || b.n - a.n)) {
  const e = node('a'), box = node('span'); e.href = href(p); e.title = p.title; e.draggable = false; if (YOU.has(p)) box.append(node('em', '', YOU.get(p))); p.c = node('b'); p.sub = node('small', '', sub(p)); box.append(node('i', '', p.name), p.sub, p.c);
  e.append(box); e.classList.toggle('you', YOU.has(p)); names.append(e); p.e = e; L.push({ e, box, p, x: p.x, y: p.y });
  e.onclick = ev => { if (moved || !meant(ev, e)) ev.preventDefault(); }; e.onpointerenter = ev => { if (ev.pointerType === 'mouse') heat(p); };
}
/* where the trails pass, in cells of four units, summed so that a rectangle of any size costs four reads */
const CELL = 4, cols = Math.ceil(MW / CELL) + 1, rows = Math.ceil(MH / CELL) + 1;
const ink = list => { const on = new Uint8Array(cols * rows), sums = new Uint32Array((cols + 1) * (rows + 1)); for (const l of list) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4) || 1; for (let k = 0; k <= n; k++) { const u = (a[0] + (b[0] - a[0]) * k / n) / 2 / CELL | 0, v = (a[1] + (b[1] - a[1]) * k / n) / 2 / CELL | 0; if (u >= 0 && v >= 0 && u < cols && v < rows) on[v * cols + u] = 1; } }
  for (let j = 0; j < rows; j++) for (let i = 0, n = 0; i < cols; i++) { n += on[j * cols + i]; sums[(j + 1) * (cols + 1) + i + 1] = sums[j * (cols + 1) + i + 1] + n; } const at = (i, j) => sums[clamp(j, 0, rows) * (cols + 1) + clamp(i, 0, cols)];
  return ([a, b, c, d]) => { const i = Math.floor(a / CELL), j = Math.floor(b / CELL), k = Math.floor(c / CELL) + 1, l = Math.floor(d / CELL) + 1; return at(k, l) - at(i, l) - at(k, j) + at(i, j); }; };
const lines = q => q.flatMap(t => parts(t.d).map(points)), isUp = t => t.k && page.get(t.b).k === 2, full = ink([...lines(D.trails.filter(t => !t.k)), ...D.lifts.map(l => l.slice(0, 2).map(id => [page.get(id).x * 2, page.get(id).y * 2]))]), dashed = ink([...lines(D.trails.filter(isUp)), ...D.pages.flatMap(p => p.climb ? [p.climb] : [])]), small = ink(lines(D.trails.filter(t => t.k && !isUp(t)))), dashdot = ink([points(D.border)]), slopes = ink([0, 4].flatMap(i => levels[i].rings.map(r => r.q.map(a => [a[0] * 2, a[1] * 2]))));
/** One place for each name, good at every zoom from `from` on. The topics first, then where you are, then the longest sheets. The zoom it opens at counts the most */
function settle() {
  const all = opening(), ZOOM = [all]; for (let k = MOST; k > .22; k /= 1.1) ZOOM.push(k); ZOOM.sort((a, b) => b - a);
  for (const l of L) { if (l.p) l.e.classList.remove('tally'); l.w = l.box.offsetWidth; l.h = l.box.offsetHeight; l.at = null; }
  const hit = (a, b) => a[2] > b[0] && a[0] < b[2] && a[3] > b[1] && a[1] < b[3], done = [], detail = .86;
  const boxAt = (l, q, k) => { const u = l.x + q[0] / k, v = (q[2] ? l.low : l.y) + q[1] / k; const e = l.t ? 4 : 3; return [u + 2 / k, v + e / k, u + (l.w - 2) / k, v + (l.h - e) / k]; };
  const marks = D.pages.map(p => [p.x, p.y, YOU.has(p) ? 14 : p.k === 2 ? 8 : 5, p]), onMark = (l, b, k) => marks.some(([u, v, r, p]) => p !== l.p && (p.k === 2 || YOU.has(p) || k > detail) && hit(b, [u - r / k, v - r / k, u + r / k, v + r / k]));
  const want = l => l.big ? 0 : l.p && YOU.has(l.p) ? 1 : l.t ? 2 : 3;
  for (const l of [...L].sort((a, b) => want(a) - want(b))) {
    const { w, h } = l, g = YOU.has(l.p) ? 17 : 11, must = want(l) < 3;
    const spots = l.big ? [[l.big < 0 ? -w : 0, -h]] : l.t ? [0, -.1, .1, -.2, .2, -.3, .3, -.4, .4, -.5, .5].flatMap(k => [0, 8, 16].flatMap(d => [[-w / 2 + k * w, -h - d, 0, Math.abs(k) * 200 + d * 2 + (l.first ? 12 : 0)], [-w / 2 + k * w, d, 1, Math.abs(k) * 200 + d * 2 + (l.first ? 0 : 12)]]))
      : [0, 8].flatMap(o => [[g + o, -h / 2], [-w - g - o, -h / 2], [-w / 2, g + o], [-w / 2, -h - g - o], [g * .7, -h - 1 - o], [g * .7, 1 + o], [-w - g * .7, -h - 1 - o], [-w - g * .7, 1 + o]].map((q, i) => [...q, 0, i + o * 2, o]));
    /* a page shows from the first zoom where its place is free; a topic shows always, unless from very far away it would cover another name */
    const free = (q, k) => !done.some(o => o.from <= k && hit(boxAt(l, q, k), boxAt(o, o.q, k))), first = q => { let from = Infinity; for (const k of ZOOM) if (free(q, k)) from = k; else break; return from; };
    const spends = (b, k) => full(b) * 3 + dashed(b) * 2 + (k > detail ? small(b) * 2 : 0) + (l.p ? 0 : dashdot(b) + slopes(b) * 3);
    let best = null; for (const q of spots) {
      let from = Infinity, cost = q[3] || 0;
      if (must) { for (const k of ZOOM) if (k > .5 || k === all) { const b = boxAt(l, q, k); cost += spends(b, k) * (k === all ? 8 : k < 1.2 ? 2 : 1) + (onMark(l, b, k) ? 400 : 0) + (free(q, k) ? 0 : 9e3); } from = l.t ? Math.min(Math.max(.5, all), first(q)) : 0; }
      else { for (const k of ZOOM) { const b = boxAt(l, q, k); if (k < detail || spends(b, k) || onMark(l, b, k) || !free(q, k)) break; from = k; } cost += from * 100; }
      if (from < Infinity && (!best || cost < best[0])) best = [cost, q, from]; }
    /* between many trails no place is free: the least busy one, from near */
    if (!best) for (const q of spots) { const b = boxAt(l, q, 2); if (free(q, MOST) && free(q, 2) && !onMark(l, b, 2)) { const cost = spends(b, 2) + full(b) * 20 + q[3]; if (!best || cost < best[0]) best = [cost, q, 2]; } }
    l.q = best ? best[1] : spots[0]; l.from = best ? best[2] : Infinity; l.at = spots.indexOf(l.q); if (best) done.push(l); if (l.p) { l.e.dataset.at = 'rlbtuvwx'[l.at % 8]; l.e.style.setProperty('--o', l.q[4] + 'px'); }
  }
}
let far = null;
function label() {
  const f = s < NEAR(); if (f !== far) { far = f; root.classList.toggle('far', f); } const box = l => { const u = X(l.x) + l.q[0], v = Y(l.q[2] ? l.low : l.y) + l.q[1]; return [u, v, u + l.w, v + l.h]; }, px = v => Math.round(v * dpr) / dpr;
  const H0 = open && !wide.matches ? H : H - FOOT, h = hot && L.find(l => l.p === hot), top = h && box(h);
  for (const l of L) {
    const b = box(l), count = !!grade && !!l.p?.by?.[grade]; let on = l.big ? !grade && s < 1.2 : l.t ? s >= l.from || l.t.id === open : l.p === hot || YOU.has(l.p) || !hike && (!grade || count) && !f && s >= l.from, num = false;
    if (!on && count && !hike) on = num = true; if (on && h && l !== h && b[0] < top[2] && b[2] > top[0] && b[1] < top[3] && b[3] > top[1]) on = false;   // the name you point at, over the others
    if (l.p && l.num !== num) { l.num = num; l.e.classList.toggle('tally', num); }
    l.show = on && b[2] > 0 && b[0] < W && b[3] > 0 && b[1] < H0; l.e.classList.toggle('in', l.show);
    if (l.show || document.activeElement === l.e) l.e.style.transform = l.p ? `translate(${px(X(l.x))}px, ${px(Y(l.y))}px)` : `translate(${px(b[0])}px, ${px(b[1])}px)`;
  }
}
/** The topic under the mouse */
const aim = t => { if (t === over) return; for (const l of L) if (l.t) l.e.classList.toggle('aimed', l.t.id === t); over = t; };
const heat = p => { if (p === hot) return; hot?.e.classList.remove('hot'); hot = p; p?.e.classList.add('hot'); root.classList.toggle('aim', !!p); ask(); };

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
  if (first) { walkTo(t, false); frame(t.box); keep('#t-' + id); } if (focus) panel.querySelector('section.on h2').focus(); ask();
}
function hide() { if (!open) return; open = null; hike = here = null; root.classList.remove('open', 'hike'); road.setAttribute('d', ''); for (const l of L) l.e.classList.remove('sel', 'without'); keep(); if (back) goTo(...back); back = null; ask(); }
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
  root.classList.toggle('hike', all); road.setAttribute('d', all ? D.trails.filter(r => !r.k && t.road.includes(r.a) && t.road.includes(r.b)).map(r => P(r.w)).join('') : '');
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
  for (const p of D.pages) { const c = p.by?.[g] || 0; n += c; tops += c > 0; p.e.classList.toggle('has', !!c); p.c.textContent = g && c ? c : ''; p.sub.textContent = sub(p, c && g); p.e.href = href(p, c && g); }
  for (const l of L) if (l.t) l.e.classList.toggle('without', !!g && !D.pages.some(p => p.by?.[g] && p.t.includes(l.t.id)));
  for (const b of grades.querySelectorAll('button')) { const on = +b.dataset.g === g; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  says.textContent = g ? `${GRADES[g]}: ${n} ${n === 1 ? 'esercizio' : 'esercizi'} su ${tops} ${tops === 1 ? 'vetta' : 'vette'}` : ''; ask();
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
const spot = e => { const r = root.getBoundingClientRect(); return [e.clientX - r.left - root.clientLeft, e.clientY - r.top - root.clientTop]; };
const mark = ([u, v], reach) => { let best = null, d0 = reach; for (const p of D.pages) { if (!drawn(p) || p.k !== 2 && near < .5 && !YOU.has(p) && p !== hot) continue; const d = Math.hypot(X(p.x) - u, Y(p.y) - v); if (d < d0) { d0 = d; best = p; } } return best; };
/* a mountain is what its lowest line holds, not the box around it. A finger may touch the line from outside. A topic with no mountain has its dot */
/** Inside a closed line, or not farther than `near` from it */
const within = (q, a, b, reach) => { let k = false, d = Infinity; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [u, v] = q[i], [w, z] = q[j]; if (v > b !== z > b && a < (w - u) * (b - v) / (z - v) + u) k = !k; const m = w - u, n = z - v, t = clamp(((a - u) * m + (b - v) * n) / (m * m + n * n || 1), 0, 1); d = Math.min(d, Math.hypot(a - u - m * t, b - v - n * t)); } return k || d < reach; };
const hills = levels[0].rings.map(({ q }) => [q, D.topics.filter(t => D.pages.some(p => p.climb && p.t.includes(t.id) && within(q, p.x, p.y, 0)))]).filter(h => h[1].length);
const hill = ([u, v], finger) => {
  const a = (u - W / 2) / s + x, b = (v - H / 2) / s + y, off = t => Math.hypot(a - (t.box[0] + t.box[2]) / 2, b - (t.box[1] + t.box[3]) / 2);
  for (const [q, of] of hills) if (within(q, a, b, finger ? 20 / s : 0)) return [...of].sort((p, q) => off(p) - off(q))[0] || null;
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
root.addEventListener('dblclick', e => { if (!outside(e) && !e.target.closest('.names') && !mark(spot(e), 24) && !hill(spot(e))) zoomAt(1.8, ...spot(e)); });
root.addEventListener('wheel', e => { if (outside(e)) return; e.preventDefault(); zoomAt(Math.exp(-(e.deltaMode ? e.deltaY * 30 : e.deltaY) * (e.ctrlKey ? .01 : .0018)), ...spot(e)); }, { passive: false });
names.addEventListener('focusin', e => { const l = L.find(l => l.e === e.target); if (l && e.target.matches(':focus-visible')) { const u = X(l.x), v = Y(l.y); if (u < 60 || v < 60 || u > W - 200 || v > H - 120) goTo(l.x, l.y, s); else ask(); } });
document.addEventListener('keydown', e => {
  if (e.target.closest('input') || e.metaKey || e.ctrlKey || e.altKey || doc.classList.contains('menu-open')) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (d && !e.target.closest('.panel')) { e.preventDefault(); x += d[0] * 90 / s; y += d[1] * 90 / s; bound(); ask(); }
  else if (e.key === '+' || e.key === '=') zoomAt(1.3, W / 2, H / 2); else if (e.key === '-') zoomAt(1 / 1.3, W / 2, H / 2); else if (e.key === '0') goTo(MW / 2, MH / 2 + (FOOT + LOW) / 2 / whole(), whole());
  else if (e.key === 'Escape') { if (open) { const t = L.find(l => l.t?.id === open); hide(); t.e.focus({ preventScroll: true }); } else if (pinned) flood(pinned = 0); }
});

function fit() { W = root.clientWidth; H = root.clientHeight; dpr = devicePixelRatio || 1; was = 0; }
fit(); settle();
/* where it opens: the whole of it on a desktop. A phone starts near the page you come from, or where the study starts */
s = whole();
if (page.has(asked)) { x = me.x; y = me.y; s = 1.15; } else if (!wide.matches) { const t = topic.get('equazioni'), p = me || { x: t.box[2], y: t.box[1] }; x = p.x; s = opening(); y = MH / 2 + (FOOT + LOW) / 2 / s; } else y += (FOOT + LOW) / 2 / s;
bound(); draw(); if (hash.startsWith('t-')) show(hash.slice(2));
new ResizeObserver(() => { fit(); bound(); draw(); }).observe(root); document.fonts?.ready.then(() => { settle(); ask(); });
/* the way back to the page you come from */
if (asked) { const b = document.querySelector('#b-close'), to = page.get(asked); b.hidden = false; b.href = asked + '.html'; b.title = 'Torna a «' + to.title + '»'; b.setAttribute('aria-label', 'Chiudi la carta. ' + b.title);
  b.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey || !document.referrer.split('#')[0].endsWith('/' + asked + '.html')) return; e.preventDefault(); history.back(); setTimeout(() => { location.href = b.href; }, 400); }; }   // back, where you were reading
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h.startsWith('t-')) show(h.slice(2)); });
};
