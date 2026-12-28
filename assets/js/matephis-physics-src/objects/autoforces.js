/**
 * Automatic forces ("forces": "auto" on a body).
 *
 * From the configuration alone, each auto body gets one force object per
 * connection, with ids "<body>.<name>":
 *   P    weight                      always, at the centre of mass
 *   N    normal force                resting `on` a surface: balances the other forces
 *                                     perpendicular to it (zero if they pull the body off)
 *   N_B  reaction of a body B on it  when B rests on this body
 *   f    friction                    with `friction`, `mu` (body or surface), `moving` or `tendency`:
 *                                     static balances the other forces along the surface, up
 *                                     to μN; kinetic is μN against `moving`
 *   T    tension (T1, T2, …)         one per rope attached to the body; a pendulum's string
 *   Fel  elastic force (Fel1, …)     one per spring attached to the body (needs k and rest)
 *   f_B  friction of B on this body  the reaction to B's friction
 *   F_B  push of a body beside it    with "magnitudes": "solve", between bodies on one surface
 *   Fa   air resistance              with "air": { "b" | "k" }
 *   Fg   gravitation (Fg_B, …)       with "gravity": "universal", instead of P: one per body
 *   R    reaction of the hinge       on a rod with a pivot
 *   N1…  reactions of its supports   on a rod with "supports" (and f1… with friction)
 *
 * Seen from above ("plane": "horizontal") every body lies on the ground:
 *   P, N  weight and normal, perpendicular to the drawing (⊗ and ⊙)
 *   f     friction in the plane: static is the force the motion needs,
 *         m·a minus the other forces (on a curve, m v²/R towards the centre);
 *         kinetic is μN against the velocity
 *
 * These are ordinary force objects, so they are drawn, labelled, decomposed
 * ("vector": "A.P") and hidden like hand-written ones. The body controls them:
 *   "exclude": ["f"]                       leave some out
 *   "override": { "N": {...}, "*": {...} }  change any option ("*": all of them)
 *   "add": [ {...} ]                        extra forces on the same body
 *   "applyAt": "physical" | "center"        contact / attachment points, or the centre of mass
 *
 * Directions come from the geometry. The normal force and static friction are
 * what the body's acceleration needs besides the other forces, m a − ΣF: they
 * balance them at rest, and in a scene with time (or with "acc": [ax, ay] on
 * the body) they follow a lift that speeds up or a car on a banked curve.
 * Tensions, hinges and supports come from the equilibrium of the figure
 * (statics.js). Bodies that cannot be in equilibrium (two different weights on
 * a pulley) get a textbook rule for the tension, and a warning if its value is
 * shown: "magnitudes": "solve" gives the true one.
 */
import { sub, scale, norm, dot, len } from '../core/vec.js';
import { parseRef } from '../core/anchors.js';
import { massOf, airDrag } from './shared.js';

/** Body options that control automatic forces (added to every body type's keys). */
export const AUTO_KEYS = ['forces', 'exclude', 'override', 'add', 'friction', 'moving', 'tendency', 'applyAt', 'mu', 'muK', 'magnitudes', 'v0', 'skid',
    'acc', 'air', 'roll', 'inertia', 'omega0', 'hold', 'side'];

const LABELS = { P: '\\vec P', N: '\\vec N', f: '\\vec f', T: '\\vec T', Fel: '\\vec F_{el}', Fa: '\\vec F_a', Fg: '\\vec F_g', R: '\\vec R_v' };
const ENVIRONMENT = ['ground', 'ceiling', 'wall', 'slope', 'table'];
/** Types whose `on` means "rests on" (for vectors it means "acts on"). */
const RESTING = ['particle', 'block', 'ball', 'cart', 'car', 'disk'];

/** Id of the object a point spec refers to, from the configuration only. */
export function ownerId(v) {
    if (typeof v === 'string') {
        const ref = parseRef(v);
        return ref ? ref.id : null;
    }
    if (v && typeof v === 'object' && !Array.isArray(v) && v.from !== undefined) return ownerId(v.from);
    return null;
}

/** Names with a running number when there is more than one: T, or T1, T2. */
const numbered = (base, i, n) => (n > 1 ? `${base}${i + 1}` : base);

/** Is there friction between a body and the surface it rests on? */
function rubs(body, byId) {
    const support = byId.get(body.on);
    const mu = body.mu !== undefined || (support && support.mu !== undefined);
    return body.friction !== 'none' && !!(body.friction || body.moving || body.tendency || mu || body.roll === true);
}

/**
 * Adds the automatic force objects after each body with "forces": "auto".
 * @param {object[]} objects - object configs
 * @returns {object[]} the list with the generated forces inserted
 */
export function expandAutoForces(objects, plane = 'vertical', config = {}) {
    const top = plane === 'horizontal';
    const byId = new Map(objects.filter(o => o.id).map(o => [o.id, o]));
    const out = [];
    objects.forEach(body => {
        out.push(body);
        if (body.forces !== 'auto' || !body.id) return;
        const id = body.id;
        const list = [];
        if (config.gravity === 'universal') {
            const others = objects.filter(o => o !== body && o.id && o.mass !== undefined && !ENVIRONMENT.includes(o.type));
            others.forEach(o => list.push({
                name: others.length > 1 ? `Fg_${o.id}` : 'Fg', auto: { kind: 'gravitation', from: o.id },
                label: others.length > 1 ? `${LABELS.Fg.replace('_g', `_{g,${o.id}}`)}` : undefined,
            }));
        } else {
            list.push({ name: 'P', auto: { kind: 'weight' } });
        }
        if (body.type === 'pendulum') list.push({ name: 'T', auto: { kind: 'string' } });
        if (top) {
            list.push({ name: 'N', auto: { kind: 'normal' } });
            const road = body.follow !== undefined ? byId.get(body.follow) : null;
            const mu = body.mu !== undefined || (road && road.mu !== undefined);
            // A car holds the road by friction even without "mu" given
            if (body.friction !== 'none' && (body.friction || mu || body.type === 'car')) list.push({ name: 'f', auto: { kind: 'friction' } });
        } else if (body.on !== undefined) {
            list.push({ name: 'N', auto: { kind: 'normal' } });
            if (rubs(body, byId)) {
                list.push({ name: 'f', auto: { kind: 'friction' } });
            }
        }
        // Bodies resting on this one push on it
        if (!top) objects.filter(o => o.on === id && o.id && RESTING.includes(o.type)).forEach(rider => {
            list.push({ name: `N_${rider.id}`, auto: { kind: 'reaction', from: rider.id }, label: `\\vec N'_{${rider.id}}` });
            if (rubs(rider, byId) || (body.type === 'rod' && rider.friction !== 'none')) list.push({ name: `f_${rider.id}`, auto: { kind: 'dragged', from: rider.id }, label: `\\vec f'_{${rider.id}}` });
        });
        // Bodies side by side on one surface can push each other (worked out by the solver)
        if ((body.magnitudes || config.magnitudes) === 'solve' && !top && body.on !== undefined) {
            objects.filter(o => o !== body && o.on === body.on && o.id && o.forces === 'auto' && RESTING.includes(o.type)).forEach(o => {
                list.push({ name: `F_${o.id}`, auto: { kind: 'contact', from: o.id }, label: `\\vec F_{${o.id}}` });
            });
        }
        if (body.air !== undefined && body.air !== false) list.push({ name: 'Fa', auto: { kind: 'air' } });
        if (body.type === 'rod' && !top) {
            if (body.pivot !== undefined && body.pivot !== false) list.push({ name: 'R', auto: { kind: 'hinge' } });
            [].concat(body.supports !== undefined ? body.supports : []).forEach((s, i, all) => {
                const n = all.length > 1 ? i + 1 : '';
                list.push({ name: `N${n}`, auto: { kind: 'support', key: `N${i}` } });
                if (s && s.friction === true) list.push({ name: `f${n}`, auto: { kind: 'support', key: `f${i}` } });
            });
        }
        const ropes = objects.filter(o => o.type === 'rope' && (ownerId(o.from) === id || ownerId(o.to) === id));
        ropes.forEach((rope, i) => {
            list.push({ name: numbered('T', i, ropes.length), auto: { kind: 'tension', rope, end: ownerId(rope.from) === id ? 'from' : 'to' } });
        });
        const springs = objects.filter(o => o.type === 'spring' && (ownerId(o.from) === id || ownerId(o.to) === id));
        springs.forEach((spring, i) => {
            list.push({ name: numbered('Fel', i, springs.length), auto: { kind: 'elastic', spring, end: ownerId(spring.from) === id ? 'from' : 'to' } });
        });

        const exclude = Array.isArray(body.exclude) ? body.exclude : body.exclude ? [body.exclude] : [];
        const override = body.override && typeof body.override === 'object' ? body.override : {};
        list.forEach(f => {
            const base = f.name.replace(/\d+$/, '').replace(/_.*$/, '');
            if (exclude.includes(f.name) || exclude.includes(base)) return;
            const label = f.label || (LABELS[base] && (f.name === base ? LABELS[base] : `${LABELS[base]}_${f.name.slice(base.length)}`));
            out.push({
                type: 'force', id: `${id}.${f.name}`, on: id, label,
                ...(override['*'] || {}), ...(override[base] || {}), ...(override[f.name] || {}),
                __auto: f.auto,
            });
        });
        (Array.isArray(body.add) ? body.add : []).forEach((f, i) => {
            out.push({ type: 'force', on: id, ...f, id: `${id}.${f.id || `F${i + 1}`}` });
        });
    });
    return out;
}

/** Where a force is applied: the physical point, or the centre of mass with applyAt "center". */
function applyPoint(body, r, bs, physical) {
    const mode = body.applyAt !== undefined ? body.applyAt : r.config.applyAt;
    return mode === 'center' ? (bs.com || bs.pos) : (physical || bs.com || bs.pos);
}

/**
 * Sum of the other forces on a body (hand-written and automatic), leaving out
 * its normal force and friction, which are computed from this sum.
 */
function otherForces(r, obj) {
    let sum = { x: 0, y: 0, z: 0 };
    r.objects.forEach(o => {
        if (o === obj || o.type !== 'force' || o.on !== obj.on) return;
        if (o.__auto && (o.__auto.kind === 'normal' || o.__auto.kind === 'friction')) return;
        const st = r.stateOf(o);
        if (st) sum = { x: sum.x + st.vec.x, y: sum.y + st.vec.y, z: sum.z + (st.vec.z || 0) };
    });
    return sum;
}

/** Normal force magnitude: what m a needs perpendicular to the surface besides the other forces; it never pulls. */
function normalMagnitude(r, obj, n) {
    const a = r.accOf(obj.on);
    return Math.max(0, massOf(r.objectById(obj.on), r) * dot(a, n) - dot(otherForces(r, obj), n));
}

/** Is the value of a force shown (on the drawing, or read by an expression of the scene)? */
function valueShown(obj, r) {
    if (obj.showValue) return true;
    const { readouts, graphs } = r.config;
    return JSON.stringify([readouts, graphs]).includes(`${obj.id}.`);
}

/** Sign of a motion word ("up", "down", "left", "right") along the unit tangent t. */
function along(word, t) {
    const m = { up: { x: 0, y: 1 }, down: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }[word];
    if (!m) return 0;
    const d = dot(m, t);
    return Math.abs(d) < 1e-9 ? 0 : Math.sign(d);
}

/**
 * Forces on a body seen from above: weight and normal perpendicular to the
 * drawing, friction in it. Ropes and springs are the same as in a side view.
 */
function resolveFromAbove(obj, r, body, bs, a, { m, W, com, where }) {
    const normal = () => {
        const nObj = r.objectById(`${obj.on}.N`);
        const ns = nObj && nObj !== obj ? r.stateOf(nObj) : null;
        // Nothing accelerates vertically: N balances the vertical forces (the weight, and any push)
        return ns ? ns.mag : Math.max(0, -otherForces(r, obj).z);
    };
    switch (a.kind) {
        case 'weight':
            return { pos: com, vec: { x: 0, y: 0, z: -W } };
        case 'normal':
            return { pos: com, vec: { x: 0, y: 0, z: normal() } };
        case 'friction': {
            const road = body.follow !== undefined ? r.objectById(body.follow) : null;
            const muSrc = body.mu !== undefined ? body.mu : road && road.mu !== undefined ? road.mu : undefined;
            const mu = muSrc !== undefined ? r.num(muSrc, `${where} mu`) : 0.3;
            const k = r.timeline && r.timeline.kin.get(obj.on);
            // Skidding: kinetic friction from the moment it lost grip
            const sk = r.timeline && r.timeline.skids && r.timeline.skids.get(obj.on);
            if (sk && bs.skidding) {
                const v = k ? k.v : null;
                const muK = body.muK !== undefined ? r.num(body.muK, `${where} muK`) : mu;
                if (!v || Math.hypot(v.x, v.y) < 1e-6) return { pos: com, vec: { x: 0, y: 0, z: 0 } };
                return { pos: com, vec: scale(norm(v), -muK * normal()) };
            }
            if (body.friction === 'kinetic') {
                // μN against the velocity
                const v = k ? k.v : null;
                if (!v || Math.hypot(v.x, v.y) < 1e-9) return { pos: com, vec: { x: 0, y: 0, z: 0 } };
                return { pos: com, vec: scale(norm(v), -mu * normal()) };
            }
            // Static: what the motion needs besides the other forces in the plane, m a − ΣF
            const acc = r.accOf(obj.on);
            const others = otherForces(r, obj);
            return { pos: com, vec: { x: m * acc.x - others.x, y: m * acc.y - others.y, z: 0 } };
        }
        default:
            return undefined; // ropes and springs: as in a side view
    }
}

/**
 * Point of application and vector (newtons) of an automatic force, or null.
 * @param {object} obj - the generated force config (obj.__auto, obj.on)
 * @param {import('../core/resolver.js').Resolver} r
 */
export function resolveAutoForce(obj, r) {
    const a = obj.__auto;
    const body = r.objectById(obj.on);
    const bs = r.state(obj.on);
    if (!body || !bs) return null;
    const g = r.num('g', 'g');
    const m = massOf(body, r);
    const W = m * g;
    const com = bs.com || bs.pos;
    const where = `force '${obj.id}'`;
    if (r.config.plane === 'horizontal') {
        const above = resolveFromAbove(obj, r, body, bs, a, { m, W, com, where });
        if (above !== undefined) return above;
    }
    // "magnitudes": "solve": normal, friction and tensions from Newton's law
    const sol = r.solution ? r.solution() : null;
    if (sol) {
        const id = obj.on;
        if (a.kind === 'normal' && sol.N.has(id)) {
            return { pos: applyPoint(body, r, bs, bs.contact), vec: scale(sol.normal.get(id), sol.N.get(id)) };
        }
        if (a.kind === 'friction' && sol.f.has(id)) {
            return { pos: applyPoint(body, r, bs, bs.contact), vec: scale(sol.dir.get(id), sol.f.get(id)) };
        }
        if (a.kind === 'contact') return { pos: com, vec: sol.C.get(`${id}<${a.from}`) || { x: 0, y: 0, z: 0 } };
        if (a.kind === 'tension') {
            const entry = [...sol.T.entries()].find(([rp]) => rp === a.rope || (rp.id !== undefined && rp.id === a.rope.id));
            const value = entry ? entry[1][a.end] : undefined;
            if (value !== undefined) {
                const rs = r.stateOf(a.rope);
                if (!rs || !rs.points) return null;
                const pts = rs.points;
                const at = a.end === 'from' ? pts[0] : pts[pts.length - 1];
                const next = a.end === 'from' ? pts[1] : pts[pts.length - 2];
                return { pos: applyPoint(body, r, bs, at), vec: scale(norm(sub(next, at)), value) };
            }
        }
    }

    switch (a.kind) {
        case 'weight':
            return { pos: com, vec: { x: 0, y: -W, z: 0 } };

        case 'normal': {
            // No acceleration perpendicular to the surface: N balances the rest there
            // (m g cos α alone; more with a body on top or a force pushing down)
            const n = bs.frame.n;
            return { pos: applyPoint(body, r, bs, bs.contact), vec: scale(n, normalMagnitude(r, obj, n)) };
        }

        case 'contact': // only the solver knows it
            return { pos: com, vec: { x: 0, y: 0, z: 0 } };

        case 'gravitation': {
            const os = r.state(a.from), o = r.objectById(a.from);
            if (!os) return null;
            const d = sub(os.com || os.pos, com), D = len(d);
            return { pos: com, vec: D > 0 ? scale(d, r.num('G', 'G') * m * massOf(o, r) / (D * D * D)) : { x: 0, y: 0, z: 0 } };
        }

        case 'air': {
            const drag = airDrag(body, r, obj.on), k = r.timeline && r.timeline.kin.get(obj.on);
            return drag ? { pos: com, vec: k ? drag(k.v) : { x: 0, y: 0, z: 0 } } : null;
        }

        case 'hinge': {
            const R = r.equilibrium().R.get(obj.on);
            if (!R || !bs.pivot) {
                if (valueShown(obj, r)) r.warn(`${where}: the reaction of the hinge cannot be found: the rod is not in equilibrium, or has too many supports`);
                return null;
            }
            return { pos: applyPoint(body, r, bs, bs.pivot), vec: R };
        }

        case 'support': {
            const S = r.equilibrium().S.get(`${obj.on} ${a.key}`);
            if (!S || S.value === undefined || S.value === null) {
                r.warn(`${where}: cannot be found: the rod is not in equilibrium on its supports, or has too many`);
                return null;
            }
            return { pos: applyPoint(body, r, bs, S.pos), vec: scale(S.dir, S.value) };
        }

        case 'dragged': {
            // The friction of the body on top, reversed
            const topF = r.objectById(`${a.from}.f`), ts = r.state(a.from);
            if (!ts) return null;
            const load = !topF && body.type === 'rod' ? r.equilibrium().load.get(a.from) : null;
            const fs = topF ? r.stateOf(topF) : load && load.f ? { vec: scale(ts.frame.t, load.f) } : null;
            return { pos: applyPoint(body, r, bs, ts.contact), vec: fs ? scale(fs.vec, -1) : { x: 0, y: 0, z: 0 } };
        }

        case 'reaction': {
            // The body on top pushes on this one with the opposite of its own normal force
            const ts = r.state(a.from);
            const topN = r.objectById(`${a.from}.N`);
            if (!ts) return null;
            const n = ts.frame.n;
            let N;
            if (topN) {
                const ns = r.stateOf(topN);
                N = ns ? ns.mag : 0;
            } else {
                N = normalMagnitude(r, { on: a.from }, n);
            }
            return { pos: applyPoint(body, r, bs, ts.contact), vec: scale(n, -N) };
        }

        case 'friction': {
            const t = bs.frame.t, n = bs.frame.n;
            const support = r.objectById(body.on);
            const muSrc = body.mu !== undefined ? body.mu : support && support.mu !== undefined ? support.mu : undefined;
            const mu = muSrc !== undefined ? r.num(muSrc, `${where} mu`) : 0.3;
            if (muSrc === undefined && body.friction !== 'static' && valueShown(obj, r)) r.warn(`${where}: "mu" is not given, 0.3 is used where it matters`);
            // The normal force as drawn (it may be overridden), else from the balance
            const nObj = r.objectById(`${obj.on}.N`);
            const ns = nObj ? r.stateOf(nObj) : null;
            const N = ns ? ns.mag : normalMagnitude(r, obj, n);
            const pos = applyPoint(body, r, bs, bs.contact);
            const kinetic = body.friction === 'kinetic' || (body.friction === undefined && body.moving !== undefined);
            if (kinetic) {
                // Kinetic: μN against the motion, which must be declared
                const s = along(body.moving, t);
                if (s === 0) {
                    r.warn(`${where}: kinetic friction needs "moving" along the surface (up, down, left, right)`);
                    return null;
                }
                const muK = body.muK !== undefined ? r.num(body.muK, `${where} muK`) : mu;
                return { pos, vec: scale(t, -s * muK * N) };
            }
            // Static: what the body needs along the surface to stay on it (m a − ΣF), at most μN
            const along_ = dot(otherForces(r, obj), t) - m * dot(r.accOf(obj.on), t);
            const mag = muSrc === undefined ? Math.abs(along_) : Math.min(Math.abs(along_), mu * N);
            // Beyond it the force drawn is the one of a sliding body, unless it is said to stay at rest
            if (body.friction === 'static' && Math.abs(along_) > mag * (1 + 1e-3) + 1e-6) {
                r.warn(`${where}: staying at rest on its surface needs more friction than μN, so the body slides: "friction": "kinetic", or "magnitudes": "solve"`);
            }
            if (body.tendency !== undefined && Math.abs(along_) < 1e-9) {
                r.warn(`${where}: no force pushes the body along the surface, so static friction is zero`);
            }
            return { pos, vec: scale(t, -Math.sign(along_) * mag) };
        }

        case 'tension': {
            const rs = r.stateOf(a.rope);
            if (!rs || !rs.points) return null;
            const pts = rs.points;
            const at = a.end === 'from' ? pts[0] : pts[pts.length - 1];
            const next = a.end === 'from' ? pts[1] : pts[pts.length - 2];
            const eq = r.equilibrium();
            if (eq.T.has(a.rope) && eq.T.get(a.rope) > 1e-9) {
                return { pos: applyPoint(body, r, bs, at), vec: scale(norm(sub(next, at)), eq.T.get(a.rope)) };
            }
            if (valueShown(obj, r)) {
                r.warn(`${where}: ${eq.status.get(obj.on) === 'indeterminate' ? 'the data are not enough to find the tension' : 'the bodies are not in equilibrium'}, its value is only indicative: use "magnitudes": "solve", or "override"`);
            }
            // Schematic: the weight of what hangs on the rope (the mean, if both ends hang)
            const ends = [ownerId(a.rope.from), ownerId(a.rope.to)].map(id => r.objectById(id)).filter(Boolean);
            const hanging = ends.filter(o => o.on === undefined && !ENVIRONMENT.includes(o.type) && o.type !== 'pulley');
            const T = hanging.length ? hanging.reduce((s, o) => s + massOf(o, r) * g, 0) / hanging.length : 0.5 * W;
            return { pos: applyPoint(body, r, bs, at), vec: scale(norm(sub(next, at)), T) };
        }

        case 'elastic': {
            const sp = a.spring;
            const ss = r.stateOf(sp);
            if (!ss) return null;
            if (sp.rest === undefined || sp.k === undefined) {
                r.warn(`${where}: the spring needs "k" (N/m) and "rest" (m) for the elastic force`);
                return null;
            }
            const at = a.end === 'from' ? ss.a : ss.b, other = a.end === 'from' ? ss.b : ss.a;
            const L = len(sub(other, at));
            const ext = L - r.num(sp.rest, `${where} rest`);
            // Stretched: pulls towards the other end; compressed: pushes away
            const k = r.num(sp.k, `${where} k`);
            return { pos: applyPoint(body, r, bs, at), vec: scale(norm(sub(other, at)), k * ext) };
        }

        case 'string': {
            // Pendulum: along the string towards the pivot, m g cos θ (at rest in that position),
            // plus m v²/L with the speed of the bob when it moves
            let T = W * Math.cos(bs.angle);
            const k = r.timeline && r.timeline.kin.get(obj.on);
            if (k && bs.length > 0) T += m * (k.v.x * k.v.x + k.v.y * k.v.y) / bs.length;
            return { pos: com, vec: scale(bs.frame.n, T) };
        }
    }
    return null;
}
