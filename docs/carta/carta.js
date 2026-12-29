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
const P = d => { const p = new Path2D(); for (const l of d.match(/M[^M]+/g) || []) trace(points(l), l.endsWith('z'), p); return p; }, border = P(D.border), lines = D.lines.map(l => P(l.join(''))), rings = D.lines.map(l => l.map(d => P(d)));
const band = D.bands.map(([a, b], i) => P(a.map(k => D.lines[i][k]).join('') + b.map(k => D.lines[i + 1][k]).join('')));                      // from the line of a grade to the next: its exercises
const vie = P(D.trails.filter(t => !t.k).map(t => t.d).join('')), sale = P(D.trails.filter(t => t.k).map(t => t.d).join(''));
for (const p of D.pages) p.f = p.n ? Math.min(1, load('done-' + p.id, []).length / p.n) : 0;
/* the climb to a summit: black, then red from the line of F. Dashes to do, one full line where it is done */
const route = (pts, f) => { let l = 0; const len = pts.map((p, i) => l += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), t = l * f, k = len.findIndex(v => v >= t), a = pts[Math.max(0, k - 1)], b = pts[k < 0 ? pts.length - 1 : k], q = k > 0 ? (t - len[k - 1]) / (len[k] - len[k - 1] || 1) : 0, to = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; return { at: to, done: [...pts.slice(0, Math.max(1, k)), to] }; };
for (const p of D.pages) if (D.climbs[p.id]) { const [a, b] = D.climbs[p.id].map(d => d ? points(d).map(q => [q[0] / 2, q[1] / 2]) : []); p.climb = [...a, ...b.slice(1)]; p.up = [a, b].map(l => l.length > 1 ? trace(l) : null); if (p.f) p.done = trace(route(p.climb, p.f).done); }
const ups = new Map(D.topics.map(t => [t.id, P(D.trails.filter(r => r.k && r.a === t.id && page.get(r.b).climb).map(r => r.d).join(''))]));   // from the start of a topic to the foot of its summits
const last = load('last', null)?.n;
let me = page.get(location.hash.slice(1)) || page.get(last), grade = 0, open = null, hot = null, way = [], hike = null, over = null, here = null, C = {};
const colours = () => { const s = getComputedStyle(root), probe = document.createElement('i'); root.append(probe); for (const [k, v] of Object.entries({ paper: 'surface', hi: 'accent', ink: 'ink', tint: 'accent-tint' })) { probe.style.color = `var(--mp-${v})`; C[k] = getComputedStyle(probe).color; } probe.remove(); C.fine = doc.dataset.theme === 'dark' ? .62 : 1; };   // a light line on a dark page looks thicker than it is

let W = 0, H = 0, dpr = 1, x = MW / 2, y = MH / 2, s = 1, raf = 0;
/** What the panel does not cover */
const FOOT = 64;   // the scale
const room = () => { if (!open) return [0, 0, W, H - FOOT]; const r = panel.getBoundingClientRect(); return wide.matches ? [0, 0, W - r.width, H] : [0, 0, W, H - r.height]; };
const whole = () => Math.min(W / (MW + 20), (H - FOOT) / (MH + 20)), least = () => Math.min(whole(), .5), MOST = 3.2, NEAR = () => clamp(whole() * 1.22, .86, 1.5);   // from here on, the detail: every line, every trail, the names of the pages
const bound = () => { s = clamp(s, least(), MOST); const [, , r, d] = room(), u = open ? (W - r) / 2 / s : 0, v = open ? (H - d) / 2 / s : 0; x = clamp(x, 40, MW - 40 + u); y = clamp(y, 40, MH - 40 + v); };   // what the panel covers can be brought out
const X = u => (u - x) * s + W / 2, Y = v => (v - y) * s + H / 2;
const ask = () => { raf ||= requestAnimationFrame(draw); };

function draw() {
  raf = 0; const k = dpr * s / 2, px = 2 / s; near = hike ? +(s >= NEAR()) : clamp((s / NEAR() - .84) / .16, 0, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.paper; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(k, 0, 0, k, dpr * (W / 2 - x * s), dpr * (H / 2 - y * s)); ctx.lineJoin = 'round';
  const line = (p, c, w, dash = []) => { ctx.strokeStyle = c; ctx.lineWidth = w * px; ctx.setLineDash(dash.map(v => v * px)); ctx.stroke(p); };
  const on = p => near || hike?.has(p.id) || p.t.includes(over), few = grade || hike;   // it comes with the zoom, not with time. No paler tone: what matters less is a thinner line, or none
  line(border, C.ink, .7 * C.fine, [14, 5, 2, 5]);
  if (grade) { ctx.fillStyle = C.tint; ctx.fill(band[grade - 1], 'evenodd'); }
  /* seen from far away a mountain has four lines */
  lines.forEach((p, i) => { const a = FAR.includes(i) ? 1 : C.fine < 1 && i % 2 ? 0 : near, c = i > 3 ? C.hi : C.ink, w = (i === 4 ? 1.4 : .7) * a * C.fine; if (!few) { if (w) line(p, c, w); } else if (!i) line(p, c, .7 * C.fine); else if (hike && w) for (const q of hike.rings[i]) line(q, c, w); });
  if (grade) line(band[grade - 1], grade > 4 ? C.hi : C.ink, 1.6);
  line(vie, C.ink, clamp(1.6 * s ** .4, 1.1, 2.4) * (hike ? .5 : 1) * (C.fine + 1) / 2); for (const p of way) line(p, C.ink, clamp(3.4 * s ** .4, 3, 5));   // the approach
  const foot = clamp(1.1 * s ** .4, .8, 1.7) * C.fine; if (near && !few) line(sale, C.ink, foot * near, [4, 3.2]); for (const t of hike ? hike.topics : over && !near ? [over] : []) line(ups.get(t), C.ink, foot, [4, 3.2]);
  { const w = clamp(1.7 * s ** .4, 1.4, 2.4) * (C.fine + 1) / 2; for (const p of D.pages) if (p.up && on(p)) { const a = hike ? +hike.has(p.id) : p.t.includes(over) ? 1 : grade ? 0 : near; if (!a) continue; p.up.forEach((q, i) => { if (q) line(q, i ? C.hi : C.ink, w * a, [6, 2.6]); }); if (p.done) line(p.done, C.ink, (w + 1.2) * a); } }
  /* two pages of different topics that quote each other: a lift, straight over the ground. Always there as a thin line; its ticks come when you point at one of its ends */
  { const mine = p => p === hot || p.t.includes(open) || p.t.includes(over); for (const [a, b] of D.lifts) { const A = page.get(a), B = page.get(b); const full = mine(A) || mine(B); if (!full && few) continue; const l = Math.hypot(B.x - A.x, B.y - A.y), u = (B.x - A.x) / l, v = (B.y - A.y) / l, p = new Path2D(); p.moveTo(A.x * 2, A.y * 2); p.lineTo(B.x * 2, B.y * 2); const n = full ? Math.floor(l * s / 26) : 0; for (let i = 1; i < n; i++) { const t = i / n, cx = (A.x + (B.x - A.x) * t) * 2, cy = (A.y + (B.y - A.y) * t) * 2; p.moveTo(cx - v * 3 * px, cy + u * 3 * px); p.lineTo(cx + v * 3 * px, cy - u * 3 * px); } line(p, C.ink, (full ? 1 : .6) * C.fine); } }
  /* the marks keep their size on the screen */
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.setLineDash([]); const z = clamp(.75 + s * .35, .8, 1.35);
  for (const t of D.topics) if (t.bare || near < 1) { if (hike && !hike.topics.includes(t.id)) continue; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(t.hub[0]), Y(t.hub[1]), 2.6 * z, 0, 7); ctx.fill(); }
  for (const p of D.pages) {
    if (!drawn(p)) continue; const u = X(p.x), v = Y(p.y); if (u < -20 || v < -20 || u > W + 20 || v > H + 20) continue;
    ctx.beginPath(); if (p.k === 2) { ctx.moveTo(u, v - 6.5 * z); ctx.lineTo(u + 5.8 * z, v + 4 * z); ctx.lineTo(u - 5.8 * z, v + 4 * z); ctx.closePath(); } else ctx.arc(u, v, 3.1 * z * (p === me || p === hot ? 1 : near), 0, 7);
    ctx.fillStyle = p === me || p === hot ? C.hi : p.k === 2 && p.f < 1 ? C.paper : p.k === 2 ? C.ink : C.paper; ctx.strokeStyle = p === me || p === hot ? C.hi : C.ink; ctx.lineWidth = 1.5; ctx.fill(); ctx.stroke();
    if (p === me) { ctx.beginPath(); ctx.arc(u, v, 12 * z, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = C.hi; ctx.stroke(); }
  }
  if (here) { ctx.beginPath(); ctx.arc(X(here[0]), Y(here[1]), 5, 0, 7); ctx.fillStyle = C.hi; ctx.strokeStyle = C.paper; ctx.lineWidth = 2; ctx.fill(); ctx.stroke(); }   // the point of the altimetry you are on
  label();
}
const FAR = [0, 2, 4, 6];   // the lines of T, EE, F and AD. On a dark page every other line is enough from close too
let near = 0;
/** The marks that are on the map now. Only what is drawn answers to a press */
const drawn = p => p === me || p === hot || (p.climb || near > 0) && !(grade && !p.by?.[grade]) && !(hike && !hike.has(p.id));

/* ---- the names: real links. Those that fit are shown, the most important first ---- */
/** A phone gives a touch to the nearest link: only the name that is really under the finger counts */
let under = null; const nameAt = e => { const n = e.target.closest('.names a, .names button'), r = n?.getBoundingClientRect(); if (!r || e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom) return null; const m = mark(spot(e), 11); return m && m.e !== n ? null : n; }; const meant = (ev, e) => ev.detail === 0 || under === e;
const icons = {}; for (const dt of panel.querySelectorAll('dt')) icons[dt.textContent] ??= dt.firstElementChild;
const KINDS = ['Teoria', 'Attività', 'Esercizi', 'Domande', 'Facsimile'], L = [];
for (const [sub, u, v] of [['Matematica', D.top - 19, 40], ['Fisica', D.top + 19, 40]]) { const e = document.createElement('span'); e.className = 'big'; e.textContent = sub; names.append(e); L.push({ e, x: u, y: v, big: 1, dx: sub === 'Fisica' ? 0 : 1 }); }
for (const t of D.topics) { const e = document.createElement('button'); e.type = 'button'; e.textContent = t.name; e.onclick = ev => { if (!moved && meant(ev, e)) show(t.id, ev.detail === 0); }; names.append(e); L.push({ e, t, x: t.at[0], y: t.at[1 + t.at[3]], other: t.at[2 - t.at[3]], low: t.at[3] }); }
for (const p of [...D.pages].sort((a, b) => (b.k === 2) - (a.k === 2) || b.n - a.n)) {
  const e = document.createElement('a'); e.href = p.id + '.html'; e.title = p.title; e.draggable = false; const c = document.createElement('b'), n = document.createElement('span'); n.textContent = p.name; if (p.k !== 2) e.append(icons[KINDS[p.k]].cloneNode(true)); e.append(c, n); names.append(e); p.e = e; p.c = c; L.push({ e, p, x: p.x, y: p.y });
  e.onclick = ev => { if (moved || !meant(ev, e)) ev.preventDefault(); }; e.onpointerenter = ev => { if (ev.pointerType === 'mouse') heat(p); };
}
if (me) me.e.classList.add('me');
const size = () => { for (const l of L) { l.w = l.e.offsetWidth; l.h = l.e.offsetHeight; } };
let far = null, stale = true;
function label() {
  const f = s < NEAR(); if (f !== far) { far = f; root.classList.toggle('far', f); stale = true; } if (stale) { size(); stale = false; }
  const g = grades.getBoundingClientRect(), o = root.getBoundingClientRect(), put = [[g.left - o.left - 8, g.top - o.top - 8, g.right - o.left + 8, H]], free = (a, b, c, d) => put.every(r => c < r[0] || a > r[2] || d < r[1] || b > r[3]);
  /* a name does not cover the mark of another page: it goes to the other side of its own, or waits for a closer look */
  const marks = D.pages.filter(drawn).map(p => [X(p.x) - 6, Y(p.y) - 6, X(p.x) + 6, Y(p.y) + 6, p]), clear = (l, a, b) => free(a + 3, b + 4, a + l.w - 3, b + l.h - 4) && marks.every(r => r[4] === l.p || l.p.climb && !r[4].climb || a + l.w - 3 < r[0] || a + 3 > r[2] || b + l.h - 4 < r[1] || b + 4 > r[3]);
  const want = l => l.p === hot || l.p === me && !!me ? 0 : l.t ? 1 : l.p ? 2 : 3;
  for (const l of [...L].sort((a, b) => want(a) - want(b))) {
    const u = X(l.x); let v = Y(l.y), a, b;
    if (l.t) { a = u - l.w / 2; b = l.low ? v : v - l.h; if (!free(a + 3, b + 4, a + l.w - 3, b + l.h - 4)) { v = Y(l.other); b = l.low ? v - l.h : v; } } else if (l.big) { a = u - l.w * l.dx; b = v - l.h; } else { a = u; b = v - l.h / 2; const flip = l.p.k === 2 && !clear(l, a, b) && clear(l, u - l.w, b); if (flip) a = u - l.w; l.e.classList.toggle('flip', flip); }
    const need = !want(l), show = !(hike && !need && !l.big && !(l.t ? hike.topics.includes(l.t.id) : hike.has(l.p.id))) && a + l.w > 0 && a < W && b + l.h > 0 && b < H && (need || (l.p ? grade ? l.p.by?.[grade] : !far : l.big ? !grade && s < 1.2 : true)) && (need || (l.p ? clear(l, a, b) : free(a + 3, b + 4, a + l.w - 3, b + l.h - 4)));
    l.e.classList.toggle('in', !!show); if (show || document.activeElement === l.e) { l.e.style.transform = `translate(${Math.round(a)}px, ${Math.round(b)}px)`; } if (show) put.push([a + 3, b + 4, a + l.w - 3, b + l.h - 4]);
  }
}
/** Seen from far away, the topic under the mouse shows its trails, and where its pages lead */
const aim = t => { if (t !== over) { over = t; ask(); } };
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
function hide() { if (!open) return; open = null; way = []; hike = here = null; root.classList.remove('open'); for (const l of L) l.e.classList.remove('sel'); history.replaceState(null, '', location.pathname + location.search); if (back) goTo(...back); back = null; ask(); }
panel.querySelector('.ib').onclick = hide;
panel.addEventListener('click', e => { const a = e.target.closest('.way a'); if (a) { e.preventDefault(); show(a.hash.slice(3), e.detail === 0); } });
panel.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const a = e.target.closest('.kinds a'); heat(a ? page.get(a.getAttribute('href').slice(0, -5)) : null); });

/* ---- its altimetry: the bars of the home, one page after the other, each from its easiest exercise. Point at it and you are on the trail ---- */
let walk = [];
const bars = new Map(); for (const m of panel.querySelectorAll('.kinds [data-n] + .mini')) bars.set(m.previousElementSibling.dataset.n, m.dataset.b.split(' ').map(b => b.split('x').map(Number)));
/** The shortest way from where the study starts */
const before = t => { const from = new Map([[t.id, null]]), todo = [t.id]; for (const id of todo) { const f = topic.get(id).from; if (!f.length) { const out = []; for (let q = id; q; q = from.get(q)) out.push(topic.get(q)); return out; } for (const q of f) if (!from.has(q)) { from.set(q, id); todo.push(q); } } return [t]; };
function walkTo(t, all) {
  const sec = panel.querySelector('section.on'), box = sec.querySelector('.alt-bars'), btn = sec.querySelector('.alt .tx'), stages = all ? before(t) : [t]; if (!box) return; btn?.setAttribute('aria-pressed', all);
  const ids = [...new Set(stages.flatMap(q => q.steps))], n = ids.reduce((c, id) => c + page.get(id).n, 0), wide = panel.clientWidth - 48; walk = [];
  const gap = ids.length > 1 ? Math.min(n * 3 / wide, n / ids.length / 4) : 0; let u = 0; const d = ['', ''], full = ['', ''];   // black, red: the line of the ground, and under it what is done
  for (const id of ids) { const p = page.get(id), made = Math.round(p.f * p.n); let i = 0, was = 0, side = -1; walk.push([u, p]);
    for (const [v, c] of bars.get(id)) { const r = +(v >= 5), k = Math.min(c, made - i); d[r] += (r === side ? '' : `M${u} ${11.5 - was}`) + `V${11.5 - v}H${u + c}`; if (k > 0) full[r] += `M${u} 11.5v${-v}h${k}v${v}z`; u += c; i += c; was = v; side = r; } u += gap; }
  box.classList.toggle('none', !n); box.innerHTML = n ? `<svg viewBox="0 0 ${u - gap} 11.5" preserveAspectRatio="none" shape-rendering="crispEdges"><path class="full" d="${full[0]}"/><path class="full red" d="${full[1]}"/><path class="top" d="${d[0]}"/><path class="top red" d="${d[1]}"/><rect width="0" height="11.5"/></svg>` : ''; walk.end = u - gap;
  walk.rest = all ? `Da ${stages[0].name}: ${stages.length} tappe, ${n} esercizi` : n ? `${n} esercizi${ids.length > 1 ? ` in ${ids.length} schede` : ''}` : ''; tell();
  hike = all ? new Set(stages.flatMap(q => [...q.steps, ...D.pages.filter(p => p.k !== 2 && p.t.includes(q.id)).map(p => p.id)])) : null; if (hike) { hike.topics = stages.map(q => q.id); const tops = ids.map(id => page.get(id)); ctx.setTransform(1, 0, 0, 1, 0, 0); hike.rings = rings.map(l => l.filter(r => tops.some(p => ctx.isPointInPath(r, p.x * 2, p.y * 2)))); }
  way = []; const steps = all ? stages : before(t); for (let i = 1; i < steps.length; i++) for (const r of D.trails) if (!r.k && r.a === steps[i - 1].id && r.b === steps[i].id) way.push(P(r.w));
  if (all) { const b = stages.map(q => q.box); frame([0, 1, 2, 3].map(i => Math[i < 2 ? 'min' : 'max'](...b.map(q => q[i])))); } ask();
}
/** Under the bars: what there is, or the exercise you point at */
function tell(k) {
  const says = panel.querySelector('section.on .alt-says > span'), cur = panel.querySelector('section.on .alt-bars rect'); if (!says) return; says.textContent = ''; here = null;
  if (k === undefined) { says.textContent = walk.rest; cur?.setAttribute('width', 0); heat(null); ask(); return; }
  const at = clamp(k, 0, .9999) * walk.end, [u, p] = walk.findLast(w => w[0] <= at), i = Math.min(p.n - 1, Math.floor(at - u)); let c = 0; const v = bars.get(p.id).find(b => (c += b[1]) > i)[0], g = Math.round(v);
  const tag = document.createElement('i'), a = document.createElement('a'); tag.textContent = GRADES[g] || 'ABO'; tag.className = g > 4 ? 'hi' : ''; a.textContent = p.name; a.href = p.id + '.html' + (p.at?.[g] ? '#e' + p.at[g] : ''); says.append(tag, a);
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
  for (const p of D.pages) { const c = p.by?.[g] || 0; n += c; tops += c > 0; p.e.classList.toggle('has', !!c); p.c.textContent = g && c ? c : ''; p.e.href = p.id + '.html' + (g && c && p.at[g] ? '#e' + p.at[g] : ''); }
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
const mark = ([u, v], reach) => { let best = null, d0 = reach; for (const p of D.pages) { if (!drawn(p) || !p.climb && near < .5 && p !== me && p !== hot) continue; const d = Math.hypot(X(p.x) - u, Y(p.y) - v); if (d < d0) { d0 = d; best = p; } } return best; };
/* a mountain is what its lowest line holds, not the box around it. A finger may touch the line from outside. A topic with no mountain has its dot */
const hills = rings[0].map(r => [r, D.topics.filter(t => D.pages.some(p => p.climb && p.t.includes(t.id) && ctx.isPointInPath(r, p.x * 2, p.y * 2)))]).filter(h => h[1].length);
const hill = ([u, v], finger) => {
  const a = (u - W / 2) / s + x, b = (v - H / 2) / s + y, can = t => !hike || hike.topics.includes(t.id), off = t => Math.hypot(a - (t.box[0] + t.box[2]) / 2, b - (t.box[1] + t.box[3]) / 2); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.setLineDash([]); ctx.lineWidth = 40 / s;
  for (const [r, of] of hills) if (ctx.isPointInPath(r, a * 2, b * 2) || finger && ctx.isPointInStroke(r, a * 2, b * 2)) return of.filter(can).sort((p, q) => off(p) - off(q))[0] || null;
  return D.topics.find(t => t.bare && can(t) && Math.hypot(X(t.hub[0]) - u, Y(t.hub[1]) - v) < (finger ? 22 : 10)) || null;
};
const outside = e => e.target.closest('.panel, .grades');
root.addEventListener('pointerdown', e => { under = nameAt(e); if (outside(e) || e.button) return; cancelAnimationFrame(trip); touch.set(e.pointerId, spot(e)); if (touch.size === 1) { moved = false; start = spot(e); } else moved = true; pinch = null; });
root.addEventListener('pointermove', e => {
  if (!touch.has(e.pointerId)) { if (e.pointerType === 'mouse' && !outside(e)) { const n = e.target.closest('.names button'), t = n ? L.find(l => l.e === n).t : hill(spot(e)); aim(far && !hike ? t?.id : null); if (!e.target.closest('.names a')) heat(mark(spot(e), 13)); root.classList.toggle('aim', !!hot || !!t && t.id !== open); } return; }
  const p = spot(e), old = touch.get(e.pointerId);
  if (touch.size === 1) { if (!moved && Math.hypot(p[0] - start[0], p[1] - start[1]) < (e.pointerType === 'mouse' ? 4 : 9)) return; if (!moved) { moved = true; root.setPointerCapture(e.pointerId); root.classList.add('drag'); heat(null); } x -= (p[0] - old[0]) / s; y -= (p[1] - old[1]) / s; back &&= [x, y, s]; bound(); ask(); }
  touch.set(e.pointerId, p);
  if (touch.size === 2) { const [a, b] = [...touch.values()], now = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1])]; if (pinch) { x -= (now[0] - pinch[0]) / s; y -= (now[1] - pinch[1]) / s; zoomAt(now[2] / pinch[2], now[0], now[1]); back &&= [x, y, s]; } pinch = now; }
});
const up = e => {
  if (!touch.delete(e.pointerId)) return; pinch = null; root.classList.remove('drag'); if (touch.size || moved || e.type !== 'pointerup' || under) return;
  const p = spot(e), finger = e.pointerType !== 'mouse', m = mark(p, finger ? far && !hike ? 0 : 24 : 13);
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
const asked = location.hash.slice(1); s = whole();
if (page.has(asked)) { x = me.x; y = me.y; s = 1.15; } else if (!wide.matches) { const t = topic.get('equazioni'), p = me || { x: t.box[2], y: t.box[1] }; x = p.x; s = Math.max(s, (H - FOOT) / (MH + 20)); y = MH / 2 + FOOT / 2 / s; } else y += FOOT / 2 / s;
bound(); draw(); if (asked.startsWith('t-')) show(asked.slice(2));
new ResizeObserver(() => { const w = W; fit(); if (w !== W) stale = true; bound(); draw(); }).observe(root);
addEventListener('matephis-theme-change', () => { colours(); ask(); }); document.fonts?.ready.then(() => { stale = true; ask(); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h.startsWith('t-')) show(h.slice(2)); });
};
