/**
 * Newton's second law for the bodies of a scene ("magnitudes": "solve").
 *
 * Bodies with "forces": "auto" whose position is not already an expression
 * of time move by themselves. What a body can do follows from how it is placed:
 *   along  resting on a straight surface (ground, slope, table, wall, or the
 *          top of another solved block): along it
 *   hang   hanging from one rope, or from a movable pulley: along the rope
 *   track  resting on a curved path: along the curve, pressed on it by
 *          N = m v²/r + ...; when N would be negative the body leaves the
 *          curve and flies ("hold": true keeps it on, as a bead on a wire)
 *   free   touching nothing: any direction (projectiles, springs, planets)
 *   spin   a rod or a disk with a "pivot": about it, I α = Σ M
 * Ropes are inextensible and taut (a rope that would push goes slack); a
 * pulley with a "mass" has the tension differ on its two sides. Blocks side by
 * side on one surface push each other. Balls and disks roll when friction is
 * enough, otherwise they slip and spin.
 *
 * At each instant a small linear system gives the accelerations along the
 * surfaces, the tensions, the static friction and the contact forces; N
 * balances the forces perpendicular to the surface. If static friction would
 * exceed μs N the body slips and friction is μk N against the motion. On a
 * support that moves by itself (a lift, a lorry) the law holds in the
 * support's frame, with the apparent force −m a of the support.
 *
 * Every body has NV state variables in the simulation (see the constants
 * below), integrated with the scene's own; the resolver moves the bodies by
 * them (Resolver.drive), and automatic forces take their values from the
 * solution (Resolver.solution). The run stops when a body reaches the end of
 * its surface, its pulley or the ground.
 */
import { add, sub, scale, norm, dot, len, cross, perp, rotate } from './vec.js';
import { aliasId } from './compiler.js';
import { testNotAfter } from '../../matephis-plot-src/parser/not-after.js';
import { massOf, rollingFactor, inertiaOf, airDrag } from '../objects/shared.js';
import { ownerId } from '../objects/autoforces.js';
import { Resolver } from './resolver.js';

const SURFACES = ['ground', 'slope', 'table', 'wall'];
const TRACKS = ['path', 'road'];
const MOVABLE = ['particle', 'block', 'ball', 'cart', 'car'];
/** Below this speed (m/s) a body is at rest: static friction may hold it. */
const V_REST = 0.02;
/** Blocks this close (m) at the start touch. */
const TOUCH = 1e-3;

/**
 * State variables of each body:
 *   Q, V       displacement and speed along its direction (along, hang, track; relative to the
 *              support) or angle and angular speed (spin)
 *   PHI, W     angle rolled and angular speed, positive rolling forwards (Q growing)
 *   X, Y, VX, VY  displacement from the start and velocity, when free or flying
 *   FLY        1 once a body on a track has left it
 */
const Q = 0, V = 1, PHI = 2, W = 3, X = 4, Y = 5, VX = 6, VY = 7, FLY = 8;
export const NV = 9;

/** Solves A x = b (Gaussian elimination with partial pivoting); null if singular. */
export function solveLinear(A, b) {
    const n = b.length;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let c = 0; c < n; c++) {
        let p = c;
        for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
        if (Math.abs(M[p][c]) < 1e-12) return null;
        [M[c], M[p]] = [M[p], M[c]];
        for (let r = 0; r < n; r++) {
            if (r === c) continue;
            const k = M[r][c] / M[c][c];
            if (k) for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j];
        }
    }
    return M.map((row, i) => row[n] / row[i]);
}

/** Does an expression read the time or a state variable? Then the motion is given, not solved. */
export function prescribed(v, names) {
    if (v && typeof v === 'object' && !Array.isArray(v)) return Object.values(v).some(e => prescribed(e, names));
    if (typeof v !== 'string') return Array.isArray(v) ? v.some(e => prescribed(e, names)) : false;
    return [...names, 't'].some(n => testNotAfter(v, new RegExp(`${n}(?![A-Za-z0-9_])`), /[A-Za-z0-9_.]/));
}

/** Is a hand-written force the same whatever the time and the positions? */
function constantForce(o, params) {
    const plain = (v) => v === undefined || typeof v === 'number'
        || (typeof v === 'string' && !/[A-Za-z_]\s*\./.test(v) && !prescribed(v, params));
    if (o.show !== undefined) return false;
    if (o.vec !== undefined) return Array.isArray(o.vec) && o.vec.every(plain);
    const word = typeof o.dir === 'string' && /^(up|down|left|right)$/.test(o.dir.trim());
    const named = typeof o.dir === 'string' && /^-?(tangent|normal)|:|^(in|out)$/.test(o.dir.trim());
    return plain(o.mag) && (word || (!named && (Array.isArray(o.dir) ? o.dir.every(plain) : plain(o.dir))));
}

export class Solver {
    /**
     * @param {object} scene - the MatephisPhysics instance
     * @param {string[]} userNames - the scene's own state variables
     */
    constructor(scene, userNames) {
        this.scene = scene;
        this.userNames = userNames;
        const cfg = scene.config;
        const objects = (Array.isArray(cfg.objects) ? cfg.objects : []).filter(o => o && typeof o === 'object');
        const on = (o) => o.magnitudes !== undefined ? o.magnitudes === 'solve' : cfg.magnitudes === 'solve';
        const given = (o) => ['pos', 'at', 'angle', 'from', 'to', 'rotation'].some(k => prescribed(o[k], userNames)) || o.follow !== undefined;
        const roped = (o) => objects.some(x => x.type === 'rope' && (ownerId(x.from) === o.id || ownerId(x.to) === o.id));
        const turns = (o) => (o.type === 'rod' && o.pivot !== undefined && o.pivot !== false && o.supports === undefined && !roped(o))
            || (o.type === 'disk' && !roped(o));
        this.ids = objects.filter(o => o.id && (MOVABLE.includes(o.type) || turns(o)) && o.forces === 'auto' && on(o) && !given(o)).map(o => o.id);
        this.names = this.ids.flatMap(id => ['q', 'v', 'phi', 'w', 'x', 'y', 'vx', 'vy', 'fly'].map(n => `__${n}_${aliasId(id)}`));
        this.model = null;
    }

    _warn(msg) {
        this.scene._addWarning(msg);
    }

    /** Universal gravitation between the bodies, instead of a uniform g? */
    get universal() {
        return this.scene.config.gravity === 'universal';
    }

    /** Initial state of the solver's variables: no displacement, the bodies' "v0". */
    initial() {
        const r = this.scene.resolver;
        const y = new Array(this.ids.length * NV).fill(0);
        (this.model ? this.model.bodies : []).forEach(b => {
            const v0 = b.obj.v0, at = NV * b.k;
            if (b.kind === 'free') {
                if (Array.isArray(v0)) { y[at + VX] = r.num(v0[0], `${b.id} v0`); y[at + VY] = r.num(v0[1], `${b.id} v0`); }
                else if (v0 !== undefined) this._warn(`solve: '${b.id}' is free: "v0" is a vector, [vx, vy]`);
                return;
            }
            if (Array.isArray(v0)) this._warn(`solve: '${b.id}' moves along its surface or rope: "v0" is a number, not a vector`);
            y[at + V] = v0 !== undefined && !Array.isArray(v0) ? r.num(v0, `${b.id} v0`) : 0;
            if (b.kind === 'spin' && b.obj.omega0 !== undefined) y[at + V] = r.num(b.obj.omega0, `${b.id} omega0`);
            if (b.roll) y[at + W] = b.obj.omega0 !== undefined ? r.num(b.obj.omega0, `${b.id} omega0`) : y[at + V] / b.roll.R;
        });
        return y;
    }

    /** Where the resolver puts each body (and turns each pulley), for the state y. */
    drive(y) {
        if (!this.model) return null;
        const { bodies, ropes } = this.model;
        const m = new Map();
        bodies.forEach(b => {
            const at = NV * b.k;
            const phi = b.roll ? { roll: b.turn * y[at + PHI] } : {};
            if (b.kind === 'free') m.set(b.id, { d: { x: y[at + X], y: y[at + Y], z: 0 }, ...phi });
            else if (b.kind === 'spin') m.set(b.id, { turn: y[at + Q] });
            else if (b.kind === 'track') {
                m.set(b.id, y[at + FLY] ? { flying: add(b.p0, { x: y[at + X], y: y[at + Y], z: 0 }), s: b.s0 + y[at + Q], ...phi } : { s: b.s0 + y[at + Q], ...phi });
            } else m.set(b.id, { q: y[at + Q], v: y[at + V], e: b.e, kind: b.kind, ...phi });
        });
        // Pulleys turn with their rope
        ropes.forEach(rp => rp.wheels.forEach(w => {
            const e = rp.ends.find(end => !end.carry);
            if (!e) return;
            const run = dot(e.u, bodies[e.i].e) * this._travel(e.i, y) * (e.first ? 1 : -1);
            m.set(w.id, { turn: w.sign * run / w.R });
        }));
        return m;
    }

    /** Displacement of a body along its direction, with what its support has moved. */
    _travel(i, y) {
        const b = this.model.bodies[i];
        return y[NV * b.k + Q] + (b.below !== null ? this._travel(b.below, y) : 0);
    }

    /** Displacement vector of a body from where it started. */
    _shift(b, y) {
        const at = NV * b.k;
        if (b.kind === 'free') return { x: y[at + X], y: y[at + Y], z: 0 };
        if (b.kind === 'spin') return { x: 0, y: 0, z: 0 };
        if (b.kind === 'track') return y[at + FLY] ? { x: y[at + X], y: y[at + Y], z: 0 } : sub(b.curve.at(b.s0 + y[at + Q]).point, b.p0);
        return scale(b.e, this._travel(this.model.bodies.indexOf(b), y));
    }

    /** Velocity vector of a body. */
    _velocity(b, y) {
        const at = NV * b.k;
        if (b.kind === 'free' || (b.kind === 'track' && y[at + FLY])) return { x: y[at + VX], y: y[at + VY], z: 0 };
        if (b.kind === 'track') return scale(b.curve.at(b.s0 + y[at + Q]).tangent, y[at + V]);
        if (b.kind === 'spin') return { x: 0, y: 0, z: 0 };
        const under = b.below !== null ? this._velocity(this.model.bodies[b.below], y) : { x: 0, y: 0, z: 0 };
        return add(under, scale(b.e, y[at + V]));
    }

    /**
     * Geometry and constants, from the scene resolved at the start (bodies not
     * displaced). Directions stay fixed while the bodies move: straight
     * surfaces, and ropes hanging straight from pulleys.
     */
    build(view) {
        const r = this.scene.resolver;
        r.drive = null;
        r.solveNow = null;
        r._solution = undefined;
        this.view = view;
        this.model = null;
        const ids = this.ids;
        const carries = (id) => r.objects.filter(p => p.type === 'pulley' && p.id && ownerId(p.at) === id);
        // Only what the solver reads (resolving everything would ask for velocities not computed yet)
        const needed = new Set(ids);
        r.objects.forEach(o => {
            if (!o.id) return;
            if (['rope', 'spring', 'ground', 'table', 'slope', 'pulley'].includes(o.type)) needed.add(o.id);
            if (ids.includes(o.id) && o.on !== undefined) needed.add(o.on);
            if (this.universal && o.mass !== undefined) needed.add(o.id);
            if (ids.includes(o.on) && !o.type.match(/^(force|velocity|acceleration|momentum|vector|resultant|moment)$/)) needed.add(o.id);
        });
        r.resolveSome(view, [...needed]);
        const g = r.num('g', 'g');
        const bodies = [];
        // Bodies below others first, so a body finds the one it rests on
        const order = [];
        const visit = (id, seen = []) => {
            if (order.includes(id) || seen.includes(id)) return;
            const o = r.objectById(id);
            if (o && ids.includes(o.on)) visit(o.on, [...seen, id]);
            order.push(id);
        };
        ids.forEach(id => visit(id));
        const statics = r.objects.filter(x => ['ground', 'table', 'slope'].includes(x.type)).map(x => r.stateOf(x)).filter(s => s && s.surface);
        order.forEach(id => {
            const k = ids.indexOf(id);
            const o = r.objectById(id), st = r.state(id);
            if (!st) return;
            const m = massOf(o, r);
            const b = {
                id, k, obj: o, m, below: null, friction: null, roll: null, turn: -1, support: null, curve: null,
                weight: { x: 0, y: this.universal ? 0 : -m * g, z: 0 }, pos0: st.com || st.pos, radius: st.radius || 0,
                air: airDrag(o, r, id),
            };
            if (!(m > 0)) {
                this._warn(`solve: '${id}' needs a positive mass to move`);
                return;
            }
            const owned = r.objects.filter(x => x.type === 'rope' && (ownerId(x.from) === id || ownerId(x.to) === id));
            const hauled = carries(id).map(p => ({ p, rope: r.objects.find(x => x.type === 'rope' && [].concat(x.over || []).some(v => String(v).split(':')[0].trim() === p.id)) })).filter(h => h.rope);
            const spinning = o.type === 'rod' || (o.type === 'disk' && o.on === undefined);
            const ok = spinning ? this._buildSpin(b, o, st, r, statics) : o.on !== undefined ? this._buildResting(b, o, st, r, bodies, statics)
                : owned.length + hauled.length === 1 ? this._buildHanging(b, o, st, r, owned[0], hauled[0], view)
                    : owned.length + hauled.length === 0 ? this._buildFree(b, o, st, statics)
                        : this._still(b, r);
            if (!ok) return;
            // Hand-written forces: those that never change are worked out once
            const manual = r.objects.filter(x => x.type === 'force' && x.on === id && !x.__auto);
            const names = [...this.userNames];
            b.steady = { x: 0, y: 0, z: 0 };
            b.manual = manual.filter(f => {
                if (b.kind === 'spin' || !constantForce(f, names)) return true;
                r.resolveSome(view, [id]);
                const fs = r.stateOf(f);
                if (fs && fs.vec) b.steady = add(b.steady, fs.vec);
                r.resolveSome(view, [...needed]);
                return false;
            });
            bodies.push(b);
        });
        const index = new Map(bodies.map((b, i) => [b.id, i]));
        const ropes = this._buildRopes(r, bodies, index);
        // Springs on solved bodies: their ends move with them
        const springs = r.objects.filter(x => x.type === 'spring' && x.k !== undefined && x.rest !== undefined).map(sp => {
            const ss = r.stateOf(sp);
            if (!ss) return null;
            const ia = index.get(ownerId(sp.from)), ib = index.get(ownerId(sp.to));
            if (ia === undefined && ib === undefined) return null;
            return { obj: sp, a: ss.a, b: ss.b, ia, ib, k: r.num(sp.k, 'spring k'), rest: r.num(sp.rest, 'spring rest') };
        }).filter(Boolean);
        // Universal gravitation: every body with a mass attracts the free ones
        const masses = this.universal ? r.objects.filter(o => o.id && o.mass !== undefined && !SURFACES.includes(o.type)).map(o => {
            const st = r.state(o.id);
            const moving = !index.has(o.id) && (['at', 's'].some(key => prescribed(o[key], this.userNames)));
            return st ? { id: o.id, i: index.get(o.id), m: massOf(o, r), p: st.com || st.pos, radius: st.radius || 0, moving } : null;
        }).filter(Boolean) : [];
        // Blocks side by side on the same surface push each other
        const contacts = [];
        const half = (b) => ((b.st.w || 2 * (b.st.radius || 0)) / 2);
        bodies.forEach((p, i) => bodies.forEach((q, j) => {
            if (i === j || p.kind !== 'along' || q.kind !== 'along' || p.obj.on !== q.obj.on) return;
            const d = dot(sub(q.pos0, p.pos0), p.e);
            if (d <= 0 || bodies.some(z => z !== p && z !== q && z.kind === 'along' && z.obj.on === p.obj.on && dot(sub(z.pos0, p.pos0), p.e) > 0 && dot(sub(z.pos0, p.pos0), p.e) < d)) return;
            contacts.push({ i, j, gap: d - half(p) - half(q) });
        }));
        // Supports that move by themselves: their positions, asked to a resolver of their own
        const lifted = bodies.filter(b => b.support && prescribed(['at', 'from', 'to', 'y', 'angle'].map(key => b.support[key]).filter(v => v !== undefined), this.userNames));
        this.probe = lifted.length ? new Resolver({
            objects: this.scene.config.objects.filter(o => o && r.types[o.type]), types: r.types, compiler: r.compiler,
            angleUnit: r.angleUnit, config: r.config, warn: () => {},
        }) : null;
        if (lifted.some(b => prescribed(['at', 'from', 'to', 'y', 'angle'].map(key => b.support[key]).filter(v => v !== undefined && !(typeof v === 'number')).map(v => JSON.stringify(v).replace(/(^|[^A-Za-z0-9_.])t(?![A-Za-z0-9_])/g, '$1')), this.userNames)
            && this.userNames.length && this.userNames.some(n => JSON.stringify(b.support).includes(n)))) {
            this._warn('solve: a support moved by state variables counts as not accelerating; write its motion as an expression of t');
        }
        lifted.forEach(b => { b.moving = b.support.id; });
        this.model = { bodies, ropes, springs, masses, contacts, G: this.universal ? r.num('G', 'G') : 0, dt: this.scene.sim ? this.scene.sim.dt : 1 / 240 };
    }

    /** Friction of a body on its support: null without friction. */
    _friction(b, o, supObj, r) {
        if (!r.objectById(`${b.id}.f`) || o.friction === 'none') return null;
        const muSrc = o.mu !== undefined ? o.mu : supObj.mu;
        const s = muSrc !== undefined ? r.num(muSrc, `${b.id} mu`) : o.roll ? Infinity : 0.3;
        return { s, k: o.muK !== undefined ? r.num(o.muK, `${b.id} muK`) : isFinite(s) ? s : 0 };
    }

    /** Balls and disks with friction roll (unless "roll": false). */
    _rolling(b, o, st, r) {
        if (o.type !== 'ball' && o.type !== 'disk') return;
        if (o.roll === false || !b.friction || !(st.radius > 0)) return;
        const R = st.radius;
        const beta = rollingFactor(o, r, b.m, R);
        if (beta > 0) b.roll = { R, beta };
    }

    /** On a surface: straight (another solved block included) or curved. */
    _buildResting(b, o, st, r, bodies, statics) {
        const id = b.id;
        const supObj = r.objectById(o.on), sup = r.state(o.on);
        const under = bodies.findIndex(x => x.id === o.on);
        if (supObj && TRACKS.includes(supObj.type) && sup && sup.offsetCurve) return this._buildTrack(b, o, st, r, supObj, sup, statics);
        if (supObj && supObj.type === 'rod') return false; // glued to the rod (statics, or a load that turns with it)
        const stackable = supObj && under >= 0 && bodies[under].kind === 'along' && sup && sup.surface;
        if (!stackable && (!supObj || !SURFACES.includes(supObj.type) || !sup || !sup.surface)) {
            this._warn(`solve: '${id}' rests on ${supObj ? `a ${supObj.type}` : `'${o.on}'`}${supObj && MOVABLE.includes(supObj.type) ? ' whose motion is not solved' : '; only ground, slopes, tables, walls, paths and solved blocks are solved'}: its forces stay schematic`);
            return false;
        }
        const s0 = sup.surface(0), s1 = sup.surface(1);
        b.kind = 'along';
        b.st = st;
        b.e = norm(s0.tangent);
        b.n = norm(s0.normal);
        if (Math.abs(dot(norm(s1.tangent), b.e) - 1) > 1e-6) {
            this._warn(`solve: the surface under '${id}' is not straight: its forces stay schematic`);
            return false;
        }
        if (stackable) {
            if (Math.abs(dot(b.e, bodies[under].e) - 1) > 1e-6) {
                this._warn(`solve: '${id}' rests on a face not parallel to the motion of '${o.on}': its forces stay schematic`);
                return false;
            }
            b.below = under;
        }
        // How far it can slide either way before its edge leaves the surface
        const L = sup.surfaceLength;
        const u0 = dot(sub(st.contact || st.pos, s0.point), b.e);
        const half = (st.w || 2 * (st.radius || 0)) / 2;
        // On another block it falls off when its centre passes the edge
        b.range = stackable ? [-u0, L - u0] : [half - u0, L - half - u0];
        b.friction = this._friction(b, o, supObj, r);
        b.turn = cross(b.e, b.n) > 0 ? -1 : 1;
        this._rolling(b, o, st, r);
        let base = b;
        while (base.below !== null) base = bodies[base.below];
        b.support = base === b ? supObj : base.support;
        return true;
    }

    /** On a curve: the centre of the body runs along the parallel curve at its height. */
    _buildTrack(b, o, st, r, supObj, sup, statics) {
        const curve = st.track;
        if (!curve) return false;
        b.kind = 'track';
        b.st = st;
        b.curve = curve;
        b.side = st.trackSide;
        b.s0 = st.trackS;
        b.p0 = st.pos;
        b.closed = sup.closed;
        b.hold = o.hold === true;
        b.path = sup.points;
        b.lift = st.trackLift;
        b.floors = this._floors(statics, b.p0, () => b.lift * 0.98);
        b.friction = this._friction(b, o, supObj, r);
        b.turn = -b.side;
        this._rolling(b, o, st, r);
        return true;
    }

    /** Hanging from one rope, or from a pulley the rope goes round. */
    _buildHanging(b, o, st, r, ownRope, hauled, view) {
        const rope = ownRope || hauled.rope;
        const rs = r.stateOf(rope);
        if (!rs || !rs.points) return false;
        let u, free;
        if (ownRope) {
            const pts = ownerId(rope.from) === b.id ? rs.points : rs.points.slice().reverse();
            u = norm(sub(pts[1], pts[0]));
            free = len(sub(pts[1], pts[0]));
        } else {
            const [s1, s2] = strands(rs, hauled.p.id);
            u = norm(add(norm(sub(s1.a, s1.b)), norm(sub(s2.b, s2.a))));
            free = Math.min(len(sub(s1.a, s1.b)), len(sub(s2.b, s2.a)));
        }
        if (Math.abs(u.x) > 0.02 && !this.universal) {
            this._warn(`solve: the rope of '${b.id}' is not vertical: use a "pendulum" for a body that swings; its forces stay schematic`);
            return false;
        }
        b.kind = 'hang';
        b.st = st;
        b.e = scale(u, -1);
        // It stops before reaching the pulley (or the end of the rope): a body as wide as the
        // pulley would run into it, so half its width is kept free too
        const clear = 0.05 + (st.w || 2 * (st.radius || 0)) / 2;
        b.range = [-Math.max(0, free - clear), Infinity];
        // ...and when its bottom reaches the ground below it (or the bottom of the view)
        if (b.e.y < -0.5) {
            const half = (st.h || 2 * (st.radius || 0)) / 2;
            const grounds = r.objects.filter(x => x.type === 'ground').map(x => r.stateOf(x))
                .filter(gs => gs && gs.surface).map(gs => gs.surface(0.5).point.y).filter(y => y < st.pos.y - half + 1e-9);
            const floor = Math.max(view.yMin, ...grounds);
            b.range[1] = (st.pos.y - half - floor) / -b.e.y;
        }
        return true;
    }

    /** Touching nothing: it falls, flies, orbits, bounces on a spring. It stops on the ground. */
    /** Flat surfaces a body can come down on: those it starts above, `half(n)` being its size towards them. */
    _floors(statics, pos, half) {
        return this.universal ? [] : statics.map(s => {
            const p = s.surface(0), t = p.tangent, n = p.normal;
            return { p: p.point, t, n, L: s.surfaceLength, h: half(n) };
        }).filter(f => dot(sub(pos, f.p), f.n) - f.h > 1e-6);
    }

    _buildFree(b, o, st, statics) {
        // Placed at another object's anchor: it stays with it
        if (!Array.isArray(o.at)) return false;
        b.kind = 'free';
        b.st = st;
        const half = (n) => (st.radius ? st.radius : st.w ? (Math.abs(n.x) * st.w + Math.abs(n.y) * st.h) / 2 : 0);
        b.floors = this._floors(statics, b.pos0, half);
        return true;
    }

    /** Several ropes and no surface: it is at rest (statics.js works out the tensions). */
    _still(b, r) {
        const eq = r.equilibrium();
        if (!eq.balanced(b.id)) {
            this._warn(`solve: '${b.id}' hangs from several ropes and is not in equilibrium: its motion is not solved`);
        }
        return false;
    }

    /** A rod or disk about its pivot, with the bodies resting on it as loads. */
    _buildSpin(b, o, st, r, statics) {
        const pivot = o.type === 'rod' ? st.pivot : st.pos;
        if (!pivot) return false;
        b.kind = 'spin';
        b.st = st;
        b.pivot = pivot;
        b.arm = sub(st.com || st.pos, pivot);
        b.I = inertiaOf(o, r, st) + b.m * dot(b.arm, b.arm);
        // Ends of a rod that can come down on a surface
        b.ends = o.type === 'rod' ? [st.a, st.b].map(p => ({ arm: sub(p, pivot), floors: this._floors(statics, p, () => 0) })) : [];
        b.loads = r.objects.filter(x => x.on === b.id && x.id && x.type !== 'force' && MOVABLE.concat('disk').includes(x.type)).map(x => {
            const ls = r.state(x.id);
            return ls ? { m: massOf(x, r), arm: sub(ls.com || ls.pos, pivot), id: x.id } : null;
        }).filter(Boolean);
        b.loads.forEach(l => { b.I += l.m * dot(l.arm, l.arm); });
        if (!(b.I > 0)) {
            this._warn(`solve: '${b.id}' has no moment of inertia about its pivot`);
            return false;
        }
        return true;
    }

    /**
     * Ropes with their ends on solved bodies. Each end: the body i, the
     * direction u the rope leaves it in, and the section of the rope it is on
     * (a pulley with a mass separates two sections). A pulley carried by a body
     * gives two pulls; a rope wound on a pulley or disk with a mass ends on it.
     */
    _buildRopes(r, bodies, index) {
        const ropes = [];
        r.objects.filter(x => x.type === 'rope').forEach(rope => {
            const rs = r.stateOf(rope);
            if (!rs || !rs.points || rs.points.length < 2) return;
            const ends = [], wheels = [], massive = [];
            const pts = rs.points, n = pts.length;
            let section = 0;
            const owner = (v) => index.get(ownerId(v));
            if (owner(rope.from) !== undefined) ends.push({ i: owner(rope.from), u: norm(sub(pts[1], pts[0])), sec: 0, first: true });
            (rs.pulleyIds || []).forEach((pid, j) => {
                const p = r.objectById(pid), ps = r.state(pid);
                const carrier = owner(p.at);
                const [s1, s2] = strands(rs, pid);
                const heavy = p.mass !== undefined && r.num(p.mass, `${pid} mass`) > 0;
                const before = section;
                if (heavy && carrier === undefined) {
                    massive.push({ sec: section, load: inertiaOf(p, r, ps) / (ps.radius * ps.radius) });
                    section += 1;
                } else if (heavy) this._warn(`solve: '${pid}' moves with '${bodies[carrier].id}': its mass is not counted (add it to the body)`);
                if (carrier !== undefined) {
                    ends.push({ i: carrier, u: norm(sub(s1.a, s1.b)), sec: before, carry: true }, { i: carrier, u: norm(sub(s2.b, s2.a)), sec: section, carry: true });
                } else wheels.push({ id: pid, R: ps.radius, sign: rs.arcs[j] && rs.arcs[j].side === 'ccw' ? 1 : -1 });
            });
            if (owner(rope.to) !== undefined) ends.push({ i: owner(rope.to), u: norm(sub(pts[n - 2], pts[n - 1])), sec: section, first: false });
            // Wound on a pulley or a disk with a mass: it unwinds as the body goes away
            let drum = null;
            [[rope.from, 0, pts[0], pts[1]], [rope.to, section, pts[n - 1], pts[n - 2]]].forEach(([v, sec, at, next]) => {
                const id = ownerId(v), o = id ? r.objectById(id) : null;
                if (!o || index.has(id) || !['pulley', 'disk'].includes(o.type) || (o.mass === undefined && o.inertia === undefined)) return;
                const ds = r.state(id);
                drum = { sec, load: inertiaOf(o, r, ds) / (ds.radius * ds.radius) };
                wheels.push({ id, R: ds.radius, sign: Math.sign(cross(sub(at, ds.pos), sub(next, at))) * (sec === 0 && v === rope.from ? 1 : -1) });
            });
            const kinds = ends.map(e => bodies[e.i].kind);
            if (kinds.includes('track') || kinds.includes('free')) {
                this._warn(`solve: a rope on a body that is free or on a curved path is not solved`);
                return;
            }
            if (ends.length) ropes.push({ obj: rope, ends, wheels, massive, drum, sections: section + 1 });
        });
        return ropes;
    }

    /** Acceleration of a support that moves by itself, from its position over time. */
    _supportAcc(id) {
        const p = this.scene.params, t = p.t || 0;
        if (this._acc && this._acc.t === t && this._acc.map.has(id)) return this._acc.map.get(id);
        if (!this._acc || this._acc.t !== t) this._acc = { t, map: new Map() };
        const h = 1e-3;
        const at = (tt) => {
            p.t = tt;
            const st = this.probe.resolveSome(this.view, [id]).get(id);
            return st ? st.pos : { x: 0, y: 0 };
        };
        const t0 = Math.max(0, t - h);
        const [a, b, c] = [at(t0), at(t0 + h), at(t0 + 2 * h)];
        p.t = t;
        const out = { x: (a.x - 2 * b.x + c.x) / (h * h), y: (a.y - 2 * b.y + c.y) / (h * h), z: 0 };
        this._acc.map.set(id, out);
        return out;
    }

    /**
     * Forces known before solving, per body: weight, springs, gravitation, air,
     * hand-written forces, and the apparent force of a support that accelerates.
     */
    _known(y, view, fresh) {
        const r = this.scene.resolver;
        const { bodies, springs, masses, G } = this.model;
        const F = bodies.map(b => add(b.weight, b.steady));
        springs.forEach(sp => {
            const pa = sp.ia !== undefined ? add(sp.a, this._shift(bodies[sp.ia], y)) : sp.a;
            const pb = sp.ib !== undefined ? add(sp.b, this._shift(bodies[sp.ib], y)) : sp.b;
            const d = sub(pb, pa), L = len(d);
            if (L < 1e-9) return;
            const f = scale(d, sp.k * (L - sp.rest) / L); // on the "from" end, towards the other
            if (sp.ia !== undefined) F[sp.ia] = add(F[sp.ia], f);
            if (sp.ib !== undefined) F[sp.ib] = add(F[sp.ib], scale(f, -1));
        });
        if (masses.length) {
            const pos = masses.map(m => (m.i !== undefined ? add(bodies[m.i].pos0, this._shift(bodies[m.i], y)) : m.moving && fresh ? this._movingAttractor(m.id) : m.p));
            masses.forEach((m, a) => {
                if (m.i === undefined) return;
                masses.forEach((o, c) => {
                    if (a === c) return;
                    const d = sub(pos[c], pos[a]), D = len(d);
                    if (D > 0) F[m.i] = add(F[m.i], scale(d, G * m.m * o.m / (D * D * D)));
                });
            });
        }
        bodies.forEach((b, i) => {
            if (b.air) F[i] = add(F[i], b.air(this._velocity(b, y)));
            if (b.moving) F[i] = add(F[i], scale(this._supportAcc(b.moving), -b.m));
        });
        const manual = bodies.flatMap(b => b.manual);
        const spins = bodies.some(b => b.kind === 'spin');
        const torque = bodies.map(() => 0);
        const take = (get) => bodies.forEach((b, i) => {
            b.manual.forEach(o => {
                const st = get(o);
                if (!st || !st.vec) return;
                F[i] = add(F[i], st.vec);
                if (b.kind === 'spin') torque[i] += cross(sub(st.pos, b.pivot), st.vec);
            });
        });
        if (manual.length && !fresh) {
            // Asked while the scene is being resolved (for the forces drawn): read them from it
            take(o => r.stateOf(o));
        } else if (manual.length) {
            // Their size or direction may change with time or with the bodies' positions
            r.drive = this.drive(y);
            const states = r.resolveSome(view, manual.map(o => o.id).filter(Boolean));
            take(o => (o.id ? states.get(o.id) : r.stateOf(o)));
        }
        if (spins) {
            const g = r.num('g', 'g');
            bodies.forEach((b, i) => {
                if (b.kind !== 'spin') return;
                const th = y[NV * b.k + Q], c = Math.cos(th), s = Math.sin(th);
                const x = (arm) => arm.x * c - arm.y * s;
                torque[i] += -b.m * g * x(b.arm);
                b.loads.forEach(l => { torque[i] += -l.m * g * x(l.arm); });
            });
        }
        F.torque = torque;
        return F;
    }

    /** Position now of an attracting body whose motion is given ("at" in terms of t). */
    _movingAttractor(id) {
        if (!this.orbitProbe) {
            const r = this.scene.resolver;
            this.orbitProbe = new Resolver({ objects: this.scene.config.objects.filter(o => o && r.types[o.type]), types: r.types, compiler: r.compiler, angleUnit: r.angleUnit, config: r.config, warn: () => {} });
        }
        const st = this.orbitProbe.resolveSome(this.view, [id]).get(id);
        return st ? st.pos : { x: 0, y: 0, z: 0 };
    }

    /** Direction, normal and curvature towards the normal, where a body on a track is now. */
    _trackFrame(b, y) {
        const s = b.s0 + y[NV * b.k + Q];
        const L = b.curve.length;
        const wrap = (v) => (b.closed && L > 0 ? ((v % L) + L) % L : Math.min(Math.max(v, 0), L));
        const e = b.curve.at(wrap(s)).tangent;
        const n = scale(perp(e), b.side);
        const h = Math.max(1e-4 * L, 1e-9);
        const lo = b.closed ? s - h : Math.max(0, s - h), hi = b.closed ? s + h : Math.min(L, s + h);
        const t0 = b.curve.at(wrap(lo)).tangent, t1 = b.curve.at(wrap(hi)).tangent;
        return { e, n, kappa: hi > lo ? dot(sub(t1, t0), n) / (hi - lo) : 0 };
    }

    /**
     * Accelerations, tensions, normal forces and friction for the state y
     * (the solver's own variables, NV per body).
     */
    solve(y, view, { fresh = true } = {}) {
        if (!this.model || !this.model.bodies.length) return null;
        const { bodies, ropes, contacts, dt } = this.model;
        const F = this._known(y, view, fresh);
        const n = bodies.length;
        const flying = bodies.map(b => b.kind === 'free' || (b.kind === 'track' && !!y[NV * b.k + FLY]));
        const line = bodies.map((b, i) => !flying[i] && b.kind !== 'spin');
        const frames = bodies.map((b, i) => (b.kind === 'track' && line[i] ? this._trackFrame(b, y) : { e: b.e, n: b.n, kappa: 0 }));
        const v = bodies.map(b => y[NV * b.k + V]);
        // What friction works against: the sliding speed, for a rolling body that of the contact point
        const slide = bodies.map((b, i) => (b.roll ? v[i] - y[NV * b.k + W] * b.roll.R : v[i]));
        // Friction state: moving (kinetic, against the sliding), at rest or rolling (static, to be checked), slipping from rest
        const mode = bodies.map((b, i) => (!b.friction || !line[i] ? 'none' : Math.abs(slide[i]) > V_REST ? 'kinetic' : 'stuck'));
        const slipDir = bodies.map(() => 0);
        const active = ropes.map(() => true);
        const touching = contacts.map(c => {
            const gap = c.gap + y[NV * bodies[c.j].k + Q] - y[NV * bodies[c.i].k + Q];
            return gap < TOUCH && v[c.j] - v[c.i] < V_REST;
        });
        let T = ropes.map(rp => new Array(rp.sections).fill(0));
        let N = bodies.map(() => 0);
        let x = null, layout = null;
        const above = bodies.map((b, i) => bodies.map((c, j) => j).filter(j => bodies[j].below === i));
        const kinetic = (i) => (mode[i] === 'kinetic' ? -Math.sign(slide[i]) : mode[i] === 'slip' ? slipDir[i] : 0) * (bodies[i].friction ? bodies[i].friction.k : 0) * N[i];
        for (let iter = 0; iter < 16; iter++) {
            // Normal forces from the forces known so far (tensions included), bodies on top first
            const N1 = bodies.map(() => 0);
            for (let i = n - 1; i >= 0; i--) {
                const b = bodies[i], fr = frames[i];
                if (!line[i] || (b.kind !== 'along' && b.kind !== 'track')) continue;
                let s = dot(F[i], fr.n);
                ropes.forEach((rp, k) => rp.ends.forEach(end => { if (end.i === i) s += T[k][end.sec] * dot(end.u, fr.n); }));
                above[i].forEach(j => { s -= N1[j]; });
                const value = b.m * v[i] * v[i] * fr.kappa - s;
                N1[i] = b.hold ? value : Math.max(0, value);
            }
            N = N1;
            // Unknowns: accelerations, tensions (one per section), static friction, contact forces
            const stuck = bodies.map((b, i) => i).filter(i => mode[i] === 'stuck');
            const act = ropes.map((rp, k) => k).filter(k => active[k]);
            const push = contacts.map((c, k) => k).filter(k => touching[k]);
            const ropeCol = new Map();
            let size = n;
            act.forEach(k => { ropeCol.set(k, size); size += ropes[k].sections; });
            const stuckCol = size; size += stuck.length;
            const pushCol = size; size += push.length;
            const A = Array.from({ length: size }, () => new Array(size).fill(0));
            const rhs = new Array(size).fill(0);
            bodies.forEach((b, i) => {
                if (!line[i]) { A[i][i] = 1; return; }
                A[i][i] += b.m;
                rhs[i] += dot(F[i], frames[i].e);
                const f = kinetic(i);
                rhs[i] += f;
                if (b.below !== null) rhs[b.below] -= f;
            });
            act.forEach(k => {
                const rp = ropes[k], c0 = ropeCol.get(k);
                rp.ends.forEach(end => {
                    const c = dot(end.u, frames[end.i].e);
                    A[end.i][c0 + end.sec] -= c; // m a − T (u·e) = ...
                    A[c0][end.i] += c; // the rope does not stretch: Σ a (u·e) = 0
                });
                // Wound on a drum: it gives out rope as T turns it, a = T R²/I
                if (rp.drum) A[c0][c0 + rp.drum.sec] += rp.drum.load > 0 ? 1 / rp.drum.load : 0;
                // A pulley with a mass: the difference of the tensions turns it, ΔT = (I/R²) a
                const lead = rp.ends.find(e => !e.carry);
                rp.massive.forEach(p => {
                    const row = c0 + p.sec + 1;
                    A[row][c0 + p.sec + 1] += 1;
                    A[row][c0 + p.sec] -= 1;
                    if (lead) A[row][lead.i] -= p.load * dot(lead.u, frames[lead.i].e) * (lead.first ? 1 : -1);
                });
            });
            stuck.forEach((i, j) => {
                const b = bodies[i], col = stuckCol + j;
                A[i][col] -= 1; // m a − f = ...
                if (b.below !== null) A[b.below][col] += 1;
                A[col][i] += 1; // a = −v/dt: at rest (or rolling) it stays so
                if (b.below !== null) A[col][b.below] -= 1;
                if (b.roll) A[col][col] += 1 / (b.roll.beta * b.m); // the rim's acceleration, −f R²/I
                rhs[col] = -slide[i] / dt;
            });
            push.forEach((k, j) => {
                const c = contacts[k], col = pushCol + j;
                A[c.i][col] += 1; // the one behind is pushed back...
                A[c.j][col] -= 1; // ...the one in front forwards
                A[col][c.j] += 1;
                A[col][c.i] -= 1;
                rhs[col] = -(v[c.j] - v[c.i]) / dt;
            });
            x = solveLinear(A, rhs);
            if (!x) return null;
            layout = { stuck, act, push, ropeCol, stuckCol, pushCol };
            const newT = ropes.map((rp, k) => rp && (active[k] ? x.slice(ropeCol.get(k), ropeCol.get(k) + rp.sections) : new Array(rp.sections).fill(0)));
            let changed = false;
            // A rope that would push goes slack, a contact that would pull opens
            newT.forEach((ts, k) => { if (active[k] && ts.some(t => t < -1e-9)) { active[k] = false; changed = true; } });
            push.forEach((k, j) => { if (x[pushCol + j] < -1e-9) { touching[k] = false; changed = true; } });
            // Static friction above μs N: the body slips, friction kinetic in the same direction
            stuck.forEach((i, j) => {
                const f = x[stuckCol + j], most = N[i] === 0 ? 0 : bodies[i].friction.s * Math.abs(N[i]);
                if (Math.abs(f) > most + 1e-9) {
                    mode[i] = 'slip';
                    slipDir[i] = Math.sign(f);
                    changed = true;
                }
            });
            const settled = newT.every((ts, k) => ts.every((t, j) => Math.abs(t - T[k][j]) < 1e-9 * (1 + Math.abs(t))));
            T = newT.map(ts => ts.map(t => Math.max(0, t)));
            if (!changed && settled) break;
        }
        const f = bodies.map((b, i) => {
            const j = layout.stuck.indexOf(i);
            return j >= 0 && mode[i] === 'stuck' ? x[layout.stuckCol + j] : mode[i] === 'none' ? 0 : kinetic(i);
        });
        const out = { a: new Map(), N: new Map(), f: new Map(), T: new Map(), C: new Map(), dir: new Map(), normal: new Map(), flying: new Set() };
        bodies.forEach((b, i) => {
            if (flying[i] && b.kind === 'track') out.flying.add(b.id);
            if (!line[i]) {
                if (b.kind === 'track') { out.N.set(b.id, 0); out.f.set(b.id, 0); out.dir.set(b.id, frames[i].e || { x: 1, y: 0, z: 0 }); out.normal.set(b.id, { x: 0, y: 1, z: 0 }); }
                return;
            }
            out.a.set(b.id, x[i]);
            out.dir.set(b.id, frames[i].e);
            if (b.kind !== 'hang') { out.N.set(b.id, N[i]); out.normal.set(b.id, frames[i].n); }
            if (b.friction) out.f.set(b.id, f[i]);
        });
        ropes.forEach((rp, k) => out.T.set(rp.obj, { from: T[k][0], to: T[k][T[k].length - 1], sections: T[k] }));
        contacts.forEach((c, k) => {
            const j = layout.push.indexOf(k);
            const C = j >= 0 && touching[k] ? Math.max(0, x[layout.pushCol + j]) : 0;
            const p = bodies[c.i], q = bodies[c.j];
            out.C.set(`${p.id}<${q.id}`, scale(p.e, -C));
            out.C.set(`${q.id}<${p.id}`, scale(p.e, C));
        });
        // Rates of change of the state variables
        out.accel = bodies.map((b, i) => {
            if (b.kind === 'spin') return { a: F.torque[i] / b.I };
            if (flying[i]) return { ax: F[i].x / b.m, ay: F[i].y / b.m };
            const w = b.roll ? -f[i] / (b.roll.beta * b.m * b.roll.R) : 0;
            return { a: x[i] - (b.below !== null ? x[b.below] : 0), w };
        });
        // Bodies on a track about to leave it: the normal force it would need is a pull
        out.leaves = bodies.map((b, i) => b.kind === 'track' && line[i] && !b.hold && b.m * v[i] * v[i] * frames[i].kappa - dot(F[i], frames[i].n) < 0);
        return out;
    }

    /** Derivatives of the solver's variables. */
    derivs(y, view) {
        const sol = this.solve(y, view);
        const d = new Array(this.ids.length * NV).fill(0);
        if (!sol) return d;
        this.model.bodies.forEach((b, i) => {
            const at = NV * b.k, acc = sol.accel[i];
            if (b.kind === 'free' || (b.kind === 'track' && y[at + FLY])) {
                d[at + X] = y[at + VX]; d[at + Y] = y[at + VY];
                d[at + VX] = acc.ax; d[at + VY] = acc.ay;
                if (b.roll) d[at + PHI] = y[at + W];
                return;
            }
            d[at + Q] = y[at + V];
            d[at + V] = acc.a;
            if (b.roll) { d[at + PHI] = y[at + W]; d[at + W] = acc.w; }
        });
        return d;
    }

    /**
     * Bodies that leave their track: at a crest taken too fast, at the top of
     * a loop taken too slowly, or past the end of an open path. From there
     * they fly with the velocity they had.
     * @returns {{when: Function, apply: Function}[]} events for the integrator
     */
    events(view) {
        if (!this.model) return [];
        return this.model.bodies.map((b, i) => (b.kind !== 'track' || b.hold ? null : {
            when: (y) => {
                const at = NV * b.k;
                if (y[at + FLY]) return false;
                const s = b.s0 + y[at + Q];
                if (!b.closed && ((s >= b.curve.length && y[at + V] > 0) || (s <= 0 && y[at + V] < 0))) return true;
                const sol = this.solve(y, view);
                return !!sol && sol.leaves[i];
            },
            apply: (y) => this._launch(b, y),
            label: `leaves ${b.id}`,
        })).filter(Boolean);
    }

    _launch(b, y) {
        const at = NV * b.k, out = y.slice();
        const L = b.curve.length, raw = b.s0 + y[at + Q];
        const { point, tangent } = b.curve.at(b.closed ? ((raw % L) + L) % L : Math.min(Math.max(raw, 0), L));
        const d = sub(point, b.p0);
        out[at + FLY] = 1;
        out[at + X] = d.x; out[at + Y] = d.y;
        out[at + VX] = tangent.x * y[at + V]; out[at + VY] = tangent.y * y[at + V];
        return out;
    }

    /** Bodies that cannot stay on their track even at the start (a crest taken too fast). */
    settle(y, view) {
        const sol = this.model && this.model.bodies.some(b => b.kind === 'track' && !b.hold) ? this.solve(y, view) : null;
        if (!sol) return y;
        return this.model.bodies.reduce((acc, b, i) => (sol.leaves[i] ? this._launch(b, acc) : acc), y);
    }

    /** Has a body reached the end of its surface, its pulley, the ground, or another one it falls on? */
    stopped(y) {
        if (!this.model) return false;
        const { bodies, masses } = this.model;
        const landed = (p, floors) => floors.some(f => {
            const d = sub(p, f.p), s = dot(d, f.t);
            return dot(d, f.n) < f.h && s >= 0 && s <= f.L;
        });
        const hit = bodies.some(b => {
            const at = NV * b.k;
            if (b.kind === 'spin') return b.ends.some(e => landed(add(b.pivot, rotate(e.arm, y[at + Q])), e.floors));
            if (b.kind === 'free') {
                const p = add(b.pos0, { x: y[at + X], y: y[at + Y], z: 0 });
                return landed(p, b.floors);
            }
            if (b.kind === 'track') {
                if (!y[at + FLY]) return b.hold && !b.closed && (b.s0 + y[at + Q] < 0 || b.s0 + y[at + Q] > b.curve.length);
                const p = add(b.p0, { x: y[at + X], y: y[at + Y], z: 0 });
                if (p.y - b.lift < this.view.yMin || landed(p, b.floors)) return true;
                // Back on the track: coming nearer to it than its own height
                return b.path.some((q, i) => {
                    if (!i) return false;
                    const a = b.path[i - 1], t = sub(q, a), l2 = dot(t, t);
                    const w = l2 > 0 ? Math.min(1, Math.max(0, dot(sub(p, a), t) / l2)) : 0;
                    const near = add(a, scale(t, w)), d = sub(p, near);
                    return len(d) < Math.max(b.lift, 1e-3) * 0.98 && dot(d, { x: y[at + VX], y: y[at + VY] }) < 0;
                });
            }
            const q = y[at + Q];
            return q < b.range[0] || q > b.range[1];
        });
        if (hit) return true;
        const pos = masses.map(m => (m.i !== undefined ? add(bodies[m.i].pos0, this._shift(bodies[m.i], y)) : m.p));
        return masses.some((m, a) => m.i !== undefined && masses.some((o, c) => a !== c && !o.moving && m.radius + o.radius > 0 && len(sub(pos[a], pos[c])) < (m.radius + o.radius) * (1 - 1e-9)));
    }
}

/** The straight parts of a rope before and after a pulley: [{a, b}, {a, b}]. */
export function strands(ropeState, pulleyId) {
    const j = ropeState.pulleyIds.indexOf(pulleyId);
    return [ropeState.segments[j], ropeState.segments[j + 1]];
}
