/**
 * Equilibrium of a figure: the tensions of the ropes, the reaction of a hinge
 * and of the supports of a beam, from ΣF = m a and, for rods, ΣM = 0.
 *
 * Used when the scene does not solve the motion ("magnitudes": "schematic",
 * or a body at rest in a solved one). `a` is the acceleration the scene gives
 * a body (Resolver.accOf: "acc", or its motion over time), zero otherwise, so
 * a lamp in a lift that speeds up is worked out too.
 *
 * Bodies tied together (by ropes, by resting on one another or on a rod) form
 * a group, with a linear system each. A value is given only when the system
 * has one answer for it: a group that cannot be in equilibrium (two different
 * weights on a pulley) or has too many supports says so in `status`, and the
 * automatic forces go back to their textbook rule for the tension.
 */
import { add, sub, scale, norm, dot, cross, perp, lerp, len } from './vec.js';
import { ownerId } from '../objects/autoforces.js';
import { massOf, airDrag, inertiaOf } from '../objects/shared.js';
import { strands } from './solver.js';

const BODIES = ['particle', 'block', 'ball', 'cart', 'car', 'disk'];

/**
 * Solves A x = b as far as it goes: which unknowns have one value, and
 * whether the equations contradict each other.
 * @returns {{x: (number|null)[], consistent: boolean}}
 */
export function solveDetermined(A, b, tol = 1e-6) {
    const rows = A.map((r, i) => [...r, b[i]]);
    const n = A.length ? A[0].length : 0;
    const size = Math.max(1e-300, ...rows.flat().map(Math.abs));
    const pivots = [];
    let r = 0;
    for (let c = 0; c < n && r < rows.length; c++) {
        let p = r;
        for (let i = r + 1; i < rows.length; i++) if (Math.abs(rows[i][c]) > Math.abs(rows[p][c])) p = i;
        if (Math.abs(rows[p][c]) < 1e-9) continue;
        [rows[r], rows[p]] = [rows[p], rows[r]];
        const k = rows[r][c];
        for (let j = c; j <= n; j++) rows[r][j] /= k;
        rows.forEach((row, i) => {
            if (i === r || !row[c]) return;
            const f = row[c];
            for (let j = c; j <= n; j++) row[j] -= f * rows[r][j];
        });
        pivots.push(c);
        r += 1;
    }
    const consistent = rows.slice(r).every(row => Math.abs(row[n]) < tol * size);
    const x = new Array(n).fill(null);
    pivots.forEach((c, i) => {
        const free = rows[i].slice(0, n).some((v, j) => j !== c && Math.abs(v) > 1e-9);
        if (!free) x[c] = rows[i][n];
    });
    return { x, consistent };
}

/** Supports of a rod, from "supports": [0, { "at": 1, "dir": "left", "friction": true }]. */
export function rodSupports(obj, r, st) {
    return (Array.isArray(obj.supports) ? obj.supports : obj.supports !== undefined ? [obj.supports] : []).map((s, i) => {
        const spec = s && typeof s === 'object' ? s : { at: s };
        const at = spec.at === 'start' ? 0 : spec.at === 'end' ? 1 : spec.at === 'center' ? 0.5 : r.num(spec.at, `${obj.id} supports[${i}]`);
        if (!isFinite(at)) return null;
        const pos = lerp(st.a, st.b, at);
        const dir = r.dir(spec.dir !== undefined ? spec.dir : 'up', st, pos, `${obj.id} supports[${i}] dir`);
        return dir ? { pos, dir, friction: spec.friction === true, index: i } : null;
    });
}

/** The equilibrium of every group of the scene as it is resolved now. */
export function equilibrium(r) {
    const top = r.config.plane === 'horizontal';
    const universal = r.config.gravity === 'universal';
    const manual = (id) => r.objects.filter(o => o.type === 'force' && o.on === id && !o.__auto);
    const isBody = (o) => o && o.id && BODIES.includes(o.type);
    const isRod = (o) => o && o.id && o.type === 'rod' && (o.forces === 'auto' || o.pivot !== undefined || o.supports !== undefined);
    const ropes = r.objects.filter(o => o.type === 'rope');
    const carrierOf = (pid) => {
        const p = r.objectById(pid);
        const id = p && p.type === 'pulley' ? ownerId(p.at) : null;
        return isBody(r.objectById(id)) ? id : null;
    };
    const overIds = (rope) => [].concat(rope.over !== undefined ? rope.over : []).map(v => String(v).split(':')[0].trim());

    // Who belongs with whom
    const members = r.objects.filter(o => (isBody(o) && (o.forces === 'auto' || !manual(o.id).length)) || isRod(o)).map(o => o.id);
    const group = new Map(members.map(id => [id, id]));
    const find = (id) => (group.get(id) === id ? id : find(group.get(id)));
    const tie = (list) => {
        const inside = list.filter(id => group.has(id));
        inside.slice(1).forEach(id => group.set(find(id), find(inside[0])));
    };
    ropes.forEach(rope => tie([ownerId(rope.from), ownerId(rope.to), ...overIds(rope).map(carrierOf)].filter(Boolean)));
    members.forEach(id => { const o = r.objectById(id); if (o.on !== undefined) tie([id, o.on]); });

    const out = { T: new Map(), R: new Map(), S: new Map(), load: new Map(), status: new Map() };
    const roots = new Map();
    members.forEach(id => {
        const k = find(id);
        if (!roots.has(k)) roots.set(k, []);
        roots.get(k).push(id);
    });
    // Only groups with something to find: a rope or a rod
    const roped = new Set(ropes.flatMap(rope => [ownerId(rope.from), ownerId(rope.to), ...overIds(rope).map(carrierOf)]).filter(Boolean));
    roots.forEach(ids => {
        if (!ids.some(id => roped.has(id) || isRod(r.objectById(id)))) return;
        const res = solveGroup(ids);
        ids.forEach(id => out.status.set(id, res));
    });

    function solveGroup(ids) {
        const cols = new Map(); // unknown -> column
        const col = (key) => { if (!cols.has(key)) cols.set(key, cols.size); return cols.get(key); };
        const eqs = []; // { terms: [[column, coefficient]], rhs }
        const bodies = new Map();
        for (const id of ids) {
            const o = r.objectById(id), st = r.state(id);
            if (!st) return 'unknown';
            bodies.set(id, { o, st, rod: o.type === 'rod', com: st.com || st.pos, m: massOf(o, r), pulls: [], known: { x: 0, y: 0, z: 0 }, torque: 0 });
        }
        const push = (b, F, at) => { b.known = add(b.known, F); b.torque += cross(sub(at, b.com), F); };
        const pull = (b, key, dir, at) => b.pulls.push({ key, dir, arm: cross(sub(at, b.com), dir) });
        for (const b of bodies.values()) {
            const id = b.o.id;
            // Weight (seen from above it is perpendicular to the drawing), hand-written forces, springs, air
            if (!top && !universal) push(b, { x: 0, y: -b.m * r.num('g', 'g'), z: 0 }, b.com);
            for (const f of manual(id)) { const fs = r.stateOf(f); if (fs) push(b, fs.vec, fs.pos); }
            r.objects.filter(s => s.type === 'spring' && s.k !== undefined && s.rest !== undefined).forEach(s => {
                [['from', 'a', 'b'], ['to', 'b', 'a']].forEach(([end, p, q]) => {
                    if (ownerId(s[end]) !== id) return;
                    const ss = r.stateOf(s);
                    if (!ss) return;
                    const d = sub(ss[q], ss[p]);
                    push(b, scale(norm(d), r.num(s.k, 'spring k') * (len(d) - r.num(s.rest, 'spring rest'))), ss[p]);
                });
            });
            const air = airDrag(b.o, r, id), k = r.timeline && r.timeline.kin.get(id);
            if (air && k) push(b, air(k.v), b.com);
            // The surface it rests on: a normal force, and friction when the body has it
            if (b.o.on !== undefined && !top) {
                const at = b.st.contact || b.com, n = b.st.frame.n, t = b.st.frame.t;
                const under = bodies.get(b.o.on);
                const drop = (key, dir) => {
                    pull(b, key, dir, at);
                    if (under) pull(under, key, scale(dir, -1), at);
                };
                drop(`N ${id}`, n);
                if (r.objectById(`${id}.f`) || (under && under.rod && b.o.friction !== 'none')) {
                    if (b.o.friction === 'kinetic' || (b.o.friction === undefined && b.o.moving !== undefined)) {
                        const fs = kineticRatio(b, t);
                        // f = μ N against the motion: one unknown for both
                        b.pulls[b.pulls.length - 1] = { key: `N ${id}`, dir: add(n, scale(t, fs)), arm: 0 };
                    } else drop(`f ${id}`, t);
                }
            }
            if (b.rod) {
                if (b.st.pivot) {
                    pull(b, `Rx ${id}`, { x: 1, y: 0 }, b.st.pivot);
                    pull(b, `Ry ${id}`, { x: 0, y: 1 }, b.st.pivot);
                }
                rodSupports(b.o, r, b.st).filter(Boolean).forEach(s => {
                    pull(b, `N${s.index} ${id}`, s.dir, s.pos);
                    if (s.friction) pull(b, `f${s.index} ${id}`, perp(s.dir), s.pos);
                });
            }
        }
        for (const rope of ropes) {
            const ends = [ownerId(rope.from), ownerId(rope.to)];
            const carried = overIds(rope).filter(p => bodies.has(carrierOf(p)));
            if (!ends.some(id => bodies.has(id)) && !carried.length) continue;
            const rs = r.stateOf(rope);
            if (!rs || !rs.points) return 'unknown';
            const pts = rs.points, n = pts.length;
            if (bodies.has(ends[0])) pull(bodies.get(ends[0]), rope, norm(sub(pts[1], pts[0])), pts[0]);
            if (bodies.has(ends[1])) pull(bodies.get(ends[1]), rope, norm(sub(pts[n - 2], pts[n - 1])), pts[n - 1]);
            carried.forEach(p => {
                const [s1, s2] = strands(rs, p), b = bodies.get(carrierOf(p));
                pull(b, rope, norm(sub(s1.a, s1.b)), b.com);
                pull(b, rope, norm(sub(s2.b, s2.a)), b.com);
            });
        }
        for (const b of bodies.values()) {
            const a = r.accOf(b.o.id);
            ['x', 'y'].forEach(ax => eqs.push({ terms: b.pulls.map(p => [col(p.key), p.dir[ax]]), rhs: b.m * a[ax] - b.known[ax] }));
            if (b.rod) {
                const k = r.timeline && r.timeline.kin.get(b.o.id);
                const al = k && isFinite(k.alpha) ? k.alpha : 0;
                eqs.push({ terms: b.pulls.map(p => [col(p.key), p.arm]), rhs: inertiaOf(b.o, r, b.st) * al - b.torque });
            }
        }
        const A = eqs.map(e => {
            const row = new Array(cols.size).fill(0);
            e.terms.forEach(([c, v]) => { row[c] += v; });
            return row;
        });
        if (!cols.size) return 'moving';
        // Accelerations taken from a motion are good to a few parts in 10⁴
        const { x, consistent } = solveDetermined(A, eqs.map(e => e.rhs), r.timeline ? 1e-3 : 1e-6);
        if (!consistent) return 'moving';
        const value = (key) => (cols.has(key) ? x[cols.get(key)] : undefined);
        // A rope cannot push, a surface cannot pull
        const pushes = [...cols.keys()].some(key => (typeof key !== 'string' || /^N/.test(key)) && value(key) !== null && value(key) < -1e-6);
        if (pushes) return 'moving';
        ropes.forEach(rope => { const T = value(rope); if (T !== undefined && T !== null) out.T.set(rope, T); });
        for (const b of bodies.values()) {
            const id = b.o.id;
            if (b.rod && b.st.pivot && value(`Rx ${id}`) !== null && value(`Ry ${id}`) !== null) out.R.set(id, { x: value(`Rx ${id}`), y: value(`Ry ${id}`), z: 0 });
            if (b.rod) {
                rodSupports(b.o, r, b.st).filter(Boolean).forEach(s => {
                    out.S.set(`${id} N${s.index}`, { value: value(`N${s.index} ${id}`), ...s });
                    if (s.friction) out.S.set(`${id} f${s.index}`, { value: value(`f${s.index} ${id}`), ...s, dir: perp(s.dir) });
                });
            }
            if (b.o.on !== undefined && bodies.has(b.o.on)) out.load.set(id, { N: value(`N ${id}`), f: value(`f ${id}`) || 0 });
        }
        return x.includes(null) ? 'indeterminate' : 'ok';
    }

    /** ± μ of kinetic friction along the frame's x axis. */
    function kineticRatio(b, t) {
        const word = { up: { x: 0, y: 1 }, down: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }[b.o.moving];
        const s = r.objectById(b.o.on);
        const mu = b.o.muK !== undefined ? b.o.muK : b.o.mu !== undefined ? b.o.mu : s && s.mu !== undefined ? s.mu : 0.3;
        return word ? -Math.sign(dot(word, t)) * r.num(mu, `${b.o.id} mu`) : 0;
    }

    out.balanced = (id) => out.status.get(id) === 'ok' || out.status.get(id) === 'indeterminate';
    return out;
}
