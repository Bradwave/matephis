/* The map of the site. The lines are computed when the site is built (docs/carta): here they are only drawn,
   on a canvas, and the names over them are links of the page. Nothing runs while nothing moves. */
window.MPCarta = D => {
const root = document.querySelector('.carta'), doc = document.documentElement, canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), names = root.querySelector('.names'), panel = root.querySelector('.panel'), grades = root.querySelector('.grades'), says = grades.querySelector('p');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('v5-' + k)) ?? d; } catch { return d; } };
const wide = matchMedia('(min-width: 901px)'), calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const page = new Map(D.pages.map(p => [p.id, p])), topic = new Map(D.topics.map(t => [t.id, t])), GRADES = ['', 'T', 'E', 'EE', 'EE/F', 'F', 'PD', 'AD', 'D', 'TD', 'ED'], [MW, MH] = D.size;

/* ---- the drawing, in steps of half a unit ---- */
const P = d => new Path2D(d), border = P(D.border), lines = D.lines.map(l => P(l.join('')));
const band = D.bands.map(([a, b], i) => P(a.map(k => D.lines[i][k]).join('') + b.map(k => D.lines[i + 1][k]).join('')));                      // from the line of a grade to the next: its exercises
const vie = P(D.trails.filter(t => !t.k).map(t => t.d).join('')), sale = P(D.trails.filter(t => t.k).map(t => t.d).join(''));
for (const p of D.pages) p.f = p.n ? Math.min(1, load('done-' + p.id, []).length / p.n) : 0;
const walked = D.trails.filter(t => t.k && page.get(t.b)?.f).map(t => ({ p: P(t.w), l: t.l, f: page.get(t.b).f }));
const last = load('last', null)?.n;
let me = page.get(location.hash.slice(1)) || page.get(last), grade = 0, open = null, hot = null, way = [], C = {};
const colours = () => { const s = getComputedStyle(root), probe = document.createElement('i'); root.append(probe); for (const [k, v] of Object.entries({ paper: 'surface', lo: 'muted', hi: 'accent', soft: 'soft', ink: 'ink', tint: 'accent-tint', grey: 'surface-3', line: 'line-strong' })) { probe.style.color = `var(--mp-${v})`; C[k] = getComputedStyle(probe).color; } probe.remove(); };

let W = 0, H = 0, dpr = 1, x = MW / 2, y = MH / 2, s = 1, raf = 0;
/** What the panel does not cover */
const FOOT = 84;   // the scale
const room = () => { if (!open) return [0, 0, W, H - FOOT]; const r = panel.getBoundingClientRect(); return wide.matches ? [0, 0, W - r.width, H] : [0, 0, W, H - r.height]; };
const whole = () => Math.min(W / (MW + 20), (H - FOOT) / (MH + 20)), least = () => Math.min(whole(), .5), MOST = 3.2;
const bound = () => { s = clamp(s, least(), MOST); const a = MW / 2 - 40, b = MH / 2 - 40; x = clamp(x, MW / 2 - a, MW / 2 + a); y = clamp(y, MH / 2 - b, MH / 2 + b); };
const X = u => (u - x) * s + W / 2, Y = v => (v - y) * s + H / 2;
const ask = () => { raf ||= requestAnimationFrame(draw); };

function draw() {
  raf = 0; const k = dpr * s / 2, px = 2 / s;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.paper; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(k, 0, 0, k, dpr * (W / 2 - x * s), dpr * (H / 2 - y * s)); ctx.lineJoin = 'round';
  const line = (p, c, w, dash = [], a = 1) => { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w * px; ctx.setLineDash(dash.map(v => v * px)); ctx.stroke(p); ctx.globalAlpha = 1; };
  line(border, C.lo, 1, [14, 5, 2, 5], .8);
  for (const p of way) line(p, C.line, 9, [], .75);                                       // the approach, as with a highlighter
  if (grade) { ctx.fillStyle = grade > 4 ? C.tint : C.grey; ctx.fill(band[grade - 1], 'evenodd'); }
  /* seen from far away, one line in two */
  const some = s < .42;
  lines.forEach((p, i) => { if (some && i % 2 && i !== 4) return; line(p, i > 3 ? C.hi : C.lo, i === 4 ? 1.3 : .8, [], grade ? .35 : i === 4 ? 1 : .8); });
  if (grade) line(band[grade - 1], grade > 4 ? C.hi : C.soft, 1.6);
  line(vie, C.soft, clamp(1.6 * s ** .4, 1.1, 2.4)); if (s > .3) line(sale, C.soft, clamp(1.1 * s ** .4, .8, 1.7), [4, 3.2]);
  /* two pages of different topics that quote each other: a lift, straight over the ground */
  { const mine = p => p === hot || p.t.includes(open); for (const [a, b] of D.lifts) { const A = page.get(a), B = page.get(b); if (!mine(A) && !mine(B)) continue; const l = Math.hypot(B.x - A.x, B.y - A.y), u = (B.x - A.x) / l, v = (B.y - A.y) / l, p = new Path2D(); p.moveTo(A.x * 2, A.y * 2); p.lineTo(B.x * 2, B.y * 2); const n = Math.floor(l * s / 26); for (let i = 1; i < n; i++) { const t = i / n, cx = (A.x + (B.x - A.x) * t) * 2, cy = (A.y + (B.y - A.y) * t) * 2; p.moveTo(cx - v * 3 * px, cy + u * 3 * px); p.lineTo(cx + v * 3 * px, cy - u * 3 * px); } line(p, C.ink, 1); } }
  for (const w of walked) line(w.p, C.ink, 2.4, w.f < 1 ? [w.l * w.f / px, 1e6] : []);    // black, as far as you have come
  /* the marks keep their size on the screen */
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.setLineDash([]); const z = clamp(.75 + s * .35, .8, 1.35);
  for (const t of D.topics) if (t.bare) { ctx.fillStyle = C.soft; ctx.beginPath(); ctx.arc(X(t.hub[0]), Y(t.hub[1]), 2.6 * z, 0, 7); ctx.fill(); }
  for (const p of D.pages) {
    const u = X(p.x), v = Y(p.y); if (u < -20 || v < -20 || u > W + 20 || v > H + 20) continue; if (grade && !p.by?.[grade] && p !== me && p !== hot) ctx.globalAlpha = .35;
    ctx.beginPath(); if (p.k === 2) { ctx.moveTo(u, v - 6.5 * z); ctx.lineTo(u + 5.8 * z, v + 4 * z); ctx.lineTo(u - 5.8 * z, v + 4 * z); ctx.closePath(); } else ctx.arc(u, v, 3.1 * z, 0, 7);
    ctx.fillStyle = p === me || p === hot ? C.hi : p.k === 2 && p.f < 1 ? C.paper : p.k === 2 ? C.ink : C.paper; ctx.strokeStyle = p === me || p === hot ? C.hi : C.ink; ctx.lineWidth = 1.5; ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
    if (p === me) { ctx.beginPath(); ctx.arc(u, v, 12 * z, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = C.hi; ctx.stroke(); }
  }
  label();
}

/* ---- the names: real links. Those that fit are shown, the most important first ---- */
const icons = {}; for (const dt of panel.querySelectorAll('dt')) icons[dt.textContent] ??= dt.firstElementChild;
const KINDS = ['Teoria', 'Attività', 'Esercizi', 'Domande', 'Facsimile'], L = [];
for (const [sub, u, v] of [['Matematica', 738, 40], ['Fisica', 776, 40]]) { const e = document.createElement('span'); e.className = 'big'; e.textContent = sub; names.append(e); L.push({ e, x: u, y: v, big: 1, dx: sub === 'Fisica' ? 0 : 1 }); }
for (const t of D.topics) { const e = document.createElement('button'); e.type = 'button'; e.textContent = t.name; e.onclick = ev => { if (!moved) show(t.id, ev.detail === 0); }; names.append(e); L.push({ e, t, x: t.at[0], y: t.at[1 + t.at[3]], other: t.at[2 - t.at[3]], low: t.at[3] }); }
for (const p of [...D.pages].sort((a, b) => (b.k === 2) - (a.k === 2) || b.n - a.n)) {
  const e = document.createElement('a'); e.href = p.id + '.html'; e.title = p.title; e.draggable = false; const c = document.createElement('b'), n = document.createElement('span'); n.textContent = p.name; if (p.k !== 2) e.append(icons[KINDS[p.k]].cloneNode(true)); e.append(c, n); names.append(e); p.e = e; p.c = c; L.push({ e, p, x: p.x, y: p.y });
  e.onclick = ev => { if (moved) ev.preventDefault(); }; e.onpointerenter = ev => { if (ev.pointerType === 'mouse') heat(p); };
}
if (me) me.e.classList.add('me');
const size = () => { for (const l of L) { l.w = l.e.offsetWidth; l.h = l.e.offsetHeight; } };
let far = null, stale = true;
function label() {
  const f = s < .95; if (f !== far) { far = f; root.classList.toggle('far', f); stale = true; } if (stale) { size(); stale = false; }
  const g = grades.getBoundingClientRect(), o = root.getBoundingClientRect(), put = [[g.left - o.left - 8, g.top - o.top - 8, g.right - o.left + 8, H]], free = (a, b, c, d) => put.every(r => c < r[0] || a > r[2] || d < r[1] || b > r[3]);
  const want = l => l.p === hot || l.p === me && !!me ? 0 : l.t ? 1 : l.p ? 2 : 3;
  for (const l of [...L].sort((a, b) => want(a) - want(b))) {
    const u = X(l.x); let v = Y(l.y), a, b;
    if (l.t) { a = u - l.w / 2; b = l.low ? v : v - l.h; if (!free(a + 3, b + 4, a + l.w - 3, b + l.h - 4)) { v = Y(l.other); b = l.low ? v - l.h : v; } } else if (l.big) { a = u - l.w * l.dx; b = v - l.h; } else { a = u; b = v - l.h / 2; }
    const need = !want(l), show = a + l.w > 0 && a < W && b + l.h > 0 && b < H && (need || (l.p ? grade ? l.p.by?.[grade] : !far : l.big ? !grade && s < 1.2 : true)) && (need || free(a + 3, b + 4, a + l.w - 3, b + l.h - 4));
    l.e.classList.toggle('in', !!show); if (show || document.activeElement === l.e) { l.e.style.transform = `translate(${Math.round(a)}px, ${Math.round(b)}px)`; } if (show) put.push([a + 3, b + 4, a + l.w - 3, b + l.h - 4]);
  }
}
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
const frame = (b, c = 1.35) => { const [l, t, r, d] = room(), w = b[2] - b[0] + 130, h = b[3] - b[1] + 90, q = clamp(Math.min((r - l) / w, (d - t) / h), least(), c); goTo((b[0] + b[2]) / 2 - ((l + r) / 2 - W / 2) / q, (b[1] + b[3]) / 2 - ((t + d) / 2 - H / 2) / q, q); };

/* ---- a topic: its list, and the way that leads there ---- */
let back = null;
function show(id, focus) {
  const t = topic.get(id); if (!t) return; if (!open) back = [x, y, s]; const first = open !== id; open = id;
  for (const q of panel.querySelectorAll('section')) q.classList.toggle('on', q.id === 't-' + id); panel.scrollTop = 0; root.classList.add('open');
  for (const l of L) if (l.t) l.e.classList.toggle('sel', l.t === t);
  const seen = new Set([id]), todo = [id]; way = []; while (todo.length) { const b = todo.pop(); for (const r of D.trails) if (!r.k && r.b === b) { way.push(P(r.w)); if (!seen.has(r.a)) { seen.add(r.a); todo.push(r.a); } } }
  if (first) { frame(t.box); history.replaceState(null, '', '#t-' + id); } if (focus) panel.querySelector('section.on h2').focus(); ask();
}
function hide() { if (!open) return; open = null; way = []; root.classList.remove('open'); for (const l of L) l.e.classList.remove('sel'); history.replaceState(null, '', location.pathname + location.search); if (back) goTo(...back); back = null; ask(); }
panel.querySelector('.ib').onclick = hide;
panel.addEventListener('click', e => { const a = e.target.closest('.way a'); if (a) { e.preventDefault(); show(a.hash.slice(3), e.detail === 0); } });
panel.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const a = e.target.closest('.kinds a'); heat(a ? page.get(a.getAttribute('href').slice(0, -5)) : null); });

/* ---- a grade: the ground between its line and the next, and how many exercises are there. Slide along the scale and the ground follows ---- */
const REST = 'Ogni vetta è una scheda, ogni linea un grado'; says.textContent = REST; let pinned = 0;
function flood(g) {
  if (g === grade) return; grade = g; root.classList.toggle('graded', !!g); let n = 0, tops = 0;
  for (const p of D.pages) { const c = p.by?.[g] || 0; n += c; tops += c > 0; p.e.classList.toggle('has', !!c); p.c.textContent = g && c ? c : ''; p.e.href = p.id + '.html' + (g && c && p.at[g] ? '#e' + p.at[g] : ''); }
  for (const b of grades.querySelectorAll('button')) { const on = +b.dataset.g === g; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  says.textContent = g ? `${GRADES[g]}: ${n} ${n === 1 ? 'esercizio' : 'esercizi'} su ${tops} ${tops === 1 ? 'vetta' : 'vette'}` : REST; stale = true; ask();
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
const mark = ([u, v], reach) => { let best = null, d0 = reach; for (const p of D.pages) { if (grade && !p.by?.[grade]) continue; const d = Math.hypot(X(p.x) - u, Y(p.y) - v); if (d < d0) { d0 = d; best = p; } } return best; };
const hill = ([u, v]) => { const a = (u - W / 2) / s + x, b = (v - H / 2) / s + y; let best = null, d0 = 1e9; for (const t of D.topics) { const [l, q, r, d] = t.box, e = 14 / s; if (a < l - e || a > r + e || b < q - e || b > d + e) continue; const k = Math.hypot(a - (l + r) / 2, b - (q + d) / 2); if (k < d0) { d0 = k; best = t; } } return best; };
const outside = e => e.target.closest('.panel, .grades');
root.addEventListener('pointerdown', e => { if (outside(e) || e.button) return; cancelAnimationFrame(trip); touch.set(e.pointerId, spot(e)); if (touch.size === 1) { moved = false; start = spot(e); } else moved = true; pinch = null; });
root.addEventListener('pointermove', e => {
  if (!touch.has(e.pointerId)) { if (e.pointerType === 'mouse' && !outside(e) && !e.target.closest('.names a')) heat(mark(spot(e), 13)); return; }
  const p = spot(e), old = touch.get(e.pointerId);
  if (touch.size === 1) { if (!moved && Math.hypot(p[0] - start[0], p[1] - start[1]) < (e.pointerType === 'mouse' ? 4 : 9)) return; if (!moved) { moved = true; root.setPointerCapture(e.pointerId); root.classList.add('drag'); heat(null); } x -= (p[0] - old[0]) / s; y -= (p[1] - old[1]) / s; back &&= [x, y, s]; bound(); ask(); }
  touch.set(e.pointerId, p);
  if (touch.size === 2) { const [a, b] = [...touch.values()], now = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1])]; if (pinch) { x -= (now[0] - pinch[0]) / s; y -= (now[1] - pinch[1]) / s; zoomAt(now[2] / pinch[2], now[0], now[1]); back &&= [x, y, s]; } pinch = now; }
});
const up = e => {
  if (!touch.delete(e.pointerId)) return; pinch = null; root.classList.remove('drag'); if (touch.size || moved || e.type !== 'pointerup' || e.target.closest('.names')) return;
  const p = spot(e), m = mark(p, e.pointerType === 'mouse' ? 13 : far ? 0 : 24); if (m) { location.href = m.e.href; return; } const t = hill(p); if (t) show(t.id); else hide();
};
root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up); root.addEventListener('pointerleave', () => heat(null));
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
