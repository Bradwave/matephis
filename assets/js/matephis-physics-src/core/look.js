/**
 * Look: the scene drawn with the marks of the plot engine (prototype, opt-in).
 *
 *   "look": "plot"                        for a scene
 *   MatephisPhysics.look = 'plot'         for every scene of a page
 *   "look": { "soft": { "ball": true, "sag": "0.01*m" } }   an elastic ball, a table that bends
 *   "look": { "weights": "forces" }       how the eye is led: see WEIGHTS
 *
 * What a mark means:
 *   ground       an axis, with notches at equal distances where something moves
 *   fixed        a thicker line (walls, supports, table tops)
 *   body         its outline; what turns has a mark on its rim
 *   dot          a point: a particle, an origin, the centre of mass of a body
 *   quarters     the centre of mass of a system (the "com" object)
 *   vector       the heaviest line of the scene; components in a paler tone of it
 *   path         a light line, with a tick at equal intervals of time
 *   four corners what they hold can be moved by hand (grab.js); red while held
 * Labels look for free paper, and have an outline only where there is none.
 *
 * Without a look nothing here runs and scenes are drawn by their own render(). A look only
 * replaces the drawing: geometry, anchors and labels stay with the object types.
 */
import { add, sub, scale, norm, perp, lerp, dist, len, fromLocal, fromAngle, dot } from './vec.js';
import { boxAnchor } from './anchors.js';
import { circlePoints } from '../objects/shared.js';
import { estimateTextSize, labelBox, normalizeLabel } from './labels.js';

const BG = 'var(--mp-plot-bg, #fff)';
const INK = 'var(--physics-ink, #05080a)';
const NOTCH = 'var(--mp-line-strong, #c0c5c8)';
const GUIDE = 'var(--mp-muted, #676a6e)';
/** A solid paler tone of a colour: nothing shows through it, unlike with opacity. */
const tone = (color, k) => `color-mix(in srgb, ${color} ${k}%, ${BG})`;

/** Line widths (px) that do not depend on the weights. */
const W = { guide: 1, path: 1.5, bar: 3.5 };
/** Radius of a point, and of a round body (px) that is too small to have one inside: it is only its point. */
const POINT = 4.5, SMALL = 6.5;
/**
 * How the eye is led in a crowded scene.
 *   equal      bodies as heavy as the vectors
 *   forces     thin bodies under heavy vectors
 *   surfaces   bodies are flat pale shapes with no line: every line is a vector, or the scene's
 */
const WEIGHTS = {
    equal: { body: 2.5, axis: 2, vector: 2.5, fill: 0, parts: 100 },
    forces: { body: 1.5, axis: 1.5, vector: 2.5, fill: 0, parts: 50 },
    surfaces: { body: 0, axis: 1.5, vector: 2.5, fill: 18, parts: 50 },
};

const NAMES = { plot: {} };
const f1 = (v) => v.toFixed(2);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dOf = (pts, close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`).join('') + (close ? 'Z' : '');
const discPath = (c, R) => `M${f1(c.x - R)} ${f1(c.y)}a${f1(R)} ${f1(R)} 0 1 0 ${f1(2 * R)} 0a${f1(R)} ${f1(R)} 0 1 0 ${f1(-2 * R)} 0Z`;
/** The first round number of at least `v`. */
const nice = (v) => { const e = 10 ** Math.floor(Math.log10(v)); return [1, 2, 5, 10].map(m => m * e).find(s => s >= v * 0.999); };

/** Does the segment p–q cross the box? (Clipping: as quick for a long segment as for a short one.) */
export function crosses(p, q, b) {
    let lo = 0, hi = 1;
    for (const [o, d, a, c] of [[p.x, q.x - p.x, b.x, b.x + b.w], [p.y, q.y - p.y, b.y, b.y + b.h]]) {
        if (Math.abs(d) < 1e-9) { if (o < a || o > c) return 0; continue; }
        const u = (a - o) / d, v = (c - o) / d;
        lo = Math.max(lo, Math.min(u, v));
        hi = Math.min(hi, Math.max(u, v));
        if (lo > hi) return 0;
    }
    return 1;
}

/** Size of a label, with room for a subscript and for wide letters: here labels keep clear of lines. */
export function sizeOf(str, size) {
    const { w, h } = estimateTextSize(str, size);
    return { w: w + (/m/.test(str) ? 5 : /[NM]/.test(str) ? 3 : 0), h: h + (/_/.test(str) ? size * 0.25 : 0) };
}

export class Look {
    static get WEIGHTS() { return WEIGHTS; }

    constructor(cfg, scene) {
        this.scene = scene;
        this.soft = cfg.soft || {};
        this.w = WEIGHTS[cfg.weights] || WEIGHTS.forces;
        this.sides = new Map();
        this.origins = new Map();
        this.points = [];
        this.labels = [];
        this.tips = [];
        this.places = new Map();
        this.one = null;
        this.scales = new Map();
        const objs = Array.isArray(scene.config.objects) ? scene.config.objects.filter(Boolean) : [];
        this.timed = scene.config.time !== undefined || !!scene.config.state;
        // A still scene with nothing to rest on is a diagram (squares, strips of paper): areas, not bodies
        this.diagram = !this.timed
            && !objs.some(o => ['ground', 'slope', 'table', 'ceiling', 'wall', 'road', 'pendulum', 'spring', 'rod', 'disk'].includes(o.type));
    }

    static of(scene, fallback) {
        let cfg = scene.config.look !== undefined ? scene.config.look : fallback;
        if (!cfg || cfg === 'classic') return null;
        if (typeof cfg === 'string' && Object.hasOwn(NAMES, cfg)) cfg = NAMES[cfg];
        if (typeof cfg !== 'object' || Array.isArray(cfg)) {
            scene._addWarning(`look: use "classic" or "plot" (or { "soft": … })`);
            return null;
        }
        return new Look(cfg, scene);
    }

    // ------------------------------------------------------------------ marks

    line(ctx, g, d, color, width, extra = {}) { return ctx.svg('path', { d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linejoin': 'miter', ...extra }, g); }

    /** A point: drawn after the arrows that start from it. */
    point(ctx, g, p, color, r = POINT) { if (this.faded || this.pale) this.dot(ctx, g, p, color, r); else this.points.push({ p, color, r }); }
    dot(ctx, g, c, color, r = POINT) { ctx.svg('circle', { cx: f1(c.x), cy: f1(c.y), r: f1(r), fill: color }, g); }
    /** The centre of mass of a body, where it matters: an arrow, a rope or a path belongs to the body. */
    centre(ctx, g, obj, p, room, color) {
        if (room < SMALL || !this.matters(obj, ctx.r)) return;
        this.point(ctx, g, p, color, clamp(room * 0.3, 2.25, 3.25));
    }

    /** Also while the arrow has no length: the point must not come and go. */
    matters(obj, r) {
        const ends = (o) => [o.from, o.to].some(e => e === obj.id || String(e).startsWith(`${obj.id}.`));
        return obj.id !== undefined && r.objects.some(o => {
            if (!this.scene._isShown(o)) return false;
            const s = r.states.get(o);
            return (o.on === obj.id && s && s.vec && !s.outOfPlane) || (o.type === 'rope' && ends(o)) || (o.type === 'trace' && o.of === obj.id);
        });
    }

    /** Directions of the arrows and of the ropes on a body. */
    pulls(obj, r) {
        const dirs = [];
        if (obj.id && r.states) r.states.forEach((s, o) => {
            if (o.on === obj.id && s && s.vec && !s.outOfPlane && s.mag > 1e-9 && this.scene._isShown(o)) dirs.push(norm({ x: s.vec.x, y: s.vec.y }));
            if (o.type === 'rope' && s && [o.from, o.to].some(e => e === obj.id || String(e).startsWith(`${obj.id}.`))) dirs.push({ x: 0, y: 1 });
        });
        return dirs;
    }

    /** An axle or a hinge: a ring. */
    pin(ctx, g, c, color = INK, r = 3.5) { ctx.svg('circle', { cx: f1(c.x), cy: f1(c.y), r, fill: BG, stroke: color, 'stroke-width': 1.5 }, g); }

    color(obj, ctx) {
        const c = typeof obj.fill === 'string' && obj.fill !== 'none' && !/^#[0-9a-f]{8}$/i.test(obj.fill) ? obj.fill : obj.color;
        return c ? ctx.color(c) : INK;
    }

    /** A body from its outline (path data). The line lies inside, so that bodies in contact touch. */
    body(ctx, g, d, color) {
        const { body, fill } = this.w;
        ctx.svg('path', { d, fill: fill ? tone(color, fill) : BG, ...(body ? { stroke: color, 'stroke-width': body, 'stroke-linejoin': 'miter' } : {}) }, g);
    }

    /** Box drawn half a line inside its size. */
    box(ctx, g, pos, angle, w, h, color) {
        const k = this.w.body / ctx.pxPerMetre;
        this.body(ctx, g, dOf(['bl', 'br', 'tr', 'tl'].map(n => ctx.map(boxAnchor(pos, angle, Math.max(w - k, w / 2), Math.max(h - k, h / 2), n)))), color);
    }
    /** A round body with its centre of mass: when it is very small, only that. */
    round(ctx, g, obj, c, R, color) {
        if (R < SMALL) { this.point(ctx, g, c, color); return; }
        this.disc(ctx, g, c, R, color);
        this.centre(ctx, g, obj, c, R, color);
    }
    disc(ctx, g, c, R, color) { this.body(ctx, g, discPath(c, Math.max(1, R - this.w.body / 2)), color); }

    /** Before the objects are drawn. */
    begin() {
        // Names keep their places while things move, not when the scene gets another size
        if (this.size !== this.scene.pxPerMetre) { this.size = this.scene.pxPerMetre; this.places.clear(); }
        this.points = [];
        this.labels = [];
        this.tips = [];
    }

    /** After everything else: the points, and the labels of the arrows, which now know every line. */
    finish(ctx) {
        const top = this.scene.layerGroups.annotations;
        this.points.forEach(({ p, color, r }) => this.dot(ctx, top, p, color, r));
        this.points.forEach(({ p, r }) => ctx.obstacle({ x: p.x - r, y: p.y }, { x: p.x + r, y: p.y }));
        const list = this.labels;
        this.labels = null;
        list.forEach(l => this.scene._placeText(l.str, l.candidates, l.opts, l.key));
    }

    /** More places for a label than an arrow offers: all around its tip, further and further. */
    around(candidates, tip) {
        const out = candidates.slice();
        if (tip) [16, 24, 32, 40, 50].forEach(q => {
            const n = q < 30 ? 12 : 20;
            for (let i = 0; i < n; i++) out.push({ x: tip.x + (q + 4) * Math.cos(i * 2 * Math.PI / n), y: tip.y + q * Math.sin(i * 2 * Math.PI / n), anchor: 'middle', baseline: 'middle', far: q });
        });
        return out;
    }

    /** Vector scale: fixed at its first value, unless arrows would get out of hand. */
    scale(kind, auto) {
        if (!this.scales.has(kind)) this.scales.set(kind, auto);
        return clamp(this.scales.get(kind), auto / 3, auto * 1.8);
    }

    /**
     * Name of a body, in its colour. In the middle of a still body; above it, or on the side with
     * no arrows and no other body, when its dot or arrows are there.
     */
    name(ctx, g, p, obj, st, half, color) {
        const label = obj.label, r = ctx.r;
        if (label === undefined || label === null || label === '') return;
        const dirs = this.pulls(obj, r);
        if (!dirs.length && !this.timed) { ctx.text(p.x, p.y, label, { color: color, parent: g }); return; }
        // In the corner of a body with room for it, clear of the dot and of the arrows
        if (st.w && Math.abs(st.angle || 0) < 1e-6 && st.w * ctx.pxPerMetre >= 52 && st.h * ctx.pxPerMetre >= 38) {
            ctx.text(p.x - half.x + 8, p.y - st.h * ctx.pxPerMetre / 2 + 14, label, { color: color, parent: g, anchor: 'start' });
            return;
        }
        const near = [], px = ctx.pxPerMetre;
        r.states.forEach((s, o) => {
            if (o === obj || !s || !s.pos || !['block', 'ball', 'cart', 'car', 'pendulum'].includes(o.type)) return;
            const d = sub(s.pos, st.pos), L = len(d) * px;
            if (L > 1 && L < half.x + half.y + 90) near.push(norm(d));
        });
        const at = ([x, y], list) => Math.max(-1, ...list.map(d => d.x * x + d.y * y));
        // A line that is already there (the leg of a table, a wall)
        const size = sizeOf(normalizeLabel(label), 16), segs = this.scene._placed ? this.scene._placed.segs : [];
        const taken = ([x, y]) => { const b = labelBox(p.x + x * (half.x + 7), p.y - y * (half.y + 8), size.w, size.h, x < 0 ? 'end' : x ? 'start' : 'middle', y ? 'auto' : 'middle'); return segs.some(([u, v]) => crosses(u, v, b)); };
        const cost = (s) => Math.max(at(s, dirs), at(s, near) * 0.9) + (s[1] && at(s, dirs) > 0.9 ? 0.4 : 0) + (taken(s) ? 0.8 : 0), sides = [[0, 1], [-1, 0], [1, 0]];
        // The side stays while it is about as good as the best: names must not jump about in motion
        let best = sides.reduce((a, b) => (cost(b) < cost(a) - 0.25 ? b : a));
        const kept = this.sides.get(obj);
        if (kept && cost(kept) < cost(best) + 0.45) best = kept;
        this.sides.set(obj, best);
        ctx.text(p.x + best[0] * (half.x + 7), p.y - best[1] * (half.y + 8), label, { color, parent: g, anchor: best[0] < 0 ? 'end' : best[0] ? 'start' : 'middle', baseline: best[1] ? 'auto' : 'middle' });
    }

    /** Half width and height of a body's box on screen. */
    half(st, ctx) {
        const co = Math.abs(Math.cos(st.angle || 0)), si = Math.abs(Math.sin(st.angle || 0)), k = ctx.pxPerMetre / 2, h = st.h + (st.wr || 0) * 2;
        if (!st.radius && !st.w) return { x: 6, y: 6 };
        return st.radius ? { x: st.radius * 2 * k, y: st.radius * 2 * k } : { x: (st.w * co + h * si) * k, y: (st.w * si + h * co) * k };
    }

    bodyColor(id, ctx) {
        const b = ctx.r.objectById(id), c = b && (b.color || (b.bob && b.bob.color));
        return c ? ctx.color(c) : INK;
    }

    // ----------------------------------------------------------------- objects

    /** Draws an object in this look. False: the type's own render() does it. */
    render(obj, st, ctx, g) {
        const fn = this[`_${obj.type}`];
        if (!fn || (this.diagram && ['block', 'ball', 'cart', 'car', 'rod', 'disk'].includes(obj.type))) return false;
        this.pale = obj.opacity !== undefined; // what it draws stays in its group
        return fn.call(this, obj, st, ctx, g) !== false;
    }

    /** The ground is an axis. Its notches show how far things go, and move when the ground does. */
    _ground(obj, st, ctx, g) {
        const A = ctx.map(st.a), B = ctx.map(st.b), color = this.color(obj, ctx), px = ctx.pxPerMetre;
        if (this.timed && obj.hatch !== false) {
            const L = dist(st.a, st.b), step = nice(32 / px), u = { x: (B.x - A.x) / (L * px), y: (B.y - A.y) / (L * px) }, into = { x: -st.n.x, y: st.n.y };
            // Whole metres of the scene, wherever this view puts them
            if (!this.origins.has(obj)) this.origins.set(obj, ((-st.a.x % step) + step) % step);
            let d = '';
            for (let s = this.origins.get(obj); s <= L + 1e-9; s += step) {
                const x = A.x + u.x * s * px, y = A.y + u.y * s * px;
                if (x > -5 && x < this.scene.width + 5) d += `M${f1(x)} ${f1(y)}l${f1(into.x * 7)} ${f1(into.y * 7)}`;
            }
            this.line(ctx, g, d, NOTCH, 1.5);
        }
        this.line(ctx, g, dOf([A, B], false), color, this.w.axis);
        ctx.obstacle(A, B);
    }

    /** What is fixed: a solid bar on the side of the material. */
    bar(ctx, g, a, b, n, color = INK) {
        const o = (p) => ({ x: p.x - n.x * W.bar / 2, y: p.y + n.y * W.bar / 2 });
        this.line(ctx, g, dOf([o(ctx.map(a)), o(ctx.map(b))], false), color, W.bar);
        ctx.obstaclePath([a, b]);
    }
    _ceiling(obj, st, ctx, g) { this.bar(ctx, g, st.a, st.b, st.n, this.color(obj, ctx)); }
    _wall(obj, st, ctx, g) { this._ceiling(obj, st, ctx, g); }

    _slope(obj, st, ctx, g) {
        this.line(ctx, g, dOf([st.base, st.foot, st.apex].map(ctx.map)), this.color(obj, ctx), this.w.axis, { fill: BG, 'stroke-linejoin': 'round' });
        ctx.obstaclePath([st.base, st.foot, st.apex, st.base]);
        if (obj.label) { const p = ctx.map(st.pos); ctx.text(p.x, p.y, obj.label, { color: ctx.ink, parent: g }); }
    }

    _table(obj, st, ctx, g) {
        const color = this.color(obj, ctx), sag = this.soft.sag !== undefined ? ctx.r.num(this.soft.sag, 'look sag') : 0, k = ctx.pxPerMetre;
        [0.07, 0.93].forEach(f => { const p = ctx.map(lerp(st.tl, st.tr, f)); this.line(ctx, g, `M${f1(p.x)} ${f1(p.y + 1)}V${f1(p.y + st.h * k)}`, color, this.w.axis); ctx.obstacle(p, { x: p.x, y: p.y + st.h * k }); });
        ctx.obstaclePath([st.tl, st.tr]);
        // Bent by the load at its middle, `sag` metres, between its two legs
        const y = (u) => { const s = clamp((u - 0.07) / 0.86, -0.08, 1.08), q = s < 0.5 ? s : 1 - s; return sag > 0 ? sag * (3 * q - 4 * q ** 3) * k : 0; };
        const N = sag > 0 ? 40 : 1;
        this.line(ctx, g, dOf(Array.from({ length: N + 1 }, (_, i) => { const p = ctx.map(lerp(st.tl, st.tr, i / N)); return { x: p.x, y: p.y + y(i / N) + W.bar / 2 }; }), false), color, W.bar);
    }

    _road(obj, st, ctx, g) {
        const w = st.width * ctx.pxPerMetre, closed = st.closed, pts = (closed ? st.points.slice(0, -1) : st.points).map(ctx.map), d = dOf(pts, !!closed);
        this.line(ctx, g, d, INK, w + 2 * this.w.axis);
        this.line(ctx, g, d, BG, w);
        const off = (dd) => st.points.map((p, i, a) => add(p, scale(perp(norm(sub(a[i + 1] || a[i], a[i - 1] || a[i]))), dd)));
        for (let i = 1; i < st.lanes; i++) this.line(ctx, g, dOf(off(-st.width / 2 + i * st.width / st.lanes).map(ctx.map), false), NOTCH, this.w.axis, { 'stroke-dasharray': '10 8' });
    }

    _block(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k)), c = ctx.map(st.pos), color = this.color(obj, ctx);
        this.box(ctx, g, st.pos, st.angle, st.w, st.h, color);
        this.centre(ctx, g, obj, c, Math.min(st.w, st.h) * ctx.pxPerMetre / 2, color);
        ctx.obstaclePath([...pts, pts[0]]);
        this.name(ctx, g, c, obj, st, this.half(st, ctx), color);
    }

    _ball(obj, st, ctx, g) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, color = this.color(obj, ctx), flat = this.soft.ball && this.squashed(ctx, c, R);
        if (flat) this.body(ctx, g, dOf(flat), color); else this.round(ctx, g, obj, c, R, color);
        if (flat) this.centre(ctx, g, obj, c, R, color);
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        this.name(ctx, g, c, obj, st, this.half(st, ctx), color);
    }

    /**
     * An elastic ball pressed on the ground below it: flat where it touches, wider in the
     * middle so that its area stays the same. How flat depends only on how close the centre is.
     */
    squashed(ctx, c, R0) {
        const o = ctx.r.objects.find(q => q.type === 'ground'), s = o && ctx.r.states.get(o), R = R0 - this.w.body / 2;
        if (!s) return null;
        const h = ctx.map(s.a).y - this.w.body / 2 - c.y;
        if (!(h < R - 0.3) || h < R * 0.3) return null;
        const q = (R - h) / R, n = 2 + 5 * q, a = R * (1 + 0.62 * q), N = 72;
        return Array.from({ length: N }, (_, i) => {
            const th = 2 * Math.PI * i / N, co = Math.cos(th), si = Math.sin(th);
            if (si <= 0) return { x: c.x + a * co, y: c.y + R * (1 - 0.12 * q) * si };
            return { x: c.x + a * Math.sign(co) * Math.abs(co) ** (2 / n), y: c.y + h * si ** (2 / n) };
        });
    }

    /** The symbol in quarters is for a system: one body has its point. */
    _com(obj, st, ctx, g) {
        if ([].concat(obj.of).length > 1) return false;
        const c = ctx.map(st.pos), color = obj.color ? ctx.color(obj.color) : this.bodyColor([].concat(obj.of)[0], ctx), d = 8;
        this.point(ctx, g, c, color);
        if (obj.label) ctx.placeText(obj.label, [[1, -1], [-1, -1], [1, 1], [-1, 1]].map(([x, y]) => ({ x: c.x + x * d, y: c.y + y * d, anchor: x > 0 ? 'start' : 'end', baseline: y < 0 ? 'auto' : 'hanging' })), { color, parent: g });
        return true;
    }

    _particle(obj, st, ctx, g) {
        const c = ctx.map(st.pos), color = ctx.color(obj.color), rad = obj.radius !== undefined ? ctx.r.num(obj.radius, 'radius') : 5;
        this.point(ctx, g, c, color, Math.max(3, Math.min(rad, POINT)));
        if (obj.label) {
            const off = Array.isArray(obj.labelOffset) ? obj.labelOffset : [rad + 4, rad + 4];
            ctx.text(c.x + off[0], c.y - off[1], obj.label, { anchor: 'start', baseline: 'auto', color, parent: g });
        }
    }

    /** A mark on the rim of something round, that shows it turning: at an angle `a` (screen). */
    turned(ctx, g, c, R, a, color, from = 0.45) {
        const u = { x: Math.cos(a), y: Math.sin(a) };
        this.line(ctx, g, `M${f1(c.x + u.x * R * from)} ${f1(c.y + u.y * R * from)}L${f1(c.x + u.x * R)} ${f1(c.y + u.y * R)}`, color, 1.5);
    }

    /** Wheels of a body, turned by how far it has gone (on its own path: also when the view moves with it). */
    wheels(ctx, g, obj, st, color) {
        const own = (!this.faded && this.world && this.world.get(obj)) || st, a = dot(own.pos, fromAngle(own.angle)) / own.wr, R = Math.max(3, st.wr * ctx.pxPerMetre - 0.75);
        st.axles.forEach(p => {
            const c = ctx.map(p);
            ctx.svg('circle', { cx: f1(c.x), cy: f1(c.y), r: f1(R), fill: BG, stroke: color, 'stroke-width': 1.5 }, g);
            this.turned(ctx, g, c, R, a, color, 0);
        });
    }

    _cart(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k)), c = ctx.map(st.pos), color = this.color(obj, ctx);
        this.box(ctx, g, st.pos, st.angle, st.w, st.h, color);
        ctx.obstaclePath([...pts, pts[0]]);
        this.wheels(ctx, g, obj, st, color);
        this.centre(ctx, g, obj, c, Math.min(st.w, st.h) * ctx.pxPerMetre / 2, color);
        this.name(ctx, g, c, obj, st, this.half(st, ctx), color);
    }

    _car(obj, st, ctx, g) {
        const at = ([u, v]) => ctx.map(fromLocal(st.pos, st.angle, [u * st.w, v * st.h])), color = this.color(obj, ctx), c = ctx.map(st.pos);
        // Bodywork: corners, and quadratic curves [control, end]
        const path = (shape) => shape.map((p, i) => { const q = typeof p[0] === 'number' ? [p] : p, xy = q.map(at).map(o => `${f1(o.x)} ${f1(o.y)}`); return (i ? (xy[1] ? 'Q' : 'L') : 'M') + xy.join(' '); }).join('') + 'Z';
        const panes = (list) => ctx.svg('path', { d: list.map(uv => dOf(uv.map(at))).join(''), fill: tone(color, 45) }, g);
        if (st.top) {
            this.body(ctx, g, path([[-0.45, -0.5], [0.4, -0.5], [[0.5, -0.48], [0.5, -0.25]], [0.5, 0.25], [[0.5, 0.48], [0.4, 0.5]], [-0.45, 0.5], [[-0.5, 0.48], [-0.5, 0.3]], [-0.5, -0.3], [[-0.5, -0.48], [-0.45, -0.5]]]), color);
            panes([[[0.08, -0.34], [0.24, -0.4], [0.24, 0.4], [0.08, 0.34]]]);
        } else {
            this.body(ctx, g, path([[-0.5, -0.5], [0.5, -0.5], [0.5, -0.05], [[0.49, 0.08], [0.36, 0.11]], [0.2, 0.15], [[0.1, 0.49], [-0.02, 0.5]], [-0.24, 0.5], [[-0.37, 0.5], [-0.42, 0.15]], [[-0.5, 0.13], [-0.5, 0]]]), color);
            panes([[[0.13, 0.15], [0.02, 0.36], [-0.09, 0.36], [-0.09, 0.15]], [[-0.15, 0.15], [-0.15, 0.36], [-0.26, 0.36], [-0.33, 0.15]]]);
            this.wheels(ctx, g, obj, st, color);
        }
        const box = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        ctx.obstaclePath([...box, box[0]]);
        this.centre(ctx, g, obj, c, Math.min(st.w, st.h) * ctx.pxPerMetre / 2, color);
        this.name(ctx, g, c, obj, st, this.half(st, ctx), color);
    }

    _rod(obj, st, ctx, g) {
        const w = obj.width !== undefined ? ctx.r.num(obj.width, 'rod width') : W.bar, color = this.color({ color: obj.color }, ctx);
        this.line(ctx, g, dOf([st.a, st.b].map(ctx.map), false), color, w);
        ctx.obstaclePath([st.a, st.b]);
        if (st.pivot) this.pin(ctx, g, ctx.map(st.pivot));
        if (this.matters(obj, ctx.r)) this.point(ctx, g, ctx.map(st.com || st.pos), color, Math.max(POINT, w));
        if (obj.label) { const c = ctx.map(st.pos), n = perp(st.frame.t); ctx.text(c.x + n.x * (w + 10), c.y - n.y * (w + 10), obj.label, { color: ctx.ink, parent: g }); }
    }

    /** Something round that turns. */
    turning(ctx, g, obj, st, a) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, color = this.color(obj, ctx);
        this.disc(ctx, g, c, R, color);
        this.turned(ctx, g, c, R, -a, color, 0.5);
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        return { c, R };
    }

    _disk(obj, st, ctx, g) {
        const { c, R } = this.turning(ctx, g, obj, st, st.angle);
        if (obj.pivot !== false) this.pin(ctx, g, c);
        if (obj.label) ctx.text(c.x, c.y + R + 14, obj.label, { color: ctx.ink, parent: g });
    }

    _pulley(obj, st, ctx, g) {
        // Turned by the rope that has run over it: its first straight piece, in radii
        let a = Math.PI / 2;
        const r = ctx.r, rope = r.objects.find(o => o.type === 'rope' && [].concat(o.over || []).some(p => String(p).split(':')[0].trim() === obj.id)), rs = rope ? r.stateOf(rope) : null;
        if (rs && rs.segments && rs.arcs && rs.arcs[0]) a += dist(rs.segments[0].a, rs.segments[0].b) / st.radius * (rs.arcs[0].side === 'ccw' ? -1 : 1);
        const { c, R } = this.turning(ctx, g, obj, st, a);
        if (st.hang) this.line(ctx, g, dOf([ctx.map(st.hang), c], false), INK, this.w.axis);
        this.pin(ctx, g, c);
        if (obj.label) ctx.text(c.x + R + 8, c.y, obj.label, { anchor: 'start', color: ctx.ink, parent: g });
    }

    _rope(obj, st, ctx, g) {
        let d = '';
        st.segments.forEach((s, i) => {
            const a = ctx.map(s.a), b = ctx.map(s.b), arc = st.arcs[i];
            d += `${i ? 'L' : 'M'}${f1(a.x)} ${f1(a.y)}L${f1(b.x)} ${f1(b.y)}`;
            if (arc && i < st.segments.length - 1) {
                const q = ctx.map(st.segments[i + 1].a), R = f1(arc.radius * ctx.pxPerMetre);
                d += `A${R} ${R} 0 ${arc.sweep > Math.PI ? 1 : 0} ${arc.side === 'ccw' ? 0 : 1} ${f1(q.x)} ${f1(q.y)}`;
            }
        });
        this.line(ctx, g, d, this.color(obj, ctx), this.w.axis);
        ctx.obstaclePath(st.points);
    }

    /** A pin on a solid triangle. */
    _hinge(obj, st, ctx, g) {
        const c = ctx.map(st.pos), h = 15;
        ctx.svg('path', { d: `M${f1(c.x)} ${f1(c.y)}l9 ${h}h-18Z`, fill: INK }, g);
        this.line(ctx, g, `M${f1(c.x - 17)} ${f1(c.y + h + W.bar / 2)}h34`, INK, W.bar);
        this.pin(ctx, g, c);
    }

    _pendulum(obj, st, ctx, g) {
        const seg = (p, q, color, w, x) => this.line(ctx, g, dOf([ctx.map(p), ctx.map(q)], false), color, w, x), c = ctx.map(st.bob), R = st.bobRadius * ctx.pxPerMetre, color = this.color({ color: st.bobCfg.color || obj.color }, ctx);
        if (obj.support !== false) this.bar(ctx, g, add(st.pivot, { x: -0.3, y: 0, z: 0 }), add(st.pivot, { x: 0.3, y: 0, z: 0 }), { x: 0, y: -1 });
        if (obj.showVertical !== false && Math.abs(st.angle) > 1e-6) seg(st.pivot, add(st.pivot, { x: 0, y: -st.length, z: 0 }), GUIDE, 1, { 'stroke-dasharray': '5 4' });
        seg(st.pivot, st.bob, obj.color ? ctx.color(obj.color) : INK, this.w.axis);
        ctx.obstaclePath([st.pivot, st.bob]);
        this.round(ctx, g, obj, c, R, color);
        ctx.obstaclePath(circlePoints(st.bob, st.bobRadius));
        const label = obj.label !== undefined ? obj.label : st.bobCfg.label;
        this.name(ctx, g, c, { ...obj, label }, { pos: st.bob }, { x: Math.max(R, 6), y: Math.max(R, 6) }, color);
        if (obj.angleLabel && Math.abs(st.angle) > 1e-6) ctx.angleMark(st.angleSpec, { label: obj.angleLabel, radius: 34 }, g);
    }

    /** A spring in straight strokes. */
    _spring(obj, st, ctx, g) {
        const A = ctx.map(st.a), B = ctx.map(st.b), L = Math.hypot(B.x - A.x, B.y - A.y);
        if (L < 1) return true;
        const u = { x: (B.x - A.x) / L, y: (B.y - A.y) / L }, N = Math.max(1, Math.round(obj.coils !== undefined ? ctx.r.num(obj.coils, 'spring coils') : 8)) * 2;
        const amp = (obj.width !== undefined ? ctx.r.num(obj.width, 'spring width') : 0.24) / 2 * ctx.pxPerMetre, lead = Math.min(L * 0.1, 12), run = L - 2 * lead;
        const at = (s, y) => ({ x: A.x + u.x * s - u.y * y, y: A.y + u.y * s + u.x * y });
        const pts = [A, at(lead, 0), ...Array.from({ length: N }, (_, i) => at(lead + run * (i + 0.5) / N, i % 2 ? amp : -amp)), at(L - lead, 0), B];
        this.line(ctx, g, dOf(pts, false), this.color(obj, ctx), this.w.axis, { 'stroke-linejoin': 'round' });
        [-amp, 0, amp].forEach(y => ctx.obstacle(at(lead, y), at(L - lead, y)));
        if (obj.label) ctx.text((A.x + B.x) / 2 + st.frame.n.x * 22, (A.y + B.y) / 2 - st.frame.n.y * 22, obj.label, { color: ctx.ink, parent: g });
        return true;
    }

    /** Where the body of a path will go: dots, before the start. */
    ahead(obj, ctx, g) {
        const sim = this.scene.sim, pts = sim && sim.hasClock && this.scene.grab.atStart ? (sim.tracks.get(obj.of) || []).map(q => ctx.map(q.pos)) : [];
        if (pts.length > 1) this.line(ctx, g, dOf(pts, false), GUIDE, 1.5, { 'stroke-dasharray': '1.5 5', 'stroke-linejoin': 'round' });
    }

    /** A path is a light line with a tick at equal intervals of time (far apart: fast). */
    _trace(obj, st, ctx, g) {
        if (obj.dash !== undefined) return false;
        const color = obj.color ? ctx.color(obj.color) : this.bodyColor(obj.of, ctx), pts = st.points.map(ctx.map);
        this.line(ctx, g, dOf(pts, false), tone(color, 50), W.path, { 'stroke-linejoin': 'round' });
        if (!st.times) return true;
        const tl = ctx.r.timeline, step = nice((tl ? tl.tEnd : 1) / 14);
        let d = '';
        st.times.forEach((t, i) => {
            if (!i || Math.floor(t / step + 1e-6) === Math.floor(st.times[i - 1] / step + 1e-6)) return;
            const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y);
            if (L > 1e-6) { const n = { x: -(b.y - a.y) / L * 4, y: (b.x - a.x) / L * 4 }; d += `M${f1(b.x - n.x)} ${f1(b.y - n.y)}L${f1(b.x + n.x)} ${f1(b.y + n.y)}`; }
        });
        if (d) this.line(ctx, g, d, color, W.path);
        return true;
    }

    /** Earlier positions: outlines in the grey of the notches. */
    _ghosts(obj, st, ctx, g) {
        if ([].concat(obj.vectors || []).length || !st.items.length) return false;
        const k = ctx.pxPerMetre, outline = (s) => {
            if (s.bob) return discPath(ctx.map(s.bob), s.bobRadius * k);
            if (s.radius) return discPath(ctx.map(s.pos), s.radius * k);
            return s.w && s.h ? dOf(['bl', 'br', 'tr', 'tl'].map(a => ctx.map(boxAnchor(s.pos, s.angle, s.w, s.h, a)))) : discPath(ctx.map(s.pos), POINT);
        };
        this.line(ctx, g, st.items.map(i => outline(i.state)).join(''), NOTCH, W.guide);
        let last = null;
        st.items.forEach((item, i) => {
            if (obj.labels !== 't' && !Array.isArray(obj.labels)) return;
            const text = Array.isArray(obj.labels) ? obj.labels[i] : `${Number(item.t.toFixed(2))} s`, c = ctx.map(item.state.com || item.state.pos);
            if (last && Math.hypot(c.x - last.x, c.y - last.y) < 40) return;
            last = c;
            if (text !== undefined) ctx.text(c.x, c.y - this.half(item.state, ctx).y - 10, String(text), { color: GUIDE, size: 13, parent: g });
        });
        return true;
    }

    /** Bar of an energy chart: solid, because it is a quantity; the total is their frame. */
    energyBar(ctx, g, x, y, w, h, color, total) {
        ctx.svg('rect', total ? { x: x + 1, y: y + 1, width: w - 2, height: Math.max(h - 1, 0.5), fill: 'none', stroke: INK, 'stroke-width': this.w.axis } : { x, y, width: w, height: Math.max(h, 0.5), fill: color }, g);
    }

    /** An arrow: the heaviest line here. A force has a solid head, a velocity an open one, an acceleration two. */
    arrow(ctx, s0, s1, opts, g) {
        const { color: c0, head = 'filled', dash, opacity } = opts, vector = 'label' in opts; // axes and dimension lines too
        const part = vector && !!dash, color = part ? tone(c0, this.w.parts) : c0, open = head === 'open';
        const w = !vector ? Math.min(opts.width || 2, 1.25) : part ? 2 : Math.min(this.w.vector * (opts.width || 2) / 2, 3.25) - (open ? 0.5 : 0);
        const dx = s1.x - s0.x, dy = s1.y - s0.y, L = Math.hypot(dx, dy), grp = ctx.svg('g', opacity !== undefined ? { opacity } : {}, g);
        if (L < 0.5) return grp;
        const u = { x: dx / L, y: dy / L }, at = (s, o) => ({ x: s0.x + u.x * s - u.y * o, y: s0.y + u.y * s + u.x * o });
        const hl = Math.min(vector ? 7 + 2 * w : 8, L * 0.7), hw = hl * 0.42, chevron = (h) => dOf([at(h - hl * 0.85, hw), at(h, 0), at(h - hl * 0.85, -hw)], false);
        if (open) {
            this.line(ctx, grp, dOf([s0, at(L - w, 0)], false) + chevron(L - w * 0.9), color, w);
        } else {
            const heads = head === 'double' && L > 2.2 * hl ? [L, L - hl * 0.95] : [L];
            this.line(ctx, grp, dOf([s0, at(L - hl * 0.8, 0)], false), color, w);
            ctx.svg('path', { d: heads.map(h => dOf([at(h, 0), at(h - hl, hw), at(h - hl, -hw)])).join(''), fill: color }, grp);
        }
        // Room for a finger on a thin line (see "one at a time")
        if (vector) this.line(ctx, grp, dOf([s0, s1], false), 'transparent', 18, { class: 'mp-vector-hit' });
        if (vector && ctx.obstacle) ctx.obstacle(at(L - hl, hw + 1), at(L - hl, -hw - 1));
        if (ctx.obstacle && !opts.noObstacle) ctx.obstacle(s0, s1);
        return grp;
    }
}
