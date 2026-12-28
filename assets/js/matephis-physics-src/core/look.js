/**
 * Look: one quiet line drawing, and small touches that can be combined (prototype, opt-in).
 *
 *   "look": "line"                                   the drawing alone
 *   "look": { "fill": "loose", "touches": ["roll", "lines"] }
 *   MatephisPhysics.look = { ... }                   the same for every scene of a page
 *   "look": { ..., "motion": false }                 the same drawing, with nothing moving by itself
 *
 * fill     what is inside the outline of a body
 *   none      paper
 *   strokes   fine parallel strokes on the shaded side
 *   loose     a pale colour that is not fixed to the line: it slides with inertia
 *   level     a liquid: its surface follows apparent gravity
 *   energy    a level as high as the kinetic energy, over its largest value in the run
 * touches  roll, lines, echo, ground, contact, strain, lean, plumb, mass, faces (see TOUCHES)
 *
 * Without a look nothing here runs and scenes are drawn by their own render().
 * A look only replaces the drawing: geometry, anchors and labels stay with the object types.
 *
 * One rule moves everything loose: a damped spring pulled by the body's acceleration
 * (`_inertia`). It is worked out once for the whole run, so scrubbing back shows the same
 * picture; drawing a frame only reads it.
 */
import { add, sub, scale, norm, perp, lerp, dist, len, fromLocal, fromAngle, dot } from './vec.js';
import { boxAnchor } from './anchors.js';
import { circlePoints } from '../objects/shared.js';

export const FILLS = ['none', 'strokes', 'loose', 'level', 'energy'];
export const TOUCHES = {
    roll: 'wheels and pulleys turn by the distance travelled',
    lines: 'three lines behind a body, as long as it is fast',
    echo: 'outlines of the last instants',
    ground: 'a surface hit by a body shakes like a string',
    contact: 'the ground line is thicker under a body',
    strain: 'a spring takes the colour of elastic energy',
    lean: 'a vehicle leans on its wheels as it speeds up or brakes',
    plumb: 'a plumb line in a vehicle hangs along apparent gravity',
    mass: 'a heavier body has a heavier line',
    faces: 'bodies look where they are going',
};
/** Touches that need the motion worked out in advance. */
const NEEDS_LIFE = ['lines', 'echo', 'ground', 'lean', 'plumb', 'faces'];

const BG = 'var(--mp-plot-bg, #fff)';
const INK = 'var(--physics-ink, #05080a)';
const LIGHT = { x: -0.42, y: -0.91 }; // towards the light, on screen
const mix = (c, p, other = BG) => `color-mix(in oklab, ${c} ${p}%, ${other})`;
const f1 = (v) => v.toFixed(2);
const dOf = (pts, close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`).join('') + (close ? 'Z' : '');
const discPath = (c, R) => `M${f1(c.x - R)} ${f1(c.y)}a${f1(R)} ${f1(R)} 0 1 0 ${f1(2 * R)} 0a${f1(R)} ${f1(R)} 0 1 0 ${f1(-2 * R)} 0Z`;
const discPts = (c, R, n = 36) => Array.from({ length: n }, (_, i) => ({ x: c.x + R * Math.cos(2 * Math.PI * i / n), y: c.y + R * Math.sin(2 * Math.PI * i / n) }));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const MOVERS = ['block', 'ball', 'cart', 'car', 'particle', 'pendulum'];
const DT = 1 / 60;
const G0 = 9.81;
/** The loose spring: how fast it swings (rad/s) and how soon it stops (damping ratio). */
const OMEGA = 15, ZETA = 0.24;
/** Farthest the colour slides (px), and how far it hangs under normal gravity. */
const SLIDE = 10, HANG = 3;

/** Part of a polygon on the side n of the line through p. */
export function clipLine(pts, p, n) {
    const side = (q) => (q.x - p.x) * n.x + (q.y - p.y) * n.y, out = [];
    pts.forEach((a, i) => {
        const b = pts[(i + 1) % pts.length], da = side(a), db = side(b);
        if (da >= 0) out.push(a);
        if ((da >= 0) !== (db >= 0)) { const u = da / (da - db); out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }); }
    });
    return out;
}

/** A damped spring pulled by samples of acceleration (m/s²): the acceleration as something loose feels it. */
export function inertia(acc, dt) {
    const n = Math.max(1, Math.ceil(dt * OMEGA / 0.3)), h = dt / n;
    let x = acc[0].x, y = acc[0].y, u = 0, w = 0;
    return acc.map(a => {
        for (let i = 0; i < n; i++) {
            u += (OMEGA * OMEGA * (a.x - x) - 2 * ZETA * OMEGA * u) * h; x += u * h;
            w += (OMEGA * OMEGA * (a.y - y) - 2 * ZETA * OMEGA * w) * h; y += w * h;
        }
        return { x, y };
    });
}

export class Look {
    constructor(cfg, scene) {
        this.scene = scene;
        this.fill = cfg.fill || 'none';
        this.touches = new Set(cfg.touches || []);
        this.motion = cfg.motion !== false;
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
        const warn = (m) => { scene._addWarning(`look: ${m}`); return null; };
        if (typeof cfg !== 'object' || Array.isArray(cfg)) return warn('use "line", "classic" or { "fill": …, "touches": […] }');
        if (cfg.fill !== undefined && !FILLS.includes(cfg.fill)) return warn(`fill is one of ${FILLS.join(', ')}`);
        const touches = [].concat(cfg.touches || []);
        touches.filter(t => !TOUCHES[t]).forEach(t => warn(`no touch "${t}" (${Object.keys(TOUCHES).join(', ')})`));
        return new Look({ fill: cfg.fill, motion: cfg.motion, touches: touches.filter(t => TOUCHES[t]) }, scene);
    }

    has(t) { return this.touches.has(t); }
    get isDark() { return this.scene._isDark(); }

    // ------------------------------------------------------------------ the run

    /**
     * What the touches need to know about the whole run: where each body is, what something
     * loose on it feels, its impacts. Worked out when it is first drawn away from t = 0, so
     * moving a slider at the start costs nothing.
     */
    get life() {
        const sim = this.scene.sim;
        if (!this.motion || !sim || !sim.hasClock || !(sim.tEnd > 0)) return null;
        if (!(['loose', 'level', 'energy'].includes(this.fill) || NEEDS_LIFE.some(t => this.has(t)))) return null;
        if (sim.t < 1e-9 && this._run !== sim.run && this.fill !== 'energy') return null;
        if (this._run !== sim.run) { this._run = sim.run; this._life = this._record(sim); }
        return this._life;
    }

    _record(sim) {
        const life = { tracks: new Map(), impacts: [] };
        const r = this.scene.resolver;
        const ids = r.objects.filter(o => o.id && MOVERS.includes(o.type)).map(o => o.id);
        if (!ids.length) return life;
        const n = Math.min(900, Math.ceil(sim.tEnd / DT)), dt = life.dt = sim.tEnd / n;
        // Called while a frame is being drawn: the resolver must come back as it was
        const held = ['view', 'states', 'visiting', 'resolved', 'faded', 'pairIndex', '_resolving'].map(k => [k, r[k]]);
        const kept = sim.t, all = new Map(ids.map(id => [id, []]));
        for (let i = 0; i <= n; i++) {
            const states = sim._statesAt(i * dt, ids, sim._view);
            ids.forEach(id => all.get(id).push(states.get(id) || null));
        }
        sim.setTime(kept);
        held.forEach(([k, v]) => { r[k] = v; });
        let top = 0;
        const calm = [];
        ids.forEach(id => {
            const st = all.get(id), p = st.map(s => s && (s.com || s.pos));
            if (p.some(q => !q)) return;
            const v = p.map((q, i) => scale(sub(p[Math.min(n, i + 1)], p[Math.min(n, i + 1) - 1]), 1 / dt));
            const fast = Math.max(...v.map(len));
            if (fast < 1e-6) return;
            const a = v.map((w, i) => (i ? scale(sub(w, v[i - 1]), 1 / dt) : { x: 0, y: 0 }));
            a[0] = a[1] || a[0];
            life.tracks.set(id, { st, p, v, fast, q: inertia(a, dt) });
            top = Math.max(top, fast);
            // An impact: the velocity jumps within two samples, and was smooth just before
            const jump = v.map((w, i) => (i > 1 ? len(sub(w, v[i - 2])) : 0));
            for (let i = 3; i < jump.length; i++) {
                if (jump[i] > 0.12 * fast && jump[i] >= jump[i - 1] && !(jump[i + 1] > jump[i]) && len(sub(v[i - 2], v[i - 3])) < 0.35 * jump[i]) {
                    life.impacts.push({ id, t: i * dt, state: st[i], dir: norm(sub(v[i], v[i - 2])), size: jump[i] / fast });
                    i += 3;
                }
            }
            calm.push(...a.map(len));
        });
        // The slide is drawn to the scale of the scene: a gentle push must show as well as free fall
        calm.sort((x, y) => x - y);
        const big = calm[Math.floor(calm.length * 0.9)] || 0;
        life.gain = big > 0.05 ? clamp(7 / big, HANG / G0, 3.5) : HANG / G0;
        return life;
    }

    /** What a body's touches read at this instant. */
    now(obj) {
        const life = this.life, tr = life && obj.id && life.tracks.get(obj.id);
        if (!tr) return null;
        const i = clamp(Math.round(this.scene.sim.t / life.dt), 0, tr.p.length - 1);
        return { tr, i, v: tr.v[i], q: tr.q[i], gain: life.gain, dt: life.dt };
    }

    /** How far the colour has slid, on screen: it hangs under gravity and is left behind by acceleration. */
    slide(obj, size) {
        const m = this.now(obj), q = m ? m.q : { x: 0, y: 0 }, k = m ? m.gain : 0;
        const s = { x: -q.x * k, y: (this.top ? 0 : HANG) + q.y * k };
        const L = Math.hypot(s.x, s.y), max = Math.min(SLIDE, size * 0.26);
        return L < 0.01 ? { x: 0, y: 0 } : scale(s, max * Math.tanh(L / max) / L);
    }

    /** Apparent gravity g − a in a body, in screen directions (unit); null when it floats. */
    apparent(obj) {
        const m = this.now(obj), q = m ? m.q : { x: 0, y: 0 };
        const v = { x: -q.x, y: (this.top ? 0 : G0) + q.y }, L = Math.hypot(v.x, v.y);
        return L < 0.12 * G0 ? null : { x: v.x / L, y: v.y / L };
    }

    // ------------------------------------------------------------------ forms

    /** Line and pale colour of an object: its opaque "fill", else its "color", else ink. */
    of(obj, ctx) {
        const own = typeof obj.fill === 'string' && obj.fill !== 'none' && !/^#[0-9a-f]{8}$/i.test(obj.fill) ? obj.fill : null;
        const c = own || obj.color, col = c ? ctx.color(c) : null, dark = this.isDark;
        return { line: col || INK, tint: col ? mix(col, dark ? 52 : 34) : mix(INK, dark ? 30 : 17), hollow: obj.fill === 'none' };
    }

    /** Fill of fine parallel strokes. */
    strokes(color, gap = 3.2) {
        const s = this.scene, svg = s.svg, key = `${color}|${gap}`;
        svg.__eng = svg.__eng || new Map();
        if (!svg.__eng.has(key)) {
            const id = `${s.uid}-e${svg.__eng.size}-${Math.random().toString(36).slice(2, 7)}`;
            const p = s._svg('pattern', { id, width: gap, height: gap, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s._svg('defs', {}, svg));
            s._svg('line', { x1: 0, y1: 0, x2: 0, y2: gap, stroke: color, 'stroke-width': 0.95 }, p);
            svg.__eng.set(key, id);
        }
        return `url(#${svg.__eng.get(key)})`;
    }

    /** Width of a body's line. */
    weight(obj, st, ctx) {
        if (!this.has('mass') || !(st.mass > 0) || obj.mass === undefined) return 1.7;
        let top = 0;
        ctx.r.states.forEach((s, o) => { if (o.mass !== undefined && s && s.mass > top) top = s.mass; });
        return 1 + 2.6 * Math.sqrt(st.mass / (top || st.mass));
    }

    /**
     * A body: paper, what fills it, its line. `pts` is its outline as a polygon (screen), `d` the
     * exact path when it has curves; a new shape needs nothing else.
     */
    body(ctx, g, obj, st, pts, d = dOf(pts)) {
        const t = this.of(obj, ctx), svg = (a) => ctx.svg('path', { 'stroke-linejoin': 'round', ...a }, g);
        const line = { fill: 'none', stroke: t.line, 'stroke-width': this.weight(obj, st, ctx) };
        if (t.hollow) { svg({ d, ...line }); return t; }
        const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), size = Math.min(x1 - x0, y1 - y0);
        const c = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
        svg({ d, fill: BG });
        if (this.fill === 'loose') {
            const s = this.slide(obj, size);
            ctx.svg('path', { d, fill: t.tint, transform: `translate(${f1(s.x)} ${f1(s.y)})` }, g);
        } else if (this.fill === 'level' || this.fill === 'energy') {
            let n = { x: 0, y: 1 }, p = { x: c.x, y: c.y - (y1 - y0) * 0.04 }, tint = t.tint;
            if (this.fill === 'level') n = this.apparent(obj) || n;
            else {
                // Speeds are those of the ground: seen from a moving frame there is no level to show
                const m = !this.scene.currentFrame && this.now(obj), k = m ? Math.min(1, (len(m.v) / m.tr.fast) ** 2) : 0;
                p = { x: c.x, y: y1 - (y1 - y0) * k };
                tint = mix(ctx.roleColor('kinetic'), this.isDark ? 62 : 58);
                if (k < 0.004) p = null;
            }
            const wet = p ? clipLine(pts, p, n) : [];
            if (wet.length > 2) svg({ d: dOf(wet), fill: tint });
        } else if (this.fill === 'strokes') {
            const k = clamp(size * 0.24, 3, 14);
            svg({ d: d + dOf(pts.map(q => ({ x: q.x + LIGHT.x * k, y: q.y + LIGHT.y * k })).map((q) => ({ x: clamp(q.x, x0, x1), y: clamp(q.y, y0, y1) }))), 'fill-rule': 'evenodd', fill: this.strokes(t.line) });
        }
        svg({ d, ...line });
        return t;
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
            const x = p.x + best[0] * (half.x + 6), y = p.y - best[1] * (half.y + 5);
            ctx.text(x, y, label, { color: ctx.ink, parent: g, size, anchor: best[0] < -0.1 ? 'end' : best[0] > 0.1 ? 'start' : 'middle', baseline: best[1] > 0.1 ? 'auto' : 'middle' });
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

    /** A fixed edge a→b (free side n): one line, a few fine strokes behind it. It shakes when it is hit. */
    edge(ctx, g, a, b, n, { color = INK, depth = 7, width = 1.8 } = {}) {
        const A = ctx.map(a), B = ctx.map(b), into = { x: -n.x, y: n.y };
        const off = (p, d) => ({ x: p.x + into.x * d, y: p.y + into.y * d });
        if (depth) ctx.svg('path', { d: dOf([A, B, off(B, depth), off(A, depth)]), fill: this.strokes(mix(color, 55), 4.2) }, g);
        const wave = this.shake(ctx, a, b, n, A, B, into);
        const line = (d, w) => ctx.svg('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'round' }, g);
        line(wave ? dOf(wave, false) : dOf([A, B], false), width);
    }

    /** Two pulses that run away from where a body has just hit, as on a taut string. */
    shake(ctx, a, b, n, A, B, into) {
        const life = this.has('ground') && this.life;
        if (!life) return null;
        const t = this.scene.sim.t, px = ctx.pxPerMetre, L = Math.hypot(B.x - A.x, B.y - A.y), u = norm(sub(b, a)), hits = [];
        life.impacts.forEach(im => {
            const age = t - im.t, st = im.state, push = dot(im.dir, n);
            if (age < 0 || age > 0.7 || push < 0.4) return;
            const c = sub(st.bob || st.pos, a), h = dot(c, n), reach = (st.bobRadius || st.radius || Math.max(st.w || 0, st.h || 0) / 2 + (st.wr || 0)) * 1.3;
            const s = dot(c, u) * px;
            if (h < -0.02 || h > reach + 0.05 || s < -4 || s > L + 4) return;
            hits.push({ s, age, amp: 9 * Math.min(1, im.size * push * 0.7) * Math.exp(-age * 5.5) });
        });
        if (!hits.length) return null;
        const N = Math.ceil(L / 5), pts = [];
        for (let i = 0; i <= N; i++) {
            const s = L * i / N;
            let y = 0;
            hits.forEach(({ s: s0, age, amp }) => [-1, 1].forEach(k => { const z = (s - s0 - k * 260 * age) / 17; y += amp * 0.62 * Math.exp(-z * z); }));
            const p = { x: A.x + (B.x - A.x) * i / N, y: A.y + (B.y - A.y) * i / N };
            pts.push({ x: p.x + into.x * y, y: p.y + into.y * y });
        }
        return pts;
    }

    _ground(obj, st, ctx, g) { this.edge(ctx, g, st.a, st.b, st.n, { color: obj.color ? ctx.color(obj.color) : INK }); }
    _ceiling(obj, st, ctx, g) { this._ground(obj, st, ctx, g); }
    _wall(obj, st, ctx, g) { this._ground(obj, st, ctx, g); }

    _slope(obj, st, ctx, g) {
        const pts = [st.base, st.foot, st.apex], c = obj.fill || obj.color, col = c ? ctx.color(c) : INK;
        ctx.svg('path', { d: dOf(pts.map(ctx.map)), fill: BG }, g);
        ctx.svg('path', { d: dOf(pts.map(ctx.map)), fill: mix(col, this.isDark ? 12 : 5), stroke: col, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }, g);
        if (obj.label) { const p = ctx.map(st.pos); ctx.text(p.x, p.y, obj.label, { color: ctx.ink, parent: g }); }
    }

    _table(obj, st, ctx, g) {
        const col = obj.color ? ctx.color(obj.color) : INK;
        const th = Math.max(Math.min(0.12, st.h * 0.12), 7 / ctx.pxPerMetre);
        const down = (p, d) => add(p, { x: 0, y: -d, z: 0 }), box = (pts) => ctx.svg('path', { d: dOf(pts.map(ctx.map)), fill: BG, stroke: col, 'stroke-width': 1.7, 'stroke-linejoin': 'round' }, g);
        const legs = [0.08, 0.92].map(f => [down(lerp(st.tl, st.tr, f), th), down(lerp(st.tl, st.tr, f), st.h)].map(ctx.map));
        ctx.svg('path', { d: legs.map(l => dOf(l, false)).join(''), stroke: col, 'stroke-width': 1.7, fill: 'none' }, g);
        box([st.tl, st.tr, down(st.tr, th), down(st.tl, th)]);
    }

    _road(obj, st, ctx, g) {
        const W = st.width * ctx.pxPerMetre, closed = st.closed;
        const d = dOf((closed ? st.points.slice(0, -1) : st.points).map(ctx.map), !!closed);
        const stroke = (w, color) => ctx.svg('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'round' }, g);
        stroke(W + 3, INK);
        stroke(W, BG);
        stroke(W, mix(INK, this.isDark ? 12 : 5));
        const off = (dd) => st.points.map((p, i, a) => add(p, scale(perp(norm(sub(a[i + 1] || a[i], a[i - 1] || a[i]))), dd)));
        for (let i = 1; i < st.lanes; i++) ctx.svg('path', { d: dOf(off(-st.width / 2 + i * st.width / st.lanes).map(ctx.map), false), fill: 'none', stroke: mix(INK, 60), 'stroke-width': 1.2, 'stroke-dasharray': '12 9' }, g);
    }

    /** Two dots that look where the body goes, and shut at an impact. */
    face(ctx, g, obj, c, R, up = 0) {
        if (!this.has('faces') || obj.label || R < 8) return;
        const m = this.now(obj), v = m ? m.v : { x: 0, y: 0 }, k = m && m.tr.fast ? Math.min(1, len(v) / m.tr.fast * 1.6) : 0, L = len(v) || 1;
        const t = this.scene.sim ? this.scene.sim.t : 0, life = this.life;
        const hit = life && life.impacts.some(i => i.id === obj.id && t >= i.t && t < i.t + 0.28);
        const shut = hit || this.motion && (t + 0.7 + (obj.id || '').length * 0.37) % 2.9 < 0.11;
        const o = { x: c.x + v.x / L * k * R * 0.3, y: c.y - up - v.y / L * k * R * 0.26 }, e = R * 0.24, r = clamp(R * 0.095, 1.4, 3.4);
        [-1, 1].forEach(s => (shut
            ? ctx.svg('path', { d: `M${f1(o.x + s * e - r * 1.2)} ${f1(o.y)}h${f1(r * 2.4)}`, stroke: INK, 'stroke-width': Math.max(1.3, r * 0.6), 'stroke-linecap': 'round' }, g)
            : ctx.svg('circle', { cx: o.x + s * e, cy: o.y, r, fill: INK }, g)));
    }

    _block(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k)), scr = pts.map(ctx.map), h = this.half(st, ctx);
        this.body(ctx, g, obj, st, scr);
        ctx.obstaclePath([...pts, pts[0]]);
        this.face(ctx, g, obj, ctx.map(st.pos), Math.min(h.x, h.y), h.y * 0.25);
        this.inside(ctx, g, ctx.map(st.pos), obj.label, obj, h);
    }

    _ball(obj, st, ctx, g) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre;
        this.body(ctx, g, obj, st, discPts(c, R), discPath(c, R));
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        this.face(ctx, g, obj, c, R);
        this.inside(ctx, g, c, obj.label, obj, this.half(st, ctx));
    }

    _particle(obj, st, ctx, g) {
        const c = ctx.map(st.pos), color = ctx.color(obj.color), rad = obj.radius !== undefined ? ctx.r.num(obj.radius, 'radius') : 5;
        ctx.svg('circle', { cx: c.x, cy: c.y, r: rad + 0.5, fill: BG, stroke: color, 'stroke-width': 1.8 }, g);
        ctx.svg('circle', { cx: c.x, cy: c.y, r: Math.max(1.2, rad * 0.3), fill: color }, g);
        if (obj.label) {
            const off = Array.isArray(obj.labelOffset) ? obj.labelOffset : [rad + 4, rad + 4];
            ctx.text(c.x + off[0], c.y - off[1], obj.label, { anchor: 'start', baseline: 'auto', color, parent: g });
        }
    }

    /** A wheel that has rolled `s` metres: a rim, a hub, one cross of spokes. */
    wheel(ctx, g, c, r, s, t, w = 1.7) {
        const R = r * ctx.pxPerMetre, a = this.motion && this.has('roll') ? s / r : 0; // screen angles grow clockwise: rolling to the right
        ctx.svg('circle', { cx: c.x, cy: c.y, r: R, fill: BG, stroke: t.line, 'stroke-width': w }, g);
        const spoke = (b) => `M${f1(c.x - R * Math.cos(b))} ${f1(c.y - R * Math.sin(b))}L${f1(c.x + R * Math.cos(b))} ${f1(c.y + R * Math.sin(b))}`;
        if (R > 5) ctx.svg('path', { d: spoke(a + 0.6) + spoke(a + 0.6 + Math.PI / 2), stroke: t.line, 'stroke-width': 0.9, fill: 'none', opacity: 0.75 }, g);
        ctx.svg('circle', { cx: c.x, cy: c.y, r: Math.max(1.3, R * 0.16), fill: t.line }, g);
    }

    /** Points of a vehicle's bodywork, turned a little about its axles. */
    leaning(obj, st, ctx, pts) {
        if (!this.has('lean') || st.top) return pts;
        const s = this.slide(obj, 100), along = s.x * Math.cos(st.angle) - (s.y - HANG) * Math.sin(st.angle);
        const k = clamp(along / SLIDE, -1, 1) * 0.085, c = ctx.map(lerp(st.axles[0], st.axles[1] || st.axles[0], 0.5)), co = Math.cos(k), si = Math.sin(k);
        return pts.map(p => ({ x: c.x + (p.x - c.x) * co - (p.y - c.y) * si, y: c.y + (p.x - c.x) * si + (p.y - c.y) * co }));
    }

    plumb(ctx, g, obj, st) {
        if (!this.has('plumb') || st.top) return;
        const d = this.apparent(obj), k = ctx.pxPerMetre, L = st.h * k * 0.52, a = ctx.map(fromLocal(st.pos, st.angle, [0, st.h * 0.5]));
        const e = d || { x: 0, y: 1 }, b = { x: a.x + e.x * L, y: a.y + e.y * L };
        ctx.svg('path', { d: dOf([a, b], false), stroke: INK, 'stroke-width': 1.1, fill: 'none' }, g);
        ctx.svg('circle', { cx: b.x, cy: b.y, r: clamp(L * 0.13, 1.8, 4), fill: INK }, g);
    }

    _cart(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k)), h = this.half(st, ctx);
        const t = this.body(ctx, g, obj, st, this.leaning(obj, st, ctx, pts.map(ctx.map)));
        ctx.obstaclePath([...pts, pts[0]]);
        const s = dot(st.pos, fromAngle(st.angle)), p = ctx.map(st.pos);
        this.plumb(ctx, g, obj, st);
        st.axles.forEach(a => this.wheel(ctx, g, ctx.map(a), st.wr, s, t, this.weight(obj, st, ctx)));
        this.face(ctx, g, obj, p, Math.min(h.x, h.y * 1.3), h.y * 0.3);
        this.inside(ctx, g, { x: p.x, y: p.y - st.wr * ctx.pxPerMetre * 0.25 }, obj.label, obj, h);
    }

    _car(obj, st, ctx, g) {
        const at = (u, v) => ctx.map(fromLocal(st.pos, st.angle, [u * st.w, v * st.h]));
        const win = (pts, t) => ctx.svg('path', { d: dOf(pts), fill: BG, stroke: t.line, 'stroke-width': 1, 'stroke-linejoin': 'round' }, g);
        if (st.top) {
            [[0.3, 0.5], [0.3, -0.5], [-0.32, 0.5], [-0.32, -0.5]].forEach(([u, v]) => ctx.svg('path', {
                d: dOf([at(u - 0.08, v - 0.06), at(u + 0.08, v - 0.06), at(u + 0.08, v + 0.06), at(u - 0.08, v + 0.06)]), fill: INK }, g));
            const c = 0.06;
            const t = this.body(ctx, g, obj, st, [at(-0.5 + c, -0.5), at(0.5 - c * 1.8, -0.5), at(0.5, -0.5 + c * 3), at(0.5, 0.5 - c * 3), at(0.5 - c * 1.8, 0.5), at(-0.5 + c, 0.5), at(-0.5, 0.5 - c * 2), at(-0.5, -0.5 + c * 2)]);
            win([at(0.06, -0.36), at(0.24, -0.42), at(0.24, 0.42), at(0.06, 0.36)], t);
            win([at(-0.28, -0.35), at(-0.4, -0.38), at(-0.4, 0.38), at(-0.28, 0.35)], t);
        } else {
            // The bodywork: corners, and quadratic curves [control, end]
            const shape = [[-0.5, -0.5], [0.5, -0.5], [0.5, -0.05], [[0.49, 0.08], [0.36, 0.11]], [0.2, 0.15], [[0.1, 0.49], [-0.02, 0.5]], [-0.24, 0.5], [[-0.37, 0.5], [-0.42, 0.15]], [[-0.5, 0.13], [-0.5, 0]]];
            const uv = [];
            shape.forEach(p => {
                if (typeof p[0] === 'number') { uv.push(p); return; }
                const a = uv[uv.length - 1], [c, b] = p;
                for (let i = 1; i <= 6; i++) { const s = i / 6; uv.push([0, 1].map(k => (1 - s) ** 2 * a[k] + 2 * s * (1 - s) * c[k] + s * s * b[k])); }
            });
            const bend = (list) => this.leaning(obj, st, ctx, list.map(([u, v]) => at(u, v)));
            const t = this.body(ctx, g, obj, st, bend(uv));
            win(bend([[0.145, 0.15], [0.03, 0.42], [-0.1, 0.42], [-0.1, 0.15]]), t);
            win(bend([[-0.14, 0.15], [-0.14, 0.42], [-0.27, 0.42], [-0.36, 0.15]]), t);
            const s = dot(st.pos, fromAngle(st.angle));
            st.axles.forEach(a => this.wheel(ctx, g, ctx.map(a), st.wr, s, t));
        }
        const box = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        ctx.obstaclePath([...box, box[0]]);
        this.inside(ctx, g, ctx.map(st.pos), obj.label, obj, this.half(st, ctx));
    }

    pin(ctx, g, p, r = 3) { ctx.svg('circle', { cx: p.x, cy: p.y, r, fill: BG, stroke: INK, 'stroke-width': 1.5 }, g); }

    _rod(obj, st, ctx, g) {
        const w = obj.width !== undefined ? ctx.r.num(obj.width, 'rod width') : 7, t = this.of({ ...obj, fill: undefined }, ctx);
        const a = ctx.map(st.a), b = ctx.map(st.b), line = (sw, stroke) => ctx.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke, 'stroke-width': sw, 'stroke-linecap': 'round' }, g);
        line(w + 1.7, t.line); line(w - 1.7, BG);
        if (this.fill !== 'none' && this.fill !== 'strokes') line(w - 1.7, t.tint);
        ctx.obstaclePath([st.a, st.b]);
        if (st.pivot) this.pin(ctx, g, ctx.map(st.pivot));
        if (obj.label) { const c = ctx.map(st.pos), n = perp(st.frame.t); ctx.text(c.x + n.x * (w + 10), c.y - n.y * (w + 10), obj.label, { color: ctx.ink, parent: g }); }
    }

    /** Something round that turns: three holes show by how much. */
    turning(ctx, g, obj, st, a) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, t = this.body(ctx, g, { ...obj, id: undefined }, st, discPts(c, R), discPath(c, R));
        let d = '';
        for (let k = 0; k < 3; k++) { const b = a + k * 2 * Math.PI / 3; d += discPath({ x: c.x + 0.56 * R * Math.cos(b), y: c.y - 0.56 * R * Math.sin(b) }, R * 0.17); }
        ctx.svg('path', { d, fill: BG, stroke: t.line, 'stroke-width': 1 }, g);
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        return { c, R, t };
    }

    _disk(obj, st, ctx, g) {
        const { c, R, t } = this.turning(ctx, g, obj, st, st.angle);
        const m = ctx.map(add(st.pos, fromAngle(st.angle, st.radius)));
        ctx.svg('line', { x1: c.x + (m.x - c.x) * 0.84, y1: c.y + (m.y - c.y) * 0.84, x2: m.x, y2: m.y, stroke: t.line, 'stroke-width': 2 }, g);
        this.pin(ctx, g, c, obj.pivot === false ? 2 : 3);
        if (obj.label) ctx.text(c.x, c.y + R + 14, obj.label, { color: ctx.ink, parent: g });
    }

    _pulley(obj, st, ctx, g) {
        // Turned by the rope that has run over it: its first straight piece, in radii
        let a = 0;
        const r = ctx.r, rope = this.motion && this.has('roll') && r.objects.find(o => o.type === 'rope' && [].concat(o.over || []).some(p => String(p).split(':')[0].trim() === obj.id));
        const rs = rope ? r.stateOf(rope) : null;
        if (rs && rs.segments && rs.arcs && rs.arcs[0]) a = dist(rs.segments[0].a, rs.segments[0].b) / st.radius * (rs.arcs[0].side === 'ccw' ? -1 : 1);
        const { c, R } = this.turning(ctx, g, obj, st, a);
        if (st.hang) { const h = ctx.map(st.hang); ctx.svg('line', { x1: h.x, y1: h.y, x2: c.x, y2: c.y, stroke: INK, 'stroke-width': 1.7 }, g); }
        this.pin(ctx, g, c, 2.6);
        if (obj.label) ctx.text(c.x + R + 8, c.y, obj.label, { anchor: 'start', color: ctx.ink, parent: g });
    }

    _hinge(obj, st, ctx, g) {
        const k = 0.18, l = add(st.pos, { x: -k, y: -k * 1.6, z: 0 }), rr = add(st.pos, { x: k, y: -k * 1.6, z: 0 });
        ctx.svg('path', { d: dOf([st.pos, rr, l].map(ctx.map)), fill: BG, stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g);
        this.edge(ctx, g, add(l, { x: -k * 0.5, y: 0, z: 0 }), add(rr, { x: k * 0.5, y: 0, z: 0 }), { x: 0, y: 1 }, { depth: 6 });
        this.pin(ctx, g, ctx.map(st.pos));
    }

    _pendulum(obj, st, ctx, g) {
        const line = (p, q, attrs) => { const a = ctx.map(p), b = ctx.map(q); ctx.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, ...attrs }, g); };
        if (obj.support !== false) this.edge(ctx, g, add(st.pivot, { x: 0.35, y: 0, z: 0 }), add(st.pivot, { x: -0.35, y: 0, z: 0 }), { x: 0, y: -1 });
        if (obj.showVertical !== false && Math.abs(st.angle) > 1e-6) line(st.pivot, add(st.pivot, { x: 0, y: -st.length, z: 0 }), { stroke: mix(INK, 45), 'stroke-width': 1, 'stroke-dasharray': '4 4' });
        line(st.pivot, st.bob, { stroke: obj.color ? ctx.color(obj.color) : INK, 'stroke-width': 1.4 });
        ctx.obstaclePath([st.pivot, st.bob]);
        const c = ctx.map(st.bob), R = st.bobRadius * ctx.pxPerMetre;
        this.body(ctx, g, { id: obj.id, color: st.bobCfg.color || obj.color }, st, discPts(c, R), discPath(c, R));
        ctx.obstaclePath(circlePoints(st.bob, st.bobRadius));
        this.pin(ctx, g, ctx.map(st.pivot), 2.6);
        this.face(ctx, g, obj, c, R);
        this.inside(ctx, g, c, obj.label !== undefined ? obj.label : st.bobCfg.label);
        if (obj.angleLabel && Math.abs(st.angle) > 1e-6) ctx.angleMark(st.angleSpec, { label: obj.angleLabel, radius: 34 }, g);
    }

    /** A helix in one line. */
    _spring(obj, st, ctx, g) {
        const A = ctx.map(st.a), B = ctx.map(st.b), L = Math.hypot(B.x - A.x, B.y - A.y);
        if (L < 1) return true;
        const u = { x: (B.x - A.x) / L, y: (B.y - A.y) / L }, n = { x: -u.y, y: u.x };
        const N = Math.max(1, Math.round(obj.coils !== undefined ? ctx.r.num(obj.coils, 'spring coils') : 8));
        const amp = (obj.width !== undefined ? ctx.r.num(obj.width, 'spring width') : 0.24) / 2 * ctx.pxPerMetre;
        const lead = Math.min(L * 0.1, 14), run = L - 2 * lead, e = Math.min(amp * 0.38, run / N * 0.55), K = 24;
        const pts = Array.from({ length: K * N + 1 }, (_, k) => {
            const th = 2 * Math.PI * k / K, s = lead + run * k / (K * N) + e * (1 - Math.cos(th)), y = -amp * Math.sin(th);
            return { x: A.x + u.x * s + n.x * y, y: A.y + u.y * s + n.y * y };
        });
        const base = obj.color ? ctx.color(obj.color) : INK;
        let wire = base;
        if (this.has('strain') && obj.rest !== undefined) {
            const rest = ctx.r.num(obj.rest, 'spring rest'), s = rest > 0 ? Math.abs(len(sub(st.b, st.a)) - rest) / rest : 0;
            wire = mix(ctx.roleColor('elastic'), Math.round(clamp(s * 220, 0, 100)), base);
        }
        ctx.svg('path', { d: dOf([A, ...pts, B], false), fill: 'none', stroke: wire, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
        ctx.obstaclePath(st.points);
        if (obj.label) ctx.text((A.x + B.x) / 2 + st.frame.n.x * 22, (A.y + B.y) / 2 - st.frame.n.y * 22, obj.label, { color: ctx.ink, parent: g });
        return true;
    }

    /** A trace: a fine line with a bead at equal intervals of time (far apart = fast). */
    _trace(obj, st, ctx, g) {
        if (obj.dash !== undefined) return false;
        const color = obj.color ? ctx.color(obj.color) : this.bodyColor(obj.of, ctx), pts = st.points.map(ctx.map);
        ctx.svg('path', { d: dOf(pts, false), fill: 'none', stroke: color, 'stroke-width': 1.1, opacity: 0.55, 'stroke-linejoin': 'round' }, g);
        if (!st.times) return true;
        const tl = ctx.r.timeline, step = beadStep(tl ? tl.tEnd : 1);
        let d = '';
        st.times.forEach((t, i) => { if (i && Math.floor(t / step + 1e-6) !== Math.floor(st.times[i - 1] / step + 1e-6)) d += discPath(pts[i], 1.8); });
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

    // ---------------------------------------------------------------- vectors

    /** A slender arrow in one piece, on a page-coloured edge that separates it from what it crosses. */
    arrow(ctx, s0, s1, opts, g) {
        const { color, head = 'filled', dash, opacity } = opts;
        const w = (opts.width || 2) * ('label' in opts ? 0.9 : 1); // axes and dimension lines too
        const dx = s1.x - s0.x, dy = s1.y - s0.y, L = Math.hypot(dx, dy), grp = ctx.svg('g', opacity !== undefined ? { opacity } : {}, g);
        if (L < 0.5) return grp;
        const u = { x: dx / L, y: dy / L }, n = { x: -u.y, y: u.x }, at = (s, o) => ({ x: s0.x + u.x * s + n.x * o, y: s0.y + u.y * s + n.y * o });
        const hl = Math.min(12.5, L * 0.62), hw = hl * 0.27, open = head === 'open';
        const heads = head === 'double' && L > 2 * hl ? [L, L - hl * 0.85] : [L];
        const tip = open ? dOf([at(L - hl * 0.85, hw * 1.2), at(L, 0), at(L - hl * 0.85, -hw * 1.2)], false) : heads.map(h => dOf([at(h, 0), at(h - hl, hw), at(h - hl * 0.8, 0), at(h - hl, -hw)])).join('');
        const shaft = dOf([s0, at(open ? L - 1 : L - hl * 0.8, 0)], false);
        ctx.svg('path', { d: shaft + tip, fill: 'none', stroke: BG, 'stroke-width': w + 3.4, 'stroke-linejoin': 'round' }, grp);
        ctx.svg('path', { d: shaft, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-dasharray': dash }, grp);
        ctx.svg('path', { d: tip, fill: open ? 'none' : color, stroke: open ? color : 'none', 'stroke-width': w }, grp);
        if (ctx.obstacle && !opts.noObstacle) ctx.obstacle(s0, s1);
        return grp;
    }

    // ------------------------------------------------------- under the bodies

    drawCues(ctx, states, groups) {
        if (this.diagram) return;
        const s = this.scene, r = ctx.r;
        const shown = r.objects.filter(o => MOVERS.includes(o.type) && states.get(o) && s._isShown(o) && s._inView(o));
        if (this.has('contact') && !this.top) shown.forEach(o => this.contact(o, states.get(o), ctx, states, groups.environment));
        if (!(this.has('lines') || this.has('echo')) || !this.life) return;
        const under = ctx.svg('g', {}), ghosted = new Set(r.objects.filter(o => o.type === 'ghosts').map(o => o.of));
        groups.bodies.insertBefore(under, groups.bodies.firstChild);
        shown.forEach(o => {
            const m = this.now(o), st = states.get(o);
            if (!m) return;
            const color = this.bodyColor(o.id, ctx);
            if (this.has('echo') && !ghosted.has(o.id) && o.type !== 'particle') {
                const back = [0.07, 0.14, 0.21].map(d => m.tr.st[Math.max(0, m.i - Math.round(d / m.dt))]);
                ctx.svg('path', { d: back.map(b => this.outline(o, b, ctx)).join(''), fill: 'none', stroke: color, 'stroke-width': 1, opacity: 0.32 }, under);
            }
            if (this.has('lines')) this.speedLines(o, st, m, ctx, under, color);
        });
    }

    /** Three lines behind a body: the middle one is the distance it covers in 0.18 s. */
    speedLines(obj, st, m, ctx, g, color) {
        const v = len(m.v), L = Math.min(54, v * 0.18 * ctx.pxPerMetre);
        if (L < 5) return;
        const u = { x: m.v.x / v, y: -m.v.y / v }, n = { x: -u.y, y: u.x }, round = st.bobRadius || st.radius;
        const c = ctx.map(st.bob || st.pos), k = ctx.pxPerMetre / 2, co = Math.cos(st.angle || 0), si = Math.sin(st.angle || 0);
        const reach = (d) => (round ? round * 2 * k : st.w ? (Math.abs(d.x * co - d.y * si) * st.w + Math.abs(d.x * si + d.y * co) * st.h) * k : 6);
        const back = reach(u), side = reach(n);
        const d = [[-0.62, 0.55], [0, 1], [0.62, 0.7]].map(([o, f]) => {
            const b = (round ? Math.sqrt(1 - o * o) * back : back) + 6, q = { x: c.x + n.x * side * o, y: c.y + n.y * side * o };
            return `M${f1(q.x - u.x * b)} ${f1(q.y - u.y * b)}L${f1(q.x - u.x * (b + L * f))} ${f1(q.y - u.y * (b + L * f))}`;
        }).join('');
        ctx.svg('path', { d, fill: 'none', stroke: color, 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: 0.7 }, g);
    }

    /** The surface under a body: its line is thicker there, less the higher the body. */
    contact(obj, st, ctx, states, g) {
        if (obj.type === 'particle') return;
        const px = ctx.pxPerMetre, p = st.bob || st.pos, rad = st.bobRadius || st.radius, co = Math.abs(Math.cos(st.angle || 0)), si = Math.abs(Math.sin(st.angle || 0));
        const halfW = rad ? rad * 0.8 : (st.w * co + st.h * si) / 2, halfH = rad || (st.w * si + st.h * co) / 2 + (st.wr || 0);
        let best = null;
        ctx.r.objects.forEach(o => {
            const s = ['ground', 'slope', 'table'].includes(o.type) && states.get(o);
            if (!s || !s.surface) return;
            const a = s.surface(0).point, b = s.surface(1).point, u = (p.x - a.x) / (b.x - a.x || 1e-9);
            if (u < 0 || u > 1) return;
            const y = a.y + (b.y - a.y) * u;
            if (p.y < y || (best && best.y > y)) return;
            best = { y, h: p.y - y, a, b, u, L: dist(a, b), c: Math.abs(norm(sub(b, a)).x) };
        });
        if (!best) return;
        const gap = st.support ? 0 : Math.max(0, best.h - halfH) * px, w = 3.4 / (1 + gap / 45);
        if (w < 0.5) return;
        const hw = (st.support && !rad ? st.w / 2 : halfW / best.c) / best.L;
        const a = ctx.map(lerp(best.a, best.b, Math.max(0, best.u - hw))), b = ctx.map(lerp(best.a, best.b, Math.min(1, best.u + hw)));
        ctx.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: INK, 'stroke-width': w + 1.8 }, g);
    }
}

/** A round interval of time giving about 20 beads over a run. */
function beadStep(tEnd) {
    const want = tEnd / 20;
    return [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10].find(s => s >= want) || 20;
}
