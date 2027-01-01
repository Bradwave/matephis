import { describe, it, expect } from 'vitest';
import { Look, crosses } from '../assets/js/matephis-physics-src/core/look.js';
import { Grab } from '../assets/js/matephis-physics-src/core/grab.js';
import { Resolver } from '../assets/js/matephis-physics-src/core/resolver.js';
import { Simulation } from '../assets/js/matephis-physics-src/core/simulation.js';
import { PhysicsCompiler, kinematicIds } from '../assets/js/matephis-physics-src/core/compiler.js';
import { collinearOffsets } from '../assets/js/matephis-physics-src/core/geometry.js';
import { OBJECT_TYPES } from '../assets/js/matephis-physics-src/objects/index.js';

const VIEW = { xMin: 0, xMax: 10, yMin: 0, yMax: 5 };
const bare = (config) => ({ config, warnings: [], _addWarning(m) { this.warnings.push(m); } });

/** A scene without DOM, in the plot's look: compiler, resolver, simulation, handles. */
function scene(config) {
    const defs = config.params || {}, objects = config.objects, state = Object.keys(config.state || {});
    const s = { config, warnings: [], params: { g: 9.81 }, pxPerMetre: 60, calls: [] };
    Object.entries(defs).forEach(([k, d]) => { s.params[k] = d.val * (d.unit === 'deg' ? Math.PI / 180 : 1); });
    s._addWarning = (m) => s.warnings.push(m);
    s._num = (v) => (typeof v === 'number' ? v : s.compiler.eval(v));
    s.compiler = new PhysicsCompiler({
        getParams: () => s.params, getPoints: () => (s.resolver ? s.resolver.resolved : {}),
        paramNames: ['g', 't', ...state, ...Object.keys(defs)], pointNames: objects.map(o => o.id).filter(Boolean),
    });
    s.resolver = new Resolver({ objects, types: OBJECT_TYPES, compiler: s.compiler, config, warn: s._addWarning });
    s.compiler.setIds(s.resolver.ids);
    s.kinIds = kinematicIds(config, s.resolver.ids);
    s.look = s.resolver.look = Look.of(s, 'plot');
    if (config.time) s.sim = new Simulation(s, state);
    s.sliders = { paramUIs: defs };
    s.svg = { addEventListener() {}, classList: { add() {}, remove() {} } };
    s._isShown = () => true;
    s.requestDraw = () => {};
    s.setParam = (k, v) => { s.params[k] = v * (defs[k].unit === 'deg' ? Math.PI / 180 : 1); };
    s.clock = { playing: false, play() { s.calls.push('play'); }, pause() { s.calls.push('pause'); }, seek(t) { s.sim.seek(t); } };
    s.grab = new Grab(s);
    s.draw = () => {
        if (s.sim) { s.sim.prepare(VIEW); s.resolver.timeline = s.sim.timeline(); }
        s.grab.prepare(VIEW);
        s.resolver.resolveAll(VIEW);
        return s.grab.now();
    };
    return s;
}
const params = {
    v0: { val: 6, min: 2, max: 10, unit: 'm/s' }, a: { val: 45, min: 10, max: 80, unit: 'deg' }, m: { val: 1, min: 1, max: 5, unit: 'kg' },
};
const shot = () => scene({
    params, time: { max: 0.8 },
    objects: [{ id: 'B', type: 'ball', radius: 0.2, mass: 'm', at: ['v0*cos(a)*t', 'v0*sin(a)*t - g*t^2/2'] }, { type: 'velocity', on: 'B' }],
});

describe('look', () => {
    it('is off unless asked for', () => {
        expect(Look.of(bare({}), undefined)).toBe(null);
        expect(Look.of(bare({ look: 'classic' }), 'plot')).toBe(null);
        expect(Look.of(bare({}), 'plot')).toBeInstanceOf(Look);
        expect(Look.of(bare({ look: { soft: { ball: true } } })).soft.ball).toBe(true);
    });
    it('warns about unknown names and draws as usual', () => {
        ['oil', 'constructor', ['plot']].forEach(look => {
            const s = bare({ look });
            expect(Look.of(s)).toBe(null);
            expect(s.warnings.length).toBe(1);
        });
    });
    it('treats a still scene with nothing to rest on as a diagram', () => {
        expect(new Look({}, bare({ objects: [{ type: 'block' }] })).diagram).toBe(true);
        expect(new Look({}, bare({ objects: [{ type: 'block' }, { type: 'ground' }] })).diagram).toBe(false);
        expect(new Look({}, bare({ time: {}, objects: [{ type: 'block' }] })).diagram).toBe(false);
    });
    it('keeps the scale of a vector while a value changes, within limits', () => {
        const l = new Look({}, bare({}));
        expect(l.scale('force', 1)).toBe(1);
        expect(l.scale('force', 0.8)).toBe(1); // larger forces: longer arrows
        expect(l.scale('force', 0.1)).toBeCloseTo(0.18); // not off the drawing
        expect(l.scale('force', 9)).toBeCloseTo(3);
    });
    it('squashes an elastic ball by how close the ground is, with the same area', () => {
        const s = bare({}), g = { type: 'ground' }, l = new Look({ soft: { ball: true } }, s);
        const ctx = { map: (p) => p, r: { objects: [g], states: new Map([[g, { a: { x: 0, y: 100 } }]]) } };
        const area = (P) => Math.abs(P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p.x * q.y - q.x * p.y; }, 0) / 2);
        expect(l.squashed(ctx, { x: 0, y: 40 }, 40)).toBe(null); // clear of it
        const P = l.squashed(ctx, { x: 0, y: 70 }, 40), R = 40 - 1.5 / 2;
        expect(Math.max(...P.map(p => p.y))).toBeLessThanOrEqual(100);
        expect(area(P) / (Math.PI * R * R)).toBeGreaterThan(0.9);
        expect(area(P) / (Math.PI * R * R)).toBeLessThan(1.1);
    });
});

describe('look: labels', () => {
    it('tells whether a line crosses a box, touching its corner or from inside', () => {
        const b = { x: 10, y: 10, w: 10, h: 10 }, p = (x, y) => ({ x, y });
        expect(crosses(p(0, 15), p(30, 15), b)).toBe(1);
        expect(crosses(p(14, 14), p(16, 16), b)).toBe(1);
        expect(crosses(p(0, 0), p(30, 30), b)).toBe(1);
        expect(crosses(p(0, 15), p(8, 15), b)).toBe(0);
        expect(crosses(p(0, 25), p(25, 0), b)).toBe(1);
        expect(crosses(p(0, 12), p(12, 0), b)).toBe(0);
    });
});

describe('grab', () => {
    it('follows the hand between the steps of a slider, and settles on one', () => {
        const s = scene({ params: { x: { val: 2, min: 0, max: 8, step: 0.5, unit: 'm' } }, time: { max: 1 }, objects: [{ id: 'A', type: 'ball', radius: 0.3, at: ['x + t', 1] }] });
        const h = s.draw()[0];
        expect([h.kind, h.params]).toEqual(['start', ['x']]);
        s.grab.solve({ ...h, target: { x: 3.37, y: 1, z: 0 } });
        expect(s.params.x).toBeCloseTo(3.37, 3);
        s.grab.held = { ...h, svg: s.svg };
        s.grab.moved = true;
        s.grab.up();
        expect(s.params.x).toBe(3.5);
    });
    it('keeps the tip of a velocity within reach when the velocity is zero', () => {
        const s = scene({
            params: { v0: { val: 0, min: 0, max: 5, step: 0.1, unit: 'm/s' } }, time: { max: 1 },
            objects: [{ id: 'B', type: 'ball', radius: 0.2, at: ['v0*t + 1', 1] }, { type: 'velocity', on: 'B' }],
        });
        const h = s.draw().find(q => q.kind === 'velocity');
        expect((h.p.x - h.from.x) * s.pxPerMetre).toBeCloseTo(20, 6);
        s.grab.solve({ ...h, target: { ...h.p, x: h.p.x + 0.5 } });
        expect(s.params.v0).toBeGreaterThan(0.2);
    });
    it('does not jump to another part of the path that is nearer to the hand', () => {
        // Round and round: the hand is across the circle, the body goes half way and no further
        const s = scene({ time: { max: 6 }, objects: [{ id: 'B', type: 'ball', radius: 0.2, at: ['5 + 2*cos(pi*t)', '2.5 + 2*sin(pi*t)'] }] });
        s.draw();
        s.sim.seek(2.1);
        const h = { ...s.draw()[0], dir: 1 };
        s.grab.scrub({ ...h, target: { x: 5 + 2 * Math.cos(Math.PI * 0.4), y: 2.5 + 2 * Math.sin(Math.PI * 0.4), z: 0 } });
        expect(s.sim.t).toBeCloseTo(2.4, 2);
    });
    it('shortens the runs of a slow scene only while it is held', () => {
        const s = shot();
        s.draw();
        s.sim.cost = 20;
        s.grab.solve({ ...s.grab.shown[0], target: s.grab.shown[0].p });
        expect(s.sim.draft).toBe(5);
        const n = s.sim.dt;
        s.sim.draft = 0;
        expect(n).toBeGreaterThan(s.sim.dt);
    });
    it('finds which sliders a velocity moves, and never the mass', () => {
        const s = shot(), hs = s.draw();
        expect(hs.map(h => [h.kind, h.params])).toEqual([['velocity', ['v0', 'a']], ['time', undefined]]);
        expect(s.params.m).toBe(1);
        expect(s.warnings).toEqual([]);
    });
    it('sets speed and angle from the end of the arrow', () => {
        const s = shot(), h = s.draw()[0], k = s.grab.k(h.arrow);
        s.grab.solve({ ...h, target: { x: h.from.x + k * 4, y: h.from.y + k * 3, z: 0 } });
        expect(s.params.v0).toBeCloseTo(5, 2);
        expect(s.params.a).toBeCloseTo(Math.atan2(3, 4), 2);
    });
    it('stops at the ends of the sliders', () => {
        const s = shot(), h = s.draw()[0], k = s.grab.k(h.arrow);
        s.grab.solve({ ...h, target: { x: h.from.x + k * 40, y: h.from.y + k * 40, z: 0 } });
        expect(s.params.v0).toBeCloseTo(10, 6);
    });
    it('moves the time along the path of a body, near the present one', () => {
        const s = shot();
        s.draw();
        s.sim.seek(0.5);
        const h = s.draw().find(x => x.kind === 'time');
        const p = (t) => ({ x: 6 * Math.SQRT1_2 * t, y: 6 * Math.SQRT1_2 * t - 9.81 * t * t / 2, z: 0 });
        s.grab.scrub({ ...h, dir: 1, target: p(0.3) });
        expect(s.sim.t).toBeCloseTo(0.3, 1);
        s.grab.scrub({ ...h, dir: -1, target: { x: -5, y: 0, z: 0 } });
        expect(s.sim.t).toBeLessThan(0.05);
    });
    it('goes up and then down when the path passes twice by the same places', () => {
        const s = scene({ time: { max: 2 }, objects: [{ id: 'B', type: 'ball', radius: 0.2, at: [0, '10*t - g*t^2/2'] }] });
        s.draw();
        s.sim.seek(0.6);
        const h = { ...s.draw()[0], dir: 1 }, y = (t) => 10 * t - 9.81 * t * t / 2;
        for (let t = 0.65; t < 1.6; t += 0.05) s.grab.scrub(Object.assign(h, { target: { x: 0, y: y(t), z: 0 } }));
        expect(s.sim.t).toBeGreaterThan(1.4);
    });
    it('lifts a slope by its top, whatever else depends on its angle', () => {
        const s = scene({
            params: { al: { val: 20, min: 5, max: 60, unit: 'deg' } }, time: { max: 1 },
            objects: [{ id: 's', type: 'slope', at: [1, 0], angle: 'al', length: 5 }, { id: 'A', type: 'block', on: 's', pos: 0.5, size: [0.5, 0.4] }],
        });
        const hs = s.draw();
        expect(hs.map(h => h.key)).toEqual(['apex s']);
        s.grab.solve({ ...hs[0], target: { x: 1 + 6 * Math.cos(0.7), y: 6 * Math.sin(0.7), z: 0 } });
        expect(s.params.al).toBeCloseTo(0.7, 3);
    });
    it('swings a pendulum without stretching it, and waits for play', () => {
        const s = scene({
            params: { th: { val: 30, min: -80, max: 80, unit: 'deg' }, L: { val: 2, min: 1, max: 3, unit: 'm' } },
            state: { q: 'th', w: 0 }, ode: { q: 'w', w: '-g/L*sin(q)' }, time: { max: 2 },
            objects: [{ id: 'p', type: 'pendulum', pivot: [5, 4], length: 'L', theta: 'q' }],
        });
        const h = s.draw()[0];
        expect([h.kind, h.params]).toEqual(['start', ['th']]);
        s.grab.held = h;
        s.grab.moved = true;
        s.grab.solve({ ...h, target: { x: 5 - 3, y: 4 - 3, z: 0 } });
        expect(s.params.th).toBeCloseTo(-Math.PI / 4, 3);
        expect(s.params.L).toBe(2);
        s.grab.up();
        expect(s.params.th).toBeCloseTo(-Math.PI / 4, 3);
        expect(s.calls).toEqual([]); // nothing starts by itself
        s.sim.seek(0.5);
        expect(s.draw()[0].kind).toBe('time');
    });
    it('measures the start in a short run and leaves the real one as it was', () => {
        const s = shot();
        s.draw();
        const { run, tEnd } = s.sim, a = s.sim.startOf('B', VIEW, true);
        expect(a.v.x).toBeCloseTo(6 * Math.SQRT1_2, 6);
        expect(a.v.y).toBeCloseTo(6 * Math.SQRT1_2, 6);
        expect([s.sim.run, s.sim.tEnd]).toEqual([run, tEnd]);
    });
});

describe('centre of mass', () => {
    const ground = { id: 'g', type: 'ground' }, A = { id: 'A', type: 'block', on: 'g', pos: 3, size: [1.5, 1] };
    /** Radii of the points that the look draws for an object. */
    const points = (config, id = 'A') => {
        const s = scene(config), of = (o) => o.id === id || o.type === id;
        s.draw();
        s.look.begin();
        s.look.name = () => {};
        const ctx = { r: s.resolver, pxPerMetre: 60, map: (p) => ({ x: p.x * 60, y: -p.y * 60 }), color: (c) => c, ink: '#000', svg: () => ({}), obstacle() {}, obstaclePath() {} };
        const obj = s.config.objects.find(of), drawn = s.look.render(obj, s.resolver.stateOf(obj), ctx, {});
        return drawn ? s.look.points.map(p => p.r) : null;
    };
    const down = { type: 'force', on: 'A', dir: 'down', mag: 2 };
    it('is a point on a body that has an arrow, also while the arrow has no length', () => {
        expect(points({ objects: [ground, A] })).toEqual([]);
        expect(points({ objects: [ground, A, down] })).toHaveLength(1);
        expect(points({ objects: [ground, A, { ...down, mag: 0 }] })).toHaveLength(1);
    });
    it('is all there is of a very small ball', () => {
        expect(points({ objects: [ground, { id: 'A', type: 'ball', radius: 0.05, at: [3, 2] }] })).toEqual([4.5]);
    });
    it('of a system keeps its own symbol; of one body it is a point', () => {
        const two = [ground, { id: 'A', type: 'ball', radius: 0.3, at: [2, 2] }, { id: 'B', type: 'ball', radius: 0.3, at: [5, 2] }];
        expect(points({ objects: [...two, { type: 'com', of: ['A', 'B'] }] }, 'com')).toBe(null);
        expect(points({ objects: [...two, { type: 'com', of: 'A' }] }, 'com')).toEqual([4.5]);
    });
    it('keeps the vector that starts from it in place: the others make room', () => {
        const seg = (key, y0, y1, keep) => ({ key, a: { x: 0, y: y0 }, b: { x: 0, y: y1 }, keep });
        const off = collinearOffsets([seg('N', -1, 2), seg('P', 0, -3, true), seg('M', 0.5, -2)], 50);
        expect(off.get('P')).toBe(0);
        expect([off.get('N'), off.get('M')].map(Math.abs)).toEqual([7, 7]);
        // Two bodies on one line: each weight starts from its own body
        const two = collinearOffsets([seg('N', -1, 4), seg('P', 0, -3, true), seg('Q', 2, 1, true)], 50);
        expect([two.get('P'), two.get('Q'), Math.abs(two.get('N'))]).toEqual([0, 0, 7]);
    });
});

describe('names of arrows', () => {
    const ctx = { map: (p) => ({ x: p.x * 60, y: -p.y * 60 }), pxPerMetre: 60 };
    const places = (from, to) => {
        const s = scene({ objects: [{ id: 'A', type: 'block', at: [0, 0], size: [1, 1] }, { type: 'velocity', on: 'A', vec: [1, 0] }] });
        s.draw();
        return s.look.beside({ from, to }, 10, 10, 1, ctx);
    };
    it('are ahead of the tip, and turn with the arrow', () => {
        const [a] = places({ x: 0, y: 0 }, { x: 80, y: 0 }), [b] = places({ x: 0, y: 0 }, { x: 0, y: 80 });
        expect([a.x, a.y]).toEqual([90, 0]);
        expect([b.x, b.y].map(Math.round)).toEqual([0, 90]);
    });
    it('are outside the body when the arrow ends inside it', () => {
        expect(places({ x: 0, y: 0 }, { x: 8, y: 0 })[0].x).toBe(40);
    });
    it('are never on the side opposite to the arrow', () => {
        places({ x: 0, y: 0 }, { x: 0, y: 80 }).filter(c => c.x === 0).forEach(c => expect(c.y).toBeGreaterThan(0));
    });
});

describe('strobes', () => {
    /** The marks a trace leaves at the end of a uniform motion of 8 m in 4 s. */
    const marks = (radius, v = 2) => {
        const s = scene({ time: { max: 4 }, objects: [{ id: 'B', type: 'ball', radius, at: [`${v}*t`, 1] }, { type: 'trace', of: 'B' }] }), out = [];
        s.sim.seek ? s.sim.prepare(VIEW) : 0;
        s.sim.t = 4;
        s.draw();
        const r = s.resolver, o = r.objects[1];
        s.look.render(o, r.states.get(o), { r, pxPerMetre: 60, map: (p) => ({ x: p.x * 60, y: -p.y * 60 }), color: String, svg: (n, a) => out.push(a) }, {});
        return out;
    };
    it('show a small body again, and a dot for a big one', () => {
        expect(new Set(marks(0.15).map(m => m.r))).toEqual(new Set(['8.50']));
        expect(new Set(marks(0.5).map(m => m.r))).toEqual(new Set([2]));
    });
    it('are at equal times, and stand apart', () => {
        const x = marks(0.5).map(m => Number(m.cx)), d = x.slice(1).map((q, i) => q - x[i]);
        expect(Math.min(...d)).toBeGreaterThan(12);
        expect(Math.max(...d) - Math.min(...d)).toBeLessThan(0.1);
    });
});
