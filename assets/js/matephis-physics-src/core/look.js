/**
 * Looks: alternative ways of drawing the same scene (prototype, opt-in).
 *
 *   "look": "volume"        flat two-tone forms under one light, on solid ground
 *   "look": "silhouette"    solid shapes, no outlines
 *   "look": "plate"         engraved drawing on graph paper
 *   "look": "strobe"        multiple exposure on a dark stage
 *   MatephisPhysics.look    the same for every scene of a page; a scene's own key wins
 *   "cues": false           no motion cues (shadows, after-images, impacts, strain)
 *
 * Without a look nothing here runs and scenes are drawn by their own render().
 * A look only replaces the drawing: geometry, anchors and label placement stay
 * with the object types.
 *
 * One rule makes every form: the shaded part of a shape is the shape minus its
 * copy moved towards the light. No gradients, no filters.
 *
 * Motion cues say something about the motion, never decorate it: wheels turn by
 * the distance travelled, after-images are spaced by speed, a spring takes the
 * colour of elastic energy as it is strained, a shadow is the projection of a
 * body on the surface below it, an impact mark is as long as the jump in velocity.
 */
import { add, sub, scale, norm, perp, lerp, dist, len, fromLocal, fromAngle, dot } from './vec.js';
import { boxAnchor } from './anchors.js';
import { estimateTextSize, normalizeLabel } from './labels.js';
import { circlePoints } from '../objects/shared.js';

export const LOOKS = ['volume', 'silhouette', 'plate', 'strobe'];

const BG = 'var(--mp-plot-bg, #fff)';
const INK = 'var(--physics-ink, #05080a)';
/** Towards the light, on screen (y down): from above, slightly left. */
const LIGHT = { x: -0.42, y: -0.91 };
const mix = (c, p, other = BG) => `color-mix(in oklab, ${c} ${p}%, ${other})`;
const f1 = (v) => v.toFixed(2);
const dOf = (pts, close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`).join('') + (close ? 'Z' : '');
const discPath = (c, R) => `M${f1(c.x - R)} ${f1(c.y)}a${f1(R)} ${f1(R)} 0 1 0 ${f1(2 * R)} 0a${f1(R)} ${f1(R)} 0 1 0 ${f1(-2 * R)} 0Z`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const BODIES = ['block', 'ball', 'cart', 'car', 'particle', 'pendulum', 'disk', 'rod'];
const MOVERS = ['block', 'ball', 'cart', 'car', 'particle', 'pendulum'];
const TRACK_DT = 1 / 60;

/** Part of a convex polygon covered by its own copy moved by v (Sutherland–Hodgman). */
export function litPolygon(pts, v) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p.x * q.y - q.x * p.y; });
    const side = Math.sign(area) || 1;
    let out = pts.map(p => ({ x: p.x + v.x, y: p.y + v.y }));
    for (let i = 0; i < pts.length && out.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const inside = (p) => side * ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x));
        const next = [];
        out.forEach((p, k) => {
            const q = out[(k + 1) % out.length];
            const dp = inside(p), dq = inside(q);
            if (dp >= 0) next.push(p);
            if ((dp >= 0) !== (dq >= 0)) { const u = dp / (dp - dq); next.push({ x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u }); }
        });
        out = next;
    }
    return out;
}

/** Part of a disc covered by its own copy moved by v: two arcs. */
function litDisc(c, R, v) {
    const d = Math.hypot(v.x, v.y), u = { x: v.x / d, y: v.y / d };
    const m = { x: c.x + v.x / 2, y: c.y + v.y / 2 }, h = Math.sqrt(Math.max(0, R * R - d * d / 4));
    const p = { x: m.x - u.y * h, y: m.y + u.x * h }, q = { x: m.x + u.y * h, y: m.y - u.x * h };
    return `M${f1(p.x)} ${f1(p.y)}A${f1(R)} ${f1(R)} 0 0 1 ${f1(q.x)} ${f1(q.y)}A${f1(R)} ${f1(R)} 0 0 1 ${f1(p.x)} ${f1(p.y)}Z`;
}

export class Look {
    constructor(name, scene) {
        this.name = name;
        this.scene = scene;
        this.cues = scene.config.cues !== false;
        this.dark = name === 'strobe';
        const objs = Array.isArray(scene.config.objects) ? scene.config.objects : [];
        // A still scene with nothing to rest on is a diagram (squares, strips of paper): areas, not bodies
        this.diagram = scene.config.time === undefined && !scene.config.state
            && !objs.some(o => o && ['ground', 'slope', 'table', 'ceiling', 'wall', 'road', 'pendulum', 'spring', 'rod', 'disk'].includes(o.type));
    }

    static of(scene, fallback) {
        const name = scene.config.look !== undefined ? scene.config.look : fallback;
        if (!name || name === 'classic') return null;
        if (!LOOKS.includes(name)) { scene._addWarning(`look: use ${LOOKS.map(l => `"${l}"`).join(', ')} or "classic"`); return null; }
        return new Look(name, scene);
    }

    get isDark() { return this.dark || this.scene._isDark(); }

    // ------------------------------------------------------------------ stage

    /** The stage of the drawing: its theme, and the paper of the "plate". */
    mountStage(el) {
        el.setAttribute('data-look', this.name);
        if (this.dark) { el.setAttribute('data-theme', 'dark'); el.style.background = '#0F1114'; }
    }

    drawPaper(cs, g) {
        if (this.name !== 'plate' || this.scene.config.grid) return;
        const s = this.scene, px = s.pxPerMetre;
        // Major lines at a round number of metres, five divisions each
        const major = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find(m => m * px >= 48) || 100;
        const minor = major / 5;
        const lake = 'var(--mp-accent-2, #00598F)';
        const lines = (step, attrs) => {
            let d = '';
            for (let i = Math.ceil((cs.xMin - 100 / px) / step); i * step <= cs.xMax + 100 / px; i++) { const x = cs.mapX(i * step); if (x >= 0 && x <= s.width) d += `M${f1(x)} 0V${f1(s.height)}`; }
            for (let i = Math.ceil((cs.yMin - 100 / px) / step); i * step <= cs.yMax + 100 / px; i++) { const y = cs.mapY(i * step); if (y >= 0 && y <= s.height) d += `M0 ${f1(y)}H${f1(s.width)}`; }
            s._svg('path', { d, fill: 'none', ...attrs }, g);
        };
        lines(minor, { stroke: mix(lake, 11), 'stroke-width': 0.6 });
        lines(major, { stroke: mix(lake, 24), 'stroke-width': 0.8 });
    }

    // ------------------------------------------------------------------ tones

    /** Tones of a material from one colour (null: neutral). */
    tones(color) {
        // Neutral bodies are a cool steel (ink towards deep lake), so they never read as the ground
        const steel = this.name === 'volume' ? mix('var(--mp-accent-2-deep, #003D65)', 62, INK) : INK;
        const dark = this.isDark, c = color || steel;
        const deep = dark ? 'white' : 'black';
        if (this.name === 'volume') {
            return color
                ? (dark ? { lit: mix(c, 62), shade: mix(c, 36), line: mix(c, 72, deep) } : { lit: mix(c, 34), shade: mix(c, 62), line: mix(c, 78, deep) })
                : (dark ? { lit: mix(c, 46), shade: mix(c, 25), line: mix(c, 86) } : { lit: mix(c, 17), shade: mix(c, 46), line: c });
        }
        if (this.name === 'silhouette') {
            const solid = color ? c : mix(c, dark ? 80 : 86);
            return { lit: solid, shade: solid, line: solid, label: BG };
        }
        if (this.name === 'plate') return { lit: BG, shade: c, line: c };
        return color ? { lit: c, shade: mix(c, 62), line: c, label: '#0F1114' } : { lit: mix(c, 88), shade: mix(c, 54), line: c, label: '#0F1114' };
    }

    /** Tones of an object: its opaque "fill", else its "color", else neutral. A see-through fill is that colour. */
    of(obj, ctx) {
        const fill = typeof obj.fill === 'string' && obj.fill !== 'none' && !/^#[0-9a-f]{8}$/i.test(obj.fill) ? obj.fill : null;
        const c = fill || obj.color;
        const t = this.tones(c ? ctx.color(c) : null);
        return obj.fill === 'none' ? { ...t, lit: 'none', shade: 'none', hollow: true, label: undefined } : t;
    }

    /** Environment: quieter than the bodies that rest on it. */
    get ground() {
        const dark = this.isDark;
        if (this.name === 'volume') return dark ? { lit: mix(INK, 17), shade: mix(INK, 10), line: mix(INK, 62) } : { lit: mix(INK, 7), shade: mix(INK, 14), line: mix(INK, 80) };
        if (this.name === 'silhouette') return { lit: mix(INK, 20), shade: mix(INK, 20), line: mix(INK, 20) };
        if (this.name === 'plate') return { lit: BG, shade: INK, line: INK };
        return { lit: mix(INK, 13), shade: mix(INK, 13), line: mix(INK, 45) };
    }

    // ------------------------------------------------------------------ forms

    /** Fill of parallel lines in a colour, for the "plate". */
    engraving(color, gap = 3.2) {
        const s = this.scene, key = `${color}|${gap}`;
        const svg = s.svg;
        svg.__eng = svg.__eng || new Map();
        if (!svg.__eng.has(key)) {
            const id = `${s.uid}-e${svg.__eng.size}-${Math.random().toString(36).slice(2, 7)}`;
            const defs = s._svg('defs', {}, svg);
            const p = s._svg('pattern', { id, width: gap, height: gap, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
            s._svg('line', { x1: 0, y1: 0, x2: 0, y2: gap, stroke: color, 'stroke-width': 0.95 }, p);
            svg.__eng.set(key, id);
        }
        return `url(#${svg.__eng.get(key)})`;
    }

    /** A form from its outline and its lit part (path data). */
    form(ctx, g, outline, lit, t, { width = 1.3 } = {}) {
        const svg = (a) => ctx.svg('path', { 'stroke-linejoin': 'round', ...a }, g);
        if (t.hollow) return svg({ d: outline, fill: 'none', stroke: t.line, 'stroke-width': width });
        switch (this.name) {
            case 'volume':
                svg({ d: outline, fill: t.shade });
                if (lit) svg({ d: lit, fill: t.lit });
                return svg({ d: outline, fill: 'none', stroke: t.line, 'stroke-width': width });
            case 'silhouette':
                return svg({ d: outline, fill: t.lit, stroke: BG, 'stroke-width': 2.5, style: 'paint-order: stroke' });
            case 'plate':
                svg({ d: outline, fill: t.lit });
                if (lit) svg({ d: outline + lit, 'fill-rule': 'evenodd', fill: this.engraving(t.shade) });
                return svg({ d: outline, fill: 'none', stroke: t.line, 'stroke-width': width + 0.2 });
            default:
                svg({ d: outline, fill: t.shade });
                return lit ? svg({ d: lit, fill: t.lit }) : null;
        }
    }

    /** Depth of the shaded side, in pixels, for a form of this size. */
    depth(size) { return this.name === 'plate' ? clamp(size * 0.24, 3, 14) : clamp(size * 0.17, 2, 9); }

    poly(ctx, g, pts, t, opts = {}) {
        const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
        const side = opts.size || Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
        const d = this.depth(side);
        const lit = litPolygon(pts, { x: LIGHT.x * d, y: LIGHT.y * d });
        return this.form(ctx, g, dOf(pts), lit.length > 2 ? dOf(lit) : '', t, opts);
    }

    disc(ctx, g, c, R, t, opts = {}) {
        const d = R * (opts.depth || (this.name === 'plate' ? 0.62 : 0.42));
        return this.form(ctx, g, discPath(c, R), litDisc(c, R, { x: LIGHT.x * d, y: LIGHT.y * d }), t, opts);
    }

    /**
     * Label of a body: inside it without the page-coloured outline; beside it, on the side
     * with no arrows, when vectors leave its centre and would cover it.
     */
    inside(ctx, g, p, label, t, size, obj, half) {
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
        // A word wider than its body keeps the outline, in ink
        const wide = half && estimateTextSize(normalizeLabel(label), size || 16).w > 2 * half.x - 4;
        ctx.text(p.x, p.y, label, wide ? { color: ctx.ink, parent: g, size } : { color: t.label || ctx.ink, parent: g, halo: this.name === 'plate' ? undefined : false, weight: 'bold', size });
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

    /** Material behind a straight edge a→b (free side n). */
    slab(ctx, g, a, b, n, { color, depth = 10 } = {}) {
        const t = color ? this.tones(color) : this.ground;
        const A = ctx.map(a), B = ctx.map(b);
        const into = { x: -n.x, y: n.y }; // screen
        const off = (p, d) => ({ x: p.x + into.x * d, y: p.y + into.y * d });
        const line = (d, attrs) => ctx.svg('path', { d, fill: 'none', ...attrs }, g);
        const edge = dOf([A, B], false);
        if (this.name === 'plate') {
            ctx.svg('path', { d: dOf([A, B, off(B, depth), off(A, depth)]), fill: this.engraving(INK, 3.6) }, g);
            line(edge, { stroke: t.line, 'stroke-width': 1.8 });
            return;
        }
        ctx.svg('path', { d: dOf([A, B, off(B, depth), off(A, depth)]), fill: t.lit }, g);
        if (this.name !== 'silhouette') line(edge, { stroke: t.line, 'stroke-width': this.name === 'strobe' ? 1.2 : 1.6 });
    }

    _ground(obj, st, ctx, g) { this.slab(ctx, g, st.a, st.b, st.n, { color: obj.color && ctx.color(obj.color) }); }
    _ceiling(obj, st, ctx, g) { this._ground(obj, st, ctx, g); }
    _wall(obj, st, ctx, g) { this._ground(obj, st, ctx, g); }

    _slope(obj, st, ctx, g) {
        const c = obj.fill || obj.color;
        this.poly(ctx, g, [st.base, st.foot, st.apex].map(ctx.map), c ? this.tones(ctx.color(c)) : this.ground, { size: 40, width: 1.6 });
        if (obj.label) { const p = ctx.map(st.pos); ctx.text(p.x, p.y, obj.label, { color: ctx.ink, parent: g, halo: false }); }
    }

    _table(obj, st, ctx, g) {
        const t = obj.color ? this.tones(ctx.color(obj.color)) : this.ground;
        const th = Math.max(Math.min(0.12, st.h * 0.12), 7 / ctx.pxPerMetre), leg = Math.max(Math.min(0.12, st.w * 0.05), 6 / ctx.pxPerMetre);
        const down = (p, d) => add(p, { x: 0, y: -d, z: 0 });
        [0.06, 0.94 - leg / st.w].forEach(f => {
            const a = down(lerp(st.tl, st.tr, f), th), b = add(a, { x: leg, y: 0, z: 0 });
            this.poly(ctx, g, [a, b, down(b, st.h - th), down(a, st.h - th)].map(ctx.map), t, { width: 1.2 });
        });
        this.poly(ctx, g, [st.tl, st.tr, down(st.tr, th), down(st.tl, th)].map(ctx.map), t, { width: 1.4 });
    }

    _road(obj, st, ctx, g) {
        const W = st.width * ctx.pxPerMetre, closed = st.closed;
        const pts = (closed ? st.points.slice(0, -1) : st.points).map(ctx.map);
        const d = dOf(pts, !!closed);
        const stroke = (w, color, dash) => ctx.svg('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-dasharray': dash }, g);
        const asphalt = this.name === 'silhouette' ? mix(INK, 80) : this.name === 'plate' ? BG : this.name === 'strobe' ? mix(INK, 14) : mix(INK, this.isDark ? 20 : 15);
        const paint = this.name === 'plate' ? INK : this.name === 'strobe' ? mix(INK, 60) : BG;
        // Kerb, asphalt, painted edge lines, asphalt again inside them, then the lane lines
        stroke(W + 3, this.name === 'silhouette' ? asphalt : this.ground.line);
        stroke(W, asphalt);
        if (this.name !== 'plate') { stroke(W - 6, paint); stroke(W - 9, asphalt); }
        // Lane lines: with an even number of lanes one runs along the centre line; the others as before
        const lanes = st.lanes, off = (dd) => st.points.map((p, i, a) => {
            const q = a[i + 1] || a[i], o = a[i - 1] || a[i];
            return add(p, scale(perp(norm(sub(q, o))), dd));
        });
        for (let i = 1; i < lanes; i++) {
            const dd = -st.width / 2 + i * st.width / lanes;
            ctx.svg('path', { d: dOf(off(dd).map(ctx.map), false), fill: 'none', stroke: paint, 'stroke-width': this.name === 'plate' ? 1 : 2, 'stroke-dasharray': '12 9' }, g);
        }
    }

    _block(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        const t = this.of(obj, ctx);
        this.poly(ctx, g, pts.map(ctx.map), t);
        ctx.obstaclePath([...pts, pts[0]]);
        this.inside(ctx, g, ctx.map(st.pos), obj.label, t, undefined, obj, this.half(st, ctx));
    }

    _ball(obj, st, ctx, g) {
        const t = this.of(obj, ctx), c = ctx.map(st.pos);
        this.disc(ctx, g, c, st.radius * ctx.pxPerMetre, t);
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        this.inside(ctx, g, c, obj.label, t, undefined, obj, this.half(st, ctx));
    }

    _particle(obj, st, ctx, g) {
        const c = ctx.map(st.pos), color = ctx.color(obj.color);
        const rad = obj.radius !== undefined ? ctx.r.num(obj.radius, 'radius') : 5;
        ctx.svg('circle', { cx: c.x, cy: c.y, r: rad + 0.8, fill: this.name === 'plate' ? BG : obj.fill ? ctx.color(obj.fill) : color, stroke: this.name === 'plate' ? color : BG, 'stroke-width': this.name === 'plate' ? 1.8 : 1.6 }, g);
        if (this.name === 'plate') ctx.svg('circle', { cx: c.x, cy: c.y, r: Math.max(1.2, rad * 0.3), fill: color }, g);
        if (obj.label) {
            const off = Array.isArray(obj.labelOffset) ? obj.labelOffset : [rad + 4, rad + 4];
            ctx.text(c.x + off[0], c.y - off[1], obj.label, { anchor: 'start', baseline: 'auto', color, parent: g });
        }
    }

    /** A wheel that has rolled `s` metres. */
    wheel(ctx, g, c, r, s, t) {
        const R = r * ctx.pxPerMetre, a = this.cues ? s / r : 0; // screen angles grow clockwise: rolling to the right
        const tyre = this.name === 'plate' ? BG : this.name === 'silhouette' ? t.line : this.name === 'strobe' ? t.line : this.isDark ? mix(INK, 7) : mix(INK, 84);
        const hub = this.name === 'silhouette' || this.name === 'strobe' ? BG : this.name === 'plate' ? BG : t.lit;
        ctx.svg('circle', { cx: c.x, cy: c.y, r: R, fill: tyre, stroke: this.name === 'plate' ? t.line : this.name === 'silhouette' || this.name === 'strobe' ? BG : t.line, 'stroke-width': this.name === 'plate' ? 1.5 : this.name === 'volume' ? 1 : 1.5 }, g);
        const h = R * 0.56;
        ctx.svg('circle', { cx: c.x, cy: c.y, r: h, fill: hub, stroke: this.name === 'plate' ? t.line : 'none', 'stroke-width': 0.8 }, g);
        const spokes = [0, 1].map(k => { const b = a + k * Math.PI / 2; return `M${f1(c.x - h * Math.cos(b))} ${f1(c.y - h * Math.sin(b))}L${f1(c.x + h * Math.cos(b))} ${f1(c.y + h * Math.sin(b))}`; }).join('');
        ctx.svg('path', { d: spokes, stroke: this.name === 'plate' ? t.line : tyre, 'stroke-width': clamp(R * 0.18, 0.8, 2.4), fill: 'none' }, g);
    }

    _cart(obj, st, ctx, g) {
        const pts = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        const t = this.of(obj, ctx);
        this.poly(ctx, g, pts.map(ctx.map), t);
        ctx.obstaclePath([...pts, pts[0]]);
        const s = dot(st.pos, fromAngle(st.angle));
        st.axles.forEach(a => this.wheel(ctx, g, ctx.map(a), st.wr, s, t));
        const p = ctx.map(st.pos);
        this.inside(ctx, g, { x: p.x, y: p.y - st.wr * ctx.pxPerMetre * 0.25 }, obj.label, t, undefined, obj, this.half(st, ctx));
    }

    _car(obj, st, ctx, g) {
        const at = (u, v) => ctx.map(fromLocal(st.pos, st.angle, [u * st.w, v * st.h]));
        const t = this.of(obj, ctx);
        const glass = this.name === 'plate' ? BG : this.name === 'volume' ? 'var(--physics-window)' : BG;
        const win = (pts) => ctx.svg('path', { d: dOf(pts), fill: glass, stroke: this.name === 'plate' || this.name === 'volume' ? t.line : 'none', 'stroke-width': 1, 'stroke-linejoin': 'round' }, g);
        const P = (u, v) => { const p = at(u, v); return `${f1(p.x)} ${f1(p.y)}`; };
        if (st.top) {
            [[0.3, 0.5], [0.3, -0.5], [-0.32, 0.5], [-0.32, -0.5]].forEach(([u, v]) => ctx.svg('path', {
                d: dOf([at(u - 0.08, v - 0.07), at(u + 0.08, v - 0.07), at(u + 0.08, v + 0.07), at(u - 0.08, v + 0.07)]), fill: this.name === 'strobe' ? mix(INK, 45) : mix(INK, 84) }, g));
            const c = 0.06;
            const body = [at(-0.5 + c, -0.5), at(0.5 - c * 1.8, -0.5), at(0.5, -0.5 + c * 3), at(0.5, 0.5 - c * 3), at(0.5 - c * 1.8, 0.5), at(-0.5 + c, 0.5), at(-0.5, 0.5 - c * 2), at(-0.5, -0.5 + c * 2)];
            this.poly(ctx, g, body, t, { width: 1.2 });
            win([at(0.06, -0.36), at(0.24, -0.42), at(0.24, 0.42), at(0.06, 0.36)]);
            win([at(-0.28, -0.35), at(-0.4, -0.38), at(-0.4, 0.38), at(-0.28, 0.35)]);
        } else {
            const d = `M${P(-0.5, -0.5)}L${P(0.5, -0.5)}L${P(0.5, -0.05)}Q${P(0.49, 0.08)} ${P(0.36, 0.11)}L${P(0.2, 0.15)}Q${P(0.1, 0.49)} ${P(-0.02, 0.5)}L${P(-0.24, 0.5)}Q${P(-0.37, 0.5)} ${P(-0.42, 0.15)}Q${P(-0.5, 0.13)} ${P(-0.5, 0)}Z`;
            // The lit part: everything above the sill
            const sill = `M${P(-0.5, -0.2)}L${P(0.5, -0.2)}L${P(0.5, -0.05)}Q${P(0.49, 0.08)} ${P(0.36, 0.11)}L${P(0.2, 0.15)}Q${P(0.1, 0.49)} ${P(-0.02, 0.5)}L${P(-0.24, 0.5)}Q${P(-0.37, 0.5)} ${P(-0.42, 0.15)}Q${P(-0.5, 0.13)} ${P(-0.5, 0)}Z`;
            this.form(ctx, g, d, sill, t);
            win([at(0.145, 0.15), at(0.03, 0.42), at(-0.1, 0.42), at(-0.1, 0.15)]);
            win([at(-0.14, 0.15), at(-0.14, 0.42), at(-0.27, 0.42), at(-0.36, 0.15)]);
            const s = dot(st.pos, fromAngle(st.angle));
            st.axles.forEach(a => this.wheel(ctx, g, ctx.map(a), st.wr, s, t));
        }
        const box = ['bl', 'br', 'tr', 'tl'].map(k => boxAnchor(st.pos, st.angle, st.w, st.h, k));
        ctx.obstaclePath([...box, box[0]]);
        this.inside(ctx, g, ctx.map(st.pos), obj.label, t, undefined, obj, this.half(st, ctx));
    }

    /** A bar from a to b (screen), `w` px thick, lit along its upper side. */
    bar(ctx, g, a, b, w, t) {
        const line = (o, sw, color) => ctx.svg('line', { x1: a.x + o.x, y1: a.y + o.y, x2: b.x + o.x, y2: b.y + o.y, stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round' }, g);
        const O = { x: 0, y: 0 };
        if (this.name === 'silhouette' || this.name === 'strobe') { line(O, w + 1, t.lit); return; }
        line(O, w + 2, t.line);
        line(O, w - 0.4, this.name === 'plate' ? BG : t.shade);
        if (this.name === 'volume') line({ x: LIGHT.x * w * 0.18, y: LIGHT.y * w * 0.18 }, w * 0.55, t.lit);
    }

    pin(ctx, g, p, r = 3.4) {
        ctx.svg('circle', { cx: p.x, cy: p.y, r, fill: BG, stroke: this.name === 'silhouette' ? mix(INK, 86) : INK, 'stroke-width': 1.5 }, g);
    }

    _rod(obj, st, ctx, g) {
        const width = obj.width !== undefined ? ctx.r.num(obj.width, 'rod width') : 7;
        this.bar(ctx, g, ctx.map(st.a), ctx.map(st.b), width, this.of({ ...obj, fill: undefined }, ctx));
        ctx.obstaclePath([st.a, st.b]);
        if (st.pivot) this.pin(ctx, g, ctx.map(st.pivot));
        if (obj.label) {
            const c = ctx.map(st.pos), n = perp(st.frame.t);
            ctx.text(c.x + n.x * (width + 10), c.y - n.y * (width + 10), obj.label, { color: ctx.ink, parent: g });
        }
    }

    /** Three holes around the centre: they show how far something round has turned. */
    holes(ctx, g, c, R, a, t) {
        for (let k = 0; k < 3; k++) {
            const b = a + k * 2 * Math.PI / 3;
            ctx.svg('circle', { cx: c.x + 0.56 * R * Math.cos(b), cy: c.y - 0.56 * R * Math.sin(b), r: R * 0.17, fill: BG, stroke: this.name === 'silhouette' || this.name === 'strobe' ? 'none' : t.line, 'stroke-width': 1 }, g);
        }
    }

    _disk(obj, st, ctx, g) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, t = this.of(obj, ctx);
        this.disc(ctx, g, c, R, t, { depth: Math.min(0.3, 9 / R) });
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        this.holes(ctx, g, c, R, st.angle, t);
        const m = ctx.map(add(st.pos, fromAngle(st.angle, st.radius)));
        const q = { x: c.x + (m.x - c.x) * 0.84, y: c.y + (m.y - c.y) * 0.84 };
        ctx.svg('line', { x1: q.x, y1: q.y, x2: m.x, y2: m.y, stroke: this.name === 'silhouette' || this.name === 'strobe' ? BG : t.line, 'stroke-width': 2.2 }, g);
        this.pin(ctx, g, c, obj.pivot === false ? 2 : 3.4);
        if (obj.label) ctx.text(c.x, c.y + R + 14, obj.label, { color: ctx.ink, parent: g });
    }

    _pulley(obj, st, ctx, g) {
        const c = ctx.map(st.pos), R = st.radius * ctx.pxPerMetre, t = this.of(obj, ctx), r = ctx.r;
        // Turned by the rope that has run over it: its first straight piece, in radii
        let a = 0;
        const rope = r.objects.find(o => o.type === 'rope' && [].concat(o.over || []).some(p => String(p).split(':')[0].trim() === obj.id));
        const rs = rope && this.cues ? r.stateOf(rope) : null;
        if (rs && rs.segments && rs.arcs && rs.arcs[0]) a = dist(rs.segments[0].a, rs.segments[0].b) / st.radius * (rs.arcs[0].side === 'ccw' ? -1 : 1);
        this.disc(ctx, g, c, R, t, { depth: 0.3 });
        if (R > 9) ctx.svg('circle', { cx: c.x, cy: c.y, r: R * 0.82, fill: 'none', stroke: this.name === 'silhouette' || this.name === 'strobe' ? BG : t.line, 'stroke-width': 0.9 }, g);
        this.holes(ctx, g, c, R, a, t);
        if (st.hang) {
            const h = ctx.map(st.hang);
            ctx.svg('line', { x1: h.x, y1: h.y, x2: c.x, y2: c.y, stroke: this.name === 'silhouette' ? BG : this.ground.line, 'stroke-width': this.name === 'silhouette' ? 6 : 4.4 }, g);
            if (this.name !== 'strobe') ctx.svg('line', { x1: h.x, y1: h.y, x2: c.x, y2: c.y, stroke: this.name === 'silhouette' ? mix(INK, 86) : this.name === 'plate' ? BG : this.ground.shade, 'stroke-width': this.name === 'silhouette' ? 3 : 2 }, g);
        }
        this.pin(ctx, g, c, 3);
        ctx.obstaclePath(circlePoints(st.pos, st.radius));
        if (obj.label) ctx.text(c.x + R + 8, c.y, obj.label, { anchor: 'start', color: ctx.ink, parent: g });
    }

    _hinge(obj, st, ctx, g) {
        const k = 0.18, l = add(st.pos, { x: -k, y: -k * 1.6, z: 0 }), rr = add(st.pos, { x: k, y: -k * 1.6, z: 0 });
        this.poly(ctx, g, [st.pos, rr, l].map(ctx.map), this.name === 'silhouette' ? this.tones(null) : this.ground, { width: 1.4 });
        this.slab(ctx, g, add(l, { x: -k * 0.5, y: 0, z: 0 }), add(rr, { x: k * 0.5, y: 0, z: 0 }), { x: 0, y: 1 }, { depth: 6 });
        this.pin(ctx, g, ctx.map(st.pos));
    }

    _pendulum(obj, st, ctx, g) {
        const line = (p, q, attrs) => { const a = ctx.map(p), b = ctx.map(q); ctx.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, ...attrs }, g); };
        if (obj.support !== false) this.slab(ctx, g, add(st.pivot, { x: 0.35, y: 0, z: 0 }), add(st.pivot, { x: -0.35, y: 0, z: 0 }), { x: 0, y: -1 }, { depth: 7 });
        if (obj.showVertical !== false && Math.abs(st.angle) > 1e-6) line(st.pivot, add(st.pivot, { x: 0, y: -st.length, z: 0 }), { stroke: mix(INK, 45), 'stroke-width': 1, 'stroke-dasharray': '4 4' });
        line(st.pivot, st.bob, { stroke: obj.color ? ctx.color(obj.color) : mix(INK, 72), 'stroke-width': this.name === 'silhouette' ? 2.4 : 1.6 });
        ctx.obstaclePath([st.pivot, st.bob]);
        const c = ctx.map(st.bob), t = this.of({ color: st.bobCfg.color || obj.color }, ctx);
        this.disc(ctx, g, c, st.bobRadius * ctx.pxPerMetre, t);
        ctx.obstaclePath(circlePoints(st.bob, st.bobRadius));
        this.pin(ctx, g, ctx.map(st.pivot), 3);
        this.inside(ctx, g, c, obj.label !== undefined ? obj.label : st.bobCfg.label, t);
        if (obj.angleLabel && Math.abs(st.angle) > 1e-6) ctx.angleMark(st.angleSpec, { label: obj.angleLabel, radius: 34 }, g);
    }

    /** A helix: the half of each coil behind the axis, then the half in front. */
    _spring(obj, st, ctx, g) {
        const A = ctx.map(st.a), B = ctx.map(st.b), L = Math.hypot(B.x - A.x, B.y - A.y);
        if (L < 1) return true;
        const u = { x: (B.x - A.x) / L, y: (B.y - A.y) / L }, n = { x: -u.y, y: u.x };
        const N = Math.max(1, Math.round(obj.coils !== undefined ? ctx.r.num(obj.coils, 'spring coils') : 8));
        const amp = (obj.width !== undefined ? ctx.r.num(obj.width, 'spring width') : 0.24) / 2 * ctx.pxPerMetre;
        const lead = Math.min(L * 0.1, 14), run = L - 2 * lead, e = Math.min(amp * 0.38, run / N * 0.55);
        const at = (th) => { const s = lead + run * th / (2 * Math.PI * N) + e * (1 - Math.cos(th)) - 0, y = -amp * Math.sin(th); return { x: A.x + u.x * s + n.x * y, y: A.y + u.y * s + n.y * y }; };
        let front = `M${f1(A.x)} ${f1(A.y)}L${f1(at(0).x)} ${f1(at(0).y)}`, back = '';
        const K = 14;
        for (let i = 0; i < N; i++) {
            for (let h = 0; h < 2; h++) {
                const pts = Array.from({ length: K + 1 }, (_, k) => at(2 * Math.PI * i + Math.PI * (h + k / K)));
                if (h === 0) front += dOf(pts, false); else back += dOf(pts, false);
            }
        }
        const last = at(2 * Math.PI * N);
        front += `M${f1(last.x)} ${f1(last.y)}L${f1(B.x)} ${f1(B.y)}`;
        // Strain: the wire takes the colour elastic energy has in the energy bars
        const base = obj.color ? ctx.color(obj.color) : mix(INK, this.name === 'strobe' ? 80 : 74);
        let wire = base;
        if (this.cues && obj.rest !== undefined) {
            const rest = ctx.r.num(obj.rest, 'spring rest'), s = rest > 0 ? Math.abs(len(sub(st.b, st.a)) - rest) / rest : 0;
            wire = mix(ctx.roleColor('elastic'), Math.round(clamp(s * 220, 0, 100)), base);
        }
        const w = this.name === 'plate' ? 1.4 : this.name === 'silhouette' ? 2.6 : 2.2;
        ctx.svg('path', { d: back, fill: 'none', stroke: mix(wire, this.name === 'silhouette' ? 100 : 48), 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        ctx.svg('path', { d: front, fill: 'none', stroke: wire, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        ctx.obstaclePath(st.points);
        if (obj.label) ctx.text((A.x + B.x) / 2 + st.frame.n.x * 22, (A.y + B.y) / 2 - st.frame.n.y * 22, obj.label, { color: ctx.ink, parent: g });
        return true;
    }

    /** Traces: a fine line, a bead at equal intervals of time (far apart = fast), thicker towards the body. */
    _trace(obj, st, ctx, g) {
        const color = obj.color ? ctx.color(obj.color) : this.bodyColor(obj.of, ctx);
        const pts = st.points.map(ctx.map);
        if (obj.dash !== undefined) return false;
        ctx.svg('path', { d: dOf(pts, false), fill: 'none', stroke: color, 'stroke-width': 1.1, opacity: 0.5, 'stroke-linejoin': 'round' }, g);
        if (!this.cues || !st.times) return true;
        const tl = ctx.r.timeline, step = beadStep(tl ? tl.tEnd : 1);
        let d = '';
        st.times.forEach((t, i) => {
            if (!i) return;
            const k = Math.floor(t / step + 1e-6);
            if (k !== Math.floor(st.times[i - 1] / step + 1e-6)) d += discPath(pts[i], this.name === 'silhouette' ? 2.4 : 1.9);
        });
        if (d) ctx.svg('path', { d, fill: color, opacity: 0.85 }, g);
        const n = Math.min(pts.length - 1, 21);
        for (let s = 0; s < 3; s++) {
            const a = pts.length - 1 - Math.round(n * (3 - s) / 3), b = pts.length - Math.round(n * (2 - s) / 3);
            if (b - a > 1) ctx.svg('path', { d: dOf(pts.slice(a, b), false), fill: 'none', stroke: color, 'stroke-width': 1.6 + s * 0.8, opacity: 0.5 + s * 0.2, 'stroke-linejoin': 'round' }, g);
        }
        return true;
    }

    /** Ghosts: flat shapes, paler the older they are. The current body stays the only solid one. */
    _ghosts(obj, st, ctx, g) {
        const last = st.items.length - 1;
        const vectors = [].concat(obj.vectors || []);
        if (vectors.length || last < 0) return false;
        const tl = ctx.r.timeline, color = this.bodyColor(st.body.id, ctx);
        st.items.forEach((item, i) => {
            const k = (tl && tl.live ? 0.1 + 0.26 * (last ? i / last : 1) : st.body.type === 'particle' ? 0.85 : 0.3) * (this.dark ? 1.15 : 1);
            this.shadowOf(st.body, item.state, ctx, g, color, k, true);
            if (obj.labels !== 't' && !Array.isArray(obj.labels)) return;
            const text = Array.isArray(obj.labels) ? obj.labels[i] : `${Number(item.t.toFixed(2))} s`;
            if (text === undefined) return;
            const c = ctx.map(item.state.com || item.state.pos);
            ctx.text(c.x, c.y - this.half(item.state, ctx).y - 9, String(text), { color: 'var(--mp-muted)', size: 11, parent: g });
        });
        return true;
    }

    bodyColor(id, ctx) {
        const b = ctx.r.objectById(id);
        const c = b && (b.color || (b.bob && b.bob.color));
        return c ? ctx.color(c) : mix(INK, 80);
    }

    /** Outline of a body in one flat colour. */
    shadowOf(obj, st, ctx, g, color, opacity, line = false) {
        let d = null;
        if (obj.type === 'ball') d = discPath(ctx.map(st.pos), st.radius * ctx.pxPerMetre);
        else if (obj.type === 'pendulum') d = discPath(ctx.map(st.bob), st.bobRadius * ctx.pxPerMetre);
        else if (obj.type === 'particle') d = discPath(ctx.map(st.pos), obj.radius !== undefined ? ctx.r.num(obj.radius, 'radius') : 5);
        else if (st.w && st.h) {
            d = dOf(['bl', 'br', 'tr', 'tl'].map(k => ctx.map(boxAnchor(st.pos, st.angle, st.w, st.h, k))));
            if (st.axles && !st.top) st.axles.forEach(a => { d += discPath(ctx.map(a), st.wr * ctx.pxPerMetre); });
        }
        if (!d) return;
        const plate = this.name === 'plate';
        ctx.svg('path', { d, fill: plate ? 'none' : color, stroke: plate && line ? color : plate ? color : 'none', 'stroke-width': 1, 'stroke-dasharray': plate ? '3 2.5' : undefined, opacity: plate ? Math.min(1, opacity * 2.4) : opacity }, g);
    }

    /** Bar of an energy chart. */
    energyBar(ctx, g, x, y, w, h, color) {
        const t = this.tones(color);
        const solid = this.name === 'volume' ? { lit: mix(color, 82), shade: color, line: mix(color, 80, this.isDark ? 'white' : 'black') } : t;
        this.poly(ctx, g, [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }], solid, { size: 26, width: 1 });
    }

    // ---------------------------------------------------------------- vectors

    /** Arrow in one piece: the shaft widens towards the head, on a page-coloured edge. */
    arrow(ctx, s0, s1, opts, g) {
        const { color, head = 'filled', dash, opacity } = opts;
        const gain = { volume: 1.2, silhouette: 1.75, plate: 0.72, strobe: 1.1 }[this.name];
        const vector = 'label' in opts; // axes and dimension lines keep an even width
        const w = (opts.width || 2) * (vector ? gain : 1);
        const dx = s1.x - s0.x, dy = s1.y - s0.y, L = Math.hypot(dx, dy);
        const grp = ctx.svg('g', opacity !== undefined ? { opacity } : {}, g);
        if (L < 0.5) return grp;
        const u = { x: dx / L, y: dy / L }, n = { x: -u.y, y: u.x };
        const at = (s, o) => ({ x: s0.x + u.x * s + n.x * o, y: s0.y + u.y * s + n.y * o });
        const long = this.name === 'plate' ? 13 : 7 + 2.9 * w;
        const hl = Math.min(long, L * 0.62), hw = hl * (this.name === 'plate' ? 0.2 : this.name === 'silhouette' ? 0.5 : 0.36);
        const tip = L, neck = L - hl * (head === 'open' ? 0 : 0.8);
        const thin = dash || !vector || this.name === 'plate' ? w / 2 : w * 0.28;
        const heads = [L];
        if (head === 'double' && L > 2 * hl) heads.push(L - hl * 0.85);
        const paths = [];
        const shaftEnd = head === 'open' ? L - w * 0.7 : neck;
        const shaft = dOf([at(0, -thin), at(shaftEnd, -w / 2), at(shaftEnd, w / 2), at(0, thin)]);
        heads.forEach(h => paths.push(dOf([at(h, 0), at(h - hl, hw), at(h - hl * 0.78, 0), at(h - hl, -hw)])));
        const chevron = dOf([at(tip - hl * 0.9, hw * 1.05), at(tip, 0), at(tip - hl * 0.9, -hw * 1.05)], false);
        const edge = { fill: BG, stroke: BG, 'stroke-width': 3, 'stroke-linejoin': 'round', opacity: 0.9 };
        // The edge that separates the arrow from whatever it crosses
        if (!dash) ctx.svg('path', { d: shaft, ...edge }, grp);
        if (head === 'open') ctx.svg('path', { d: chevron, ...edge, fill: 'none', 'stroke-width': w + 3 }, grp);
        else ctx.svg('path', { d: paths.join(''), ...edge }, grp);
        if (dash) ctx.svg('line', { x1: s0.x, y1: s0.y, x2: at(neck, 0).x, y2: at(neck, 0).y, stroke: color, 'stroke-width': Math.max(1, w * 0.72), 'stroke-dasharray': dash }, grp);
        else ctx.svg('path', { d: shaft, fill: color }, grp);
        if (head === 'open') ctx.svg('path', { d: chevron, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'miter', 'stroke-linecap': 'butt' }, grp);
        else ctx.svg('path', { d: paths.join(''), fill: color }, grp);
        if (ctx.obstacle && !opts.noObstacle) ctx.obstacle(s0, s1);
        return grp;
    }

    // ------------------------------------------------------------ motion cues

    /** Where every moving body is over the run, and the jumps in its velocity. Called when the motion is computed. */
    record(sim, view) {
        const life = { tracks: new Map(), impacts: [] };
        if (!this.cues || !(sim.tEnd > 0)) return life;
        const r = this.scene.resolver;
        const ids = r.objects.filter(o => o.id && MOVERS.includes(o.type)).map(o => o.id);
        if (!ids.length) return life;
        const n = Math.min(900, Math.ceil(sim.tEnd / TRACK_DT)), dt = sim.tEnd / n;
        ids.forEach(id => life.tracks.set(id, []));
        for (let i = 0; i <= n; i++) {
            const states = sim._statesAt(i * dt, ids, view);
            ids.forEach(id => life.tracks.get(id).push(states.get(id) || null));
        }
        life.dt = dt;
        ids.forEach(id => {
            const tr = life.tracks.get(id), p = tr.map(s => s && (s.com || s.pos));
            if (p.some(q => !q)) { life.tracks.delete(id); return; }
            const v = p.slice(1).map((q, i) => scale(sub(q, p[i]), 1 / dt));
            const fast = Math.max(0, ...v.map(len));
            if (fast < 1e-6) { life.tracks.delete(id); return; }
            // An impact: the velocity jumps within two samples, and was smooth just before
            const jump = v.map((w, i) => (i > 1 ? len(sub(w, v[i - 2])) : 0));
            for (let i = 3; i < jump.length; i++) {
                if (jump[i] > 0.22 * fast && jump[i] >= jump[i - 1] && !(jump[i + 1] > jump[i]) && len(sub(v[i - 2], v[i - 3])) < 0.35 * jump[i]) {
                    life.impacts.push({ id, t: (i - 0.5) * dt, state: tr[i], dir: norm(sub(v[i], v[i - 2])), size: jump[i] / fast });
                    i += 3;
                }
            }
        });
        return life;
    }

    /** Drawn under the bodies: shadows, after-images (or the exposures of the strobe), impacts. */
    drawCues(ctx, states, groups) {
        if (!this.cues || this.diagram) return;
        const s = this.scene, r = ctx.r;
        const top = s.config.plane === 'horizontal';
        const shown = r.objects.filter(o => BODIES.includes(o.type) && states.get(o) && s._isShown(o) && s._inView(o));
        if (this.name !== 'plate') shown.forEach(o => (top ? this.castTop(o, states.get(o), ctx, groups.environment) : this.cast(o, states.get(o), ctx, states, groups.environment)));
        const sim = s.sim, life = sim && sim.life;
        if (!life || !sim.hasClock) return;
        const t = sim.t, under = ctx.svg('g', {});
        groups.bodies.insertBefore(under, groups.bodies.firstChild);
        const ghosted = new Set(r.objects.filter(o => o.type === 'ghosts').map(o => o.of));
        shown.filter(o => life.tracks.has(o.id) && !ghosted.has(o.id)).forEach(o => {
            const tr = life.tracks.get(o.id), color = this.bodyColor(o.id, ctx);
            const at = (tt) => tr[clamp(Math.round(tt / life.dt), 0, tr.length - 1)];
            const copy = (tt, k) => this.shadowOf(o, at(tt), ctx, under, color, k);
            if (this.name === 'strobe') {
                const step = beadStep(sim.tEnd) * 1.0, n = Math.floor((t - 1e-6) / step);
                for (let k = Math.max(0, n - 30); k <= n; k++) if (t - k * step > 0.02) copy(k * step, 0.1 + 0.32 * Math.exp(-(t - k * step) / (sim.tEnd * 0.28)));
            } else if (o.type !== 'particle') {
                [0.24, 0.18, 0.12, 0.06].forEach((d, i) => { if (t - d > 0) copy(t - d, [0.05, 0.08, 0.11, 0.15][i]); });
            }
        });
        life.impacts.forEach(im => {
            const age = t - im.t, T = 0.32;
            if (age < 0 || age > T) return;
            this.impact(ctx, groups.annotations, r.objectById(im.id), im, age / T);
        });
    }

    /** An impact: strokes from the point of contact, as long as the jump in velocity is large. */
    impact(ctx, g, obj, im, k) {
        const st = im.state, c = ctx.map(st.com || st.pos), px = ctx.pxPerMetre;
        const u = { x: im.dir.x, y: -im.dir.y };
        const half = (obj.type === 'pendulum' ? st.bobRadius : st.radius) || (st.w ? (Math.abs(u.x) > Math.abs(u.y) ? st.w : st.h) / 2 : 0.05);
        const p = { x: c.x - u.x * half * px, y: c.y - u.y * half * px };
        const base = Math.atan2(u.y, u.x), L = 6 + 16 * Math.min(1, im.size), ease = 1 - (1 - k) ** 3;
        let d = '';
        [-1.85, -1.4, 1.4, 1.85].forEach(a => {
            const q = { x: Math.cos(base + a), y: Math.sin(base + a) }, a0 = 5 + L * ease, a1 = 5 + L * Math.min(1, ease * 1.15 + 0.25) + 4 * (1 - k);
            d += `M${f1(p.x + q.x * a0)} ${f1(p.y + q.y * a0)}L${f1(p.x + q.x * a1)} ${f1(p.y + q.y * a1)}`;
        });
        ctx.svg('path', { d, fill: 'none', stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 1 - k * k }, g);
    }

    /** Shadow of a body on the surface under it: narrower and paler the higher the body. */
    cast(obj, st, ctx, states, g) {
        if (obj.type === 'rod' || obj.type === 'disk' || obj.type === 'particle') return;
        const px = ctx.pxPerMetre, p = obj.type === 'pendulum' ? st.bob : st.pos;
        const rad = obj.type === 'pendulum' ? st.bobRadius : st.radius;
        const co = Math.abs(Math.cos(st.angle || 0)), si = Math.abs(Math.sin(st.angle || 0));
        const halfW = rad || (st.w * co + st.h * si) / 2, halfH = rad || (st.w * si + st.h * co) / 2 + (st.wr ? st.wr : 0);
        let best = null;
        ctx.r.objects.forEach(o => {
            if (!['ground', 'slope', 'table', 'block', 'cart'].includes(o.type) || o === obj) return;
            const s = states.get(o);
            if (!s || !s.surface) return;
            const a = s.surface(0).point, b = s.surface(1).point;
            if (Math.abs(b.x - a.x) < 1e-6) return;
            const u = (p.x - a.x) / (b.x - a.x);
            if (u < 0 || u > 1) return;
            const y = a.y + (b.y - a.y) * u, h = p.y - y;
            if (h < 0 || (best && best.y > y)) return;
            best = { y, h, tan: norm(sub(b, a)), a, b, L: dist(a, b), u };
        });
        if (!best) return;
        const cosT = Math.abs(best.tan.x), resting = st.support ? 1 : 0;
        const gap = resting ? 0 : Math.max(0, best.h - halfH);
        const fade = 1 / (1 + gap * px / 70);
        const hw = (resting ? (rad ? rad * 0.8 : st.w / 2) : halfW / cosT) * (0.6 + 0.4 * fade);
        const lo = Math.max(0, best.u - hw / best.L), hi = Math.min(1, best.u + hw / best.L);
        const p0 = ctx.map(lerp(best.a, best.b, lo)), p1 = ctx.map(lerp(best.a, best.b, hi));
        const rx = Math.hypot(p1.x - p0.x, p1.y - p0.y) / 2, ry = Math.min(5.5, rx * 0.5);
        if (rx < 0.5) return;
        // The lower half of a flat ellipse, lying in the ground
        const rot = Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI, sweep = p1.x > p0.x ? 0 : 1;
        ctx.svg('path', { d: `M${f1(p0.x)} ${f1(p0.y + 0.7)}A${f1(rx)} ${f1(ry)} ${f1(rot)} 0 ${sweep} ${f1(p1.x)} ${f1(p1.y + 0.7)}Z`, fill: this.dark ? '#000' : this.isDark ? '#000' : INK, opacity: (this.isDark ? 0.8 : 0.42) * (0.3 + 0.7 * fade) }, g);
    }

    /** Seen from above: the body's outline, a little away from the light. */
    castTop(obj, st, ctx, g) {
        if (!['ball', 'block', 'car', 'cart'].includes(obj.type)) return;
        const h = ctx.svg('g', { transform: `translate(${f1(-LIGHT.x * 6)} ${f1(-LIGHT.y * 4)})` }, g);
        this.shadowOf(obj, st, ctx, h, this.isDark ? '#000' : INK, this.isDark ? 0.6 : 0.16);
    }
}

/** A round interval of time giving about 20 beads or exposures over a run. */
function beadStep(tEnd) {
    const want = tEnd / 20;
    return [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10].find(s => s >= want) || 20;
}
