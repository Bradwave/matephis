/**
 * Look: a refined drawing of the same scene (prototype, opt-in).
 *
 *   "look": "line"                          the drawing alone
 *   "look": "dither"                        with bodies and surfaces made of grain
 *   "look": { "grain": "stipple", "size": 1, "tone": 1.2 }
 *   MatephisPhysics.look = …                the same for every scene of a page
 *
 * One idea: matter has grain, information is solid. Bodies and surfaces are shaded with
 * marks of ink (see grain.js) under one light from the upper left; vectors, labels and
 * construction lines are the only full colours. Fixed surfaces are dense at the edge and
 * fade into the page, so they never look like a body that could move.
 *
 * Without a look nothing here runs and scenes are drawn by their own render(). A look only
 * replaces the drawing: geometry, anchors and labels stay with the object types.
 */
import { add, sub, scale, norm, perp, lerp, dist, len, fromLocal, fromAngle, dot } from './vec.js';
import { boxAnchor } from './anchors.js';
import { circlePoints } from '../objects/shared.js';
import { Grain, GRAINS } from './grain.js';

const BG = 'var(--mp-plot-bg, #fff)';
const INK = 'var(--physics-ink, #05080a)';
const mix = (c, p, other = BG) => `color-mix(in oklab, ${c} ${p}%, ${other})`;
const f1 = (v) => v.toFixed(2);
const dOf = (pts, close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`).join('') + (close ? 'Z' : '');
const discPath = (c, R) => `M${f1(c.x - R)} ${f1(c.y)}a${f1(R)} ${f1(R)} 0 1 0 ${f1(2 * R)} 0a${f1(R)} ${f1(R)} 0 1 0 ${f1(-2 * R)} 0Z`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const MOVERS = ['block', 'ball', 'cart', 'car', 'particle', 'pendulum'];
/** Line widths: what a body is made of, what is fixed, what only explains. */
const W = { body: 1.5, fixed: 1.9, fine: 1 };
/** Depth of the band of grain behind a fixed edge (px). */
const BAND = 24;
/** Direction towards the light: upper left, and out of the page. */
const SUN = (() => { const v = [-0.48, -0.62, 0.62], l = Math.hypot(...v); return v.map(a => a / l); })();

/** Tone of a sphere: dark away from the light, a little light coming back at the rim. */
export function sphere(u, v) {
    const r2 = u * u + v * v;
    if (r2 >= 1) return -1;
    const z = Math.sqrt(1 - r2), l = u * SUN[0] + v * SUN[1] + z * SUN[2];
    return clamp(0.9 * (1 - smooth(-0.25, 0.95, l)) - 0.22 * smooth(0.72, 1, Math.sqrt(r2)) * (l < 0.2 ? 1 : 0), 0, 1);
}

/** Tone of the face of a box: u, v from 0 (left, top) to 1; a darker edge away from the light. */
export function face(u, v, ex, ey) {
    const t = 0.04 + 0.5 * smooth(0.1, 1.75, u * 0.8 + v);
    return Math.min(1, t + (ex < 1 || ey < 1 ? 0.22 : 0));
}

export class Look {
    constructor(cfg, scene) {
        this.scene = scene;
        this.gain = cfg.tone > 0 ? cfg.tone : 1;
        this.grain = cfg.grain && cfg.grain !== 'none' ? new Grain(cfg.grain, cfg.size > 0 ? cfg.size : 1, scene) : null;
        this.soft = cfg.soft || {};
        this.top = scene.config.plane === 'horizontal';
        const objs = Array.isArray(scene.config.objects) ? scene.config.objects : [];
        // A still scene with nothing to rest on is a diagram (squares, strips of paper): areas, not bodies
        this.diagram = scene.config.time === undefined && !scene.config.state
            && !objs.some(o => o && ['ground', 'slope', 'table', 'ceiling', 'wall', 'road', 'pendulum', 'spring', 'rod', 'disk'].includes(o.type));
    }

    static of(scene, fallback) {
        let cfg = scene.config.look !== undefined ? scene.config.look : fallback;
        if (!cfg || cfg === 'classic') return null;
        if (cfg === 'line') cfg = {};
        if (GRAINS.includes(cfg)) cfg = { grain: cfg };
        if (typeof cfg !== 'object' || Array.isArray(cfg) || (cfg.grain !== undefined && cfg.grain !== 'none' && !GRAINS.includes(cfg.grain))) {
            scene._addWarning(`look: use "classic", "line", ${GRAINS.map(g => `"${g}"`).join(', ')}`);
            return null;
        }
        return new Look(cfg, scene);
    }

    get isDark() { return this.scene._isDark(); }

    // ------------------------------------------------------------------ matter

    /**
     * Line and grain of an object. Coloured bodies have a deeper line, so that the pure
     * colour is left to the vectors.
     */
    of(obj, ctx) {
        const own = typeof obj.fill === 'string' && obj.fill !== 'none' && !/^#[0-9a-f]{8}$/i.test(obj.fill) ? obj.fill : null;
        const c = own || obj.color, col = c ? ctx.color(c) : null;
        return {
            line: col ? mix(col, this.isDark ? 88 : 70, INK) : INK,
            dots: col ? mix(col, this.isDark ? 90 : 88, INK) : mix(INK, this.isDark ? 72 : 80),
            base: col ? mix(col, this.isDark ? 20 : 9) : this.grain ? BG : mix(INK, this.isDark ? 12 : 4),
            hollow: obj.fill === 'none',
        };
    }

    /** Colour of the grain of what is fixed: quieter than the bodies. */
    quiet(color) { return mix(color, this.isDark ? 52 : 58); }

    /** Grain over a box of the screen; `tone` gets page positions. */
    shade(ctx, g, key, x, y, w, h, tone, color, body = false, over = null) {
        if (!this.grain) return;
        const k = this.gain;
        // On a dark page the marks are light: a body is densest where it is lit
        const mark = body && this.isDark ? (t) => 0.6 - 0.85 * t : (t) => t;
        this.grain.place(ctx, g, key, x, y, w, h, (px, py) => { const t = tone(px, py); return t < 0 ? 0 : mark(t) * k; }, color, over);
    }

    paint(ctx, g, d, fill) { ctx.svg('path', { d, fill }, g); }
    stroke(ctx, g, d, color, width, extra = {}) { return ctx.svg('path', { d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linejoin': 'round', ...extra }, g); }

    /** A box in any position: paper, grain in its own axes, line. */
    box(ctx, g, pos, angle, w, h, t, { width = W.body, tone = face } = {}) {
        const c = ctx.map(pos), k = ctx.pxPerMetre, a = w * k, b = h * k;
        const d = dOf(['bl', 'br', 'tr', 'tl'].map(n => ctx.map(boxAnchor(pos, angle, w, h, n))));
        if (!t.hollow) {
            this.paint(ctx, g, d, BG);
            this.paint(ctx, g, d, t.base);
            const deg = Math.round(angle * 180 / Math.PI * 2) / 2, co = Math.cos(deg * Math.PI / 180), si = Math.sin(deg * Math.PI / 180);
            const bw = Math.abs(a * co) + Math.abs(b * si), bh = Math.abs(a * si) + Math.abs(b * co);
            const e = clamp(Math.min(a, b) * 0.09, 2, 6);
            // The light does not turn with the body
            this.shade(ctx, g, `box${deg}|${a.toFixed(1)}|${b.toFixed(1)}|${tone.name}`, c.x - bw / 2, c.y - bh / 2, bw, bh, (x, y) => {
                const dx = x - bw / 2, dy = y - bh / 2, u = dx * co - dy * si, v = dx * si + dy * co;
                if (Math.abs(u) > a / 2 || Math.abs(v) > b / 2) return -1;
                return tone(x / bw, y / bh, (a / 2 - u) / e, (b / 2 - v) / e);
            }, t.dots, true);
        }
        this.stroke(ctx, g, d, t.line, width);
    }

    ballAt(ctx, g, c, R, t, { width = W.body } = {}) {
        const d = discPath(c, R);
        if (!t.hollow) {
            this.paint(ctx, g, d, BG);
            this.paint(ctx, g, d, t.base);
            this.shade(ctx, g, `ball${R.toFixed(1)}`, c.x - R, c.y - R, 2 * R, 2 * R, (x, y) => sphere((x - R) / R, (y - R) / R), t.dots, true);
        }
        this.stroke(ctx, g, d, t.line, width);
    }

    /**
     * Label of a body: inside it without the page-coloured outline; beside it, on the side
     * with no arrows, when vectors leave its centre and would cover it.
     */
    inside(ctx, g, p, label, obj, half, size) {
        if (label === undefined || label === null || label === '') return;
        const r = ctx.r, dirs = [];
        if (obj && obj.id && r.states) r.states.forEach((s, o) => {
            if (o.on === obj.id && s && s.vec && !s.outOfPlane && s.mag > 1e-9 && this.scene._isShown(o)) dirs.push(norm({ x: s.vec.x, y: s.vec.y }));
            if (o.type === 'rope' && s && (o.from === obj.id || o.to === obj.id || String(o.from).startsWith(`${obj.id}.`) || String(o.to).startsWith(`${obj.id}.`))) dirs.push({ x: 0, y: 1 });
        });
        if (dirs.length) {
            const k = Math.SQRT1_2, sides = [[-1, 0], [1, 0], [0, 1], [-k, k], [k, k]];
            // Other bodies close by take their side too
            const px = ctx.pxPerMetre, me = r.states.get(obj), near = [];
            r.states.forEach((s, o) => {
                if (o === obj || !s || !MOVERS.includes(o.type) || !s.pos) return;
                const d = sub(s.pos, me.pos), L = len(d) * px;
                if (L > 1 && L < half.x + half.y + 90) near.push(norm(d));
            });
            const at = ([x, y], list) => Math.max(-1, ...list.map(d => d.x * x + d.y * y));
            const cost = (s) => Math.max(at(s, dirs), at(s, near) * 0.9);
            // The side stays while it is about as good as the best: labels must not jump about in motion
            this.sides = this.sides || new Map();
            let best = sides.reduce((a, b) => (cost(b) < cost(a) - 0.05 ? b : a));
            const kept = this.sides.get(obj.id);
            if (kept && cost(kept) < cost(best) + 0.45) best = kept;
            this.sides.set(obj.id, best);
            // Beside the body, never across its corner
            const x = p.x + Math.sign(best[0]) * (half.x + 6), y = p.y - (best[0] ? best[1] * half.y * 0.9 : best[1] * (half.y + 5));
            ctx.text(x, y, label, { color: ctx.ink, parent: g, size, anchor: best[0] < -0.1 ? 'end' : best[0] > 0.1 ? 'start' : 'middle', baseline: best[1] > 0.1 && !best[0] ? 'auto' : 'middle' });
            return;
        }
        ctx.text(p.x, p.y, label, { color: ctx.ink, parent: g, size });
    }

    /** Half width and height of a body's box on screen. */
    half(st, ctx) {
        const co = Math.abs(Math.cos(st.angle || 0)), si = Math.abs(Math.sin(st.angle || 0)), k = ctx.pxPerMetre / 2;
        if (!st.radius && !st.w) return { x: 6, y: 6 };
        return st.radius ? { x: st.radius * 2 * k, y: st.radius * 2 * k } : { x: (st.w * co + st.h * si) * k, y: (st.w * si + st.h * co) * k };
    }

    // ---------------------------------------------------------------- objects

    /** Draws an object in this look. False: the type's own render() does it. */
    render(obj, st, ctx, g) {
        const fn = this[`_${obj.type}`];
        if (!fn || (this.diagram && MOVERS.includes(obj.type) && obj.type !== 'particle')) return false;
        return fn.call(this, obj, st, ctx, g) !== false;
    }

    /** A fixed edge a→b (free side n): one line, and grain that fades away behind it. */
    edge(ctx, g, a, b, n, { color = INK, depth = BAND, width = W.fixed } = {}) {
        let A = ctx.map(a), B = ctx.map(b), L = Math.hypot(B.x - A.x, B.y - A.y), whole = true;
        if (L < 1) return;
        // A long level edge is drawn only where it shows, cut at whole periods of the grain:
        // seen from a moving frame, its grain still moves with it
        const wide = this.scene.svg.clientWidth || 0;
        if (this.grain && wide && Math.abs(A.y - B.y) < 0.01 && L > wide * 1.3) {
            const P = this.grain.period, q = Math.ceil(80 / P) * P, s = Math.sign(B.x - A.x), shown = Math.ceil((wide + 2 * q) / q) * q;
            const from = s > 0 ? A.x : B.x, to = from + L, x = Math.max(from, from + Math.floor((-q - from) / q) * q), end = Math.min(to, x + shown);
            whole = x <= from && end >= to;
            if (end - x < 1) return;
            [A, B] = s > 0 ? [{ x, y: A.y }, { x: end, y: A.y }] : [{ x: end, y: A.y }, { x, y: A.y }];
            L = end - x;
        }
        const u = { x: (B.x - A.x) / L, y: (B.y - A.y) / L }, into = { x: -n.x, y: n.y };
        const corners = [A, B, { x: B.x + into.x * depth, y: B.y + into.y * depth }, { x: A.x + into.x * depth, y: A.y + into.y * depth }];
        const x0 = Math.min(...corners.map(p => p.x)), y0 = Math.min(...corners.map(p => p.y)), w = Math.max(...corners.map(p => p.x)) - x0, h = Math.max(...corners.map(p => p.y)) - y0;
        if (this.grain) {
            const ox = A.x - x0, oy = A.y - y0, end = Math.min(30, L * 0.12);
            this.shade(ctx, g, `edge${f1(u.x)}|${f1(u.y)}|${f1(into.x)}|${f1(into.y)}|${depth}|${whole}`, x0, y0, w, h, (x, y) => {
                const s = (x - ox) * u.x + (y - oy) * u.y, z = (x - ox) * into.x + (y - oy) * into.y;
                if (z < 0 || z > depth || s < 0 || s > L) return -1;
                return 0.56 * (1 - z / depth) ** 1.4 * (whole ? smooth(0, end, Math.min(s, L - s) + end * 0.25) : 1);
            }, this.quiet(color));
        } else {
            // Without grain: short strokes, finer than the edge
            let d = '';
            for (let s = 5; s < L; s += 7) d += `M${f1(A.x + u.x * s)} ${f1(A.y + u.y * s)}l${f1(into.x * 6 - u.x * 5)} ${f1(into.y * 6 - u.y * 5)}`;
            this.stroke(ctx, g, d, mix(color, 45), 0.8);
        }
        this.stroke(ctx, g, dOf([A, B], false), color, width);
    }

    _ground(obj, st, ctx, g) { this.edge(ctx, g, st.a, st.b, st.n, { color: obj.color ? ctx.color(obj.color) : INK }); }
    _ceiling(obj, st, ctx, g) { this.edge(ctx, g, st.a, st.b, st.n, { color: obj.color ? ctx.color(obj.color) : INK, depth: 16 }); }
    _wall(obj, st, ctx, g) { this._ceiling(obj, st, ctx, g); }

    /** An incline: fixed, so its grain starts at the surface and fades inside. */
    _slope(obj, st, ctx, g) {
        const P = [st.base, st.foot, st.apex].map(ctx.map), c = obj.fill || obj.color, col = c ? ctx.color(c) : INK, d = dOf(P);
        this.paint(ctx, g, d, BG);
        if (!this.grain) this.paint(ctx, g, d, mix(col, this.isDark ? 12 : 4));
        const x0 = Math.min(...P.map(p => p.x)), y0 = Math.min(...P.map(p => p.y)), w = Math.max(...P.map(p => p.x)) - x0, h = Math.max(...P.map(p => p.y)) - y0;
        const [b, f, a] = P.map(p => ({ x: p.x - x0, y: p.y - y0 })), side = (p, q, x, y) => (q.x - p.x) * (y - p.y) - (q.y - p.y) * (x - p.x);
        const s = Math.sign(side(b, f, a.x, a.y)), L = Math.hypot(a.x - b.x, a.y - b.y), deep = Math.min(110, h * 0.7);
        this.shade(ctx, g, `slope${P.map(p => f1(p.x - x0) + f1(p.y - y0))}`, x0, y0, w, h, (x, y) => {
            const z = s * side(a, b, x, y) / L;
            if (z < 0 || s * side(b, f, x, y) < 0 || s * side(f, a, x, y) < 0) return -1;
            return 0.46 * Math.max(0, 1 - z / deep) ** 1.6;
        }, this.quiet(col));
        this.stroke(ctx, g, d, col, W.fixed);
        if (obj.label) { const p = ctx.map(st.pos); ctx.text(p.x, p.y, obj.label, { color: ctx.ink, parent: g }); }
    }

    _table(obj, st, ctx, g) {
        const t = this.of({ color: obj.color }, ctx), k = ctx.pxPerMetre;
        const th = Math.max(Math.min(0.12, st.h * 0.12), 8 / k), leg = Math.max(Math.min(0.12, st.w * 0.04), 7 / k), hh = st.h - th;
        const down = (p, d) => add(p, { x: 0, y: -d, z: 0 });
        // Legs are thin: a dark side is all the shading they take
        const post = function post(u) { return u > 0.55 ? 0.6 : 0.12; };
        [0.07, 0.93].forEach(f => this.box(ctx, g, down(lerp(st.tl, st.tr, f), th + hh / 2), 0, leg, hh, t, { width: 1.2, tone: post }));
        const sag = this.soft.sag !== undefined ? ctx.r.num(this.soft.sag, 'look sag') : 0;
        if (sag > 0) { this.bent(ctx, g, st, th, sag, t); return; }
        const slab = function slab(u, v) { return 0.1 + 0.5 * smooth(0.3, 1, v); };
        this.box(ctx, g, down(lerp(st.tl, st.tr, 0.5), th / 2), 0, st.w, th, t, { tone: slab });
    }

    /** A table top bent by the load at its middle, `sag` metres. */
    bent(ctx, g, st, th, sag, t) {
        const N = 40, y = (u) => { const s = clamp((u - 0.07) / 0.86, -0.08, 1.08), q = s < 0.5 ? s : 1 - s; return sag * (3 * q - 4 * q ** 3); };
        const row = (d) => Array.from({ length: N + 1 }, (_, i) => ctx.map(add(lerp(st.tl, st.tr, i / N), { x: 0, y: -y(i / N) - d, z: 0 })));
        const top = row(0), low = row(th), d = dOf([...top, ...low.reverse()]);
        this.paint(ctx, g, d, BG);
        const x0 = top[0].x, w = top[N].x - x0, y0 = Math.min(...top.map(p => p.y)), T = th * ctx.pxPerMetre, h = sag * ctx.pxPerMetre + T + 1;
        this.shade(ctx, g, `bent${(sag * ctx.pxPerMetre).toFixed(1)}`, x0, y0, w, h, (x, yy) => {
            const v = (yy + y0 - ctx.map(add(st.tl, { x: 0, y: -y(x / w), z: 0 })).y) / T;
            return v < 0 || v > 1 ? -1 : 0.1 + 0.5 * smooth(0.3, 1, v);
        }, t.dots, true);
        this.stroke(ctx, g, d, t.line, W.body);
    }

    _road(obj, st, ctx, g) {
        const w = st.width * ctx.pxPerMetre, closed = st.closed, pts = (closed ? st.points.slice(0, -1) : st.points).map(ctx.map), d = dOf(pts, !!closed);
        this.stroke(ctx, g, d, INK, w + 3);
        this.stroke(ctx, g, d, BG, w);
        const xs = pts.map(p => p.x), ys = pts.map(p => p.y), x0 = Math.min(...xs) - w / 2, y0 = Math.min(...ys) - w / 2, bw = Math.max(...xs) - x0 + w / 2, bh = Math.max(...ys) - y0 + w / 2;
        if (this.grain) {
            // Grain only along the edges: the lane stays clear for vectors
            const seg = pts.map((p, i) => [p, pts[(i + 1) % pts.length]]).slice(0, closed ? undefined : -1);
            const from = (x, y) => {
                let m = 1e4;
                const X = x + x0, Y = y + y0;
                for (const [p, q] of seg) {
                    const vx = q.x - p.x, vy = q.y - p.y, L2 = vx * vx + vy * vy || 1, s = ((X - p.x) * vx + (Y - p.y) * vy) / L2;
                    if (!closed && (s < 0 || s > 1) && (p === pts[0] || q === pts[pts.length - 1])) continue;
                    const c = clamp(s, 0, 1), e = Math.hypot(X - p.x - vx * c, Y - p.y - vy * c);
                    if (e < m) m = e;
                }
                return m;
            };
            // Distances from the centre line on a coarse net, filled in as they are needed
            const Q = 6, cols = Math.ceil(bw / Q) + 2, net = new Float32Array(cols * (Math.ceil(bh / Q) + 2)).fill(-1);
            const node = (i, j) => { const k = j * cols + i; if (net[k] < 0) net[k] = from(i * Q, j * Q); return net[k]; };
            this.shade(ctx, g, `road${pts.length}|${w.toFixed(1)}`, x0, y0, bw, bh, (x, y) => {
                const i = Math.floor(x / Q), j = Math.floor(y / Q), u = x / Q - i, v = y / Q - j;
                const m = (node(i, j) * (1 - u) + node(i + 1, j) * u) * (1 - v) + (node(i, j + 1) * (1 - u) + node(i + 1, j + 1) * u) * v;
                return m > w / 2 ? -1 : 0.06 + 0.5 * smooth(0.45, 1, m / (w / 2)) ** 2;
            }, this.quiet(INK));
        } else this.stroke(ctx, g, d, mix(INK, this.isDark ? 12 : 4), w);
        const off = (dd) => st.points.map((p, i, a) => add(p, scale(perp(norm(sub(a[i + 1] || a[i], a[i - 1] || a[i]))), dd)));
        for (let i = 1; i < st.lanes; i++) this.stroke(ctx, g, dOf(off(-st.width / 2 + i * st.width / st.lanes).map(ctx.map), false), mix(INK, 70), 1.3, { 'stroke-dasharray': '12 9' });
    }

    _block(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        this.box(ctx, g, st.pos, st.angle, st.w, st.h, this.of(obj, ctx));
        ctx.obstaclePath([...pts, pts[0]]);
        this.inside(ctx, g, ctx.map(st.pos), obj.label, obj, this.half(st, ctx));
    }

    _ball(obj, st, ctx, g) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre;
        if (!(this.soft.ball && this.squashed(obj, st, ctx, g, c, R))) this.ballAt(ctx, g, c, R, this.of(obj, ctx));
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        this.inside(ctx, g, c, obj.label, obj, this.half(st, ctx));
    }

    /**
     * An elastic ball pressed on a surface below it: flat where it touches, wider in the
     * middle so that its area stays the same. How flat depends only on how close the centre is.
     */
    squashed(obj, st, ctx, g, c, R) {
        const o = ctx.r.objects.find(q => q.type === 'ground'), s = o && ctx.r.states.get(o);
        if (!s) return false;
        const h = c.y === undefined ? R : ctx.map(s.a).y - c.y;
        if (!(h < R - 0.3) || h < R * 0.3) return false;
        const q = (R - h) / R, n = 2 + 5 * q, a = R * (1 + 0.62 * q), t = this.of(obj, ctx), N = 64;
        const pts = Array.from({ length: N }, (_, i) => {
            const th = 2 * Math.PI * i / N, co = Math.cos(th), si = Math.sin(th);
            if (si <= 0) return { x: c.x + a * co, y: c.y + R * (1 - 0.12 * q) * si };
            return { x: c.x + a * Math.sign(co) * Math.abs(co) ** (2 / n), y: c.y + h * si ** (2 / n) };
        });
        const d = dOf(pts), key = Math.round(q * 200);
        this.paint(ctx, g, d, BG);
        this.paint(ctx, g, d, t.base);
        this.shade(ctx, g, `squash${key}`, c.x - a, c.y - R, 2 * a, R + h, (x, y) => {
            const u = Math.abs(x - a) / a, v = (y - R) / (y < R ? R * (1 - 0.12 * q) : h), e = v > 0 ? n : 2, r = (u ** e + Math.abs(v) ** e) ** (1 / e);
            return r >= 1 ? -1 : sphere((x - a) / a * 0.999, v * Math.sqrt(Math.max(0, 1 - u * u)) * 0.999);
        }, t.dots, true);
        this.stroke(ctx, g, d, t.line, W.body);
        return true;
    }

    _particle(obj, st, ctx, g) {
        const c = ctx.map(st.pos), color = ctx.color(obj.color), rad = obj.radius !== undefined ? ctx.r.num(obj.radius, 'radius') : 5;
        ctx.svg('circle', { cx: c.x, cy: c.y, r: rad, fill: color, stroke: BG, 'stroke-width': 1.6 }, g);
        if (obj.label) {
            const off = Array.isArray(obj.labelOffset) ? obj.labelOffset : [rad + 4, rad + 4];
            ctx.text(c.x + off[0], c.y - off[1], obj.label, { anchor: 'start', baseline: 'auto', color, parent: g });
        }
    }

    /** A wheel that has rolled `s` metres: tyre, rim, hub, five spokes. */
    wheel(ctx, g, c, r, s) {
        const R = r * ctx.pxPerMetre, a = s / r; // screen angles grow clockwise: rolling to the right
        const tyre = clamp(R * 0.2, 1.6, 6), inner = R - tyre, dark = this.isDark;
        ctx.svg('circle', { cx: c.x, cy: c.y, r: R, fill: dark ? mix(INK, 88) : INK }, g);
        ctx.svg('circle', { cx: c.x, cy: c.y, r: inner, fill: BG }, g);
        if (R > 7) {
            this.shade(ctx, g, `wheel${R.toFixed(1)}`, c.x - inner, c.y - inner, 2 * inner, 2 * inner, (x, y) => {
                const u = (x - inner) / inner, v = (y - inner) / inner, q = Math.hypot(u, v);
                return q > 1 ? -1 : 0.62 * smooth(0.35, 1, q) * smooth(0.5, -0.9, u * 0.6 + v * 0.8); // in the shade of the tyre
            }, INK);
            let d = '';
            for (let k = 0; k < 5; k++) { const b = a + k * 2 * Math.PI / 5; d += `M${f1(c.x)} ${f1(c.y)}L${f1(c.x + inner * Math.cos(b))} ${f1(c.y + inner * Math.sin(b))}`; }
            this.stroke(ctx, g, d, INK, clamp(R * 0.07, 0.8, 1.6));
        }
        ctx.svg('circle', { cx: c.x, cy: c.y, r: Math.max(1.4, R * 0.17), fill: BG, stroke: INK, 'stroke-width': clamp(R * 0.08, 0.9, 1.6) }, g);
    }

    _cart(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        this.box(ctx, g, st.pos, st.angle, st.w, st.h, this.of(obj, ctx));
        ctx.obstaclePath([...pts, pts[0]]);
        const s = dot(st.pos, fromAngle(st.angle)), p = ctx.map(st.pos);
        st.axles.forEach(a => this.wheel(ctx, g, ctx.map(a), st.wr, s));
        this.inside(ctx, g, { x: p.x, y: p.y - st.wr * ctx.pxPerMetre * 0.25 }, obj.label, obj, this.half(st, ctx));
    }

    _car(obj, st, ctx, g) {
        const at = (u, v) => ctx.map(fromLocal(st.pos, st.angle, [u * st.w, v * st.h])), t = this.of(obj, ctx);
        const win = (uv) => { const d = dOf(uv.map(([u, v]) => at(u, v))); this.paint(ctx, g, d, mix(INK, this.isDark ? 30 : 82)); };
        // Bodywork: corners, and quadratic curves [control, end]
        const flat = (shape) => {
            const uv = [];
            shape.forEach(p => {
                if (typeof p[0] === 'number') { uv.push(p); return; }
                const a = uv[uv.length - 1], [c, b] = p;
                for (let i = 1; i <= 6; i++) { const s = i / 6; uv.push([0, 1].map(k => (1 - s) ** 2 * a[k] + 2 * s * (1 - s) * c[k] + s * s * b[k])); }
            });
            return uv;
        };
        const hull = (uv, tone, name) => {
            const P = uv.map(([u, v]) => at(u, v)), d = dOf(P), k = ctx.pxPerMetre, deg = Math.round(st.angle * 90 / Math.PI) * 2, co = Math.cos(deg * Math.PI / 180), si = Math.sin(deg * Math.PI / 180);
            this.paint(ctx, g, d, BG);
            this.paint(ctx, g, d, t.base);
            const a = st.w * k, b = st.h * k, bw = Math.abs(a * co) + Math.abs(b * si), bh = Math.abs(a * si) + Math.abs(b * co), c = ctx.map(st.pos);
            this.shade(ctx, g, `${name}${deg}|${a.toFixed(1)}`, c.x - bw / 2, c.y - bh / 2, bw, bh, (x, y) => {
                const dx = x - bw / 2, dy = y - bh / 2, u = (dx * co - dy * si) / a, v = -(dx * si + dy * co) / b;
                let inside = false;
                for (let i = 0, j = uv.length - 1; i < uv.length; j = i++) if ((uv[i][1] > v) !== (uv[j][1] > v) && u < (uv[j][0] - uv[i][0]) * (v - uv[i][1]) / (uv[j][1] - uv[i][1]) + uv[i][0]) inside = !inside;
                return inside ? tone(u, v, x / bw, y / bh) : -1;
            }, t.dots, true);
            this.stroke(ctx, g, d, t.line, W.body);
        };
        if (st.top) {
            [[0.3, 0.5], [0.3, -0.5], [-0.32, 0.5], [-0.32, -0.5]].forEach(([u, v]) => this.paint(ctx, g, dOf([at(u - 0.08, v - 0.06), at(u + 0.08, v - 0.06), at(u + 0.08, v + 0.06), at(u - 0.08, v + 0.06)]), INK));
            hull(flat([[-0.47, -0.5], [0.4, -0.5], [[0.5, -0.48], [0.5, -0.25]], [0.5, 0.25], [[0.5, 0.48], [0.4, 0.5]], [-0.47, 0.5], [[-0.5, 0.48], [-0.5, 0.3]], [-0.5, -0.3], [[-0.5, -0.48], [-0.47, -0.5]]]), (u, v, x, y) => 0.05 + 0.5 * smooth(0.3, 1.8, x + y), 'top');
            win([[0.06, -0.36], [0.24, -0.42], [0.24, 0.42], [0.06, 0.36]]);
            win([[-0.28, -0.35], [-0.4, -0.38], [-0.4, 0.38], [-0.28, 0.35]]);
        } else {
            hull(flat([[-0.5, -0.5], [0.5, -0.5], [0.5, -0.05], [[0.49, 0.08], [0.36, 0.11]], [0.2, 0.15], [[0.1, 0.49], [-0.02, 0.5]], [-0.24, 0.5], [[-0.37, 0.5], [-0.42, 0.15]], [[-0.5, 0.13], [-0.5, 0]]]),
                (u, v) => (v > 0.13 ? 0.06 : 0.1 + 0.62 * smooth(0.08, -0.5, v)), 'side');
            win([[0.145, 0.17], [0.03, 0.42], [-0.1, 0.42], [-0.1, 0.17]]);
            win([[-0.14, 0.17], [-0.14, 0.42], [-0.27, 0.42], [-0.35, 0.17]]);
            const s = dot(st.pos, fromAngle(st.angle));
            st.axles.forEach(a => this.wheel(ctx, g, ctx.map(a), st.wr, s));
        }
        const box = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        ctx.obstaclePath([...box, box[0]]);
        this.inside(ctx, g, ctx.map(st.pos), obj.label, obj, this.half(st, ctx));
    }

    pin(ctx, g, p, r = 3) { ctx.svg('circle', { cx: p.x, cy: p.y, r, fill: BG, stroke: INK, 'stroke-width': 1.5 }, g); }

    /** A bar with round ends: light along its upper side, dark along the lower one. */
    _rod(obj, st, ctx, g) {
        const w = obj.width !== undefined ? ctx.r.num(obj.width, 'rod width') : 8, t = this.of({ color: obj.color }, ctx);
        const a = ctx.map(st.a), b = ctx.map(st.b), L = Math.hypot(b.x - a.x, b.y - a.y) || 1, line = (sw, stroke) => ctx.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke, 'stroke-width': sw, 'stroke-linecap': 'round' }, g);
        line(w + 1.4, t.line); line(w - 1.6, BG); line(w - 1.6, t.base);
        const u = { x: (b.x - a.x) / L, y: (b.y - a.y) / L }, s = u.x >= 0 ? 1 : -1, r = (w - 1.6) / 2, x0 = Math.min(a.x, b.x) - r, y0 = Math.min(a.y, b.y) - r;
        this.shade(ctx, g, `rod${u.x.toFixed(2)}${u.y.toFixed(2)}`, x0, y0, Math.abs(b.x - a.x) + 2 * r, Math.abs(b.y - a.y) + 2 * r, (x, y) => {
            const dx = x + x0 - a.x, dy = y + y0 - a.y, z = s * (dy * u.x - dx * u.y) / r, k = dx * u.x + dy * u.y;
            return Math.abs(z) > 1 || k < 0 || k > L ? -1 : 0.62 * smooth(-0.3, 0.9, z);
        }, t.dots, true);
        ctx.obstaclePath([st.a, st.b]);
        if (st.pivot) this.pin(ctx, g, ctx.map(st.pivot));
        if (obj.label) { const c = ctx.map(st.pos), n = perp(st.frame.t); ctx.text(c.x + n.x * (w + 10), c.y - n.y * (w + 10), obj.label, { color: ctx.ink, parent: g }); }
    }

    /** Something flat and round that turns: a rim, a sunken face, three holes that show by how much. */
    turning(ctx, g, obj, st, a) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, t = this.of(obj, ctx), rim = clamp(R * 0.14, 2.5, 9), q = R - rim, d = discPath(c, R);
        this.paint(ctx, g, d, BG);
        this.paint(ctx, g, d, t.base);
        this.shade(ctx, g, `disk${R.toFixed(1)}`, c.x - R, c.y - R, 2 * R, 2 * R, (x, y) => {
            const u = (x - R) / R, v = (y - R) / R, r = Math.hypot(u, v), l = (u * 0.61 + v * 0.79) / (r || 1);
            if (r > 1) return -1;
            // The rim faces outwards, the step inside it faces inwards
            if (r > q / R) return 0.34 + 0.34 * l;
            return clamp(0.1 + 0.14 * (u * 0.61 + v * 0.79) + 0.55 * smooth(q / R - 0.2, q / R, r) * Math.max(0, -l), 0, 1);
        }, t.dots, true);
        this.stroke(ctx, g, d, t.line, W.body);
        this.stroke(ctx, g, discPath(c, q), t.line, W.fine);
        let h = '';
        for (let k = 0; k < 3; k++) { const b = a + k * 2 * Math.PI / 3; h += discPath({ x: c.x + 0.52 * R * Math.cos(b), y: c.y - 0.52 * R * Math.sin(b) }, R * 0.15); }
        ctx.svg('path', { d: h, fill: BG, stroke: t.line, 'stroke-width': W.fine }, g);
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        return { c, R, t };
    }

    _disk(obj, st, ctx, g) {
        const { c, R, t } = this.turning(ctx, g, obj, st, st.angle), m = ctx.map(add(st.pos, fromAngle(st.angle, st.radius)));
        ctx.svg('line', { x1: c.x + (m.x - c.x) * 0.86, y1: c.y + (m.y - c.y) * 0.86, x2: m.x, y2: m.y, stroke: t.line, 'stroke-width': 2.4 }, g);
        this.pin(ctx, g, c, obj.pivot === false ? 2 : 3);
        if (obj.label) ctx.text(c.x, c.y + R + 14, obj.label, { color: ctx.ink, parent: g });
    }

    _pulley(obj, st, ctx, g) {
        // Turned by the rope that has run over it: its first straight piece, in radii
        let a = 0;
        const r = ctx.r, rope = r.objects.find(o => o.type === 'rope' && [].concat(o.over || []).some(p => String(p).split(':')[0].trim() === obj.id)), rs = rope ? r.stateOf(rope) : null;
        if (rs && rs.segments && rs.arcs && rs.arcs[0]) a = dist(rs.segments[0].a, rs.segments[0].b) / st.radius * (rs.arcs[0].side === 'ccw' ? -1 : 1);
        const { c, R } = this.turning(ctx, g, obj, st, a);
        if (st.hang) {
            const h = ctx.map(st.hang), d = dOf([h, c], false);
            this.stroke(ctx, g, d, INK, 5); this.stroke(ctx, g, d, BG, 2.4);
        }
        this.pin(ctx, g, c, 3.2);
        if (obj.label) ctx.text(c.x + R + 8, c.y, obj.label, { anchor: 'start', color: ctx.ink, parent: g });
    }

    _hinge(obj, st, ctx, g) {
        const k = 0.18, l = add(st.pos, { x: -k, y: -k * 1.6, z: 0 }), rr = add(st.pos, { x: k, y: -k * 1.6, z: 0 });
        const P = [st.pos, rr, l].map(ctx.map), d = dOf(P);
        this.edge(ctx, g, add(l, { x: -k * 0.8, y: 0, z: 0 }), add(rr, { x: k * 0.8, y: 0, z: 0 }), { x: 0, y: 1 }, { depth: 14 });
        this.paint(ctx, g, d, BG);
        const w = P[1].x - P[2].x, h = P[1].y - P[0].y;
        this.shade(ctx, g, 'hinge', P[2].x, P[0].y, w, h, (x, y) => (Math.abs(x - w / 2) > w / 2 * y / h ? -1 : x > w / 2 ? 0.55 : 0.15), INK);
        this.stroke(ctx, g, d, INK, W.body);
        this.pin(ctx, g, ctx.map(st.pos));
    }

    _pendulum(obj, st, ctx, g) {
        const line = (p, q, color, w, x) => this.stroke(ctx, g, dOf([ctx.map(p), ctx.map(q)], false), color, w, x);
        if (obj.support !== false) this.edge(ctx, g, add(st.pivot, { x: 0.35, y: 0, z: 0 }), add(st.pivot, { x: -0.35, y: 0, z: 0 }), { x: 0, y: -1 }, { depth: 14 });
        if (obj.showVertical !== false && Math.abs(st.angle) > 1e-6) line(st.pivot, add(st.pivot, { x: 0, y: -st.length, z: 0 }), mix(INK, 45), W.fine, { 'stroke-dasharray': '4 4' });
        line(st.pivot, st.bob, obj.color ? ctx.color(obj.color) : INK, 1.2);
        ctx.obstaclePath([st.pivot, st.bob]);
        const c = ctx.map(st.bob);
        this.ballAt(ctx, g, c, st.bobRadius * ctx.pxPerMetre, this.of({ color: st.bobCfg.color || obj.color }, ctx));
        ctx.obstaclePath(circlePoints(st.bob, st.bobRadius));
        this.pin(ctx, g, ctx.map(st.pivot), 2.4);
        this.inside(ctx, g, c, obj.label !== undefined ? obj.label : st.bobCfg.label);
        if (obj.angleLabel && Math.abs(st.angle) > 1e-6) ctx.angleMark(st.angleSpec, { label: obj.angleLabel, radius: 34 }, g);
    }

    /** A helix seen from the side is a sine wave: the half of each coil behind is paler. */
    _spring(obj, st, ctx, g) {
        const A = ctx.map(st.a), B = ctx.map(st.b), L = Math.hypot(B.x - A.x, B.y - A.y);
        if (L < 1) return true;
        const u = { x: (B.x - A.x) / L, y: (B.y - A.y) / L }, n = { x: -u.y, y: u.x };
        const N = Math.max(1, Math.round(obj.coils !== undefined ? ctx.r.num(obj.coils, 'spring coils') : 8));
        const amp = (obj.width !== undefined ? ctx.r.num(obj.width, 'spring width') : 0.24) / 2 * ctx.pxPerMetre;
        const lead = Math.min(L * 0.1, 14), run = L - 2 * lead, K = 12;
        const at = (th) => { const s = lead + run * th / (2 * Math.PI * N) , y = amp * Math.cos(th); return { x: A.x + u.x * s + n.x * y, y: A.y + u.y * s + n.y * y }; };
        const arc = (t0) => dOf(Array.from({ length: K + 1 }, (_, i) => at(t0 + Math.PI * i / K)), false);
        let front = '', back = '';
        for (let i = 0; i < N; i++) { front += arc(2 * Math.PI * i); back += arc(2 * Math.PI * i + Math.PI); }
        const color = obj.color ? ctx.color(obj.color) : INK, p0 = at(0), p1 = at(2 * Math.PI * N), w = clamp(run / N * 0.16, 1.3, 2.2), cap = { 'stroke-linecap': 'round' };
        const hook = (E, p, s) => `M${f1(E.x)} ${f1(E.y)}L${f1(E.x + u.x * s * lead * 0.55)} ${f1(E.y + u.y * s * lead * 0.55)}L${f1(p.x)} ${f1(p.y)}`;
        this.stroke(ctx, g, back, mix(color, 45), w, cap);
        this.stroke(ctx, g, front, BG, w + 2);
        this.stroke(ctx, g, hook(A, p0, 1) + front + hook(B, p1, -1), color, w, cap);
        ctx.obstaclePath(st.points);
        if (obj.label) ctx.text((A.x + B.x) / 2 + st.frame.n.x * 22, (A.y + B.y) / 2 - st.frame.n.y * 22, obj.label, { color: ctx.ink, parent: g });
        return true;
    }

    /** A trace: a fine line with a bead at equal intervals of time (far apart = fast). */
    _trace(obj, st, ctx, g) {
        if (obj.dash !== undefined) return false;
        const color = obj.color ? ctx.color(obj.color) : this.bodyColor(obj.of, ctx), pts = st.points.map(ctx.map);
        this.stroke(ctx, g, dOf(pts, false), color, W.fine, { opacity: 0.55 });
        if (!st.times) return true;
        const tl = ctx.r.timeline, step = beadStep(tl ? tl.tEnd : 1);
        let d = '';
        st.times.forEach((t, i) => { if (i && Math.floor(t / step + 1e-6) !== Math.floor(st.times[i - 1] / step + 1e-6)) d += discPath(pts[i], 1.7); });
        if (d) ctx.svg('path', { d, fill: color, opacity: 0.85 }, g);
        return true;
    }

    /** Ghosts: fine outlines, in one path unless their opacity changes. */
    _ghosts(obj, st, ctx, g) {
        const last = st.items.length - 1;
        if ([].concat(obj.vectors || []).length || last < 0) return false;
        const color = this.bodyColor(st.body.id, ctx);
        ctx.svg('path', { d: st.items.map(i => this.outline(st.body, i.state, ctx)).join(''), fill: 'none', stroke: color, 'stroke-width': 1, opacity: 0.4 }, g);
        st.items.forEach((item, i) => {
            if (obj.labels !== 't' && !Array.isArray(obj.labels)) return;
            const text = Array.isArray(obj.labels) ? obj.labels[i] : `${Number(item.t.toFixed(2))} s`, c = ctx.map(item.state.com || item.state.pos);
            if (text !== undefined) ctx.text(c.x, c.y - this.half(item.state, ctx).y - 9, String(text), { color: 'var(--mp-muted)', size: 11, parent: g });
        });
        return true;
    }

    bodyColor(id, ctx) {
        const b = ctx.r.objectById(id), c = b && (b.color || (b.bob && b.bob.color));
        return c ? ctx.color(c) : INK;
    }

    /** Outline of a body (path data). */
    outline(obj, st, ctx) {
        const k = ctx.pxPerMetre;
        if (obj.type === 'ball') return discPath(ctx.map(st.pos), st.radius * k);
        if (obj.type === 'pendulum') return discPath(ctx.map(st.bob), st.bobRadius * k);
        if (obj.type === 'particle') return discPath(ctx.map(st.pos), obj.radius !== undefined ? ctx.r.num(obj.radius, 'radius') : 5);
        if (!st.w || !st.h) return '';
        return dOf(['bl', 'br', 'tr', 'tl'].map(a => ctx.map(boxAnchor(st.pos, st.angle, st.w, st.h, a))));
    }

    /** Bar of an energy chart: solid, because it is a quantity. */
    energyBar(ctx, g, x, y, w, h, color) {
        ctx.svg('rect', { x, y, width: w, height: h, fill: color }, g);
    }

    // ---------------------------------------------------------------- vectors

    /** An arrow in one solid colour, on a page-coloured edge that separates it from what it crosses. */
    arrow(ctx, s0, s1, opts, g) {
        const { color, head = 'filled', dash, opacity } = opts, vector = 'label' in opts; // axes and dimension lines too
        const w = opts.width || 2, dx = s1.x - s0.x, dy = s1.y - s0.y, L = Math.hypot(dx, dy), grp = ctx.svg('g', opacity !== undefined ? { opacity } : {}, g);
        if (L < 0.5) return grp;
        const u = { x: dx / L, y: dy / L }, n = { x: -u.y, y: u.x }, at = (s, o) => ({ x: s0.x + u.x * s + n.x * o, y: s0.y + u.y * s + n.y * o });
        const hl = Math.min(vector ? 14 : 11, L * 0.62), hw = hl * 0.3, open = head === 'open';
        const heads = head === 'double' && L > 2 * hl ? [L, L - hl * 0.85] : [L];
        const tip = open ? dOf([at(L - hl * 0.85, hw * 1.15), at(L, 0), at(L - hl * 0.85, -hw * 1.15)], false) : heads.map(h => dOf([at(h, 0), at(h - hl, hw), at(h - hl * 0.76, 0), at(h - hl, -hw)])).join('');
        const shaft = dOf([s0, at(open ? L - 1 : L - hl * 0.7, 0)], false);
        this.stroke(ctx, grp, shaft + tip, BG, w + 4);
        this.stroke(ctx, grp, shaft, color, w, { 'stroke-dasharray': dash });
        ctx.svg('path', { d: tip, fill: open ? 'none' : color, stroke: open ? color : 'none', 'stroke-width': w }, grp);
        if (ctx.obstacle && !opts.noObstacle) ctx.obstacle(s0, s1);
        return grp;
    }

    // ------------------------------------------------------- under the bodies

    /** Contact shadows: the ground is denser under a body, less the higher the body. */
    drawCues(ctx, states, groups) {
        const s = this.scene, r = ctx.r, view = s.viewport && s.viewport.def && s.viewport.def.view;
        if (this.diagram || this.top || !this.grain || (view && view !== 'front')) return;
        r.objects.filter(o => MOVERS.includes(o.type) && o.type !== 'particle' && states.get(o) && s._isShown(o) && s._inView(o))
            .forEach(o => this.contact(o, states.get(o), ctx, states, groups.environment));
    }

    contact(obj, st, ctx, states, g) {
        const px = ctx.pxPerMetre, p = st.bob || st.pos, rad = st.bobRadius || st.radius, co = Math.abs(Math.cos(st.angle || 0)), si = Math.abs(Math.sin(st.angle || 0));
        const halfW = rad ? rad * 0.85 : (st.w * co + st.h * si) / 2, halfH = rad || (st.w * si + st.h * co) / 2 + (st.wr || 0);
        const on = obj.on && ctx.r.objectById(String(obj.on).split('.')[0]);
        if (on && !['ground', 'slope'].includes(on.type)) return; // it rests on something else
        let best = null;
        ctx.r.objects.forEach(o => {
            const s = ['ground', 'slope'].includes(o.type) && states.get(o);
            if (!s) return;
            // Ends as this view sees them (it may be the view of a moving frame)
            const slope = o.type === 'slope', a = slope ? s.base : s.a, b = slope ? s.apex : s.b, u = (p.x - a.x) / (b.x - a.x || 1e-9);
            if (u < 0 || u > 1) return;
            const y = a.y + (b.y - a.y) * u;
            if (p.y < y || (best && best.y > y)) return;
            best = { y, h: p.y - y, a, b, u, foot: slope ? s.foot : null };
        });
        if (!best) return;
        const gap = st.support ? 0 : Math.max(0, best.h - halfH) * px, k = Math.round(10 / (1 + gap / 20)) / 10;
        if (k < 0.25) return;
        const A = ctx.map(best.a), B = ctx.map(best.b), L = Math.hypot(B.x - A.x, B.y - A.y), t = { x: (B.x - A.x) / L, y: (B.y - A.y) / L };
        const hw = Math.round((st.support && !rad ? st.w / 2 : halfW) * px * (1.1 + (1 - k) * 0.25)), D = 13, c = { x: A.x + (B.x - A.x) * best.u, y: A.y + (B.y - A.y) * best.u };
        const m = { x: t.y > 0 ? -t.y : -t.y, y: t.x }; // into the ground
        const into = m.y > 0 ? m : { x: -m.x, y: -m.y }, w = Math.abs(t.x) * 2 * hw + Math.abs(into.x) * D, h = Math.abs(t.y) * 2 * hw + into.y * D;
        const ends = [A, B, best.foot ? ctx.map(best.foot) : A];
        const over = { x: Math.min(...ends.map(q => q.x)) + (best.foot ? 0 : Math.min(0, into.x * BAND)), y: Math.min(...ends.map(q => q.y)) };
        const x0 = c.x - Math.abs(t.x) * hw + Math.min(0, into.x * D), y0 = c.y - Math.abs(t.y) * hw, ox = c.x - x0, oy = c.y - y0;
        this.shade(ctx, g, `shadow${k}|${hw}|${t.x.toFixed(2)}|${t.y.toFixed(2)}`, x0, y0, w, h, (x, y) => {
            const s = ((x - ox) * t.x + (y - oy) * t.y) / hw, z = ((x - ox) * into.x + (y - oy) * into.y) / D;
            return z * D < 1 ? -1 : k * 0.92 * (1 - smooth(0.1, 1, Math.hypot(s, z)));
        }, this.isDark ? BG : mix(INK, 78), false, over);
    }
}

/** A round interval of time giving about 20 beads over a run. */
function beadStep(tEnd) {
    const want = tEnd / 20;
    return [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10].find(s => s >= want) || 20;
}
