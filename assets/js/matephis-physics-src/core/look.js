/**
 * Look: the scene drawn with the marks of the plot engine (prototype, opt-in).
 *
 *   "look": "plot"                        for a scene
 *   MatephisPhysics.look = 'plot'         for every scene of a page
 *   "look": { "soft": { "ball": true, "sag": "0.01*m" } }   an elastic ball, a table that bends
 *
 * A mark means the same in a scene and in a graph beside it:
 *   ground     an axis: 2 px of ink, with notches at equal distances where something moves
 *   fixed      a solid bar of ink (walls, supports, table tops)
 *   body       a line as heavy as a curve, in its colour, on the paper
 *   position   a solid dot with a gap around it: the dot that moves on the graph
 *   vector     a line as heavy as a curve with a solid head
 *   path       a curve, with a dot at equal intervals of time
 *   handle     a dot of ink, red while held: it can be dragged, as on a slider (grab.js)
 *
 * Without a look nothing here runs and scenes are drawn by their own render(). A look only
 * replaces the drawing: geometry, anchors and labels stay with the object types.
 */
import { add, sub, scale, norm, perp, lerp, dist, len, fromLocal, fromAngle, dot } from './vec.js';
import { boxAnchor } from './anchors.js';
import { circlePoints } from '../objects/shared.js';

const BG = 'var(--mp-plot-bg, #fff)';
const INK = 'var(--physics-ink, #05080a)';
const NOTCH = 'var(--mp-line-strong, #c0c5c8)';
const GUIDE = 'var(--mp-muted, #676a6e)';

/** Line widths (px), those of the plot engine: curve, axis, notches and guides. */
const W = { curve: 2.5, axis: 2, guide: 1.5, bar: 5, gap: 2 };
/** Radius of a dot: position, mark on a path. */
const DOT = { pos: 4.5, mark: 2.6 };
/** Below this radius (px) a round body is only its dot. */
const SMALL = 11;

const NAMES = { plot: {} };
const f1 = (v) => v.toFixed(2);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dOf = (pts, close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`).join('') + (close ? 'Z' : '');
const discPath = (c, R) => `M${f1(c.x - R)} ${f1(c.y)}a${f1(R)} ${f1(R)} 0 1 0 ${f1(2 * R)} 0a${f1(R)} ${f1(R)} 0 1 0 ${f1(-2 * R)} 0Z`;
/** The first round number of at least `v`. */
const nice = (v) => { const e = 10 ** Math.floor(Math.log10(v)); return [1, 2, 5, 10].map(m => m * e).find(s => s >= v * 0.999); };

export class Look {
    constructor(cfg, scene) {
        this.scene = scene;
        this.soft = cfg.soft || {};
        this.sides = new Map();
        this.origins = new Map();
        this.dots = [];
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

    /** A body as small as a dot: it is one. */
    small(ctx, g, obj, c, color, R) {
        const r = Math.max(R, DOT.pos);
        if (obj.id && this.timed && !this.faded) this.dots.push({ obj, p: c, color, r }); else this.dot(ctx, g, c, color, r);
    }

    /** A solid dot with a gap around it. */
    dot(ctx, g, c, color, r = DOT.pos) { ctx.svg('circle', { cx: f1(c.x), cy: f1(c.y), r: f1(r + W.gap / 2), fill: color, stroke: BG, 'stroke-width': W.gap }, g); }

    color(obj, ctx) {
        const c = typeof obj.fill === 'string' && obj.fill !== 'none' && !/^#[0-9a-f]{8}$/i.test(obj.fill) ? obj.fill : obj.color;
        return c ? ctx.color(c) : INK;
    }

    /** A body from its outline (path data). The line lies inside, so that bodies in contact touch. */
    body(ctx, g, d, color) {
        ctx.svg('path', { d, fill: BG, stroke: color, 'stroke-width': W.curve, 'stroke-linejoin': 'miter' }, g);
    }

    /** Box drawn half a line inside its size. */
    box(ctx, g, pos, angle, w, h, color) {
        const k = W.curve / ctx.pxPerMetre;
        this.body(ctx, g, dOf(['bl', 'br', 'tr', 'tl'].map(n => ctx.map(boxAnchor(pos, angle, Math.max(w - k, w / 2), Math.max(h - k, h / 2), n)))), color);
    }
    disc(ctx, g, c, R, color) { this.body(ctx, g, discPath(c, Math.max(1, R - W.curve / 2)), color); }

    /** Where a body is, when it moves: the dot of the graphs. */
    position(obj, p, color, room = 99) {
        if (!obj.id || this.faded) return;
        // A body too small for a clear dot is moved by itself
        this.dots.push({ obj, p, color, r: this.timed && room >= SMALL ? DOT.pos : 0 });
    }

    /**
     * After everything else: the dots, over the arrows that start from them, and the handles.
     * The handle of a body is its own dot.
     */
    finish(ctx) {
        const top = this.scene.layerGroups.annotations, grab = this.scene.grab, held = grab.held && grab.held.key, handles = this.handles;
        this.dots.forEach(({ obj, p, color, r }) => {
            const h = handles.find(x => x.body && x.obj === obj);
            if (h) this.handle(ctx, top, h, p, color, r, held); else if (r) this.dot(ctx, top, p, color, r);
        });
        this.dots = [];
        handles.filter(h => !h.body).forEach(h => {
            this.handle(ctx, top, h, this.end(ctx, h), INK, DOT.pos, held);
        });
    }

    /** Before the objects are drawn: where the handles are, for the labels to keep clear of them. */
    begin(ctx, main) {
        this.handles = main ? this.scene.grab.now() : [];
        this.handles.filter(h => !h.body).forEach(h => {
            const { x, y } = this.end(ctx, h), q = DOT.pos + 3;
            ctx.obstacle({ x: x - q, y: y - q }, { x: x + q, y: y + q });
            ctx.obstacle({ x: x - q, y: y + q }, { x: x + q, y: y - q });
        });
        // While the start is being set: where the bodies with a path will go
        const { sim, resolver: r } = this.scene;
        if (!main || !sim || !sim.hasClock || !this.scene.grab.atStart) return;
        r.objects.filter(o => o.type === 'trace' && this.scene._isShown(o)).forEach(o => {
            const pts = (sim.tracks.get(o.of) || []).map(q => ctx.map(q.pos));
            if (pts.length > 1) this.line(ctx, this.scene.layerGroups.environment, dOf(pts, false), GUIDE, W.guide, { 'stroke-dasharray': '2 5', 'stroke-linejoin': 'round' });
        });
    }

    /** Screen point of a handle: past the head of its arrow. */
    end(ctx, h) {
        const p = ctx.map(h.p), d = h.dir ? norm(h.dir) : { x: 0, y: 0 };
        // Clear of the dot of the body, when the arrow is short
        const a = h.from ? ctx.map(h.from) : p, reach = 9 + Math.max(0, 16 - Math.hypot(p.x - a.x, p.y - a.y));
        return { x: p.x + d.x * reach, y: p.y - d.y * reach };
    }

    /** A dot that can be dragged, with room for a finger; red while held. */
    handle(ctx, g, h, p, color, r, held) {
        const s = ctx.svg('g', { class: `mp-grab${held === h.key ? ' is-held' : ''}`, 'data-grab': h.key }, g), k = ctx.pxPerMetre, st = h.body && ctx.r.states.get(h.obj);
        const reach = Math.max(18, st ? Math.min((st.radius || st.bobRadius || Math.max(st.w || 0, st.h || 0) / 2) * k, 60) : 0);
        ctx.svg('circle', { cx: f1(p.x), cy: f1(p.y), r: f1(reach), fill: 'transparent' }, s);
        if (r) ctx.svg('circle', { class: 'mp-grab-dot', cx: f1(p.x), cy: f1(p.y), r: f1(r + W.gap / 2), fill: color, stroke: BG, 'stroke-width': W.gap }, s);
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
        const dirs = [];
        if (obj.id && r.states) r.states.forEach((s, o) => {
            if (o.on === obj.id && s && s.vec && !s.outOfPlane && s.mag > 1e-9 && this.scene._isShown(o)) dirs.push(norm({ x: s.vec.x, y: s.vec.y }));
            if (o.type === 'rope' && s && [o.from, o.to].some(e => e === obj.id || String(e).startsWith(`${obj.id}.`))) dirs.push({ x: 0, y: 1 });
        });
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
        const cost = (s) => Math.max(at(s, dirs), at(s, near) * 0.9) + (s[1] && at(s, dirs) > 0.9 ? 0.4 : 0), sides = [[0, 1], [-1, 0], [1, 0]];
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
            this.line(ctx, g, d, NOTCH, W.guide);
        }
        this.line(ctx, g, dOf([A, B], false), color, W.axis);
    }

    /** What is fixed: a solid bar on the side of the material. */
    bar(ctx, g, a, b, n, color = INK) {
        const o = (p) => ({ x: p.x - n.x * W.bar / 2, y: p.y + n.y * W.bar / 2 });
        this.line(ctx, g, dOf([o(ctx.map(a)), o(ctx.map(b))], false), color, W.bar);
    }
    _ceiling(obj, st, ctx, g) { this.bar(ctx, g, st.a, st.b, st.n, this.color(obj, ctx)); }
    _wall(obj, st, ctx, g) { this._ceiling(obj, st, ctx, g); }

    _slope(obj, st, ctx, g) {
        this.line(ctx, g, dOf([st.base, st.foot, st.apex].map(ctx.map)), this.color(obj, ctx), W.axis, { fill: BG, 'stroke-linejoin': 'round' });
        if (obj.label) { const p = ctx.map(st.pos); ctx.text(p.x, p.y, obj.label, { color: ctx.ink, parent: g }); }
    }

    _table(obj, st, ctx, g) {
        const color = this.color(obj, ctx), sag = this.soft.sag !== undefined ? ctx.r.num(this.soft.sag, 'look sag') : 0, k = ctx.pxPerMetre;
        [0.07, 0.93].forEach(f => { const p = ctx.map(lerp(st.tl, st.tr, f)); this.line(ctx, g, `M${f1(p.x)} ${f1(p.y + 1)}V${f1(p.y + st.h * k)}`, color, W.axis); });
        // Bent by the load at its middle, `sag` metres, between its two legs
        const y = (u) => { const s = clamp((u - 0.07) / 0.86, -0.08, 1.08), q = s < 0.5 ? s : 1 - s; return sag > 0 ? sag * (3 * q - 4 * q ** 3) * k : 0; };
        const N = sag > 0 ? 40 : 1;
        this.line(ctx, g, dOf(Array.from({ length: N + 1 }, (_, i) => { const p = ctx.map(lerp(st.tl, st.tr, i / N)); return { x: p.x, y: p.y + y(i / N) + W.bar / 2 }; }), false), color, W.bar);
    }

    _road(obj, st, ctx, g) {
        const w = st.width * ctx.pxPerMetre, closed = st.closed, pts = (closed ? st.points.slice(0, -1) : st.points).map(ctx.map), d = dOf(pts, !!closed);
        this.line(ctx, g, d, INK, w + 2 * W.axis);
        this.line(ctx, g, d, BG, w);
        const off = (dd) => st.points.map((p, i, a) => add(p, scale(perp(norm(sub(a[i + 1] || a[i], a[i - 1] || a[i]))), dd)));
        for (let i = 1; i < st.lanes; i++) this.line(ctx, g, dOf(off(-st.width / 2 + i * st.width / st.lanes).map(ctx.map), false), NOTCH, W.axis, { 'stroke-dasharray': '10 8' });
    }

    _block(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k)), c = ctx.map(st.pos), color = this.color(obj, ctx);
        this.box(ctx, g, st.pos, st.angle, st.w, st.h, color);
        ctx.obstaclePath([...pts, pts[0]]);
        this.position(obj, c, color, Math.min(st.w, st.h) * ctx.pxPerMetre / 2);
        this.name(ctx, g, c, obj, st, this.half(st, ctx), color);
    }

    _ball(obj, st, ctx, g) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, color = this.color(obj, ctx), flat = this.soft.ball && this.squashed(ctx, c, R);
        if (R < SMALL) this.small(ctx, g, obj, c, color, R);
        else {
            if (flat) this.body(ctx, g, dOf(flat), color); else this.disc(ctx, g, c, R, color);
            this.position(obj, c, color, R);
        }
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        this.name(ctx, g, c, obj, st, this.half(st, ctx), color);
    }

    /**
     * An elastic ball pressed on the ground below it: flat where it touches, wider in the
     * middle so that its area stays the same. How flat depends only on how close the centre is.
     */
    squashed(ctx, c, R0) {
        const o = ctx.r.objects.find(q => q.type === 'ground'), s = o && ctx.r.states.get(o), R = R0 - W.curve / 2;
        if (!s) return null;
        const h = ctx.map(s.a).y - W.curve / 2 - c.y;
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
        this.small(ctx, g, obj, c, color, rad);
        if (obj.label) {
            const off = Array.isArray(obj.labelOffset) ? obj.labelOffset : [rad + 4, rad + 4];
            ctx.text(c.x + off[0], c.y - off[1], obj.label, { anchor: 'start', baseline: 'auto', color, parent: g });
        }
    }

    /** A wheel that has rolled `s` metres: solid, with a hole that goes round. */
    wheel(ctx, g, c, r, s, color) {
        const R = r * ctx.pxPerMetre, a = s / r, q = R > 7 ? R * 0.5 : 0;
        ctx.svg('circle', { cx: f1(c.x), cy: f1(c.y), r: f1(R + W.gap / 2), fill: color, stroke: BG, 'stroke-width': W.gap }, g);
        ctx.svg('circle', { cx: f1(c.x + q * Math.cos(a)), cy: f1(c.y + q * Math.sin(a)), r: f1(clamp(R * 0.17, 1.4, 3)), fill: BG }, g);
    }

    _cart(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k)), c = ctx.map(st.pos), color = this.color(obj, ctx), s = dot(st.pos, fromAngle(st.angle));
        this.box(ctx, g, st.pos, st.angle, st.w, st.h, color);
        ctx.obstaclePath([...pts, pts[0]]);
        st.axles.forEach(a => this.wheel(ctx, g, ctx.map(a), st.wr, s, color));
        this.position(obj, c, color, st.h * ctx.pxPerMetre / 2);
        this.name(ctx, g, c, obj, st, this.half(st, ctx), color);
    }

    _car(obj, st, ctx, g) {
        const at = ([u, v]) => ctx.map(fromLocal(st.pos, st.angle, [u * st.w, v * st.h])), color = this.color(obj, ctx), c = ctx.map(st.pos);
        // Bodywork: corners, and quadratic curves [control, end]
        const path = (shape) => shape.map((p, i) => { const q = typeof p[0] === 'number' ? [p] : p, xy = q.map(at).map(o => `${f1(o.x)} ${f1(o.y)}`); return (i ? (xy[1] ? 'Q' : 'L') : 'M') + xy.join(' '); }).join('') + 'Z';
        const panes = (list) => ctx.svg('path', { d: list.map(uv => dOf(uv.map(at))).join(''), fill: color }, g);
        if (st.top) {
            this.body(ctx, g, path([[-0.45, -0.5], [0.4, -0.5], [[0.5, -0.48], [0.5, -0.25]], [0.5, 0.25], [[0.5, 0.48], [0.4, 0.5]], [-0.45, 0.5], [[-0.5, 0.48], [-0.5, 0.3]], [-0.5, -0.3], [[-0.5, -0.48], [-0.45, -0.5]]]), color);
            panes([[[0.08, -0.34], [0.24, -0.4], [0.24, 0.4], [0.08, 0.34]]]);
        } else {
            this.body(ctx, g, path([[-0.5, -0.5], [0.5, -0.5], [0.5, -0.05], [[0.49, 0.08], [0.36, 0.11]], [0.2, 0.15], [[0.1, 0.49], [-0.02, 0.5]], [-0.24, 0.5], [[-0.37, 0.5], [-0.42, 0.15]], [[-0.5, 0.13], [-0.5, 0]]]), color);
            panes([[[0.13, 0.15], [0.02, 0.36], [-0.09, 0.36], [-0.09, 0.15]], [[-0.15, 0.15], [-0.15, 0.36], [-0.26, 0.36], [-0.33, 0.15]]]);
            const s = dot(st.pos, fromAngle(st.angle));
            st.axles.forEach(a => this.wheel(ctx, g, ctx.map(a), st.wr, s, color));
        }
        const box = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        ctx.obstaclePath([...box, box[0]]);
        this.position(obj, c, color, 0);
        this.name(ctx, g, c, obj, st, this.half(st, ctx), color);
    }

    _rod(obj, st, ctx, g) {
        const w = obj.width !== undefined ? ctx.r.num(obj.width, 'rod width') : W.bar + 1, color = this.color({ color: obj.color }, ctx);
        this.line(ctx, g, dOf([st.a, st.b].map(ctx.map), false), color, w);
        ctx.obstaclePath([st.a, st.b]);
        if (st.pivot) this.dot(ctx, g, ctx.map(st.pivot), INK);
        if (obj.label) { const c = ctx.map(st.pos), n = perp(st.frame.t); ctx.text(c.x + n.x * (w + 10), c.y - n.y * (w + 10), obj.label, { color: ctx.ink, parent: g }); }
    }

    /** Something round that turns: a dot near the rim shows by how much. */
    turning(ctx, g, obj, st, a) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, color = this.color(obj, ctx), q = R - Math.max(7, R * 0.2);
        this.disc(ctx, g, c, R, color);
        if (R > 13) ctx.svg('circle', { cx: f1(c.x + q * Math.cos(a)), cy: f1(c.y - q * Math.sin(a)), r: 2.5, fill: color }, g);
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        return { c, R };
    }

    _disk(obj, st, ctx, g) {
        const { c, R } = this.turning(ctx, g, obj, st, st.angle);
        this.dot(ctx, g, c, INK, obj.pivot === false ? 2 : 3.5);
        if (obj.label) ctx.text(c.x, c.y + R + 14, obj.label, { color: ctx.ink, parent: g });
    }

    _pulley(obj, st, ctx, g) {
        // Turned by the rope that has run over it: its first straight piece, in radii
        let a = Math.PI / 2;
        const r = ctx.r, rope = r.objects.find(o => o.type === 'rope' && [].concat(o.over || []).some(p => String(p).split(':')[0].trim() === obj.id)), rs = rope ? r.stateOf(rope) : null;
        if (rs && rs.segments && rs.arcs && rs.arcs[0]) a += dist(rs.segments[0].a, rs.segments[0].b) / st.radius * (rs.arcs[0].side === 'ccw' ? -1 : 1);
        const { c, R } = this.turning(ctx, g, obj, st, a);
        if (st.hang) this.line(ctx, g, dOf([ctx.map(st.hang), c], false), INK, W.axis);
        this.dot(ctx, g, c, INK, 3.5);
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
        this.line(ctx, g, d, this.color(obj, ctx), W.axis);
        ctx.obstaclePath(st.points);
    }

    /** A pin on a solid triangle. */
    _hinge(obj, st, ctx, g) {
        const c = ctx.map(st.pos), h = 15;
        ctx.svg('path', { d: `M${f1(c.x)} ${f1(c.y)}l9 ${h}h-18Z`, fill: INK }, g);
        this.line(ctx, g, `M${f1(c.x - 17)} ${f1(c.y + h + W.bar / 2)}h34`, INK, W.bar);
        this.dot(ctx, g, c, INK);
    }

    _pendulum(obj, st, ctx, g) {
        const seg = (p, q, color, w, x) => this.line(ctx, g, dOf([ctx.map(p), ctx.map(q)], false), color, w, x), c = ctx.map(st.bob), R = st.bobRadius * ctx.pxPerMetre, color = this.color({ color: st.bobCfg.color || obj.color }, ctx);
        if (obj.support !== false) this.bar(ctx, g, add(st.pivot, { x: -0.3, y: 0, z: 0 }), add(st.pivot, { x: 0.3, y: 0, z: 0 }), { x: 0, y: -1 });
        if (obj.showVertical !== false && Math.abs(st.angle) > 1e-6) seg(st.pivot, add(st.pivot, { x: 0, y: -st.length, z: 0 }), GUIDE, 1, { 'stroke-dasharray': '5 4' });
        seg(st.pivot, st.bob, obj.color ? ctx.color(obj.color) : INK, W.axis);
        ctx.obstaclePath([st.pivot, st.bob]);
        if (R < SMALL) this.small(ctx, g, obj, c, color, R);
        else { this.disc(ctx, g, c, R, color); this.position(obj, c, color, R); }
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
        this.line(ctx, g, dOf(pts, false), this.color(obj, ctx), W.axis, { 'stroke-linejoin': 'round' });
        ctx.obstaclePath(st.points);
        if (obj.label) ctx.text((A.x + B.x) / 2 + st.frame.n.x * 22, (A.y + B.y) / 2 - st.frame.n.y * 22, obj.label, { color: ctx.ink, parent: g });
        return true;
    }

    /** A path is a curve, with a dot at equal intervals of time (far apart: fast). */
    _trace(obj, st, ctx, g) {
        if (obj.dash !== undefined) return false;
        const color = obj.color ? ctx.color(obj.color) : this.bodyColor(obj.of, ctx), pts = st.points.map(ctx.map);
        this.line(ctx, g, dOf(pts, false), color, W.axis, { 'stroke-linejoin': 'round' });
        if (!st.times) return true;
        const tl = ctx.r.timeline, step = nice((tl ? tl.tEnd : 1) / 14);
        st.times.forEach((t, i) => { if (i && Math.floor(t / step + 1e-6) !== Math.floor(st.times[i - 1] / step + 1e-6)) this.dot(ctx, g, pts[i], color, DOT.mark); });
        return true;
    }

    /** Earlier positions: outlines in the grey of the notches. */
    _ghosts(obj, st, ctx, g) {
        if ([].concat(obj.vectors || []).length || !st.items.length) return false;
        const k = ctx.pxPerMetre, outline = (s) => {
            if (s.bob) return discPath(ctx.map(s.bob), s.bobRadius * k);
            if (s.radius) return discPath(ctx.map(s.pos), s.radius * k);
            return s.w && s.h ? dOf(['bl', 'br', 'tr', 'tl'].map(a => ctx.map(boxAnchor(s.pos, s.angle, s.w, s.h, a)))) : discPath(ctx.map(s.pos), DOT.pos);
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
        ctx.svg('rect', total ? { x: x + 1, y: y + 1, width: w - 2, height: Math.max(h - 1, 0.5), fill: 'none', stroke: INK, 'stroke-width': W.axis } : { x, y, width: w, height: Math.max(h, 0.5), fill: color }, g);
    }

    /** An arrow: a curve's line, a solid head, a gap around it. */
    arrow(ctx, s0, s1, opts, g) {
        const { color, head = 'filled', dash, opacity } = opts, vector = 'label' in opts; // axes and dimension lines too
        const w = vector ? (dash ? W.axis : W.curve * (opts.width || 2) / 2) : Math.min(opts.width || 2, W.guide), dx = s1.x - s0.x, dy = s1.y - s0.y, L = Math.hypot(dx, dy), grp = ctx.svg('g', opacity !== undefined ? { opacity } : {}, g);
        if (L < 0.5) return grp;
        const u = { x: dx / L, y: dy / L }, at = (s, o) => ({ x: s0.x + u.x * s - u.y * o, y: s0.y + u.y * s + u.x * o });
        const hl = Math.min(vector ? 7 + 2 * w : 9, L * 0.7), hw = hl * 0.42;
        const heads = head === 'double' && L > 2.2 * hl ? [L, L - hl * 0.95] : [L];
        const tip = heads.map(h => dOf([at(h, 0), at(h - hl, hw), at(h - hl, -hw)])).join(''), shaft = dOf([s0, at(L - hl * 0.8, 0)], false);
        this.line(ctx, grp, shaft, color, w, { 'stroke-dasharray': dash });
        ctx.svg('path', { d: tip, fill: color }, grp);
        if (ctx.obstacle && !opts.noObstacle) ctx.obstacle(s0, s1);
        return grp;
    }
}
