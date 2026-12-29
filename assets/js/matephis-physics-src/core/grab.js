/**
 * Grab: a scene in the plot's look (look.js) is moved by its dots, as a slider by its handle.
 *
 *   a body in motion     dragged along its path, it moves the time
 *   before the start     the same body sets where it starts from (let go: the motion begins),
 *                        the end of its velocity sets how it starts, the top of a slope its angle
 *
 * Nothing is declared in the scene: which sliders a handle moves is found by trying them, once
 * (a param that shifts the start of a body, turns its velocity or lifts the slope). Dragging then
 * solves for their values and sets them as their sliders would. "drag" on an object (drag.js)
 * still works, and wins.
 */
import { sub, add, scale, dist, len } from './vec.js';
import { massOf } from '../objects/shared.js';
import { paramScale } from '../../matephis-plot-src/ui/slider-manager.js';

export const GRABBED = ['block', 'ball', 'cart', 'car', 'pendulum', 'particle'];
const at = (st) => st.com || st.pos;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** Units a position, a velocity or an angle can be set in: pulling a body must not change its mass. */
const PLACE = [undefined, 'm', 'cm', 'deg', 'rad'], MOTION = [undefined, 'm/s', 'km/h', 'deg', 'rad', 'rad/s'];

export class Grab {
    constructor(scene) {
        this.scene = scene;
        this.held = null;
        this.on = { pointerdown: (e) => this.down(e), pointermove: (e) => this.move(e), pointerup: (e) => this.up(e), pointercancel: (e) => this.up(e) };
        Object.entries(this.on).forEach(([k, f]) => scene.svg.addEventListener(k, f));
        // A finger on a handle must not scroll the page: "touch-action" does not hold inside an SVG
        this.touch = (e) => { if (e.target.closest && e.target.closest('[data-grab]')) e.preventDefault(); };
        scene.svg.addEventListener('touchstart', this.touch, { passive: false });
        // The click that ends a drag is not a click on the scene (lightbox)
        this.click = (e) => { if (this.moved || (e.target.closest && e.target.closest('[data-grab]'))) { e.stopImmediatePropagation(); this.moved = false; } };
        scene.svg.addEventListener('click', this.click);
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

    /** Handles to draw now: { key, p (world), kind }, over the scene as it is. */
    now() {
        const s = this.scene, r = s.resolver, out = [], plan = this.atStart && this.handles ? this.handles : [];
        plan.forEach(h => {
            const st = r.states.get(h.obj);
            if (!st || !s._isShown(h.obj)) return;
            if (h.kind === 'apex') out.push({ ...h, p: st.apex });
            if (h.kind === 'start') out.push({ ...h, p: at(st), body: true });
            const a = h.arrow && r.states.get(h.arrow);
            if (a && s._isShown(h.arrow) && !a.outOfPlane) out.push({ ...h, p: add(a.pos, scale(a.vec, this.k(h.arrow))), from: a.pos, dir: a.vec });
        });
        const paths = s.sim && s.sim.hasClock && s.sim.paths;
        if (paths) paths.forEach((path, obj) => {
            const st = r.states.get(obj);
            if (!st || !path.moves || obj.drag !== undefined || !s._isShown(obj) || out.some(h => h.body && h.obj === obj)) return;
            if (r.objects.some(o => o.type === 'fbd' && o.click === true && o.of === obj.id)) return;
            out.push({ key: `time ${obj.id}`, id: obj.id, kind: 'time', p: at(st), body: true, obj });
        });
        return (this.shown = out);
    }

    k(arrow) { const r = this.scene.resolver; return arrow.scale !== undefined ? r.num(arrow.scale, 'scale') : r.scales[arrow.type]; }

    // --------------------------------------------------------------------- the hand

    world(e) {
        const s = this.scene, b = s.svg.getBoundingClientRect(), T = s.transform;
        return { x: T.unmapX((e.clientX - b.left) * s.width / b.width), y: T.unmapY((e.clientY - b.top) * s.height / b.height), z: 0 };
    }

    down(e) {
        const g = e.target.closest && e.target.closest('[data-grab]'), h = g && this.shown.find(x => x.key === g.getAttribute('data-grab'));
        if (!h || e.button) return;
        e.preventDefault();
        const s = this.scene;
        s.svg.setPointerCapture(e.pointerId);
        s.svg.classList.add('dragging');
        this.moved = false;
        this.held = { ...h, off: sub(h.p, this.world(e)), dir: 1 };
        if (h.kind === 'time' && s.clock) s.clock.pause();
        s.requestDraw();
    }

    move(e) {
        const h = this.held;
        if (!h) return;
        e.preventDefault();
        this.moved = true;
        h.target = add(this.world(e), h.off);
        if (h.queued) return;
        // Once per frame, however often the pointer reports
        h.queued = true;
        requestAnimationFrame(() => { h.queued = false; if (this.held === h && !this.scene._destroyed) this.follow(h); });
    }

    up() {
        const h = this.held, s = this.scene;
        if (!h) return;
        this.held = null;
        s.svg.classList.remove('dragging');
        // Let go: a body held at its start begins to move
        if (h.kind === 'start' && this.moved && s.clock) s.clock.play();
        s.requestDraw();
    }

    follow(h) {
        if (h.kind === 'time') this.scrub(h); else this.solve(h);
        this.scene.requestDraw();
    }

    /**
     * Time at which the body is nearest to the hand. Where the path passes twice by the same
     * places (up and down, a swing), the passage that comes next in the direction of the drag.
     */
    scrub(h) {
        const s = this.scene, sim = s.sim, path = sim.paths.get(h.obj);
        if (!path || path.length < 2) return;
        const T = sim.tEnd, t0 = sim.t;
        const near = path.slice(1).map((b, i) => {
            const a = path[i], ab = sub(b.p, a.p), w = sub(h.target, a.p), L2 = ab.x * ab.x + ab.y * ab.y;
            const u = L2 > 1e-18 ? clamp((w.x * ab.x + w.y * ab.y) / L2, 0, 1) : clamp((t0 - a.t) / (b.t - a.t || 1), 0, 1);
            return { t: a.t + u * (b.t - a.t), d: dist(h.target, add(a.p, scale(ab, u))) * s.pxPerMetre };
        });
        const best = Math.min(...near.map(n => n.d)), ahead = t0 + h.dir * T * 0.02;
        const passages = near.filter((n, i) => n.d <= best + 12 && n.d <= (near[i - 1] || n).d && n.d <= (near[i + 1] || n).d);
        const { t } = passages.reduce((a, b) => (Math.abs(b.t - ahead) < Math.abs(a.t - ahead) ? b : a));
        if (Math.abs(t - t0) > T * 1e-3) h.dir = Math.sign(t - t0);
        s.clock.seek(t);
    }

    /** Values of the handle's params that bring it nearest to the hand. */
    solve(h) {
        const s = this.scene, P = h.params, R = P.map(k => this.range(k));
        let q, goal = h.target;
        if (h.kind === 'velocity') {
            // The arrow is k·v (k·m·v for a momentum), from the body
            const m = h.arrow.type === 'momentum' ? massOf(h.obj, s.resolver) : 1;
            goal = scale(sub(goal, h.from), 1 / (this.k(h.arrow) * m));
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
        P.forEach((k, i) => {
            const { lo, hi, step } = R[i], v = lo + x[i] * (hi - lo);
            s.setParam(k, step ? Number(clamp(lo + Math.round((v - lo) / step) * step, lo, hi).toFixed(6)) : v, false);
        });
        if (s.sim) { s.sim.signature = null; s.sim.t = 0; }
    }

    destroy() {
        Object.entries(this.on).forEach(([k, f]) => this.scene.svg.removeEventListener(k, f));
        this.scene.svg.removeEventListener('touchstart', this.touch);
        this.scene.svg.removeEventListener('click', this.click);
    }
}

/** x that brings J·x nearest to e: one or two columns, slightly damped. */
function leastSquares(J, e) {
    const d = (a, b) => a[0] * b[0] + a[1] * b[1], n = J.map(a => d(a, a)), t = 1e-6 * Math.max(...n) + 1e-12;
    if (J.length === 1) return [d(J[0], e) / (n[0] + t)];
    const b = d(J[0], J[1]), p = d(J[0], e), q = d(J[1], e), A = n[0] + t, C = n[1] + t, D = A * C - b * b;
    return [(C * p - b * q) / D, (A * q - b * p) / D];
}
