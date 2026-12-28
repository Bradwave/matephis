import { describe, it, expect } from 'vitest';
import { scene, solved } from './helpers/physics-scene.js';
import { energyValues } from '../assets/js/matephis-physics-src/objects/energy.js';
import { unitFor, scientific, showNumber, unitWarnings } from '../assets/js/matephis-physics-src/core/units.js';
import { expandScene, PRESETS } from '../assets/js/matephis-physics-src/core/presets.js';

const g = 9.81;
const ground = { id: 'gr', type: 'ground', from: [-10, 0], to: [90, 0] };
const barsOf = (s, id = 'E') => Object.fromEntries(energyValues(s.resolver.objectById(id), s.resolver).bars.map(b => [b.key, b.value]));

describe('Momento di una forza', () => {
    const lever = {
        objects: [
            { id: 'b', type: 'rod', from: [0, 0], to: [4, 0], pivot: 'start', mass: 5, forces: 'auto', exclude: ['R'] },
            { id: 'F', type: 'force', on: 'b', at: 'b.end', mag: 20, dir: 150 },
            { id: 'M', type: 'moment', of: 'F', about: 'b.pivot' },
            { id: 'MP', type: 'moment', of: 'b.P' },
            { id: 'Mt', type: 'moment', on: 'b' },
            { id: 'br', type: 'lever-arm', of: 'F' },
        ],
    };

    it('M = F b, positivo in senso antiorario; il polo predefinito è il perno', () => {
        const s = scene(lever);
        expect(s.num('M.z')).toBeCloseTo(20 * 4 * 0.5, 9);
        expect(s.num('MP.z')).toBeCloseTo(-5 * g * 2, 9);
        expect(s.num('Mt.z')).toBeCloseTo(40 - 10 * g, 9);
        expect(s.num('MP.mag')).toBeCloseTo(10 * g, 9);
        expect(s.num('br.mag')).toBeCloseTo(2, 9);
        expect(s.warnings).toEqual([]);
    });

    it('avvisa se la forza non esiste', () => {
        expect(scene({ objects: [{ type: 'moment', of: 'X' }] }).warnings.join()).toMatch(/id of a force/);
    });
});

describe('Lavoro, potenza, energia di rotazione', () => {
    const crate = (extra = {}, energy = { bars: ['K', 'W', 'Q'] }) => solved([
        ground, { id: 'A', type: 'block', on: 'gr', pos: 0.2, mass: 10, mu: 0.2, forces: 'auto', add: [{ id: 'F', mag: 50, dir: 0 }], ...extra },
        { id: 'E', type: 'energy', of: 'A', ...energy },
    ], { max: 2, readouts: ['A.F.work', 'A.f.work', 'A.F.power'] });

    it('lavoro delle forze e teorema delle forze vive', () => {
        const s = crate().at(2);
        const a = 5 - 0.2 * g, d = a * 2;
        expect(s.num('A.F.work')).toBeCloseTo(50 * d, 2);
        expect(s.num('A.f.work')).toBeCloseTo(-0.2 * 10 * g * d, 2);
        expect(s.num('A.F.power')).toBeCloseTo(50 * a * 2, 2);
        const b = barsOf(s);
        expect(b.K).toBeCloseTo(50 * d - 0.2 * 10 * g * d, 1);
        expect(b.Q).toBeCloseTo(0.2 * 10 * g * d, 1);
        expect(b.W).toBeCloseTo(50 * d, 1);
    });

    it('senza la barra W avvisa che una forza fa lavoro', () => {
        expect(crate({}, { bars: ['K', 'Q'] }).warnings.join()).toMatch(/does work/);
    });

    it('sfera che rotola: K e Kr nel rapporto 5 a 2, E costante', () => {
        const s = solved([
            { id: 's', type: 'slope', at: [0, 0], angle: 30, length: 10 },
            { id: 'A', type: 'ball', radius: 0.3, on: 's', pos: 0.9, mass: 2, mu: 0.5, forces: 'auto' },
            { id: 'E', type: 'energy', of: 'A', bars: ['K', 'Kr', 'Ug'] }, { id: 'E2', type: 'energy', of: 'A', bars: ['K', 'Ug', 'Q'] },
        ], { max: 1, readouts: ['A.f.work'] }).at(0.9);
        const b = barsOf(s);
        expect(b.K / b.Kr).toBeCloseTo(2.5, 3);
        expect(b.K + b.Kr + b.Ug).toBeCloseTo(s.sim.energy.get(s.resolver.objectById('E')).E0, 2);
        expect(barsOf(s, 'E2').Q).toBeCloseTo(0, 2);
        // The point of contact does not slide: static friction does no work
        expect(s.num('A.f.work')).toBeCloseTo(0, 3);
    });

    it('energy-chart: bilancio dato a mano e dal moto', () => {
        const s = scene({ objects: [{ id: 'D', type: 'energy-chart', initial: { Ug: 50 }, work: -5, final: { K: 40 } }] });
        expect(s.resolver.state('D').final.Uint).toBeCloseTo(5, 9);
        expect(scene({ objects: [{ type: 'energy-chart', initial: { Ug: 50 }, final: { K: 40, Uint: 0 } }] }).warnings.join()).toMatch(/do not balance/);
        const m = solved([
            ground, { id: 'A', type: 'block', on: 'gr', pos: 0.2, mass: 10, mu: 0.2, forces: 'auto', v0: 4 },
            { id: 'D', type: 'energy-chart', of: 'A', from: 0, to: 1 },
        ], { max: 3 }).at(2);
        const st = m.resolver.state('D'), v = 4 - 0.2 * g;
        expect(st.initial.K).toBeCloseTo(80, 3);
        expect(st.final.K).toBeCloseTo(5 * v * v, 2);
        expect(st.final.Uint).toBeCloseTo(80 - 5 * v * v, 2);
    });
});

describe('Orbite', () => {
    const G = 6.674e-11, M = 5.972e24, R = 6.371e6;
    const orbit = (v0, max, extra = []) => solved([
        { id: 'S', type: 'ball', at: [0, 0], radius: R, mass: M },
        { id: 'T', type: 'particle', at: [2 * R, 0], mass: 500, forces: 'auto', v0: [0, v0] }, ...extra,
    ], { max, gravity: 'universal' });

    it('orbita circolare: chiude in T = 2π√(r³/GM), con N di passi limitato', () => {
        const r = 2 * R, v = Math.sqrt(G * M / r), T = 2 * Math.PI * r / v;
        const s = orbit(v, T, [{ type: 'trace', of: 'T' }]).at(T);
        expect(s.num('T.x') / r).toBeCloseTo(1, 5);
        expect(s.num('T.speed') / v).toBeCloseTo(1, 5);
        expect(s.num('T.acc') / (v * v / r)).toBeCloseTo(1, 4);
        expect(s.num('T.Fg.mag') / (500 * v * v / r)).toBeCloseTo(1, 6);
        expect(s.sim.run.times.length).toBeLessThan(26000);
        expect(s.sim.tracks.get('T').length).toBeLessThan(3100);
    });

    it('orbita ellittica: aree uguali in tempi uguali, energia e momento angolare costanti', () => {
        const v = 1.2 * Math.sqrt(G * M / (2 * R)), a = 1 / (2 / (2 * R) - v * v / (G * M)), T = 2 * Math.PI * Math.sqrt(a ** 3 / (G * M));
        const s = orbit(v, T, [
            { id: 'ar', type: 'areas', of: 'T', about: 'S', intervals: [[0, T / 20], [T / 2, T / 2 + T / 20]] },
            { id: 'L', type: 'moment', quantity: 'L', on: 'T', about: 'S' },
            { id: 'E', type: 'energy', of: 'T', bars: ['K', 'Ug'] },
        ]);
        const [A1, A2] = s.sim.areas.get(s.resolver.objectById('ar')).map(x => x.area);
        expect(A2 / A1).toBeCloseTo(1, 3);
        expect(A1 / (v * 2 * R / 2 * T / 20)).toBeCloseTo(1, 2);
        const at = (t) => { s.at(t); const b = barsOf(s); return { L: s.num('L.z'), E: b.K + b.Ug }; };
        const p = at(0), q = at(T * 0.4);
        expect(q.L / p.L).toBeCloseTo(1, 5);
        expect(q.E / p.E).toBeCloseTo(1, 5);
        expect(p.E / (-G * M * 500 / (2 * a))).toBeCloseTo(1, 5);
    });

    it('cannone di Newton: troppo lento ricade, e la corsa finisce al suolo', () => {
        const s = orbit(0.5 * Math.sqrt(G * M / (2 * R)), 20000);
        expect(s.sim.tEnd).toBeLessThan(20000);
        s.at(s.sim.tEnd);
        expect(Math.hypot(s.num('T.x'), s.num('T.y')) / R).toBeCloseTo(1, 3);
    });

    it('due corpi si attraggono a vicenda: il centro di massa resta fermo', () => {
        const s = solved([
            { id: 'A', type: 'particle', at: [-1, 0], mass: 3, forces: 'auto', v0: [0, -0.3] },
            { id: 'B', type: 'particle', at: [3, 0], mass: 1, forces: 'auto', v0: [0, 0.9] },
        ], { max: 20, gravity: 'universal', G: 1 }, { G: 1 }).at(13);
        expect(3 * s.num('A.x') + s.num('B.x')).toBeCloseTo(0, 6);
        expect(s.num('A.Fg.mag')).toBeCloseTo(s.num('B.Fg.mag'), 9);
    });
});

describe('Unità e numeri', () => {
    it('unità scelte, potenze di dieci', () => {
        expect(unitFor({ units: { velocity: 'km/s' } }, 'velocity')).toEqual({ label: 'km/s', value: 1000 });
        expect(unitFor({}, 'force')).toEqual({ label: 'N', value: 1 });
        expect(scientific(5.972e24)).toBe('5.97·10²⁴');
        expect(scientific(9.999e6, 1)).toBe('1.0·10⁷');
        expect(showNumber(1234.56, 1)).toBe('1234.6');
        expect(unitWarnings({ time: 'secoli' })[0]).toMatch(/not known/);
        expect(unitWarnings({ tempo: 's' })[0]).toMatch(/not one of/);
    });
});

describe('Aste in moto e atterraggi', () => {
    it('asta che cade: reazione della cerniera durante il moto, e fine corsa al suolo', () => {
        const s = solved([{ id: 't', type: 'ground', from: [-5, -0.5], to: [5, -0.5] }, { id: 'b', type: 'rod', from: [0, 0], to: [2, 0], pivot: 'start', mass: 3, forces: 'auto' }], { max: 3 });
        s.at(0.2);
        // R = m a_com − P, with a_com from ω² = 3 g sinθ / L and α = 3 g cosθ / 2L
        const th = Math.atan2(-s.resolver.state('b').com.y, s.resolver.state('b').com.x);
        const w2 = 3 * g * Math.sin(th) / 2, al = 3 * g * Math.cos(th) / 4;
        expect(s.num('b.omega') ** 2).toBeCloseTo(w2, 2);
        expect(s.num('b.R.x')).toBeCloseTo(3 * (-w2 * Math.cos(th) - al * Math.sin(th)), 2);
        expect(s.num('b.R.y')).toBeCloseTo(3 * (w2 * Math.sin(th) - al * Math.cos(th) + g), 2);
        s.at(s.sim.tEnd);
        expect(s.sim.tEnd).toBeLessThan(1);
        expect(s.resolver.state('b').b.y).toBeCloseTo(-0.5, 2);
    });

    it('cupola: chi si stacca dalla pista si ferma sul suolo', () => {
        const s = solved([ground, { id: 'D', type: 'path', arc: { center: [0, 0], radius: 4, from: 180, to: 0 } },
            { id: 'A', type: 'ball', radius: 0.2, on: 'D', pos: 0.5, mass: 1, friction: 'none', forces: 'auto', v0: 0.4 }], { max: 6 });
        s.at(s.sim.tEnd);
        expect(s.num('A.y')).toBeCloseTo(0.2, 1);
        expect(s.num('A.y')).toBeGreaterThan(0.18);
    });
});

describe('Preset di rotazione e orbite', () => {
    const all = ['loop', 'rolling', 'orbit'];
    it.each(all)('%s si costruisce e si muove senza avvisi', (name) => {
        expect(PRESETS[name]).toBeDefined();
        const cfg = expandScene({ preset: name });
        const params = Object.fromEntries(Object.entries(cfg.params).map(([k, p]) => [k, p.unit === 'deg' ? p.val * Math.PI / 180 : p.val]));
        const [xMin, xMax] = cfg.xlim, [yMin, yMax] = cfg.ylim;
        const s = scene(cfg, params, { xMin, xMax, yMin, yMax });
        s.at(s.sim.tEnd / 2);
        expect(s.warnings).toEqual([]);
        expect(s.sim.tEnd).toBeGreaterThan(1);
    });
});

describe('Avvisi', () => {
    const banked = (friction) => scene({ readouts: ['A.f.mag'], objects: [{ id: 's', type: 'slope', at: [0, 0], angle: 20, length: 7 }, { id: 'A', type: 'block', on: 's', mass: 1000, friction, forces: 'auto', acc: [-6, 0], override: { f: { showValue: true } } }] });

    it('attrito statico richiesto dal moto: non serve mu; dinamico sì', () => {
        expect(banked('static').warnings).toEqual([]);
        expect(banked('static').num('A.f.mag')).toBeCloseTo(1000 * Math.abs(6 * Math.cos(Math.PI / 9) - g * Math.sin(Math.PI / 9)), 6);
        expect(banked('kinetic').warnings.join()).toMatch(/"mu" is not given/);
    });
});
