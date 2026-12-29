/**
 * Look: a refined drawing of the same scene (prototype, opt-in), after topographic maps.
 *
 *   "look": "map"                               relief line, shore lines under what is fixed
 *   "look": "tint"                              the same, with a pale flat tint on bodies
 *   "look": { "ground": "ticks" }               "shore" (default), "ticks" or "bare"
 *   "look": { "levels": 1, "scale": true }      also: height lines every metre, a scale bar
 *   MatephisPhysics.look = …                    the same for every scene of a page
 *
 * One idea: depth comes from the weight of the line, not from shading. An outline is thin
 * towards the light (upper left) and thicker away from it, as in relief contours. Fixed
 * surfaces have fine lines that follow the edge and fade, as along a coast. Nothing else is added.
 *
 * Without a look nothing here runs and scenes are drawn by their own render(). A look only
 * replaces the drawing: geometry, anchors and labels stay with the object types.
 */
import { add, sub, scale, norm, perp, lerp, dist, len, fromLocal, fromAngle, dot } from './vec.js';
import { boxAnchor } from './anchors.js';
import { circlePoints } from '../objects/shared.js';

const BG = 'var(--mp-plot-bg, #fff)';
const INK = 'var(--physics-ink, #05080a)';
const mix = (c, p, other = BG) => `color-mix(in oklab, ${c} ${p}%, ${other})`;
const f1 = (v) => v.toFixed(2);
const dOf = (pts, close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`).join('') + (close ? 'Z' : '');
const discPath = (c, R) => `M${f1(c.x - R)} ${f1(c.y)}a${f1(R)} ${f1(R)} 0 1 0 ${f1(2 * R)} 0a${f1(R)} ${f1(R)} 0 1 0 ${f1(-2 * R)} 0Z`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const MOVERS = ['block', 'ball', 'cart', 'car', 'particle', 'pendulum'];
const NAMES = { map: {}, tint: { tint: true } };
const GROUNDS = ['shore', 'ticks', 'bare'];
/** Line widths: outline towards the light and away from it, fixed edges, lines that only explain. */
const W = { lit: 1, shade: 2.6, fixed: 1.6, fine: 0.9 };
/** Shore lines behind a fixed edge: distance (px) and strength (%). */
const SHORE = [[3.5, 46], [8, 22]];
/** Ticks behind a fixed edge (px): distance, size. */
const TICK = { step: 7, size: 5 };
/** Direction towards the light on the screen: upper left. */
const SUN = { x: -0.61, y: -0.79 };

/**
 * Outline of a closed shape whose width follows the light, as one filled path (even-odd).
 * @param {{x, y}[]} P - corners on the screen
 * @param {(n) => number} width - width for an outward normal
 */
export function reliefPath(P, width) {
    let area = 0;
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; area += p.x * q.y - q.x * p.y; });
    const s = Math.sign(area) || 1, N = P.length;
    const edges = P.map((p, i) => {
        const q = P[(i + 1) % N], L = Math.hypot(q.x - p.x, q.y - p.y) || 1, n = { x: s * (q.y - p.y) / L, y: -s * (q.x - p.x) / L };
        return { n, w: width(n) };
    });
    // A corner moved inwards by the widths of its two edges
    const corner = (i, out) => {
        const a = edges[(i + N - 1) % N], b = edges[i], da = out ? -0.5 : a.w - 0.5, db = out ? -0.5 : b.w - 0.5, det = a.n.x * b.n.y - a.n.y * b.n.x;
        if (Math.abs(det) < 0.2) { const m = norm(add(a.n, b.n)), d = (da + db) / 2; return { x: P[i].x - m.x * d, y: P[i].y - m.y * d }; }
        return { x: P[i].x - (da * b.n.y - db * a.n.y) / det, y: P[i].y - (a.n.x * db - b.n.x * da) / det };
    };
    return dOf(P.map((_, i) => corner(i, true))) + dOf(P.map((_, i) => corner(i, false)));
}

const ring = (c, R, n = clamp(Math.round(R * 1.6), 28, 90)) => Array.from({ length: n }, (_, i) => ({ x: c.x + R * Math.cos(2 * Math.PI * i / n), y: c.y + R * Math.sin(2 * Math.PI * i / n) }));

export class Look {
    constructor(cfg, scene) {
        this.scene = scene;
        this.tint = !!cfg.tint;
        // Shore lines look the same wherever they slide: a surface seen from a moving frame needs marks that move
        this.ground = cfg.ground || (scene.config.frames ? 'ticks' : 'shore');
        this.levels = cfg.levels;
        this.scaleBar = !!cfg.scale;
        this.soft = cfg.soft || {};
        const objs = Array.isArray(scene.config.objects) ? scene.config.objects : [];
        // A still scene with nothing to rest on is a diagram (squares, strips of paper): areas, not bodies
        this.diagram = scene.config.time === undefined && !scene.config.state
            && !objs.some(o => o && ['ground', 'slope', 'table', 'ceiling', 'wall', 'road', 'pendulum', 'spring', 'rod', 'disk'].includes(o.type));
    }

    static of(scene, fallback) {
        let cfg = scene.config.look !== undefined ? scene.config.look : fallback;
        if (!cfg || cfg === 'classic') return null;
        if (typeof cfg === 'string' && Object.hasOwn(NAMES, cfg)) cfg = NAMES[cfg];
        if (typeof cfg !== 'object' || Array.isArray(cfg) || (cfg.ground !== undefined && !GROUNDS.includes(cfg.ground))) {
            scene._addWarning(`look: use "classic", ${Object.keys(NAMES).map(n => `"${n}"`).join(', ')}; ground: ${GROUNDS.map(n => `"${n}"`).join(', ')}`);
            return null;
        }
        return new Look(cfg, scene);
    }

    get isDark() { return this.scene._isDark(); }

    // ------------------------------------------------------------------ bodies

    /** Line and paper of an object. The pure colours are left to the vectors. */
    of(obj, ctx) {
        const own = typeof obj.fill === 'string' && obj.fill !== 'none' && !/^#[0-9a-f]{8}$/i.test(obj.fill) ? obj.fill : null;
        const c = own || obj.color, col = c ? ctx.color(c) : null;
        return {
            line: col ? mix(col, this.isDark ? 90 : 78, INK) : INK,
            base: !this.tint ? BG : col ? mix(col, this.isDark ? 24 : 12) : mix(INK, this.isDark ? 13 : 6),
            hollow: obj.fill === 'none',
        };
    }

    paint(ctx, g, d, fill) { ctx.svg('path', { d, fill }, g); }
    stroke(ctx, g, d, color, width, extra = {}) { return ctx.svg('path', { d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linejoin': 'round', ...extra }, g); }

    /** A body: paper and relief line. The light does not turn with the body. */
    body(ctx, g, P, t) {
        const xs = P.map(p => p.x), ys = P.map(p => p.y), size = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
        const thick = clamp(1.4 + size / 32, 1.5, W.shade), side = this.isDark ? -1 : 1; // on a dark page the line is light: heavier where it is lit
        if (!t.hollow) this.paint(ctx, g, dOf(P), t.base);
        ctx.svg('path', { d: reliefPath(P, n => W.lit + (thick - W.lit) * ((1 - side * (n.x * SUN.x + n.y * SUN.y)) / 2) ** 1.4), fill: t.line, 'fill-rule': 'evenodd' }, g);
    }

    /** A box in any position. */
    box(ctx, g, pos, angle, w, h, t) { this.body(ctx, g, ['bl', 'br', 'tr', 'tl'].map(n => ctx.map(boxAnchor(pos, angle, w, h, n))), t); }
    ballAt(ctx, g, c, R, t) { this.body(ctx, g, ring(c, R), t); }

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
    // ---------------------------------------------------------------- objects

    /** Draws an object in this look. False: the type's own render() does it. */
    render(obj, st, ctx, g) {
        const fn = this[`_${obj.type}`];
        if (!fn || (this.diagram && MOVERS.includes(obj.type) && obj.type !== 'particle')) return false;
        return fn.call(this, obj, st, ctx, g) !== false;
    }

    /**
     * A fixed edge a→b (free side n): one line, and what tells which side is solid.
     * @param {[number, number]} [slant] - how much shorter a line gets at a and at b, for each px of depth
     * @param {boolean} [quiet] - no shore lines: something else already shows the solid side
     */
    edge(ctx, g, a, b, n, { color = INK, slant = [0, 0], quiet = false } = {}) {
        const A = ctx.map(a), B = ctx.map(b), L = Math.hypot(B.x - A.x, B.y - A.y);
        if (L < 1) return;
        const u = { x: (B.x - A.x) / L, y: (B.y - A.y) / L }, into = { x: -n.x, y: n.y }, at = (s, z) => ({ x: A.x + u.x * s + into.x * z, y: A.y + u.y * s + into.y * z });
        if (this.ground === 'shore') {
            if (!quiet) SHORE.forEach(([z, k]) => {
                const s0 = z * slant[0], s1 = L - z * slant[1];
                if (s1 - s0 > 4) this.stroke(ctx, g, dOf([at(s0, z), at(s1, z)], false), mix(color, k), 0.8);
            });
        } else if (this.ground === 'ticks') {
            const w = this.scene.svg.clientWidth || this.scene.width || 1e4, { step, size } = TICK;
            let d = '';
            for (let s = step; s < L; s += step) {
                const p = at(s, 0), q = at(s - size * 0.7, size);
                if (p.x > -10 && p.x < w + 10 && s - size * 0.7 > size * slant[0] && s < L - size * slant[1]) d += `M${f1(p.x)} ${f1(p.y)}L${f1(q.x)} ${f1(q.y)}`;
            }
            this.stroke(ctx, g, d, mix(color, 45), 0.8);
        }
        this.stroke(ctx, g, dOf([A, B], false), color, W.fixed);
    }

    _ground(obj, st, ctx, g) { this.edge(ctx, g, st.a, st.b, st.n, { color: obj.color ? ctx.color(obj.color) : INK }); }
    _ceiling(obj, st, ctx, g) { this._ground(obj, st, ctx, g); }
    _wall(obj, st, ctx, g) { this._ground(obj, st, ctx, g); }

    /** An incline: only the side that carries the bodies is a fixed edge. */
    _slope(obj, st, ctx, g) {
        const c = obj.fill || obj.color, col = c ? ctx.color(c) : INK, P = [st.base, st.foot, st.apex].map(ctx.map);
        this.paint(ctx, g, dOf(P), this.tint ? mix(col, this.isDark ? 10 : 4) : BG);
        this.stroke(ctx, g, dOf(P), col, W.fine);
        const t = norm(sub(st.apex, st.base)), m = perp(t), n = dot(m, sub(st.foot, st.base)) > 0 ? scale(m, -1) : m, tan = Math.tan(st.alpha);
        this.edge(ctx, g, st.base, st.apex, n, { color: col, slant: [1 / tan, tan], quiet: this.tint });
        if (obj.label) { const p = ctx.map(st.pos); ctx.text(p.x, p.y, obj.label, { color: ctx.ink, parent: g }); }
    }

    _table(obj, st, ctx, g) {
        const t = this.of({ color: obj.color }, ctx), k = ctx.pxPerMetre;
        const th = Math.max(Math.min(0.1, st.h * 0.1), 6 / k), leg = Math.max(Math.min(0.08, st.w * 0.03), 5 / k), hh = st.h - th;
        const down = (p, d) => add(p, { x: 0, y: -d, z: 0 });
        [0.07, 0.93].forEach(f => this.box(ctx, g, down(lerp(st.tl, st.tr, f), th + hh / 2), 0, leg, hh, t));
        const sag = this.soft.sag !== undefined ? ctx.r.num(this.soft.sag, 'look sag') : 0;
        if (!(sag > 0)) { this.box(ctx, g, down(lerp(st.tl, st.tr, 0.5), th / 2), 0, st.w, th, t); return; }
        // Bent by the load at its middle, `sag` metres, between its two legs
        const N = 40, y = (u) => { const s = clamp((u - 0.07) / 0.86, -0.08, 1.08), q = s < 0.5 ? s : 1 - s; return sag * (3 * q - 4 * q ** 3); };
        const row = (d) => Array.from({ length: N + 1 }, (_, i) => ctx.map(add(lerp(st.tl, st.tr, i / N), { x: 0, y: -y(i / N) - d, z: 0 })));
        this.body(ctx, g, [...row(0), ...row(th).reverse()], t);
    }

    /** A road is a cased line, as on a map. */
    _road(obj, st, ctx, g) {
        const w = st.width * ctx.pxPerMetre, closed = st.closed, pts = (closed ? st.points.slice(0, -1) : st.points).map(ctx.map), d = dOf(pts, !!closed);
        this.stroke(ctx, g, d, INK, w + 2.4);
        this.stroke(ctx, g, d, this.tint ? mix(INK, this.isDark ? 10 : 4) : BG, w);
        const off = (dd) => st.points.map((p, i, a) => add(p, scale(perp(norm(sub(a[i + 1] || a[i], a[i - 1] || a[i]))), dd)));
        for (let i = 1; i < st.lanes; i++) this.stroke(ctx, g, dOf(off(-st.width / 2 + i * st.width / st.lanes).map(ctx.map), false), mix(INK, 60), W.fine, { 'stroke-dasharray': '10 7' });
    }

    _block(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        this.box(ctx, g, st.pos, st.angle, st.w, st.h, this.of(obj, ctx));
        ctx.obstaclePath([...pts, pts[0]]);
        this.inside(ctx, g, ctx.map(st.pos), obj.label, obj, this.half(st, ctx));
    }

    _ball(obj, st, ctx, g) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, t = this.of(obj, ctx), flat = this.soft.ball && this.squashed(ctx, c, R);
        if (flat) this.body(ctx, g, flat, t); else this.ballAt(ctx, g, c, R, t);
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        this.inside(ctx, g, c, obj.label, obj, this.half(st, ctx));
    }

    /**
     * An elastic ball pressed on the ground below it: flat where it touches, wider in the
     * middle so that its area stays the same. How flat depends only on how close the centre is.
     */
    squashed(ctx, c, R) {
        const o = ctx.r.objects.find(q => q.type === 'ground'), s = o && ctx.r.states.get(o);
        if (!s) return null;
        const h = ctx.map(s.a).y - c.y;
        if (!(h < R - 0.3) || h < R * 0.3) return null;
        const q = (R - h) / R, n = 2 + 5 * q, a = R * (1 + 0.62 * q), N = 72;
        return Array.from({ length: N }, (_, i) => {
            const th = 2 * Math.PI * i / N, co = Math.cos(th), si = Math.sin(th);
            if (si <= 0) return { x: c.x + a * co, y: c.y + R * (1 - 0.12 * q) * si };
            return { x: c.x + a * Math.sign(co) * Math.abs(co) ** (2 / n), y: c.y + h * si ** (2 / n) };
        });
    }

    _particle(obj, st, ctx, g) {
        const c = ctx.map(st.pos), color = ctx.color(obj.color), rad = obj.radius !== undefined ? ctx.r.num(obj.radius, 'radius') : 5;
        ctx.svg('circle', { cx: c.x, cy: c.y, r: rad, fill: color, stroke: BG, 'stroke-width': 1.6 }, g);
        if (obj.label) {
            const off = Array.isArray(obj.labelOffset) ? obj.labelOffset : [rad + 4, rad + 4];
            ctx.text(c.x + off[0], c.y - off[1], obj.label, { anchor: 'start', baseline: 'auto', color, parent: g });
        }
    }
    /** A wheel that has rolled `s` metres: tyre, hub, two fine diameters that show it turn. */
    wheel(ctx, g, c, r, s) {
        const R = r * ctx.pxPerMetre, a = s / r, tyre = clamp(R * 0.14, 1.4, 3), q = R - tyre / 2;
        ctx.svg('circle', { cx: c.x, cy: c.y, r: q, fill: BG, stroke: INK, 'stroke-width': tyre }, g);
        if (R > 8) {
            let d = '';
            for (let k = 0; k < 2; k++) { const x = q * Math.cos(a + k * Math.PI / 2), y = q * Math.sin(a + k * Math.PI / 2); d += `M${f1(c.x - x)} ${f1(c.y - y)}L${f1(c.x + x)} ${f1(c.y + y)}`; }
            this.stroke(ctx, g, d, mix(INK, 55), 0.8);
        }
        ctx.svg('circle', { cx: c.x, cy: c.y, r: clamp(R * 0.12, 1.2, 2.6), fill: INK }, g);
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
        const at = ([u, v]) => ctx.map(fromLocal(st.pos, st.angle, [u * st.w, v * st.h])), t = this.of(obj, ctx);
        // Bodywork: corners, and quadratic curves [control, end]
        const flat = (shape) => {
            const uv = [];
            shape.forEach(p => {
                if (typeof p[0] === 'number') { uv.push(p); return; }
                const a = uv[uv.length - 1], [c, b] = p;
                for (let i = 1; i <= 6; i++) { const s = i / 6; uv.push([0, 1].map(k => (1 - s) ** 2 * a[k] + 2 * s * (1 - s) * c[k] + s * s * b[k])); }
            });
            return uv.map(at);
        };
        const panes = (list) => this.stroke(ctx, g, list.map(uv => dOf(uv.map(at))).join(''), t.line, W.fine);
        if (st.top) {
            [[0.3, 0.5], [0.3, -0.5], [-0.32, 0.5], [-0.32, -0.5]].forEach(([u, v]) => this.paint(ctx, g, dOf([[u - 0.08, v - 0.06], [u + 0.08, v - 0.06], [u + 0.08, v + 0.06], [u - 0.08, v + 0.06]].map(at)), INK));
            this.body(ctx, g, flat([[-0.45, -0.5], [0.4, -0.5], [[0.5, -0.48], [0.5, -0.25]], [0.5, 0.25], [[0.5, 0.48], [0.4, 0.5]], [-0.45, 0.5], [[-0.5, 0.48], [-0.5, 0.3]], [-0.5, -0.3], [[-0.5, -0.48], [-0.451, -0.499]]]), t);
            panes([[[0.06, -0.36], [0.24, -0.42], [0.24, 0.42], [0.06, 0.36]], [[-0.28, -0.35], [-0.4, -0.38], [-0.4, 0.38], [-0.28, 0.35]]]);
        } else {
            this.body(ctx, g, flat([[-0.5, -0.5], [0.5, -0.5], [0.5, -0.05], [[0.49, 0.08], [0.36, 0.11]], [0.2, 0.15], [[0.1, 0.49], [-0.02, 0.5]], [-0.24, 0.5], [[-0.37, 0.5], [-0.42, 0.15]], [[-0.5, 0.13], [-0.5, 0]]]), t);
            panes([[[0.145, 0.15], [0.03, 0.4], [-0.1, 0.4], [-0.1, 0.15]], [[-0.14, 0.15], [-0.14, 0.4], [-0.27, 0.4], [-0.35, 0.15]]]);
            const s = dot(st.pos, fromAngle(st.angle));
            st.axles.forEach(a => this.wheel(ctx, g, ctx.map(a), st.wr, s));
        }
        const box = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        ctx.obstaclePath([...box, box[0]]);
        this.inside(ctx, g, ctx.map(st.pos), obj.label, obj, this.half(st, ctx));
    }

    pin(ctx, g, p, r = 2.8) { ctx.svg('circle', { cx: p.x, cy: p.y, r, fill: BG, stroke: INK, 'stroke-width': 1.3 }, g); }

    /** A bar with round ends. */
    _rod(obj, st, ctx, g) {
        const w = obj.width !== undefined ? ctx.r.num(obj.width, 'rod width') : 7, a = ctx.map(st.a), b = ctx.map(st.b), r = w / 2, th = Math.atan2(b.y - a.y, b.x - a.x);
        const end = (c, from) => Array.from({ length: 9 }, (_, i) => ({ x: c.x + r * Math.cos(from + Math.PI * i / 8), y: c.y + r * Math.sin(from + Math.PI * i / 8) }));
        this.body(ctx, g, [...end(b, th - Math.PI / 2), ...end(a, th + Math.PI / 2)], this.of({ color: obj.color }, ctx));
        ctx.obstaclePath([st.a, st.b]);
        if (st.pivot) this.pin(ctx, g, ctx.map(st.pivot));
        if (obj.label) { const c = ctx.map(st.pos), n = perp(st.frame.t); ctx.text(c.x + n.x * (w + 10), c.y - n.y * (w + 10), obj.label, { color: ctx.ink, parent: g }); }
    }

    /** Something round that turns: a fine radius shows by how much. */
    turning(ctx, g, obj, st, a, groove) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, t = this.of(obj, ctx), q = groove ? R - clamp(R * 0.16, 2.5, 5) : R;
        this.body(ctx, g, ring(c, R), t);
        if (groove) this.stroke(ctx, g, discPath(c, q), t.line, 0.8);
        this.stroke(ctx, g, dOf([c, { x: c.x + (q - 1) * Math.cos(a), y: c.y - (q - 1) * Math.sin(a) }], false), t.line, W.fine);
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        return { c, R };
    }

    _disk(obj, st, ctx, g) {
        const { c, R } = this.turning(ctx, g, obj, st, st.angle, false);
        this.pin(ctx, g, c, obj.pivot === false ? 1.8 : 2.8);
        if (obj.label) ctx.text(c.x, c.y + R + 14, obj.label, { color: ctx.ink, parent: g });
    }

    _pulley(obj, st, ctx, g) {
        // Turned by the rope that has run over it: its first straight piece, in radii
        let a = Math.PI / 2;
        const r = ctx.r, rope = r.objects.find(o => o.type === 'rope' && [].concat(o.over || []).some(p => String(p).split(':')[0].trim() === obj.id)), rs = rope ? r.stateOf(rope) : null;
        if (rs && rs.segments && rs.arcs && rs.arcs[0]) a += dist(rs.segments[0].a, rs.segments[0].b) / st.radius * (rs.arcs[0].side === 'ccw' ? -1 : 1);
        const { c, R } = this.turning(ctx, g, obj, st, a, true);
        if (st.hang) this.stroke(ctx, g, dOf([ctx.map(st.hang), c], false), INK, W.fixed);
        this.pin(ctx, g, c);
        if (obj.label) ctx.text(c.x + R + 8, c.y, obj.label, { anchor: 'start', color: ctx.ink, parent: g });
    }

    /** A fixed point: the triangle of a survey mark. */
    _hinge(obj, st, ctx, g) {
        const k = 0.18, l = add(st.pos, { x: -k, y: -k * 1.6, z: 0 }), rr = add(st.pos, { x: k, y: -k * 1.6, z: 0 }), d = dOf([st.pos, rr, l].map(ctx.map));
        this.edge(ctx, g, add(l, { x: -k * 0.8, y: 0, z: 0 }), add(rr, { x: k * 0.8, y: 0, z: 0 }), { x: 0, y: 1 });
        this.paint(ctx, g, d, BG);
        this.stroke(ctx, g, d, INK, 1.2);
        this.pin(ctx, g, ctx.map(st.pos));
    }

    _pendulum(obj, st, ctx, g) {
        const line = (p, q, color, w, x) => this.stroke(ctx, g, dOf([ctx.map(p), ctx.map(q)], false), color, w, x);
        if (obj.support !== false) this.edge(ctx, g, add(st.pivot, { x: -0.35, y: 0, z: 0 }), add(st.pivot, { x: 0.35, y: 0, z: 0 }), { x: 0, y: -1 });
        if (obj.showVertical !== false && Math.abs(st.angle) > 1e-6) line(st.pivot, add(st.pivot, { x: 0, y: -st.length, z: 0 }), mix(INK, 50), W.fine, { 'stroke-dasharray': '4 4' });
        line(st.pivot, st.bob, obj.color ? ctx.color(obj.color) : INK, 1.1);
        ctx.obstaclePath([st.pivot, st.bob]);
        const c = ctx.map(st.bob);
        this.ballAt(ctx, g, c, st.bobRadius * ctx.pxPerMetre, this.of({ color: st.bobCfg.color || obj.color }, ctx));
        ctx.obstaclePath(circlePoints(st.bob, st.bobRadius));
        this.pin(ctx, g, ctx.map(st.pivot), 2.2);
        this.inside(ctx, g, c, obj.label !== undefined ? obj.label : st.bobCfg.label);
        if (obj.angleLabel && Math.abs(st.angle) > 1e-6) ctx.angleMark(st.angleSpec, { label: obj.angleLabel, radius: 34 }, g);
    }

    /** A helix seen from the side is a sine wave. */
    _spring(obj, st, ctx, g) {
        const A = ctx.map(st.a), B = ctx.map(st.b), L = Math.hypot(B.x - A.x, B.y - A.y);
        if (L < 1) return true;
        const u = { x: (B.x - A.x) / L, y: (B.y - A.y) / L }, n = { x: -u.y, y: u.x };
        const N = Math.max(1, Math.round(obj.coils !== undefined ? ctx.r.num(obj.coils, 'spring coils') : 8));
        const amp = (obj.width !== undefined ? ctx.r.num(obj.width, 'spring width') : 0.24) / 2 * ctx.pxPerMetre, lead = Math.min(L * 0.1, 14), run = L - 2 * lead, K = 20;
        const pts = Array.from({ length: N * K + 1 }, (_, i) => { const s = lead + run * i / (N * K), y = amp * Math.sin(2 * Math.PI * i / K); return { x: A.x + u.x * s + n.x * y, y: A.y + u.y * s + n.y * y }; });
        this.stroke(ctx, g, dOf([A, ...pts, B], false), obj.color ? ctx.color(obj.color) : INK, 1.4, { 'stroke-linecap': 'round' });
        ctx.obstaclePath(st.points);
        if (obj.label) ctx.text((A.x + B.x) / 2 + st.frame.n.x * 22, (A.y + B.y) / 2 - st.frame.n.y * 22, obj.label, { color: ctx.ink, parent: g });
        return true;
    }

    /** A trace: a fine path with a mark at equal intervals of time (far apart = fast). */
    _trace(obj, st, ctx, g) {
        if (obj.dash !== undefined) return false;
        const color = obj.color ? ctx.color(obj.color) : this.bodyColor(obj.of, ctx), pts = st.points.map(ctx.map);
        this.stroke(ctx, g, dOf(pts, false), color, W.fine, { opacity: 0.55 });
        if (!st.times) return true;
        const tl = ctx.r.timeline, step = beadStep(tl ? tl.tEnd : 1);
        let d = '';
        st.times.forEach((t, i) => { if (i && Math.floor(t / step + 1e-6) !== Math.floor(st.times[i - 1] / step + 1e-6)) d += discPath(pts[i], 1.5); });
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
    /** Bar of an energy chart: solid, because it is a quantity. */
    energyBar(ctx, g, x, y, w, h, color) {
        ctx.svg('rect', { x, y, width: w, height: h, fill: color }, g);
    }
    // ---------------------------------------------------------------- vectors

    /** A slender arrow in one solid colour, on a page-coloured edge that separates it from what it crosses. */
    arrow(ctx, s0, s1, opts, g) {
        const { color, head = 'filled', dash, opacity } = opts, vector = 'label' in opts; // axes and dimension lines too
        const w = (opts.width || 2) * 0.9, dx = s1.x - s0.x, dy = s1.y - s0.y, L = Math.hypot(dx, dy), grp = ctx.svg('g', opacity !== undefined ? { opacity } : {}, g);
        if (L < 0.5) return grp;
        const u = { x: dx / L, y: dy / L }, n = { x: -u.y, y: u.x }, at = (s, o) => ({ x: s0.x + u.x * s + n.x * o, y: s0.y + u.y * s + n.y * o });
        const hl = Math.min(vector ? 13 : 10, L * 0.62), hw = hl * 0.29, open = head === 'open';
        const heads = head === 'double' && L > 2 * hl ? [L, L - hl * 0.85] : [L];
        const tip = open ? dOf([at(L - hl * 0.85, hw * 1.15), at(L, 0), at(L - hl * 0.85, -hw * 1.15)], false) : heads.map(h => dOf([at(h, 0), at(h - hl, hw), at(h - hl * 0.8, 0), at(h - hl, -hw)])).join('');
        const shaft = dOf([s0, at(open ? L - 1 : L - hl * 0.7, 0)], false);
        this.stroke(ctx, grp, shaft + tip, BG, w + 3);
        this.stroke(ctx, grp, shaft, color, w, { 'stroke-dasharray': dash });
        ctx.svg('path', { d: tip, fill: open ? 'none' : color, stroke: open ? color : 'none', 'stroke-width': w }, grp);
        if (ctx.obstacle && !opts.noObstacle) ctx.obstacle(s0, s1);
        return grp;
    }

    // ------------------------------------------------------------ around them

    /** The grid as a map has it: small crosses where the lines would meet. */
    grid(cs, xs, ys, g) {
        const k = 3.5;
        // None along the ground: there they would look like the marks of a ruler
        const floors = (this.scene.config.objects || []).filter(o => o && o.type === 'ground').map(o => Number(o.y !== undefined ? o.y : [].concat(o.from)[1])).filter(Number.isFinite);
        let d = '';
        xs.forEach(x => ys.filter(y => !floors.some(f => Math.abs(cs.mapY(f) - cs.mapY(y)) < 14)).forEach(y => { const X = cs.mapX(x), Y = cs.mapY(y); d += `M${f1(X - k)} ${f1(Y)}h${2 * k}M${f1(X)} ${f1(Y - k)}v${2 * k}`; }));
        this.scene._svg('path', { d, fill: 'none', style: 'stroke: var(--mp-muted, #666)', 'stroke-width': 0.8, opacity: 0.7 }, g);
    }

    /** Height lines and scale bar, when asked for. */
    around(cs, g) {
        const s = this.scene, view = s.viewport && s.viewport.def && s.viewport.def.view;
        const text = (x, y, t, anchor) => { const e = s._svg('text', { x: f1(x), y: f1(y), 'text-anchor': anchor, 'font-size': 11, style: 'fill: var(--mp-muted, #666); font-family: var(--mp-font-mono, monospace)' }, g); e.textContent = t; };
        if (this.levels && (!view || view === 'front')) {
            const { every = 1, from = 0, numbers = true } = typeof this.levels === 'object' ? this.levels : { every: Number(this.levels) || 1 };
            const x0 = cs.mapX(cs.xMin), x1 = cs.mapX(cs.xMax);
            for (let i = 0; from + i * every <= cs.yMax + 1e-9 && i < 60; i++) {
                const y = cs.mapY(from + i * every);
                // Every fifth line is heavier, as on a map
                this.stroke({ svg: (n, a, p) => s._svg(n, a, p) }, g, `M${f1(x0)} ${f1(y)}H${f1(x1 - (numbers ? 34 : 0))}`, mix(INK, i % 5 ? 22 : 40), 0.8);
                if (numbers) text(x1, y + 3.5, `${Number((i * every).toFixed(2))} m`, 'end');
            }
        }
        if (this.scaleBar) {
            const k = cs.mapX(1) - cs.mapX(0), m = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find(v => v * k > 34) || 200, w = m * k, x = cs.mapX(cs.xMin) + 8, y = cs.mapY(cs.yMin) - 8;
            s._svg('path', { d: `M${f1(x)} ${f1(y - 4)}h${f1(2 * w)}v4h${f1(-2 * w)}Z`, fill: BG, stroke: INK, 'stroke-width': 0.9 }, g);
            s._svg('path', { d: `M${f1(x)} ${f1(y - 4)}h${f1(w)}v4h${f1(-w)}Z`, fill: INK }, g);
            ['0', String(m), `${2 * m} m`].forEach((t, i) => text(x + i * w, y - 9, t, i ? 'middle' : 'start'));
        }
    }
}

/** A round interval of time giving about 20 beads over a run. */
function beadStep(tEnd) {
    const want = tEnd / 20;
    return [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10].find(s => s >= want) || 20;
}
