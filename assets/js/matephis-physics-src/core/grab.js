/**
 * Grab: what can be moved by hand in a scene in the plot's look (look.js).
 *
 *   a body       dragged along its path, it moves the time
 *   at t = 0     what sets the start: a body where it starts from, the tip of its velocity,
 *                the top of a slope. Four corners around it say that it can be moved
 *   a vector     a tap leaves it alone in the scene, the others pale; another tap brings them back
 *
 * Nothing is declared in the scene: which sliders a handle moves is found by trying them, once
 * (a param that shifts the start of a body, turns its velocity or lifts the slope). Dragging then
 * solves for their values. While it is held a value follows the hand between the steps of its
 * slider, and settles on a step when let go. Nothing starts by itself: play does.
 *
 * The corners stay in the page from one drawing to the next (the rest of a scene is drawn
 * again every time), so that they can answer with a transition in CSS.
 * "drag" on an object (drag.js) still works, and wins.
 */
import { sub, add, scale, dist, len } from './vec.js';
import { massOf } from '../objects/shared.js';
import { createSvgElement } from '../../matephis-plot-src/renderers/svg-factory.js';
import { paramScale } from '../../matephis-plot-src/ui/slider-manager.js';

export const GRABBED = ['block', 'ball', 'cart', 'car', 'pendulum', 'particle'];
const at = (st) => st.com || st.pos;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** Units a position, a velocity or an angle can be set in: pulling a body must not change its mass. */
const PLACE = [undefined, 'm', 'cm', 'deg', 'rad'], MOTION = [undefined, 'm/s', 'km/h', 'deg', 'rad', 'rad/s'];
/** Half the side of the square a finger can hit, and the corners around the tip of an arrow (px). */
const FINGER = 22, TIP = 10;
/** A run slower than this (ms) is made coarser while something is held. */
const SLOW = 5;
const SETTLE_MS = 120;
/** How far from the body the corners of an arrow of length L are (px): at its tip, or clear of the body when it is short. */
const NEAR = 20, reach = (L) => L + Math.max(0, NEAR - L / 2), unreach = (D) => (D > 2 * NEAR ? D : Math.max(0, 2 * (D - NEAR)));

export class Grab {
    constructor(scene) {
        this.scene = scene;
        this.held = null;
        /** What can be held in each view: svg -> { shown, transform, width, height, k, els } */
        this.spots = new Map();
        this.on = { pointerdown: (e) => this.down(e), pointermove: (e) => this.move(e), pointerup: (e) => this.up(e), pointercancel: (e) => this.up(e) };
        // The click that ends a drag is not a click on the scene (lightbox)
        this.click = (e) => {
            const hit = (q) => e.target.closest && e.target.closest(q);
            if (this.moved || hit('[data-grab]') || this.alone(hit('[data-vector]'))) { e.stopImmediatePropagation(); this.moved = false; }
        };
        // A finger on a handle must not scroll the page: "touch-action" does not hold inside an SVG
        this.touch = (e) => { if (e.target.closest && e.target.closest('[data-grab]')) e.preventDefault(); };
        this.svgs = (scene.viewports || [scene]).map(v => v.svg);
        this.svgs.forEach(svg => {
            Object.entries(this.on).forEach(([k, f]) => svg.addEventListener(k, f));
            svg.addEventListener('touchstart', this.touch, { passive: false });
            svg.addEventListener('click', this.click);
        });
    }

    get atStart() { const s = this.scene.sim; return !s || !s.hasClock || (s.t === 0 && !(this.scene.clock && this.scene.clock.playing)); }

    // ------------------------------------------------------------ what a param moves

    /** Start of a body: position, velocity, angle; apex of a slope. With the params as they are. */
    probe(id, motion) {
        const s = this.scene, r = s.resolver;
        if (s.sim && s.sim.hasClock) return s.sim.startOf(id, this.view, motion);
        const st = r.resolveSome(this.view, [id]).get(id);
        return st ? { st, v: null } : null;
    }

    /** Runs f with some params changed (slider units), then puts them back. */
    trying(values, f) {
        const p = this.scene.params, defs = this.scene.config.params, keep = { ...p };
        Object.entries(values).forEach(([k, v]) => { p[k] = v * paramScale(defs[k]); });
        try { return f(); } finally { Object.keys(p).forEach(k => { if (!(k in keep)) delete p[k]; }); Object.assign(p, keep); }
    }

    range(k) { const d = this.scene.config.params[k]; return { lo: d.min, hi: d.max, step: typeof d.step === 'number' ? d.step : 0 }; }
    value(k) { return this.scene.params[k] / paramScale(this.scene.config.params[k]); }

    /** Handles of the scene: { key, id, kind: 'apex' | 'start' | 'velocity', params, obj }. */
    plan() {
        if (this.handles) return this.handles;
        const s = this.scene, defs = s.config.params || {}, objs = s.resolver.objects, out = this.handles = [];
        const keys = Object.keys(defs).filter(k => s.sliders && s.sliders.paramUIs[k] && typeof defs[k].min === 'number' && typeof defs[k].max === 'number');
        if (!keys.length) return out;
        const unit = (k, list) => list.includes(defs[k].unit);
        /** Params that change q(probe) */
        const movers = (id, motion, q, list) => {
            const a = this.probe(id, motion);
            if (!a || !q(a)) return [];
            const was = q(a);
            return keys.filter(k => {
                if (!unit(k, list)) return false;
                const { lo, hi } = this.range(k), v = this.value(k), dv = (hi - lo) * 0.02;
                const b = this.trying({ [k]: v + dv > hi ? v - dv : v + dv }, () => this.probe(id, motion));
                return b && q(b) && dist(q(b), was) > 1e-6;
            });
        };
        const slopes = objs.filter(o => o.type === 'slope' && o.id), bySlope = new Set();
        slopes.forEach(o => {
            const params = movers(o.id, false, a => a.st.apex, PLACE).slice(0, 2);
            params.forEach(k => bySlope.add(k));
            if (params.length) out.push({ key: `apex ${o.id}`, id: o.id, kind: 'apex', params, obj: o });
        });
        const timed = s.sim && s.sim.hasClock;
        const bodies = objs.filter(o => o.id && GRABBED.includes(o.type) && o.drag === undefined && (timed || o.type === 'pendulum'));
        bodies.forEach(o => {
            const place = movers(o.id, false, a => at(a.st), PLACE);
            const length = o.type === 'pendulum' ? movers(o.id, false, a => ({ x: a.st.length, y: 0 }), PLACE) : [];
            const params = place.filter(k => !bySlope.has(k) && !length.includes(k)).slice(0, 2);
            if (params.length) out.push({ key: `start ${o.id}`, id: o.id, kind: 'start', params, obj: o });
            const arrow = timed && objs.find(v => ['velocity', 'momentum'].includes(v.type) && v.on === o.id);
            if (!arrow) return;
            const turns = movers(o.id, true, a => a.v, MOTION).filter(k => !place.includes(k) && !bySlope.has(k)).slice(0, 2);
            if (turns.length) out.push({ key: `velocity ${o.id}`, id: o.id, kind: 'velocity', params: turns, obj: o, arrow });
        });
        if (s.sim) s.sim.signature = null; // the trials left the run and the solver elsewhere
        return out;
    }

    /** Finds the handles the first time they are needed, before the scene is resolved for drawing. */
    prepare(view) {
        this.view = view;
        if (this.handles || !this.atStart) return;
        const s = this.scene;
        this.plan();
        if (s.sim) { s.sim.prepare(view); s.resolver.timeline = s.sim.timeline(); }
    }

    /** Path of a body as a view sees it (T: the view's transform, see views.js). */
    path(obj, T, svg) {
        const sim = this.scene.sim, path = sim && sim.hasClock && sim.paths && sim.paths.get(obj);
        if (!path || !T) return path || null;
        if (!this.seen || this.seen.run !== sim.run) this.seen = { run: sim.run, by: new Map() };
        const by = this.seen.by;
        if (!by.has(svg)) by.set(svg, new Map());
        if (!by.get(svg).has(obj)) {
            const q = path.map(a => ({ t: a.t, p: T.at(a.t).point(a.p) }));
            q.moves = q.some(a => dist(a.p, q[0].p) * this.scene.pxPerMetre > 6);
            by.get(svg).set(obj, q);
        }
        return by.get(svg).get(obj);
    }

    /** Handles of the view being drawn: { key, p (world), kind }, over the scene as it is. */
    now(T = null, plain = true) {
        const s = this.scene, r = s.resolver, out = [], plan = plain && this.atStart && this.handles ? this.handles : [], held = this.held;
        plan.forEach(h => {
            const st = r.states.get(h.obj);
            if (!st || !s._isShown(h.obj)) return;
            if (h.kind === 'apex') out.push({ ...h, p: st.apex });
            if (h.kind === 'start') out.push({ ...h, p: at(st), body: true });
            if (!h.arrow || !s._isShown(h.arrow)) return;
            // The tip stays within reach when the arrow is too short to hold, or gone
            const a = r.states.get(h.arrow), c = at(st), w = a && !a.outOfPlane ? scale(a.vec, this.k(h.arrow)) : { x: 0, y: 0, z: 0 }, L = len(w);
            if (a && a.outOfPlane) return;
            const from = a ? a.pos : c, d = L > 1e-9 ? scale(w, 1 / L) : this.last && this.last.key === h.key ? this.last.d : (st.frame ? st.frame.t : { x: 1, y: 0, z: 0 });
            this.last = { key: h.key, d };
            out.push({ ...h, p: add(from, scale(d, reach(L * s.pxPerMetre) / s.pxPerMetre)), from });
        });
        const paths = s.sim && s.sim.hasClock && s.sim.paths;
        if (paths) paths.forEach((_, obj) => {
            const st = r.states.get(obj);
            if (!st || obj.drag !== undefined || !s._isShown(obj) || out.some(h => h.body && h.obj === obj)) return;
            if (r.objects.some(o => o.type === 'fbd' && o.click === true && o.of === obj.id)) return;
            const path = this.path(obj, T, s.svg);
            if (path.moves || (held && held.key === `time ${obj.id}`)) out.push({ key: `time ${obj.id}`, id: obj.id, kind: 'time', p: at(st), body: true, obj, T });
        });
        return (this.shown = out);
    }

    // ------------------------------------------------------------------ the marks

    /** Size (px) and turn of the box around a body: { x, y, angle, drop } */
    box(st, k) {
        if (st.bobRadius || st.radius) { const R = Math.max((st.bobRadius || st.radius) * k, 4.5); return { x: R, y: R, angle: 0, drop: 0 }; }
        if (!st.w) return { x: 5, y: 5, angle: 0, drop: 0 };
        let y = st.h * k / 2, drop = 0;
        if (st.axles && st.axles[0] && st.wr && st.frame) {
            const d = sub(st.pos, st.axles[0]), low = ((d.x * st.frame.n.x + d.y * st.frame.n.y) + st.wr) * k;
            if (low > y) { drop = (low - y) / 2; y = (low + y) / 2; }
        }
        return { x: st.w * k / 2, y, angle: st.angle || 0, drop };
    }

    /** Puts the corners where the handles are now, in the view being drawn. */
    show(ctx, T, plain) {
        const s = this.scene, svg = s.svg, shown = this.now(T, plain), k = ctx.pxPerMetre, was = this.spots.get(svg), els = was ? was.els : new Map();
        const layer = was ? was.layer : svg.appendChild(createSvgElement('g', { class: 'mp-grabs' }));
        this.spots.set(svg, { shown, transform: s.transform, width: s.width, height: s.height, k, els, layer });
        // The tips over the bodies: they are smaller
        const order = shown.slice().sort((a, b) => !!b.body - !!a.body);
        els.forEach((el, key) => { if (!shown.some(h => h.key === key)) { el.g.remove(); els.delete(key); } });
        order.forEach(h => {
            const p = ctx.map(h.p), b = h.body ? this.box(s.resolver.states.get(h.obj), k) : { x: TIP - 4, y: TIP - 4, angle: h.from ? Math.atan2(h.p.y - h.from.y, h.p.x - h.from.x) : 0, drop: 0 };
            const sets = h.kind !== 'time', held = !!this.held && this.held.key === h.key, x = b.x + 4, y = b.y + 4;
            let el = els.get(h.key);
            if (!el) {
                const g = createSvgElement('g', { 'data-grab': h.key }), hit = createSvgElement('rect', { fill: 'transparent' });
                g.appendChild(hit);
                const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
                    const c = createSvgElement('path', { class: 'mp-corner', style: `--x:${i};--y:${j}` });
                    g.appendChild(c);
                    return { c, i, j };
                });
                el = { g, hit, corners, size: '' };
                els.set(h.key, el);
                layer.appendChild(g);
            }
            el.g.setAttribute('class', `mp-grab${sets ? ' is-set' : ''}${held ? ' is-held' : ''}`);
            el.g.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${(-b.angle * 180 / Math.PI).toFixed(2)}) translate(0 ${b.drop.toFixed(2)})`);
            const size = `${x.toFixed(1)} ${y.toFixed(1)}`;
            if (size !== el.size) {
                el.size = size;
                const hx = Math.max(x, FINGER), hy = Math.max(y, FINGER), l = h.body ? 6 : 4.5;
                Object.entries({ x: -hx, y: -hy, width: 2 * hx, height: 2 * hy }).forEach(([a, v]) => el.hit.setAttribute(a, v.toFixed(1)));
                el.corners.forEach(({ c, i, j }) => c.setAttribute('d', `M${i * (x - l)} ${j * y}H${i * x}V${j * (y - l)}`));
            }
            // Labels keep clear of the corners that are always in sight
            if (sets && ctx.obstacle) [[-x, -y, x, -y], [-x, y, x, y], [-x, -y, -x, y], [x, -y, x, y]].forEach(q => ctx.obstacle({ x: p.x + q[0], y: p.y + q[1] }, { x: p.x + q[2], y: p.y + q[3] }));
        });
    }

    /** One vector at a time: the one of this group, or all of them again. True when it did something. */
    alone(g) {
        const s = this.scene, look = s.look, objs = s.resolver.objects, all = [...s.wrapper.querySelectorAll('[data-vector]')], was = look.one;
        if (!was && (!g || new Set(all.map(e => e.getAttribute('data-vector'))).size < 2)) return false;
        const o = g ? objs[Number(g.getAttribute('data-vector'))] : null;
        look.one = o === was ? null : o;
        // On the drawing that is there, for the change to be seen; the next ones are drawn with it
        this.svgs.forEach(v => v.classList.toggle('mp-has-one', !!look.one));
        all.forEach(e => e.classList.toggle('is-one', objs[Number(e.getAttribute('data-vector'))] === look.one));
        return true;
    }

    k(arrow) { const r = this.scene.resolver; return arrow.scale !== undefined ? r.num(arrow.scale, 'scale') : r.scales[arrow.type]; }

    // --------------------------------------------------------------------- the hand

    world(e, svg) {
        const b = svg.getBoundingClientRect(), v = this.spots.get(svg), T = v.transform;
        return { x: T.unmapX((e.clientX - b.left) * v.width / b.width), y: T.unmapY((e.clientY - b.top) * v.height / b.height), z: 0 };
    }

    down(e) {
        const svg = e.currentTarget, v = this.spots.get(svg), g = e.target.closest && e.target.closest('[data-grab]');
        const h = v && g && v.shown.find(x => x.key === g.getAttribute('data-grab'));
        if (!h || e.button || this.held) return;
        e.preventDefault();
        const s = this.scene;
        svg.setPointerCapture(e.pointerId);
        this.svgs.forEach(q => q.classList.add('dragging'));
        this.moved = false;
        if (this.settling) this.settling();
        this.held = { ...h, svg, pointer: e.pointerId, start: [e.clientX, e.clientY], off: sub(h.p, this.world(e, svg)), dir: 1, pxPerMetre: v.k };
        if (h.kind === 'time' && s.clock) s.clock.pause();
        s.requestDraw();
    }

    move(e) {
        const h = this.held;
        if (!h || (h.pointer !== undefined && e.pointerId !== h.pointer)) return;
        e.preventDefault();
        // A tap is not a drag
        if (!this.moved && Math.hypot(e.clientX - h.start[0], e.clientY - h.start[1]) < 3) return;
        this.moved = true;
        h.target = add(this.world(e, h.svg), h.off);
        if (h.queued) return;
        // Once per frame, however often the pointer reports
        h.queued = true;
        requestAnimationFrame(() => { h.queued = false; if (this.held === h && !this.scene._destroyed) this.follow(h); });
    }

    up(e) {
        const h = this.held, s = this.scene;
        if (!h || (e && h.pointer !== undefined && e.pointerId !== h.pointer)) return;
        this.held = null;
        this.svgs.forEach(q => q.classList.remove('dragging'));
        if (h.params && this.moved) this.settle(h); else if (h.arrow && !this.moved) this.alone(h.svg.querySelector(`[data-vector="${s.resolver.objects.indexOf(h.arrow)}"]`));
        s.requestDraw();
    }

    follow(h) {
        if (h.kind === 'time') this.scrub(h); else this.solve(h);
        this.scene.requestDraw();
    }

    /** Sets a param between the steps of its slider, which shows the nearest one. */
    put(k, v) {
        const s = this.scene;
        s.setParam(k, this.round(k, v), false);
        s.params[k] = v * paramScale(s.config.params[k]);
    }
    round(k, v) { const { lo, hi, step } = this.range(k); return step ? Number(clamp(lo + Math.round((v - lo) / step) * step, lo, hi).toFixed(6)) : v; }

    /** Let go: the values go to the nearest step of their sliders. */
    settle(h) {
        const s = this.scene, from = h.params.map(k => this.value(k)), to = h.params.map((k, i) => this.round(k, from[i])), sim = s.sim;
        const end = () => {
            this.settling = null;
            h.params.forEach((k, i) => s.setParam(k, to[i], false));
            if (sim) { sim.draft = 0; sim.signature = null; }
            s.requestDraw();
        };
        const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (typeof performance === 'undefined' || typeof requestAnimationFrame !== 'function' || still) { end(); return; }
        const t0 = performance.now();
        let on = true;
        this.settling = () => { on = false; end(); };
        const step = () => {
            if (!on || s._destroyed) return;
            const u = (performance.now() - t0) / SETTLE_MS;
            if (u >= 1) { end(); return; }
            h.params.forEach((k, i) => this.put(k, from[i] + (to[i] - from[i]) * (1 - (1 - u) ** 3)));
            s.requestDraw();
            requestAnimationFrame(step);
        };
        step();
    }

    /**
     * Time at which the body is nearest to the hand, looking along the path both ways from
     * where it is: it never jumps to another part of the path that happens to be near. Where the
     * path turns back on itself (up and down, a swing) both ways are as good: time goes on the
     * way it was going.
     */
    scrub(h) {
        const s = this.scene, sim = s.sim, path = this.path(h.obj, h.T, h.svg), px = h.pxPerMetre || s.pxPerMetre;
        if (!path || path.length < 2) return;
        const t0 = Math.min(sim.t, sim.tEnd), n = path.length - 1, i0 = Math.min(n - 1, Math.max(0, path.findIndex(q => q.t > t0) - 1 + (t0 >= path[n].t ? n + 1 : 0)));
        // Nearest point of piece i, between the fractions lo and hi of it
        const on = (i, lo, hi) => {
            const a = path[i], b = path[i + 1], ab = sub(b.p, a.p), w = sub(h.target, a.p), L2 = ab.x * ab.x + ab.y * ab.y;
            const u = L2 > 1e-18 ? clamp((w.x * ab.x + w.y * ab.y) / L2, lo, hi) : lo === 0 ? hi : lo;
            return { t: a.t + u * (b.t - a.t), d: dist(h.target, add(a.p, scale(ab, u))) * px };
        };
        const u0 = clamp((t0 - path[i0].t) / (path[i0 + 1].t - path[i0].t || 1), 0, 1), here = on(i0, u0, u0);
        here.t = t0;
        const walk = (dir) => {
            let best = on(i0, dir > 0 ? u0 : 0, dir > 0 ? 1 : u0);
            if (best.d >= here.d - 1e-9) best = here;
            for (let i = i0 + dir, low = best.d; i >= 0 && i < n; i += dir) {
                const q = on(i, 0, 1);
                if (q.d > low + 0.5) break;
                low = Math.min(low, q.d);
                if (q.d < best.d - 1e-9) best = q;
            }
            return best;
        };
        const go = walk(h.dir), back = walk(-h.dir), t = (back.d < go.d - 1.5 ? back : go.d < here.d - 1e-6 ? go : back.d < here.d - 1e-6 && go === here ? back : here).t;
        if (Math.abs(t - t0) > sim.tEnd * 1e-4) h.dir = Math.sign(t - t0);
        s.clock.seek(t);
    }

    /** Values of the handle's params that bring it nearest to the hand. */
    solve(h) {
        const s = this.scene, P = h.params, R = P.map(k => this.range(k));
        let q, goal = h.target;
        if (h.kind === 'velocity') {
            // The arrow is k·v (k·m·v for a momentum), from the body
            const m = h.arrow.type === 'momentum' ? massOf(h.obj, s.resolver) : 1;
            const w = sub(goal, h.from), D = len(w) * s.pxPerMetre;
            goal = D > 1e-6 ? scale(w, unreach(D) / D / (this.k(h.arrow) * m)) : { x: 0, y: 0, z: 0 };
            q = (a) => a.v;
        } else q = h.kind === 'apex' ? (a) => a.st.apex : (a) => at(a.st);
        const measure = (x) => { const a = this.trying(Object.fromEntries(P.map((k, i) => [k, R[i].lo + x[i] * (R[i].hi - R[i].lo)])), () => this.probe(h.id, h.kind === 'velocity')); return a && q(a) ? { ...q(a), st: a.st } : null; };
        let x = P.map((k, i) => clamp((this.value(k) - R[i].lo) / (R[i].hi - R[i].lo), 0, 1));
        for (let it = 0; it < 4; it++) {
            const f0 = measure(x);
            if (!f0) return;
            let to = goal;
            // On a swing or a slope the point runs on a circle: aim along the hand's direction
            const c = h.kind === 'apex' ? f0.st.base : h.kind === 'start' && f0.st.pivot;
            if (c && P.length === 1) { const d = sub(goal, c), n = len(d); if (n > 1e-6) to = add(c, scale(d, dist(f0, c) / n)); }
            const e = [to.x - f0.x, to.y - f0.y], eps = 0.01;
            const J = P.map((_, i) => { const y = x.slice(), d = x[i] > 0.5 ? -eps : eps; y[i] += d; const f = measure(y); return f ? [(f.x - f0.x) / d, (f.y - f0.y) / d] : [0, 0]; });
            const dx = leastSquares(J, e);
            x = x.map((v, i) => clamp(v + clamp(dx[i], -0.4, 0.4), 0, 1));
            if (Math.max(...dx.map(Math.abs)) < 1e-3) break;
        }
        P.forEach((k, i) => this.put(k, R[i].lo + x[i] * (R[i].hi - R[i].lo)));
        // A long run has fewer, larger steps until the hand lets go
        if (s.sim) { s.sim.draft = s.sim.cost > SLOW ? clamp(Math.round(s.sim.cost / 4), 2, 6) : 0; s.sim.signature = null; s.sim.t = 0; }
    }

    destroy() {
        this.svgs.forEach(svg => {
            Object.entries(this.on).forEach(([k, f]) => svg.removeEventListener(k, f));
            svg.removeEventListener('touchstart', this.touch);
            svg.removeEventListener('click', this.click);
        });
    }
}

/** x that brings J·x nearest to e: one or two columns, slightly damped. */
function leastSquares(J, e) {
    const d = (a, b) => a[0] * b[0] + a[1] * b[1], n = J.map(a => d(a, a)), t = 1e-6 * Math.max(...n) + 1e-12;
    if (J.length === 1) return [d(J[0], e) / (n[0] + t)];
    const b = d(J[0], J[1]), p = d(J[0], e), q = d(J[1], e), A = n[0] + t, C = n[1] + t, D = A * C - b * b;
    return [(C * p - b * q) / D, (A * q - b * p) / D];
}
