// The terrain: from the pages of the site to peaks, contour lines and trails. No dependencies.
// A sheet of exercises is a summit. The line of grade g encloses an area proportional to the number of
// exercises of grade g or more, so a wide foot means many exercises and a tall top means hard ones.

const K = 8.6;          // map units for the square root of one exercise
const STEP = 5;         // side of a cell of the height field
const SKIRT = 34;       // from the first line down to the plain
const LONG = 3.7;       // how much trail one exercise is worth

/* the same seed gives the same map at every build */
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const noise = (() => {
  const g = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967295 * 2 - 1; };
  const f = t => t * t * (3 - 2 * t);
  const one = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = f(x - i), v = f(y - j); const a = g(i, j, s), b = g(i + 1, j, s), c = g(i, j + 1, s), d = g(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  return (x, y, s) => one(x, y, s) * .6 + one(x * 2.1, y * 2.1, s + 7) * .28 + one(x * 4.3, y * 4.3, s + 13) * .12;
})();

/* [[grade, how many]] to the radius of every line: a grade with its + and − is one line */
function profile(bars) {
  const at = g => bars.reduce((n, [v, c]) => n + (v > g - .5 ? c : 0), 0);
  const top = Math.max(...bars.map(b => b[0])), rings = [];
  for (let g = Math.round(top); g >= 1; g--) rings.unshift([g, K * Math.sqrt(Math.max(at(g), .6))]);
  for (let i = rings.length - 2; i >= 0; i--) rings[i][1] = Math.max(rings[i][1], rings[i + 1][1] + 3.2);
  return { rings, top: rings.at(-1)[0] + .8, R: rings[0][1] };
}
function heightAt(p, d) {
  const r = p.rings;
  if (d >= p.R) return Math.max(0, 1 - (d - p.R) / SKIRT);
  let hi = p.top, a = 0;
  for (let i = r.length - 1; i >= 0; i--) { if (d <= r[i][1]) return r[i][0] + (hi - r[i][0]) * (1 - (d - a) / (r[i][1] - a)); hi = r[i][0]; a = r[i][1]; }
  return 1;
}

export function build(site, places) {
  const [W, H] = places.size, T = places.topics, topics = site.topics;
  const pages = new Map(site.pages.map(p => [p.id, { ...p }]));
  const missing = topics.filter(t => !T[t.id]); if (missing.length) throw new Error('luoghi.json: manca il posto di ' + missing.map(t => t.id));

  /* 1. summits: packed around the place of their topic, larger ones first */
  const peaks = [];
  for (const p of pages.values()) {
    const own = topics.filter(t => t.pages.includes(p.id));
    p.topics = own.map(t => t.id);
    if (p.kind !== 'Esercizi') continue;
    p.peak = true; p.flat = !p.bars.length;
    p.shape = p.flat ? { rings: [], top: 0, R: 20 } : profile(p.bars);
    p.R = p.shape.R; p.home = [0, 1].map(k => own.reduce((s, t) => s + T[t.id][k], 0) / own.length);
    peaks.push(p);
  }
  for (const t of topics) {
    const mine = peaks.filter(p => p.topics[0] === t.id).sort((a, b) => b.R - a.R), r = rng(hash(t.id)), a0 = r() * 6.28;
    mine.forEach((p, i) => { const a = a0 + i * 2.4, d = i ? 30 + 34 * Math.sqrt(i) : 0; p.x = p.home[0] + Math.cos(a) * d; p.y = p.home[1] + Math.sin(a) * d; });
  }
  for (let it = 0; it < 900; it++) {
    const cool = 1 - it / 900;
    for (const p of peaks) { p.x += (p.home[0] - p.x) * .012; p.y += (p.home[1] - p.y) * .012; }
    for (let i = 0; i < peaks.length; i++) for (let j = 0; j < i; j++) {
      const a = peaks[i], b = peaks[j], same = a.topics.some(t => b.topics.includes(t));
      const need = same ? (a.R + b.R) * .94 + 10 : a.R + b.R + SKIRT + 26, dx = a.x - b.x || .1, dy = a.y - b.y || .1, d = Math.hypot(dx, dy);
      if (d < need) { const f = (need - d) / d * (.12 + .3 * cool), wa = b.R / (a.R + b.R); a.x += dx * f * wa; a.y += dy * f * wa; b.x -= dx * f * (1 - wa); b.y -= dy * f * (1 - wa); }
    }
    for (const p of peaks) { p.x = Math.min(W - p.R - 40, Math.max(p.R + 40, p.x)); p.y = Math.min(H - p.R - 40, Math.max(p.R + 40, p.y)); }
  }
  for (const p of peaks) {
    const r = rng(hash(p.id)), waves = [2, 3, 5].map((n, i) => [n, r() * 6.28, [.13, .1, .05][i] * (.7 + .6 * r())]);
    p.at = (x, y) => { const dx = x - p.x, dy = y - p.y, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), k = Math.min(1, d / (p.R * .35)); let m = 1; for (const [n, f, w] of waves) m += w * k * Math.cos(n * a + f); return heightAt(p.shape, d / m); };
  }

  /* 2. the height field */
  const nx = Math.ceil(W / STEP) + 1, ny = Math.ceil(H / STEP) + 1, field = new Float32Array(nx * ny);
  const solid = peaks.filter(p => !p.flat);
  const height = (x, y) => {
    let s = 0;
    for (const p of solid) { const reach = p.R * 1.4 + SKIRT + 20; if (Math.abs(x - p.x) > reach || Math.abs(y - p.y) > reach) continue;
      const near = Math.min(1, Math.hypot(x - p.x, y - p.y) / 40), w = 15 * near; const h = p.at(x + noise(x / 62, y / 62, 1) * w, y + noise(x / 62, y / 62, 2) * w); s += h ** 7; }
    return s ** (1 / 7);
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) field[j * nx + i] = height(i * STEP, j * STEP);
  const F = (x, y) => { const u = Math.min(nx - 1.001, Math.max(0, x / STEP)), v = Math.min(ny - 1.001, Math.max(0, y / STEP)), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * nx + i; return (field[o] * (1 - a) + field[o + 1] * a) * (1 - b) + (field[o + nx] * (1 - a) + field[o + nx + 1] * a) * b; };

  /* 3. contour lines, one set for each grade */
  const lines = []; for (let g = 1; g <= 11; g++) { const l = contour(field, nx, ny, g).map(c => ({ closed: c.closed, pts: smooth(c.pts.map(([x, y]) => [x * STEP, y * STEP]), c.closed) })).filter(c => c.pts.length > 5 && (!c.closed || area(c.pts) > 260 || solid.some(p => Math.hypot(p.x - c.pts[0][0], p.y - c.pts[0][1]) < 24))); lines.push(l); }   // a puddle between two summits says nothing

  /* 4. everything that is not a sheet stands on low ground beside its topic, on the side people come from */
  const taken = peaks.map(p => ({ x: p.x, y: p.y, r: Math.max(18, p.R * .5) }));
  const before = t => places.routes.filter(r => r[1] === t).map(r => T[r[0]]);
  const order = { Teoria: 0, 'Attività': 1, Domande: 3, Facsimile: 4 };
  for (const t of topics) {
    const c = T[t.id], from = before(t.id)[0], mine = peaks.filter(p => p.topics.includes(t.id)), R = mine.length ? Math.max(...mine.map(p => Math.hypot(p.x - c[0], p.y - c[1]) + p.R)) : 40;
    const rest = t.pages.map(id => pages.get(id)).filter(p => !p.peak).sort((a, b) => order[a.kind] - order[b.kind]);
    const put = (i, id) => {
      let best = null; const own = hash(id) % 628 / 100;   // a side of its own: a change elsewhere does not make it jump
      for (let a = 0; a < 6.283; a += .07) for (let d = 20; d < R + 90; d += 9) {
        const x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d; if (x < 60 || y < 40 || x > W - 60 || y > H - 40) continue;
        let k = F(x, y) * 34 + d * .35 + (1 - Math.cos(a - own)) * 9;
        for (const o of taken) { const e = Math.hypot(x - o.x, (y - o.y) * 1.25); if (e < o.r + 34) k += (o.r + 34 - e) * 5; }
        for (const p of peaks) if (!mine.includes(p)) { const e = Math.hypot(x - p.x, y - p.y) - p.R; if (e < 30) k += (30 - e) * 4; }
        if (from) { const f = Math.atan2(from[1] - c[1], from[0] - c[0]); k += (1 - Math.cos(a - f)) * (i ? 16 : 60); }
        if (!best || k < best[0]) best = [k, x, y];
      }
      taken.push({ x: best[1], y: best[2], r: 14 }); return [best[1], best[2]];
    };
    const starts = rest.length && order[rest[0].kind] < 2; if (!starts) t.hub = put(0, t.id);   // a test is not where one starts
    rest.forEach((p, i) => { [p.x, p.y] = put(starts ? i : i + 1, p.id); if (starts && !i) { t.hub = [p.x, p.y]; t.gate = p.id; } });
  }

  /* 5. trails: the cheapest way over the ground. Climbing costs, and a trail that exists costs less, so they join */
  const M = 5, gx = Math.ceil(W / M) + 1, gy = Math.ceil(H / M) + 1, used = new Uint8Array(gx * gy), Hg = new Float32Array(gx * gy);
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) Hg[j * gx + i] = F(i * M, j * M) + noise(i / 14, j / 14, 5) * .12;
  const NB = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if ((a || b) && (Math.abs(a) !== 2 && Math.abs(b) !== 2 || Math.abs(a) + Math.abs(b) === 3)) NB.push([a, b, Math.hypot(a, b)]);
  const walk = (A, B, climb) => {
    const id = p => Math.round(p[1] / M) * gx + Math.round(p[0] / M), s = id(A), e = id(B), D = new Float64Array(gx * gy).fill(Infinity), prev = new Int32Array(gx * gy).fill(-1), heap = new Heap(); D[s] = 0; heap.push(0, s);
    while (heap.n) { const [d, u] = heap.pop(); if (u === e) break; if (d > D[u] + 1e-9) continue; const ux = u % gx, uy = u / gx | 0;
      for (const [a, b, l] of NB) { const x = ux + a, y = uy + b; if (x < 1 || y < 1 || x >= gx - 1 || y >= gy - 1) continue; const v = y * gx + x, up = Math.abs(Hg[v] - Hg[u]);
        const steep = up / l, c = l * (1 + noise(x / 8, y / 8, 9) * .75 + Hg[v] * climb + 75 * steep * steep), q = D[u] + c * (used[v] && used[u] ? .4 : 1); if (q < D[v]) { D[v] = q; prev[v] = u; heap.push(q, v); } } }
    const path = []; for (let v = e; v !== -1; v = prev[v]) path.push(v); path.reverse(); return path;
  };
  /* the pieces shared by several trails are drawn once: an edge of the grid belongs to the first one that walked it */
  const owned = new Set(), at = new Map(), trails = [];
  const lay = (kind, a, b, A, B, climb) => {
    const path = walk(A, B, climb), pts = path.map(v => [v % gx * M, (v / gx | 0) * M]); pts[0] = A; pts[pts.length - 1] = B;
    for (let k = 0; k < (kind === 'via' ? 10 : 12); k++) for (let i = 1, a = pts[0]; i < pts.length - 1; i++) { const q = pts[i]; if (!used[path[i]]) pts[i] = [0, 1].map(j => (a[j] + 2 * q[j] + pts[i + 1][j]) / 4); a = q; }
    path.forEach((v, i) => { if (used[v] && at.has(v)) pts[i] = at.get(v); else at.set(v, pts[i]); });
    const fresh = []; let run = null;
    for (let i = 1; i < path.length; i++) { const k = Math.min(path[i], path[i - 1]) + '-' + Math.max(path[i], path[i - 1]); if (owned.has(k)) { run = null; continue; } owned.add(k); if (!run) fresh.push(run = [i - 1]); run.push(i); }
    /* a splinter between two points of a trail that is there is not a new trail */
    const parts = fresh.filter(r => r.length > 6 || !used[path[r[0]]] || !used[path[r.at(-1)]]).map(r => pts.slice(r[0], r.at(-1) + 1)); path.forEach(v => used[v] = 1);
    trails.push({ kind, a, b, pts: ease(pts), parts: parts.map(ease) });
  };
  for (const [a, b] of places.routes) { const f = topics.find(t => t.id === a), g = topics.find(t => t.id === b); lay('via', a, b, f.hub, g.hub, 1.1); }
  /* the climb to a summit: it winds as long as the page has exercises, and meets the line of a grade where they get that hard */
  for (const p of solid) {
    const hub = topics.find(t => t.id === p.topics[0]).hub, a0 = Math.atan2(hub[1] - p.y, hub[0] - p.x), on = (a, r) => [p.x + Math.cos(a) * r, p.y + Math.sin(a) * r];
    let th0 = a0, best = 1e9; for (let d = -1.9; d <= 1.9; d += .1) { let c = Math.abs(d) * 16; for (const e of [-.9, -.45, 0, .45, .9]) for (const k of [1.15, 1.4]) { const h = F(...on(a0 + d + e, p.R * k + 6)); if (h > .7) c += h * 5; } if (c < best) { best = c; th0 = a0 + d; } }
    const edge = (a, h, r0) => { let q = 0; for (let r = 1; r < r0 * 1.5 + 4; r += 1) { if (F(...on(a, r)) < h) break; q = r; } return Math.max(q, r0 * .5); };
    const N = p.bars.reduce((s, b) => s + b[1], 0), foot = on(th0, edge(th0, .55, p.R + SKIRT * .5)); let a = th0, dir = hash(p.id) % 2 ? 1 : -1, v = 0, pts = [foot];
    for (let i = 0; i < N; i += .5) { const r = K * Math.sqrt(N - i), q = edge(a, heightAt(p.shape, r), r), w = Math.min(1.05, .42 + 15 / r); pts.push(on(a, q)); v += (dir - v) * .24; a += v * LONG / 2 / Math.max(q, 7); if ((a - th0) * dir > w) dir = -dir; }   // it turns slowly, so a bend is round
    pts.push([p.x, p.y]); pts = even(pts, 2); for (let k = 0; k < 9; k++) pts = pts.map((q, i) => i && i < pts.length - 1 ? [0, 1].map(j => (pts[i - 1][j] + 2 * q[j] + pts[i + 1][j]) / 4) : q);
    const k = pts.findIndex(q => F(...q) >= 5); p.foot = foot; p.climb = { pts: thin(pts, .15), lo: thin(k < 0 ? pts : pts.slice(0, k + 1), .15), hi: k < 0 ? [] : thin(pts.slice(k), .15) };
  }
  for (const t of topics) {
    const mine = t.pages.map(id => pages.get(id)).filter(p => p.id !== t.gate).sort((p, q) => !!q.peak - !!p.peak || Math.hypot(p.x - t.hub[0], p.y - t.hub[1]) - Math.hypot(q.x - t.hub[0], q.y - t.hub[1]));
    for (const p of mine) lay('sale', t.id, p.id, t.hub, p.foot || [p.x, p.y], 1.1);
  }

  /* the grade written on its line, as the height on the lines of a map: where there is most room around it */
  const walked = trails.flatMap(t => t.pts).concat(solid.flatMap(p => p.climb.pts)), marks = lines.slice(0, 10).flatMap((l, i) => l.flatMap(c => {
    const q = c.closed ? even([...c.pts, c.pts[0]], 4) : []; if (q.length < 24) return []; const [x0, y0, x1, y1] = [0, 1].map(k => Math.min(...q.map(a => a[k]))).concat([0, 1].map(k => Math.max(...q.map(a => a[k])))), by = [lines[i - 1], lines[i + 1]].flatMap(o => o || []).flatMap(o => o.pts.length > 1 ? even([...o.pts, o.pts[0]], 4) : []).concat(walked, [...pages.values()].map(p => [p.x, p.y])).filter(a => a[0] > x0 - 30 && a[0] < x1 + 30 && a[1] > y0 - 30 && a[1] < y1 + 30);
    let best = [0]; q.forEach((a, k) => { const u = q[(k + q.length - 3) % q.length], v = q[(k + 3) % q.length]; let d = Math.min(24, ...by.map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))); d -= Math.abs(Math.atan((v[1] - u[1]) / (v[0] - u[0] || .01))) * 2; if (d > best[0]) best = [d, a[0], a[1], Math.atan((v[1] - u[1]) / (v[0] - u[0] || .01))]; });
    return best[0] > 4 ? [[i + 1, ...best.slice(1), best[0]]] : []; }));

  /* 6. the order of a topic: first read, then try, then the sheets from the easiest, then the tests */
  const mean = p => p.bars.length ? p.bars.reduce((s, [v, n]) => s + v * n, 0) / p.bars.reduce((s, b) => s + b[1], 0) : 0;
  const rank = { Teoria: 0, 'Attività': 1, Esercizi: 2, Domande: 3, Facsimile: 4 };
  for (const t of topics) t.steps = t.pages.map(id => pages.get(id)).sort((a, b) => rank[a.kind] - rank[b.kind] || mean(a) - mean(b)).map(p => p.id);

  /* 7. the border between the two subjects: as far from the summits of one as from those of the other */
  const side = (x, y) => { let a = 1e9, b = 1e9; for (const p of pages.values()) { const s = new Set(p.topics.map(t => topics.find(q => q.id === t).sub)); if (s.size > 1) continue; const d = Math.hypot(x - p.x, y - p.y) - (p.R || 0); if (s.has('matematica')) a = Math.min(a, d); else b = Math.min(b, d); } return a - b; };
  const B = 20, bx = Math.ceil(W / B) + 1, by = Math.ceil(H / B) + 1; let sf = Float32Array.from({ length: bx * by }, (_, k) => side(k % bx * B, (k / bx | 0) * B));
  for (let n = 0; n < 6; n++) sf = sf.map((v, k) => { const i = k % bx, j = k / bx | 0; let s = 0, c = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (i + a >= 0 && i + a < bx && j + b >= 0 && j + b < by) { s += sf[(j + b) * bx + i + a]; c++; } return s / c; });
  const border = contour(sf, bx, by, 0).sort((a, b) => b.pts.length - a.pts.length).slice(0, 1).map(c => ease(c.pts.map(([x, y]) => [x * B, y * B]), 3))[0];

  /* 8. the name of a topic goes above its summits or below them, where fewer things are */
  const busy = trails.filter(t => t.kind === 'via').flatMap(t => t.pts).concat([...pages.values()].filter(p => !p.peak || p.flat).map(p => [p.x, p.y]));
  for (const t of topics) {
    const mine = t.pages.map(id => pages.get(id)).filter(p => p.peak && !p.flat && p.topics[0] === t.id), all = mine.length ? mine : t.pages.map(id => pages.get(id)).filter(p => !p.peak || !p.flat).filter((p, i, a) => a.length === 1 || !p.peak);
    const c = mine.length ? mine : all, x = c.reduce((s, p) => s + p.x * (p.R || 1), 0) / c.reduce((s, p) => s + (p.R || 1), 0), first = lines[0].flatMap(l => l.pts).filter(q => Math.abs(q[0] - x) < 40 && c.some(p => Math.hypot(q[0] - p.x, q[1] - p.y) < (p.R || 0) * 1.6));
    const top = first.length ? Math.min(...first.map(q => q[1])) : Math.min(...c.map(p => p.y)) - 6, low = first.length ? Math.max(...first.map(q => q[1])) : Math.max(...c.map(p => p.y)) + 6;
    const cost = (y0, y1) => busy.filter(q => Math.abs(q[0] - x) < 75 && q[1] > y0 && q[1] < y1).length + peaks.filter(p => !c.includes(p) && p.y + p.R > y0 && p.y - p.R < y1 && Math.abs(p.x - x) < p.R + 60).length * 4;
    const up = cost(top - 34, top), dn = cost(low, low + 34); t.label = [x, top, low, up <= dn ? 0 : 1]; t.box = [Math.min(...c.map(p => p.x - (p.R || 30))), top, Math.max(...c.map(p => p.x + (p.R || 30))), low];
  }

  return { border, size: [W, H], topics: topics.map(t => ({ ...t, c: T[t.id] })), pages: [...pages.values()], lines, marks, trails, routes: places.routes, height: F };
}

class Heap { constructor() { this.a = []; this.n = 0; }
  push(k, v) { const a = this.a; let i = this.n++; a[i] = [k, v]; while (i) { const p = i - 1 >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, r = a[0], l = a[--this.n]; a.length = this.n; if (this.n) { a[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= this.n) break; if (c + 1 < this.n && a[c + 1][0] < a[c][0]) c++; if (a[i][0] <= a[c][0]) break; [a[c], a[i]] = [a[i], a[c]]; i = c; } } return r; } }

function contour(f, nx, ny, lv) {
  const segs = new Map(), at = (i, j) => f[j * nx + i];
  const add = (a, b) => { (segs.get(a.k) || segs.set(a.k, []).get(a.k)).push(b); (segs.get(b.k) || segs.set(b.k, []).get(b.k)).push(a); };
  const P = new Map(), pt = (i, j, h) => { const k = (j * nx + i) * 2 + (h ? 0 : 1); let p = P.get(k); if (!p) { const a = at(i, j), b = h ? at(i + 1, j) : at(i, j + 1), t = (lv - a) / (b - a); p = { k, x: h ? i + t : i, y: h ? j : j + t }; P.set(k, p); } return p; };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = (at(i, j) >= lv) | (at(i + 1, j) >= lv) << 1 | (at(i + 1, j + 1) >= lv) << 2 | (at(i, j + 1) >= lv) << 3; if (!c || c === 15) continue;
    const N = () => pt(i, j, 1), S = () => pt(i, j + 1, 1), W = () => pt(i, j, 0), E = () => pt(i + 1, j, 0);
    ({ 1: () => add(W(), N()), 2: () => add(N(), E()), 3: () => add(W(), E()), 4: () => add(E(), S()), 5: () => { add(W(), N()); add(E(), S()); }, 6: () => add(N(), S()), 7: () => add(W(), S()), 8: () => add(S(), W()), 9: () => add(N(), S()), 10: () => { add(N(), E()); add(S(), W()); }, 11: () => add(E(), S()), 12: () => add(E(), W()), 13: () => add(N(), E()), 14: () => add(W(), N()) })[c]();
  }
  const seen = new Set(), out = [];
  for (const p of P.values()) { if (seen.has(p.k)) continue; const chain = [p]; seen.add(p.k); let cur = p, closed = false; for (;;) { const n = segs.get(cur.k)?.find(q => !seen.has(q.k)); if (!n) { closed = chain.length > 3 && !!segs.get(cur.k)?.some(q => q.k === p.k); break; } seen.add(n.k); chain.push(n); cur = n; } out.push({ closed, pts: chain.map(q => [q.x, q.y]) }); }
  return out;
}
function smooth(p, closed) {
  for (let k = 0; k < 6; k++) p = p.map((q, i) => { const a = p[i - 1] || (closed ? p.at(-1) : q), b = p[i + 1] || (closed ? p[0] : q); return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
  return thin(p, .22);
}
const area = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
/* the same line in steps of the same length */
function even(p, d) { const out = [p[0]]; let left = d; for (let i = 1; i < p.length; i++) { let [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (l >= left && l) { a = [0, 1].map(j => a[j] + (b[j] - a[j]) * left / l); out.push(a); l -= left; left = d; } left -= l; } out.push(p.at(-1)); return out; }
/* a trail bends gently: Chaikin twice, with both ends where they are */
function ease(p, n = 0) { for (let k = 0; k < n; k++) p = p.map((q, i) => i && i < p.length - 1 ? [0, 1].map(j => (p[i - 1][j] + 2 * q[j] + p[i + 1][j]) / 4) : q); for (let k = 0; k < 2; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if (i) q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25]); if (i < p.length - 2) q.push([a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } q.push(p.at(-1)); p = q; } return thin(p, .22); }
export function thin(p, e) {
  if (p.length < 3) return p; const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = 0, k = 0; const [x, y] = p[a], dx = p[b][0] - x, dy = p[b][1] - y, l = Math.hypot(dx, dy); for (let i = a + 1; i < b; i++) { const d = l < 1e-6 ? Math.hypot(p[i][0] - x, p[i][1] - y) : Math.abs((p[i][0] - x) * dy - (p[i][1] - y) * dx) / l; if (d > m) { m = d; k = i; } } if (m > e) { keep[k] = 1; st.push([a, k], [k, b]); } }
  return p.filter((_, i) => keep[i]);
}
