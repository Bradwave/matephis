/**
 * Look: the scene drawn with the marks of the plot engine (prototype, opt-in).
 *
 *   "look": "plot"                        for a scene
 *   MatephisPhysics.look = 'plot'         for every scene of a page
 *   "look": { "soft": { "ball": true, "sag": "0.01*m" } }   an elastic ball, a table that bends
 *
 * What a mark means:
 *   ground, walls, ropes    a thin line
 *   body                    a pale shape with a thin outline; a wheel has a spoke
 *   dot                     a point: a particle, an origin, the centre of mass of a body
 *   quarters                the centre of mass of a system (the "com" object)
 *   vector                  the heaviest line, in the colour of its quantity (palette.json)
 *   path                    strobes at equal times: the body again if it is small, else dots
 * Nothing else is drawn. What can be moved has no mark of its own (grab.js).
 * A name is ahead of its arrow, and leaves that place only if something is there.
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
const LIGHT = 'var(--mp-line-strong, #c0c5c8)';
const GUIDE = 'var(--mp-muted, #676a6e)';
/** A solid paler tone of a colour: nothing shows through it, unlike with opacity. */
const tone = (color, k) => `color-mix(in srgb, ${color} ${k}%, ${BG})`;

/** Line widths (px): what is there, bodies, vectors, helpers. */
const W = { line: 1.25, body: 1.5, vector: 2.5, guide: 1 };
/** Tint of a body, and of the components of a vector (%). */
const TINT = 9, PARTS = 50;
/** Radius of a point, and of a round body (px) that is too small to have one inside: it is only its point. */
const POINT = 4.5, SMALL = 6.5;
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
    constructor(cfg, scene) {
        this.scene = scene;
        this.soft = cfg.soft || {};
        this.sides = new Map();
        this.points = [];
        this.labels = [];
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
            // A spring runs to its other end
            if (o.type === 'spring' && s) [[o.from, s.b, s.a], [o.to, s.a, s.b]].forEach(([e, q, p]) => { if (e === obj.id || String(e).startsWith(`${obj.id}.`)) dirs.push(norm({ x: q.x - p.x, y: q.y - p.y })); });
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
    body(ctx, g, d, color) { ctx.svg('path', { d, fill: tone(color, TINT), stroke: color, 'stroke-width': W.body, 'stroke-linejoin': 'miter' }, g); }

    /** Box drawn half a line inside its size. */
    box(ctx, g, pos, angle, w, h, color) {
        const k = W.body / ctx.pxPerMetre;
        this.body(ctx, g, dOf(['bl', 'br', 'tr', 'tl'].map(n => ctx.map(boxAnchor(pos, angle, Math.max(w - k, w / 2), Math.max(h - k, h / 2), n)))), color);
    }
    /** A round body with its centre of mass: when it is very small, only that. */
    round(ctx, g, obj, c, R, color) {
        if (R < SMALL) { this.point(ctx, g, c, color); return; }
        this.disc(ctx, g, c, R, color);
        this.centre(ctx, g, obj, c, R, color);
    }
    disc(ctx, g, c, R, color) { this.body(ctx, g, discPath(c, Math.max(1, R - W.body / 2)), color); }

    /** Before the objects are drawn. */
    begin() {
        // Names keep their places while things move, not when the scene gets another size
        if (this.size !== this.scene.pxPerMetre) { this.size = this.scene.pxPerMetre; this.places.clear(); }
        this.points = [];
        this.labels = [];
    }

    /** After everything else: the points, and the labels of the arrows, which now know every line. */
    finish(ctx) {
        const top = this.scene.layerGroups.annotations;
        this.points.forEach(({ p, color, r }) => this.dot(ctx, top, p, color, r));
        this.points.forEach(({ p, r }) => ctx.obstacle({ x: p.x - r, y: p.y }, { x: p.x + r, y: p.y }));
        const list = this.labels;
        this.ctx = ctx;
        this.labels = null;
        this.tips = list.filter(l => l.opts.arrow).map(l => l.opts.arrow.to);
        // What stands still has its place first: the arrows' names go around it
        list.sort((a, b) => !!a.opts.arrow - !!b.opts.arrow).forEach(l => this.scene._placeText(l.str, l.candidates, l.opts, l.key));
    }

    /** Nearer to the tip of another arrow, a name would be read as that one's. */
    astray({ to }, b) {
        const far = (q) => Math.hypot(Math.max(b.x - q.x, 0, q.x - b.x - b.w), Math.max(b.y - q.y, 0, q.y - b.y - b.h)), own = far(to);
        return this.tips.some(q => q !== to && Math.hypot(q.x - to.x, q.y - to.y) > 6 && far(q) < own);
    }

    /**
     * Places for the name of an arrow: ahead of it, beside its tip, beside its middle. They turn and
     * grow with the arrow, so the name goes with it. An arrow that ends inside its body has its
     * name where it would come out.
     */
    beside({ from, to }, w, h, index, ctx) {
        const L = Math.hypot(to.x - from.x, to.y - from.y) || 1, u = { x: (to.x - from.x) / L, y: (to.y - from.y) / L };
        const r = this.scene.resolver, o = r.objects[index], body = o && o.on !== undefined ? r.objectById(o.on) : null, st = body && r.states.get(body);
        let end = L, inside = 0, by = [];
        if (st && st.pos) {
            const c = ctx.map(st.bob || st.pos), b = st.bobRadius ? { x: st.bobRadius * ctx.pxPerMetre, y: st.bobRadius * ctx.pxPerMetre } : this.half(st, ctx);
            if (Math.abs(from.x - c.x) <= b.x + 1 && Math.abs(from.y - c.y) <= b.y + 1) {
                const out = (d, x) => (Math.abs(d) < 1e-6 ? Infinity : (Math.sign(d) * x[0] + x[1]) / d);
                // Last, over, under or beside the body: for one that touches another, or at the edge of the scene
                by = [1, -1].map(q => ({ x: c.x + q * (b.x + 6 + w / 2), y: c.y, anchor: 'middle', baseline: 'middle', last: 30 }));
                by.unshift(...[-1, 1].filter(q => q * u.y > -0.3).map(q => ({ x: to.x, y: c.y + q * (b.y + 5 + h / 2), anchor: 'middle', baseline: 'middle', last: 24 })));
                inside = Math.min(out(u.x, [b.x, c.x - from.x]), out(u.y, [b.y, c.y - from.y]));
                end = Math.max(L, inside);
            }
        }
        const at = (s, d, gap) => { const q = gap + Math.abs(d.x) * w / 2 + Math.abs(d.y) * h / 2; return { x: from.x + u.x * s + d.x * q, y: from.y + u.y * s + d.y * q, anchor: 'middle', baseline: 'middle' }; };
        const a = { x: -u.y, y: u.x }, b = { x: u.y, y: -u.x };
        const side = L < inside + 12 ? end + 3 + Math.abs(u.x) * w / 2 + Math.abs(u.y) * h / 2 : end - 6;
        return [at(end, u, 5), at(side, a, 7), at(side, b, 7), ...[a, b].map((d, i) => ({ ...at(end / 2, d, 7), last: (end / 2 < inside ? 26 : 6) + 2 * i })), ...by];
    }

    /** Vector scale: fixed at its first value, unless arrows would get out of hand. */
    scale(kind, auto) {
        if (!this.scales.has(kind)) this.scales.set(kind, auto);
        return clamp(this.scales.get(kind), auto / 3, auto * 1.8);
    }

    /**
     * Name of a body, in its colour. In the middle while the body has nothing else on it; else
     * above it, or on the side with no arrows and no other body.
     */
    name(ctx, g, p, obj, st, half, color) {
        const label = obj.label, r = ctx.r;
        if (label === undefined || label === null || label === '') return;
        const dirs = this.pulls(obj, r);
        if (!dirs.length && !this.timed) { ctx.text(p.x, p.y, label, { color: color, parent: g }); return; }
        const near = [], px = ctx.pxPerMetre;
        r.states.forEach((s, o) => {
            if (o === obj || !s || !s.pos || !['block', 'ball', 'cart', 'car', 'pendulum'].includes(o.type)) return;
            const d = sub(s.pos, st.pos), L = len(d) * px;
            if (L > 1 && L < half.x + half.y + 90) near.push(norm(d));
        });
        const at = ([x, y], list) => Math.max(0, ...list.map(d => d.x * x + d.y * y));
        // A line that is already there (the leg of a table, a wall)
        const size = sizeOf(normalizeLabel(label), 16), segs = this.scene._placed ? this.scene._placed.segs : [];
        const taken = ([x, y]) => { const b = labelBox(p.x + x * (half.x + 7), p.y - y * (half.y + 8), size.w, size.h, x < 0 ? 'end' : x ? 'start' : 'middle', y ? 'auto' : 'middle'); return segs.some(([u, v]) => crosses(u, v, b)); };
        const cost = (s) => Math.max(at(s, dirs), at(s, near) * 0.9) + (s[1] && at(s, dirs) > 0.9 ? 0.4 : 0) + (taken(s) ? 0.8 : 0), sides = [[0, 1], [-1, 0], [1, 0]];
        // The side stays while it is about as good as the best: names must not jump about in motion
        let best = sides.reduce((a, b) => (cost(b) < cost(a) - 0.25 ? b : a));
        const kept = this.sides.get(obj);
        if (kept && cost(kept) < cost(best) + 1) best = kept;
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

    /** The ground, a wall, a ceiling: a line. */
    _ground(obj, st, ctx, g) {
        this.line(ctx, g, dOf([st.a, st.b].map(ctx.map), false), this.color(obj, ctx), W.line);
        ctx.obstaclePath([st.a, st.b]);
    }
    _ceiling(obj, st, ctx, g) { this._ground(obj, st, ctx, g); }
    _wall(obj, st, ctx, g) { this._ground(obj, st, ctx, g); }

    _slope(obj, st, ctx, g) {
        this.line(ctx, g, dOf([st.base, st.foot, st.apex].map(ctx.map)), this.color(obj, ctx), W.line, { fill: BG, 'stroke-linejoin': 'round' });
        ctx.obstaclePath([st.base, st.foot, st.apex, st.base]);
        if (obj.label) { const p = ctx.map(st.pos); ctx.text(p.x, p.y, obj.label, { color: ctx.ink, parent: g }); }
    }

    _table(obj, st, ctx, g) {
        const color = this.color(obj, ctx), sag = this.soft.sag !== undefined ? ctx.r.num(this.soft.sag, 'look sag') : 0, k = ctx.pxPerMetre;
        [0.07, 0.93].forEach(f => { const p = ctx.map(lerp(st.tl, st.tr, f)); this.line(ctx, g, `M${f1(p.x)} ${f1(p.y + 1)}V${f1(p.y + st.h * k)}`, color, W.line); ctx.obstacle(p, { x: p.x, y: p.y + st.h * k }); });
        ctx.obstaclePath([st.tl, st.tr]);
        // Bent by the load at its middle, `sag` metres, between its two legs
        const y = (u) => { const s = clamp((u - 0.07) / 0.86, -0.08, 1.08), q = s < 0.5 ? s : 1 - s; return sag > 0 ? sag * (3 * q - 4 * q ** 3) * k : 0; };
        const N = sag > 0 ? 40 : 1;
        this.line(ctx, g, dOf(Array.from({ length: N + 1 }, (_, i) => { const p = ctx.map(lerp(st.tl, st.tr, i / N)); return { x: p.x, y: p.y + y(i / N) }; }), false), color, W.line);
    }

    _road(obj, st, ctx, g) {
        const w = st.width * ctx.pxPerMetre, closed = st.closed, pts = (closed ? st.points.slice(0, -1) : st.points).map(ctx.map), d = dOf(pts, !!closed);
        this.line(ctx, g, d, INK, w + 2 * W.line);
        this.line(ctx, g, d, BG, w);
        const off = (dd) => st.points.map((p, i, a) => add(p, scale(perp(norm(sub(a[i + 1] || a[i], a[i - 1] || a[i]))), dd)));
        for (let i = 1; i < st.lanes; i++) this.line(ctx, g, dOf(off(-st.width / 2 + i * st.width / st.lanes).map(ctx.map), false), LIGHT, W.line, { 'stroke-dasharray': '10 8' });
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
        const o = ctx.r.objects.find(q => q.type === 'ground'), s = o && ctx.r.states.get(o), R = R0 - W.body / 2;
        if (!s) return null;
        const h = ctx.map(s.a).y - W.body / 2 - c.y;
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
        const c = ctx.map(st.pos), color = obj.color ? ctx.color(obj.color) : INK, rad = obj.radius !== undefined ? ctx.r.num(obj.radius, 'radius') : 5;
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
        const w = obj.width !== undefined ? ctx.r.num(obj.width, 'rod width') : 3, color = this.color({ color: obj.color }, ctx);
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
        this.turned(ctx, g, c, R, -a, color, 0);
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
        if (st.hang) this.line(ctx, g, dOf([ctx.map(st.hang), ctx.map(st.pos)], false), INK, W.line);
        const { c, R } = this.turning(ctx, g, obj, st, a);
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
        this.line(ctx, g, d, this.color(obj, ctx), W.line);
        ctx.obstaclePath(st.points);
    }

    /** A pin on a solid triangle. */
    _hinge(obj, st, ctx, g) {
        const c = ctx.map(st.pos), h = 15;
        ctx.svg('path', { d: `M${f1(c.x)} ${f1(c.y)}l9 ${h}h-18Z`, fill: BG, stroke: INK, 'stroke-width': W.line }, g);
        this.line(ctx, g, `M${f1(c.x - 17)} ${f1(c.y + h)}h34`, INK, W.line);
        this.pin(ctx, g, c);
    }

    _pendulum(obj, st, ctx, g) {
        const seg = (p, q, color, w, x) => this.line(ctx, g, dOf([ctx.map(p), ctx.map(q)], false), color, w, x), c = ctx.map(st.bob), R = st.bobRadius * ctx.pxPerMetre, color = this.color({ color: st.bobCfg.color || obj.color }, ctx);
        if (obj.support !== false) seg(add(st.pivot, { x: -0.3, y: 0, z: 0 }), add(st.pivot, { x: 0.3, y: 0, z: 0 }), INK, W.line);
        if (obj.showVertical !== false && Math.abs(st.angle) > 1e-6) seg(st.pivot, add(st.pivot, { x: 0, y: -st.length, z: 0 }), GUIDE, 1, { 'stroke-dasharray': '5 4' });
        seg(st.pivot, st.bob, obj.color ? ctx.color(obj.color) : INK, W.line);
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
        this.line(ctx, g, dOf(pts, false), this.color(obj, ctx), W.line, { 'stroke-linejoin': 'round' });
        [-amp, 0, amp].forEach(y => ctx.obstacle(at(lead, y), at(L - lead, y)));
        if (obj.label) ctx.text((A.x + B.x) / 2 + st.frame.n.x * 22, (A.y + B.y) / 2 - st.frame.n.y * 22, obj.label, { color: ctx.ink, parent: g });
        return true;
    }

    /**
     * Where the body was at equal times: far apart, it was fast. The body again while it is small,
     * a dot when it is big. The time between two is a round number, for them to stand apart.
     */
    _trace(obj, st, ctx, g) {
        const r = ctx.r, body = r.objectById(obj.of), own = body && r.states.get(body), tl = r.timeline, track = tl && tl.tracks.get(obj.of);
        if (!st.times || !own || !track) return false;
        const k = ctx.pxPerMetre, R = (own.bobRadius || own.radius || (own.w ? Math.max(own.w, own.h) / 2 : 0)) * k, again = R > 0 && R <= 10;
        const color = obj.color ? ctx.color(obj.color) : this.bodyColor(obj.of, ctx), size = again ? 2 * Math.max(R, POINT) : 4;
        const long = track.reduce((n, q, i) => n + (i ? dist(q.pos, track[i - 1].pos) * k : 0), 0);
        if (long < 1) return true;
        const step = nice(tl.tEnd * Math.max(again ? size * 1.7 : 13, long / 60) / long), dot = { fill: tone(color, 45) };
        st.times.forEach((t, i) => {
            const n = Math.floor(t / step + 1e-6);
            if (i && n === Math.floor(st.times[i - 1] / step + 1e-6)) return;
            const u = i ? clamp((n * step - st.times[i - 1]) / (t - st.times[i - 1]), 0, 1) : 1, w = i ? lerp(st.points[i - 1], st.points[i], u) : st.points[i], p = ctx.map(w);
            if (!again) ctx.svg('circle', { cx: f1(p.x), cy: f1(p.y), r: 2, ...dot }, g);
            else if (!own.w) ctx.svg('circle', { cx: f1(p.x), cy: f1(p.y), ...(R < SMALL ? { r: POINT, fill: tone(color, 30) } : { r: f1(R - W.guide / 2), fill: BG, stroke: tone(color, 45), 'stroke-width': W.guide }) }, g);
            else {
                const a = st.points[Math.max(0, i - 1)], b = st.points[Math.min(st.points.length - 1, i + (i ? 0 : 1))], turn = body.follow ? Math.atan2(b.y - a.y, b.x - a.x) : own.angle || 0;
                ctx.svg('path', { d: dOf(['bl', 'br', 'tr', 'tl'].map(q => ctx.map(boxAnchor(w, turn, own.w, own.h, q)))), fill: BG, stroke: tone(color, 45), 'stroke-width': W.guide }, g);
            }
        });
        return true;
    }

    /** Earlier positions: light outlines. */
    _ghosts(obj, st, ctx, g) {
        if ([].concat(obj.vectors || []).length || !st.items.length) return false;
        const k = ctx.pxPerMetre, outline = (s) => {
            if (s.bob) return discPath(ctx.map(s.bob), s.bobRadius * k);
            if (s.radius) return discPath(ctx.map(s.pos), s.radius * k);
            return s.w && s.h ? dOf(['bl', 'br', 'tr', 'tl'].map(a => ctx.map(boxAnchor(s.pos, s.angle, s.w, s.h, a)))) : discPath(ctx.map(s.pos), POINT);
        };
        this.line(ctx, g, st.items.map(i => outline(i.state)).join(''), LIGHT, W.guide);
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
        ctx.svg('rect', total ? { x: x + 1, y: y + 1, width: w - 2, height: Math.max(h - 1, 0.5), fill: 'none', stroke: INK, 'stroke-width': W.line } : { x, y, width: w, height: Math.max(h, 0.5), fill: color }, g);
    }

    /** An arrow: the heaviest line here. A force has a solid head, a velocity an open one, an acceleration two. */
    arrow(ctx, s0, s1, opts, g) {
        const { color: c0, head = 'filled', dash, opacity } = opts, vector = 'label' in opts; // axes and dimension lines too
        const part = vector && !!dash, color = part ? tone(c0, PARTS) : c0, open = head === 'open';
        const w = !vector ? Math.min(opts.width || 2, 1.25) : part ? 2 : Math.min(W.vector * (opts.width || 2) / 2, 3.25) - (open ? 0.5 : 0);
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
