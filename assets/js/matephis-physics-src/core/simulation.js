/**
 * Simulation: time for a scene.
 *
 * Motion is written two ways, freely mixed:
 *   analytic  positions as expressions of t:  "at": ["v0*cos(a)*t", "..."]
 *   ODE       "state": {"x": 1, "v": 0}, "ode": {"x": "v", "v": "-k/m*x"},
 *             "events": [{"when": "y < 0", "set": {"vy": "-e*vy"}}]
 * `t` and the state variables are params, so any expression can read them.
 *
 * Everything is precomputed for [0, max] when the page loads and whenever a
 * param changes: the ODE run (every step stored), the paths of bodies that
 * are traced, and the ghosts. Playing and scrubbing then only move t.
 * Velocities and accelerations of bodies come from their positions (central
 * differences), so analytic and ODE motion work the same way.
 */
import { integrate, stateAt } from './integrator.js';
import { energyValues, mechanicalEnergy, totalEnergy, externalForces } from '../objects/energy.js';
import { Solver } from './solver.js';
import { massOf } from '../objects/shared.js';
import { frameMap } from './views.js';

const DEFAULT_DT = 1 / 240;
const TRACK_DT = 1 / 60;
const DIFF_H = 1e-3;
/** A long run (an orbit) takes at most about this many steps by default, and this many points per path. */
const MAX_STEPS = 24000;
/** Steps of runs longer than LONG_RUN seconds (orbits): 5000 a turn close an orbit within 10 m, and keep a slider quick. */
const LONG_RUN = 1000, LONG_STEPS = 5000;
const MAX_TRACK = 3000;

const listOf = (v) => (Array.isArray(v) ? v : v !== undefined ? [v] : []);

/** Default time span for scenes without "time" (static motion diagrams). */
const STATIC_SPAN = 2;

/** Instants sampled over the run for scales; graphs and energy bars take more (per second, at most). */
const BASE_SAMPLES = 40;
const SAMPLES_PER_SECOND = 60;
const MAX_SAMPLES = 600;
/** States remembered per run (see _stateAt): a few precomputing passes' worth. */
const STATE_CACHE_MAX = 8192;

/** Centre of a body, with the angle it has turned. */
const withTurn = (st) => {
    const p = st.com || st.pos;
    return st.turn === undefined ? p : { x: p.x, y: p.y, z: p.z, turn: st.turn };
};

export class Simulation {
    /**
     * @param {object} scene - the MatephisPhysics instance (config, params, compiler, resolver)
     * @param {string[]} names - state variable names
     * @param {object} [opts]
     * @param {number} [opts.graphSlot=0] - where its samples go in the scene's graphs
     *   (0: the scene; 1, 2...: the "compare" sets)
     */
    constructor(scene, names, { graphSlot = 0 } = {}) {
        this.scene = scene;
        this.graphSlot = graphSlot;
        // "magnitudes": "solve": Newton's law moves some bodies (their variables come after the scene's own)
        const solver = new Solver(scene, names);
        this.solver = solver.ids.length ? solver : null;
        this.cfg = scene.config;
        this.time = this.cfg.time && typeof this.cfg.time === 'object' ? this.cfg.time : {};
        this.names = names;
        this.hasClock = this.cfg.time !== undefined;
        this.t = 0;
        this.signature = null;
        /** Warnings about the run itself, given again at each draw until it is computed anew */
        this.runWarnings = [];
        this.run = null;
        this.tEnd = 0;
        this._compile();
    }

    _warn(msg) {
        this.scene._addWarning(msg);
    }

    _fn(src, where) {
        try {
            return this.scene.compiler.fn(String(src), []);
        } catch (e) {
            this._warn(`${where}: ${e.message}`);
            return null;
        }
    }

    /** Compiles derivatives, events and the stop condition once. */
    _compile() {
        const ode = this.cfg.ode && typeof this.cfg.ode === 'object' ? this.cfg.ode : {};
        this.derivs = this.names.map(n => {
            if (ode[n] === undefined) {
                this._warn(`ode: no derivative for state variable '${n}' (it stays constant)`);
                return () => 0;
            }
            return this._fn(ode[n], `ode ${n}`) || (() => NaN);
        });
        Object.keys(ode).forEach(n => {
            if (!this.names.includes(n)) this._warn(`ode: '${n}' is not a state variable`);
        });
        this.events = (Array.isArray(this.cfg.events) ? this.cfg.events : []).map((e, i) => {
            const when = this._fn(e.when, `events[${i}] when`);
            if (!when) return null;
            const set = e.set && typeof e.set === 'object' ? Object.entries(e.set).map(([k, v]) => {
                if (!this.names.includes(k)) this._warn(`events[${i}] set: '${k}' is not a state variable`);
                return [this.names.indexOf(k), this._fn(v, `events[${i}] set ${k}`)];
            }).filter(([k, f]) => k >= 0 && f) : [];
            return {
                when: (y, t) => { this._scope(y, t); return !!when(); },
                apply: set.length ? (y, t) => {
                    this._scope(y, t);
                    // All new values are computed from the state before the event
                    const vals = set.map(([k, f]) => [k, f()]);
                    const out = y.slice();
                    vals.forEach(([k, v]) => { out[k] = v; });
                    return out;
                } : null,
                stop: e.stop === true, once: e.once === true, label: e.label,
            };
        }).filter(Boolean);
        const sw = this.time.stopWhen !== undefined ? this._fn(this.time.stopWhen, 'time stopWhen') : null;
        this.stopWhen = sw ? (y, t) => { this._scope(y, t); return !!sw(); } : null;
    }

    /** Puts a state and a time into the params, where expressions read them. */
    _scope(y, t) {
        const p = this.scene.params;
        p.t = t;
        this.names.forEach((n, i) => { p[n] = y[i]; });
        if (this.solver) {
            // Bodies moved by the solver, and its forces worked out when a force asks for them
            const r = this.scene.resolver, ys = y.slice(this.names.length);
            r.drive = this.solver.drive(ys);
            r.solveNow = ys.length ? () => this.solver.solve(ys, this._view, { fresh: false }) : null;
            r._solution = undefined;
        }
    }

    get dt() {
        const v = this.time.dt !== undefined ? this.scene._num(this.time.dt, 'time dt') : NaN;
        return v > 0 ? v : Math.max(DEFAULT_DT, (this._span || 0) / (this._span > LONG_RUN ? LONG_STEPS : MAX_STEPS));
    }

    /** Time between the points of a path, and step of the differences that give velocities: longer in long runs. */
    get trackDt() {
        return Math.max(TRACK_DT, this.tEnd / MAX_TRACK);
    }

    get diffH() {
        return Math.min(Math.max(DIFF_H, this.tEnd * 1e-5), this.tEnd / 4);
    }

    /** End of the time span: "max", or the latest "to" of ghosts and traces in a static scene. */
    _tMax(objects) {
        if (this.time.max !== undefined) return Math.max(0, this.scene._num(this.time.max, 'time max'));
        if (this.hasClock) return 10;
        let m = 0;
        objects.forEach(o => {
            if ((o.type === 'ghosts' || o.type === 'trace') && o.to !== undefined) m = Math.max(m, this.scene._num(o.to, `${o.type} to`));
        });
        return m || STATIC_SPAN;
    }

    /** Params that the motion depends on (everything but t and the state). */
    _signature() {
        const p = this.scene.params;
        return JSON.stringify(Object.keys(p).filter(k => k !== 't' && !this.names.includes(k)).sort().map(k => [k, p[k]]));
    }

    /** Integrates and precomputes paths and ghosts if a param changed since last time. */
    prepare(view) {
        const sig = this._signature();
        if (sig !== this.signature) {
            this.signature = sig;
            this.runWarnings = this._collect(() => this._compute(view));
        }
        this.runWarnings.forEach(w => this._warn(w));
        this.setTime(this.t);
        this._kinematicsNow(view);
        // setTime again: the kinematics moved t back and forth
        this.setTime(this.t);
    }

    /** Runs fn keeping the warnings it raises (the scene's list starts again at every draw). */
    _collect(fn) {
        const out = [], scene = this.scene, own = Object.prototype.hasOwnProperty.call(scene, '_addWarning');
        const add = scene._addWarning;
        scene._addWarning = (m) => { if (!out.includes(m)) out.push(m); };
        try {
            fn();
        } finally {
            if (own) scene._addWarning = add; else delete scene._addWarning;
        }
        return out;
    }

    _compute(view) {
        const r = this.scene.resolver;
        const tMax = this._span = this._tMax(r.objects);
        // Nothing left of the previous run while this one is worked out
        this.kin = new Map();
        this.work = new Map();
        this.tEnd = 0;
        r.timeline = null;
        const p = this.scene.params;
        p.t = 0;
        const y0 = this.names.map(n => this.scene._num(this.cfg.state[n], `state ${n}`));
        const nUser = this.names.length;
        const solver = this.solver;
        this._view = view;
        if (solver) {
            this._scope(y0, 0);
            solver.build(view);
            y0.push(...solver.settle(solver.initial(), view));
        }
        const f = (y, t) => {
            this._scope(y, t);
            const d = this.derivs.map(fn => fn());
            if (solver) d.push(...solver.derivs(y.slice(nUser), view));
            return d;
        };
        const userStop = this.stopWhen;
        const stopWhen = solver ? (y, t) => solver.stopped(y.slice(nUser)) || (userStop ? userStop(y, t) : false) : userStop;
        this.run = integrate({ y0, f, dt: this.dt, tMax, events: solver ? [...this.events, ...this._solverEvents(view)] : this.events, stopWhen });
        if (this.run.stopped === 'too many events') this._warn('events: too many in a short time (a bounce that never ends?): stopped');
        if (this.run.stopped === 'not finite') this._warn('ode: the state is not finite any more: stopped');
        this.tEnd = this.run.tEnd;
        if (this.t > this.tEnd) this.t = this.tEnd;
        this._skids(view);

        // Paths of traced bodies and ghost states, from partial resolutions at other times
        this.tracks = new Map();
        const traced = [...new Set(r.objects.filter(o => o.type === 'trace' && o.of).map(o => o.of))];
        if (traced.length) {
            const n = Math.max(1, Math.ceil(this.tEnd / this.trackDt));
            traced.forEach(id => this.tracks.set(id, []));
            for (let i = 0; i <= n; i++) {
                const t = Math.min(this.tEnd, i * this.trackDt);
                const states = this._statesAt(t, traced, view);
                traced.forEach(id => {
                    const st = states.get(id);
                    if (st) this.tracks.get(id).push({ t, pos: st.com || st.pos });
                });
            }
        }
        this.ghosts = new Map();
        r.objects.filter(o => o.type === 'ghosts' && o.of).forEach(o => this.ghosts.set(o, this._ghosts(o, view)));
        this.areas = new Map();
        r.objects.filter(o => o.type === 'areas' && r.objectById(o.of)).forEach(o => this.areas.set(o, this._areas(o, view)));
        this._frames(view);
        this._sample(view);
    }

    /** The solver's own events (a body leaving its track), on its part of the state. */
    _solverEvents(view) {
        const n = this.names.length;
        return this.solver.events(view).map(e => ({
            when: (y, t) => { this.scene.params.t = t; return e.when(y.slice(n)); },
            apply: (y) => [...y.slice(0, n), ...e.apply(y.slice(n))],
            label: e.label,
        }));
    }

    /**
     * One pass over the run, resolving the whole scene at evenly spaced
     * instants, for what must stay fixed while time runs:
     *   - the largest magnitude of each vector kind (automatic scales: a vector
     *     that grows must look longer, not be rescaled frame by frame);
     *   - the range of each energy chart, and E at t = 0 for Q;
     *   - the samples of the graphs;
     *   - the work of the forces, ∫ F·v dt with the velocity of the point they are applied to.
     */
    _sample(view) {
        const r = this.scene.resolver;
        const graphs = this.scene.graphs || null;
        const slot = this.graphSlot;
        const energies = r.objects.filter(o => o.type === 'energy');
        const charts = r.objects.filter(o => o.type === 'energy-chart' && o.of !== undefined && listOf(o.of).every(id => r.objectById(id)));
        this.charts = new Map();
        // Forces whose work something reads
        const working = new Set((this.scene.workIds || []).map(id => r.objectById(id)).filter(Boolean));
        [...energies, ...charts].forEach(o => externalForces(o, r).forEach(f => working.add(f)));
        this.work = new Map([...working].map(o => [o, { W: [], P: [] }]));
        const fine = (graphs && graphs.count) || energies.length || charts.length || working.size;
        const n = fine ? Math.min(MAX_SAMPLES, Math.max(BASE_SAMPLES, Math.ceil(this.tEnd * SAMPLES_PER_SECOND))) : BASE_SAMPLES;
        const max = {};
        const energy = new Map(energies.map(o => [o, { E0: NaN, maxPos: 0, maxNeg: 0 }]));
        this.energy = energy;
        this.workStep = n > 0 ? this.tEnd / n : 0;
        if (graphs) graphs.beginSamples(slot);
        for (let i = 0; i <= n; i++) {
            const t = this.tEnd * i / n;
            this.setTime(t);
            this._kinematicsAt(t, view);
            this.setTime(t);
            r.timeline = { ...this.timeline(), t };
            const states = r.resolveAll(view);
            states.forEach((st, obj) => {
                if (!st || !st.vec || st.isResultant || st.outOfPlane || obj.scale !== undefined) return;
                max[st.kind] = Math.max(max[st.kind] || 0, st.mag);
            });
            this.work.forEach((w, obj) => {
                const P = this._power(obj, states.get(obj), r);
                w.W.push(i ? w.W[i - 1] + (w.P[i - 1] + P) / 2 * this.workStep : 0);
                w.P.push(P);
            });
            energy.forEach((e, obj) => {
                const E = totalEnergy(obj, mechanicalEnergy(obj, r));
                if (i === 0) e.E0 = E;
                const vals = energyValues(obj, r).bars.map(b => (b.key === 'Q' && i === 0 ? 0 : b.value));
                if (obj.total === true) vals.push(E);
                vals.filter(isFinite).forEach(v => {
                    e.maxPos = Math.max(e.maxPos, v);
                    e.maxNeg = Math.max(e.maxNeg, -v);
                });
            });
            if (graphs) graphs.addSample(t, slot);
            if (this.tEnd <= 0) break;
        }
        if (graphs) graphs.endSamples(slot);
        this.maxMag = max;
        energies.filter(o => listOf(o.bars).includes('Q') && !listOf(o.bars).includes('W')).forEach(o => {
            const works = externalForces(o, r).filter(f => this.work.get(f).W.some(W => Math.abs(W) > 1e-3));
            if (works.length) this._warn(`energy: '${works[0].id || works[0].type}' does work on the bodies: "W" among the bars shows it (Q already counts it)`);
        });
        charts.forEach(o => this.charts.set(o, this._chart(o, view)));
    }

    /** Power of a force: F · v of the point it is applied to (which turns with the body). */
    _power(obj, st, r) {
        const k = this.kin.get(obj.on), bs = r.state(obj.on);
        if (!st || !k || !bs) return 0;
        const arm = { x: st.pos.x - (bs.com || bs.pos).x, y: st.pos.y - (bs.com || bs.pos).y };
        const w = bs.turn !== undefined && isFinite(k.omega) && this.scene.resolver.objectById(obj.on).type !== 'pendulum' ? k.omega : 0;
        return st.vec.x * (k.v.x - w * arm.y) + st.vec.y * (k.v.y + w * arm.x);
    }

    /** Work done by a force since t = 0 and its power, at time t. */
    workAt(obj, t) {
        const w = this.work.get(obj);
        if (!w || !w.W.length) return { work: 0, power: 0 };
        const u = this.workStep > 0 ? Math.min(Math.max(t / this.workStep, 0), w.W.length - 1) : 0;
        const i = Math.min(Math.floor(u), w.W.length - 1), j = Math.min(i + 1, w.W.length - 1);
        const power = w.P[i] + (w.P[j] - w.P[i]) * (u - i);
        return { work: w.W[i] + (w.P[i] + power) / 2 * (u - i) * this.workStep, power };
    }

    /** Energies at the start and at the end of a work–energy chart (the end only when it is a given time). */
    _chart(o, view) {
        const r = this.scene.resolver;
        const at = (t) => {
            this.setTime(t);
            this._kinematicsAt(t, view);
            this.setTime(t);
            r.timeline = { ...this.timeline(), t };
            r.resolveAll(view);
            const W = externalForces(o, r).reduce((s, f) => s + this.workAt(f, t).work, 0);
            return { ...mechanicalEnergy({ of: o.of, zero: o.zero, bars: o.bars || ['Kr'] }, r), W };
        };
        const total = (e) => e.K + (separate ? e.Kr : 0) + e.Ug + e.Uel;
        const separate = !Array.isArray(o.bars) || o.bars.includes('Kr');
        const from = o.from !== undefined ? this.scene._num(o.from, 'energy-chart from') : 0;
        const live = o.to === 'now' || (o.to === undefined && this.hasClock);
        const initial = at(from);
        // One scale for the whole run
        let top = 0, low = 0;
        if (live) {
            for (let i = 0; i <= 60; i++) {
                const e = at(from + (this.tEnd - from) * i / 60);
                const vals = [e.K, separate ? e.Kr : 0, e.Ug, e.Uel, e.W - initial.W, total(initial) + e.W - initial.W - total(e)];
                top = Math.max(top, ...vals); low = Math.max(low, ...vals.map(v => -v));
            }
        }
        return { initial, final: live ? null : at(o.to !== undefined ? this.scene._num(o.to, 'energy-chart to') : this.tEnd), top, low };
    }

    /**
     * "skid": true on a body following a path seen from above: the first
     * instant the motion needs more friction than μN (= μ m g), found by
     * stepping and then halving the interval. From then on the resolver moves
     * it in a straight line, slowed by kinetic friction.
     */
    _skids(view) {
        const r = this.scene.resolver;
        this.skids = new Map();
        r.timeline = { ...this.timeline(), t: 0 };
        if (this.cfg.plane !== 'horizontal') return;
        r.objects.filter(o => o.skid === true && o.follow !== undefined && o.id).forEach(o => {
            const road = r.objectById(o.follow);
            const muSrc = o.mu !== undefined ? o.mu : road && road.mu !== undefined ? road.mu : undefined;
            if (muSrc === undefined) {
                this._warn(`'${o.id}' skid: needs "mu" (on the body or on the road it follows)`);
                return;
            }
            const mu = r.num(muSrc, `${o.id} mu`), muK = o.muK !== undefined ? r.num(o.muK, `${o.id} muK`) : mu;
            const g = r.num('g', 'g'), m = massOf(o, r);
            const needs = (t) => {
                const k = this._kinematics(o.id, t, view);
                return k ? m * Math.hypot(k.a.x, k.a.y) - mu * m * g : -1;
            };
            const step = 1 / 60;
            let prev = 0;
            let found = needs(0) > 0 ? 0 : null;
            for (let t = step; found === null && t <= this.tEnd + 1e-9; t += step) {
                if (needs(Math.min(t, this.tEnd)) > 0) {
                    let lo = prev, hi = Math.min(t, this.tEnd);
                    for (let i = 0; i < 30; i++) {
                        const mid = (lo + hi) / 2;
                        if (needs(mid) > 0) hi = mid; else lo = mid;
                    }
                    found = hi;
                }
                prev = t;
            }
            if (found === null) return;
            const st = this._statesAt(found, [o.id], view).get(o.id);
            const k = this._kinematics(o.id, found, view);
            if (st && k) this.skids.set(o.id, { t: found, pos: st.pos, angle: st.angle, v: k.v, dec: muK * g });
        });
        r.timeline = { ...this.timeline(), t: 0 };
    }

    /**
     * Frames attached to bodies (see views.js): where each body is at t = 0,
     * and its path over the run, for traces and ghosts seen in the frame.
     */
    _frames(view) {
        this.frameStarts = new Map();
        this.frameTracks = new Map();
        const frames = Object.values(this.scene.frameDefs || {}).filter(f => f.of);
        frames.forEach(f => {
            const s0 = this._statesAt(0, [f.of], view).get(f.of);
            if (!s0) { this._warn(`frames '${f.name}': no body '${f.of}'`); return; }
            this.frameStarts.set(f.name, { pos: s0.com || s0.pos, angle: s0.angle || 0 });
            const n = Math.max(1, Math.ceil(this.tEnd / this.trackDt));
            const track = [];
            for (let i = 0; i <= n; i++) {
                const t = Math.min(this.tEnd, i * this.trackDt);
                const st = this._statesAt(t, [f.of], view).get(f.of);
                if (st) track.push({ t, pos: st.com || st.pos, angle: st.angle || 0 });
            }
            this.frameTracks.set(f.name, track);
        });
        // Ghosts seen in a frame carry velocities measured there
        this.ghostsInFrame = new Map();
        const ghosts = this.ghosts ? [...this.ghosts.entries()] : [];
        frames.filter(f => this.frameStarts.has(f.name)).forEach(f => {
            const m = new Map();
            ghosts.forEach(([obj, items]) => {
                m.set(obj, items.map(it => {
                    if (!it.v && !it.a) return it;
                    const k = this._kinematics(obj.of, it.t, view, f);
                    return k ? { ...it, v: k.v, a: k.a } : it;
                }));
            });
            this.ghostsInFrame.set(f.name, m);
        });
    }

    /** Where a frame's body was at time t (between samples of its path). */
    frameAt(frame, t) {
        const track = this.frameTracks && this.frameTracks.get(frame.name);
        if (!track || !track.length) return null;
        const i = Math.min(track.length - 1, Math.max(0, Math.floor(t / this.trackDt)));
        const a = track[i], b = track[Math.min(track.length - 1, i + 1)];
        const u = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0;
        const lerp = (x, y) => x + (y - x) * u;
        return { pos: { x: lerp(a.pos.x, b.pos.x), y: lerp(a.pos.y, b.pos.y), z: lerp(a.pos.z || 0, b.pos.z || 0) }, angle: lerp(a.angle, b.angle) };
    }

    /** Velocities and accelerations of the bodies that need them, measured in a frame. */
    kinInFrame(frame, view) {
        const out = new Map();
        const t = Math.min(this.t, this.tEnd);
        this._kinTargets().forEach(id => {
            const k = this._kinematics(id, t, view, frame);
            if (k) out.set(id, k);
        });
        this.setTime(this.t);
        return out;
    }

    /** States of some objects at time t (partial resolution; leaves t set). */
    _statesAt(t, ids, view) {
        this.setTime(t);
        return this.scene.resolver.resolveSome(view, ids);
    }

    /**
     * Velocity and acceleration of a body at time t, by central differences
     * (one-sided, still second order, at the start and at the end of the run).
     */
    _kinematics(id, t, view, frame = null) {
        const h = this.diffH;
        if (!(h > 0)) return null;
        // In a frame: positions as the frame sees them at each instant (relative velocity, and
        // in a rotating frame the turning too)
        const start = frame && frame.of ? this.frameStarts && this.frameStarts.get(frame.name) : null;
        const pos = (tt) => {
            const states = this._statesAt(tt, start ? [id, frame.of] : [id], view);
            const st = states.get(id);
            if (!st) return null;
            const p = st.com || st.pos;
            if (!start) return withTurn(st);
            const fs = states.get(frame.of);
            const fm = fs && frameMap(frame, { pos: fs.com || fs.pos, angle: fs.angle || 0 }, start);
            return fm ? fm.point(p) : null;
        };
        const t0 = this._diffStart(t, h);
        return this._diff(pos(t0), pos(t0 + h), pos(t0 + 2 * h), t, t0, h);
    }

    /**
     * First of three instants t0, t0 + h, t0 + 2h around t: one-sided at the
     * ends of the run and next to an event (a bounce, a body leaving its
     * track), which changes the velocity at once.
     */
    _diffStart(t, h) {
        let lo = 0, hi = this.tEnd;
        (this.run ? this.run.events : []).forEach(e => {
            if (e.t <= t) lo = Math.max(lo, e.t);
            else hi = Math.min(hi, e.t);
        });
        // Two events closer than this: nothing better than the differences across them
        if (hi - lo < 2 * h) { lo = 0; hi = this.tEnd; }
        // Not on the event itself: there the state is already the one after it
        const top = hi < this.tEnd ? hi - h * 1e-6 : hi;
        return t - h < lo ? lo : t + h > top ? top - 2 * h : t - h;
    }

    /** Velocity and acceleration at t from positions at t0, t0 + h, t0 + 2h. */
    _diff(a, b, c, t, t0, h) {
        if (!a || !b || !c) return null;
        const k = (t - t0) / h; // 0, 1 or 2
        // Derivative of the parabola through the three points, at t
        const d = (p, q, r) => ((2 * k - 3) * p - 4 * (k - 1) * q + (2 * k - 1) * r) / (2 * h);
        const az = a.z || 0, bz = b.z || 0, cz = c.z || 0;
        // Bodies that turn: ω and α, whatever the turns completed in between
        const spin = {};
        if (a.turn !== undefined && b.turn !== undefined && c.turn !== undefined) {
            const near = (x, y) => y - 2 * Math.PI * Math.round((y - x) / (2 * Math.PI));
            const b1 = near(a.turn, b.turn), c1 = near(b1, c.turn);
            spin.omega = d(a.turn, b1, c1);
            spin.alpha = (a.turn - 2 * b1 + c1) / (h * h);
        }
        return {
            ...spin,
            v: { x: d(a.x, b.x, c.x), y: d(a.y, b.y, c.y), z: d(az, bz, cz) },
            a: { x: (a.x - 2 * b.x + c.x) / (h * h), y: (a.y - 2 * b.y + c.y) / (h * h), z: (az - 2 * bz + cz) / (h * h) },
        };
    }

    /** Kinematics for the vectors that need it ("velocity" / "acceleration" on a body, no dir or vec). */
    _kinematicsNow(view) {
        this._kinematicsAt(Math.min(this.t, this.tEnd), view);
    }

    /** Bodies whose velocity and acceleration something reads. */
    _kinTargets() {
        if (this._kinIds) return this._kinIds;
        const r = this.scene.resolver;
        const ids = new Set(this.scene.kinIds || []);
        r.objects.forEach(o => {
            if ((o.type === 'velocity' || o.type === 'acceleration') && o.on !== undefined && o.dir === undefined && o.vec === undefined) ids.add(o.on);
            if (this.solver && this.solver.ids.includes(o.id)) ids.add(o.id);
            // Normal force, friction and tensions follow the acceleration of the body
            if (o.id && o.forces === 'auto') ids.add(o.id);
            // A frame's body: its acceleration for fictitious forces
            Object.values(this.scene.frameDefs || {}).forEach(f => { if (f.of && f.fictitious) ids.add(f.of); });
            if (o.type === 'moment' && o.quantity === 'L') ids.add(o.on);
            if (o.type === 'force' && o.on !== undefined && this.work && this.work.has(o)) ids.add(o.on);
            if (o.type === 'energy' || o.type === 'energy-chart') [].concat(o.of).forEach(id => { if (typeof id === 'string' && r.objectById(id)) ids.add(id); });
            // Seen from above, static friction is the force the motion needs
            if (o.__auto && o.__auto.kind === 'friction' && this.cfg.plane === 'horizontal') ids.add(o.on);
        });
        this._kinIds = [...ids].filter(id => r.objectById(id));
        return this._kinIds;
    }

    /**
     * Kinematics of every target at t. They all use the same three instants, so the
     * scene is resolved once per instant for all of them (same values as one by one).
     */
    _kinematicsAt(t, view) {
        const ids = this._kinTargets();
        this.kin = new Map();
        const h = this.diffH;
        if (!ids.length || !(h > 0)) return;
        const t0 = this._diffStart(t, h);
        const pos = (states, id) => {
            const st = states.get(id);
            return st ? withTurn(st) : null;
        };
        const [sa, sb, sc] = [t0, t0 + h, t0 + 2 * h].map(tt => this._statesAt(tt, ids, view));
        ids.forEach(id => {
            const k = this._diff(pos(sa, id), pos(sb, id), pos(sc, id), t, t0, h);
            if (k) this.kin.set(id, k);
        });
    }

    /** Sectors swept by the line from a centre to a body: their points over time and their areas. */
    _areas(o, view) {
        const s = this.scene;
        const num = (v, where) => s._num(v, `areas ${where}`);
        let list = [];
        if (Array.isArray(o.intervals)) {
            list = o.intervals.map((p, i) => (Array.isArray(p) ? p.map(v => num(v, `intervals[${i}]`)) : [NaN, NaN]));
        } else {
            const span = o.span !== undefined ? num(o.span, 'span') : this.tEnd / 12;
            const every = o.every !== undefined ? num(o.every, 'every') : 3 * span;
            const count = o.count !== undefined ? num(o.count, 'count') : 24;
            if (span > 0 && every > 0) for (let k = 0; k < count && k * every + span <= this.tEnd * (1 + 1e-9); k++) list.push([k * every, k * every + span]);
        }
        if (list.some(([a, b]) => !(b > a))) {
            this._warn('areas: an interval is [start, end], with the end after the start');
            return [];
        }
        const N = 48;
        return list.filter(([a]) => a < this.tEnd).map(([a, b]) => {
            const points = [];
            let area = 0, prev = null, centre = null;
            for (let i = 0; i <= N; i++) {
                const t = Math.min(a + (b - a) * i / N, this.tEnd);
                const states = this._statesAt(t, [o.of], view);
                const st = states.get(o.of), c = o.about !== undefined ? s.resolver.point(o.about, 'areas about') : { x: 0, y: 0, z: 0 };
                if (!st || !c) return null;
                if (!centre) centre = c;
                const pos = st.com || st.pos, d = { x: pos.x - c.x, y: pos.y - c.y };
                if (prev) area += (prev.x * d.y - prev.y * d.x) / 2;
                prev = d;
                points.push({ t, pos });
            }
            return { points, centre, area: Math.abs(area), from: a, to: b };
        }).filter(Boolean);
    }

    /** Ghost copies of a body every `every` seconds in [from, to]. */
    _ghosts(o, view) {
        const s = this.scene;
        const every = o.every !== undefined ? s._num(o.every, 'ghosts every') : 0.2;
        const from = o.from !== undefined ? s._num(o.from, 'ghosts from') : 0;
        const to = Math.min(this.tEnd, o.to !== undefined ? s._num(o.to, 'ghosts to') : this.tEnd);
        if (!(every > 0) || !(to >= from)) {
            this._warn(`ghosts: "every" must be positive and "to" after "from"`);
            return [];
        }
        const vectors = Array.isArray(o.vectors) ? o.vectors : o.vectors ? [o.vectors] : [];
        const out = [];
        for (let k = 0; k < 500; k++) {
            const t = from + k * every;
            if (t > to + 1e-9) break;
            const st = this._statesAt(t, [o.of], view).get(o.of);
            if (!st) continue;
            const item = { t, state: st };
            if (vectors.length) {
                const kin = this._kinematics(o.of, t, view);
                if (kin) { item.v = kin.v; item.a = kin.a; }
            }
            out.push(item);
        }
        return out;
    }

    /** Sets t (clamped) and the state at t into the params. */
    setTime(t) {
        const tt = Math.min(Math.max(0, t), this.tEnd || 0);
        const y = this.run && this.run.states.length && this.run.states[0].length ? this._stateAt(tt) : [];
        this._scope(y, tt);
        return tt;
    }

    /**
     * State of the run at t, remembered per run: precomputing asks for the same instants
     * several times (the kinematics around t, then the scene at t), and each answer costs
     * an RK4 sub-step. The values are the same as computing them again.
     */
    _stateAt(t) {
        if (this._statesRun !== this.run) {
            this._statesRun = this.run;
            this._states = new Map();
        }
        let y = this._states.get(t);
        if (!y) {
            y = stateAt(this.run, t);
            if (this._states.size >= STATE_CACHE_MAX) this._states.clear();
            this._states.set(t, y);
        }
        return y;
    }

    /** Current time, as the clock moves it. */
    seek(t) {
        this.t = Math.min(Math.max(0, t), this.clockEnd);
    }

    /**
     * Where the clock stops: the end of this run, or later when a "compare"
     * run lasts longer (this one then stays at its last state).
     */
    get clockEnd() {
        return Math.max(this.tEnd, this.extraEnd || 0);
    }

    /**
     * Seconds of motion per second of playback at speed 1: "duration" (how
     * long the whole run takes to play), or 20 s for runs longer than five
     * minutes that do not give a "speed" themselves.
     */
    get rate() {
        const d = this.time.duration !== undefined ? this.scene._num(this.time.duration, 'time duration')
            : this.time.speed === undefined && this.clockEnd > 300 ? 20 : NaN;
        return d > 0 && this.clockEnd > 0 ? this.clockEnd / d : 1;
    }

    /** What object types read while the scene is resolved at the current time. */
    timeline() {
        return {
            t: this.t, tEnd: this.tEnd, kin: this.kin || new Map(), tracks: this.tracks || new Map(),
            ghosts: this.ghosts || new Map(), maxMag: this.maxMag || {}, live: this.hasClock,
            energy: this.energy || new Map(), skids: this.skids || new Map(),
            charts: this.charts || new Map(), areas: this.areas || new Map(), workAt: (obj, t) => this.workAt(obj, t), hasWork: (obj) => this.work.has(obj),
        };
    }
}
