import { describe, it, expect } from 'vitest';
import { scene, solved } from './helpers/physics-scene.js';

const g = 9.81;
const rad = (d) => d * Math.PI / 180;
const ground = { id: 'gr', type: 'ground', from: [-10, 0], to: [40, 0] };
const block = (id, at, extra) => ({ id, type: 'block', on: 'gr', pos: at + 10, posUnit: 'm', size: [1, 1], forces: 'auto', friction: 'none', ...extra });

describe('Equilibrio: funi, cerniere, appoggi', () => {
    it('lampada appesa a due funi a 30° e 45°', () => {
        const s = scene({
            objects: [
                { id: 'A', type: 'ball', at: [0, 0], radius: 0.2, mass: 10, forces: 'auto' },
                { type: 'rope', from: 'A', to: [`-2*sqrt(3)`, 2] }, { type: 'rope', from: 'A', to: [2, 2] },
            ],
        });
        const T2 = 10 * g * Math.cos(rad(30)) / Math.sin(rad(75)), T1 = 10 * g * Math.cos(rad(45)) / Math.sin(rad(75));
        expect(s.num('A.T1.mag')).toBeCloseTo(T1, 6);
        expect(s.num('A.T2.mag')).toBeCloseTo(T2, 6);
        expect(s.warnings).toEqual([]);
    });

    it('trave incernierata al muro e tenuta da un cavo: tensione e reazione della cerniera', () => {
        // 4 m, 20 kg beam, cable from its end at 45°, 10 kg hanging from the end
        const s = scene({
            objects: [
                { id: 'b', type: 'rod', from: [0, 0], to: [4, 0], pivot: 'start', mass: 20, forces: 'auto' },
                { type: 'rope', from: 'b.end', to: [0, 4] },
                { id: 'C', type: 'block', at: [4, -2], mass: 10, forces: 'auto' }, { type: 'rope', from: 'C.top', to: 'b.end' },
            ],
        });
        const T = (20 * g * 2 + 10 * g * 4) / (4 * Math.SQRT1_2);
        expect(s.num('b.T1.mag')).toBeCloseTo(T, 6);
        expect(s.num('b.T2.mag')).toBeCloseTo(10 * g, 6);
        expect(s.num('b.R.x')).toBeCloseTo(T * Math.SQRT1_2, 6);
        expect(s.num('b.R.y')).toBeCloseTo(30 * g - T * Math.SQRT1_2, 6);
    });

    it('asse su due appoggi con una persona sopra', () => {
        const s = scene({
            objects: [
                { id: 'b', type: 'rod', from: [0, 1], to: [4, 1], supports: [0, 1], mass: 20, forces: 'auto' },
                { id: 'M', type: 'block', on: 'b', pos: 0.25, size: [0.5, 1], mass: 60, forces: 'auto' },
            ],
        });
        expect(s.num('b.N1.mag')).toBeCloseTo((20 * 0.5 + 60 * 0.75) * g, 6);
        expect(s.num('b.N2.mag')).toBeCloseTo((20 * 0.5 + 60 * 0.25) * g, 6);
        expect(s.num('b.N_M.y')).toBeCloseTo(-60 * g, 6);
    });

    it('scala appoggiata a un muro liscio, con attrito a terra', () => {
        const a = rad(60), L = 5;
        const s = scene({
            objects: [{
                id: 'L', type: 'rod', from: [0, 0], to: [L * Math.cos(a), L * Math.sin(a)], mass: 12, forces: 'auto',
                supports: [{ at: 0, dir: 'up', friction: true }, { at: 1, dir: 'left' }],
            }],
        });
        expect(s.num('L.N1.mag')).toBeCloseTo(12 * g, 6);
        expect(s.num('L.N2.mag')).toBeCloseTo(12 * g / (2 * Math.tan(a)), 6);
        expect(s.num('L.f1.x')).toBeCloseTo(12 * g / (2 * Math.tan(a)), 6);
    });

    it('altalena: chi sta più vicino al perno pesa di più', () => {
        const at = (mB) => scene({
            objects: [
                { id: 'b', type: 'rod', from: [0, 1], to: [4, 1], pivot: 'center', mass: 10, forces: 'auto' },
                { id: 'A', type: 'ball', on: 'b', pos: 0, radius: 0.2, mass: 30, forces: 'auto' },
                { id: 'B', type: 'ball', on: 'b', pos: 0.75, radius: 0.2, mass: mB, forces: 'auto' },
            ], readouts: ['b.R.mag'],
        });
        const s = at(60);
        expect(s.num('b.R.y')).toBeCloseTo(100 * g, 6);
        expect(s.warnings).toEqual([]);
        expect(at(50).warnings.join()).toMatch(/not in equilibrium/);
    });

    it('blocco fermo su un piano tenuto da una fune parallela', () => {
        const s = scene({
            objects: [
                { id: 's', type: 'slope', at: [0, 0], angle: 30, length: 6 },
                { id: 'A', type: 'block', on: 's', pos: 0.4, mass: 4, forces: 'auto', friction: 'none' },
                { type: 'rope', from: 'A.right', to: { from: 'A.right', offset: ['cos(30°)', 'sin(30°)'] } },
            ],
        });
        expect(s.num('A.T.mag')).toBeCloseTo(4 * g / 2, 6);
    });

    it('due masse diverse su una carrucola non sono in equilibrio: avvisa se il valore si vede', () => {
        const at = (extra) => scene({
            objects: [
                { id: 'p', type: 'pulley', at: [0, 4], radius: 0.5 },
                { id: 'A', type: 'block', at: [-0.5, 0], mass: 2, forces: 'auto', ...extra },
                { id: 'B', type: 'block', at: [0.5, 0], mass: 4, forces: 'auto' },
                { type: 'rope', from: 'A.top', to: 'B.top', over: ['p'] },
            ],
        });
        expect(at({}).warnings).toEqual([]);
        expect(at({ override: { T: { showValue: true } } }).warnings.join()).toMatch(/not in equilibrium/);
        expect(at({}).num('A.T.mag')).toBeCloseTo(3 * g, 6);
    });

    it('carrucola mobile: metà del peso', () => {
        const s = scene({
            objects: [
                { id: 'M', type: 'block', at: [0, 0], size: [1, 1], mass: 10, forces: 'auto' },
                { id: 'pm', type: 'pulley', at: { from: 'M.top', offset: [0, 1] }, radius: 0.5 },
                { id: 'pf', type: 'pulley', at: [1, 5], radius: 0.5 },
                { id: 'C', type: 'block', at: [1.5, 1], mass: 5, forces: 'auto' },
                { type: 'rope', from: [-0.5, 5], to: 'C.top', over: ['pm:ccw', 'pf:cw'] },
            ],
        });
        expect(s.num('C.T.mag')).toBeCloseTo(5 * g, 6);
        expect(s.resolver.equilibrium().balanced('M')).toBe(true);
    });
});

describe('Forze e accelerazione', () => {
    it('ascensore che accelera verso l\'alto, dal moto o da "acc"', () => {
        const objects = (y, extra) => [
            { id: 't', type: 'table', at: [0, y], width: 3, height: 0.3 },
            { id: 'A', type: 'block', on: 't', mass: 70, forces: 'auto', ...extra },
        ];
        expect(scene({ time: { max: 2 }, objects: objects('t^2', {}) }).at(1).num('A.N.mag')).toBeCloseTo(70 * (g + 2), 2);
        expect(scene({ objects: objects(0, { acc: [0, 2] }) }).num('A.N.mag')).toBeCloseTo(70 * (g + 2), 9);
        expect(scene({ objects: objects(0, { acc: [0, -g] }) }).num('A.N.mag')).toBeCloseTo(0, 9);
    });

    it('cassa ferma sul camion che frena: l\'attrito statico è m a, fino a μN', () => {
        const objects = (a) => [
            { ...ground, mu: 0.4 },
            { id: 'A', type: 'block', on: 'gr', mass: 50, forces: 'auto', friction: 'static', acc: [a, 0] },
        ];
        const s = scene({ objects: objects(-3) });
        expect(s.num('A.f.x')).toBeCloseTo(-150, 9);
        expect(s.warnings).toEqual([]);
        expect(scene({ objects: objects(-5) }).warnings.join()).toMatch(/needs more friction than μN/);
    });

    it('curva sopraelevata senza attrito: N = m g / cos θ', () => {
        const th = rad(20);
        const s = scene({
            objects: [
                { id: 's', type: 'slope', at: [0, 0], angle: 20, length: 6 },
                { id: 'A', type: 'block', on: 's', mass: 1000, friction: 'none', forces: 'auto', acc: [-g * Math.tan(th), 0] },
            ],
        });
        expect(s.num('A.N.mag')).toBeCloseTo(1000 * g / Math.cos(th), 6);
    });

    it('sasso fatto girare con una fune, visto dall\'alto: T = m v²/r', () => {
        const s = scene({
            plane: 'horizontal', time: { max: 3 },
            objects: [
                { id: 'A', type: 'particle', at: ['2*cos(3*t)', '2*sin(3*t)'], mass: 0.5, forces: 'auto' },
                { type: 'rope', from: 'A', to: [0, 0] },
            ],
        }).at(1);
        expect(s.num('A.T.mag')).toBeCloseTo(0.5 * 9 * 2, 3);
    });

    it('la forza normale non impazzisce accanto a un rimbalzo', () => {
        const s = scene({
            time: { max: 2 }, state: { y: 2, v: 0 }, ode: { y: 'v', v: '-g' }, events: [{ when: 'y < 0', set: { v: '-0.8*v' } }],
            objects: [{ id: 'A', type: 'particle', at: [0, 'y'] }], readouts: ['A.acc'],
        });
        const tb = s.sim.run.events[0].t;
        [tb - 5e-4, tb, tb + 5e-4].forEach(t => {
            expect(s.at(t).num('A.ay')).toBeCloseTo(-g, 2);
        });
        expect(s.at(tb - 1e-4).num('A.vy')).toBeCloseTo(-Math.sqrt(4 * g), 2);
        expect(s.at(tb + 1e-4).num('A.vy')).toBeCloseTo(0.8 * Math.sqrt(4 * g), 2);
    });
});

describe('Seconda legge risolta: contatti e sistemi', () => {
    it('blocchi affiancati spinti: stessa accelerazione, forza di contatto', () => {
        const s = solved([ground, block('A', 1, { mass: 1, add: [{ id: 'F', mag: 12, dir: 0 }] }), block('B', 2, { mass: 2 })]).at(0.5);
        expect(s.num('A.ax')).toBeCloseTo(4, 4);
        expect(s.num('B.ax')).toBeCloseTo(4, 4);
        expect(s.num('A.F_B.x')).toBeCloseTo(-8, 6);
        expect(s.num('B.F_A.x')).toBeCloseTo(8, 6);
    });

    it('un blocco raggiunge l\'altro e poi si muovono insieme', () => {
        const s = solved([ground, block('A', 0, { mass: 1, v0: 3 }), block('B', 4, { mass: 2 })], { max: 3 });
        expect(s.at(0.5).num('B.vx')).toBeCloseTo(0, 6);
        expect(s.at(2).num('A.vx')).toBeCloseTo(1, 2);
        expect(s.num('B.vx')).toBeCloseTo(1, 2);
        expect(s.num('B.x - A.x')).toBeCloseTo(1, 1);
    });

    it('blocchi impilati: insieme se l\'attrito basta, altrimenti quello sopra scivola', () => {
        const at = (F, mu) => solved([
            ground, block('A', 1, { size: [3, 1], mass: 3, add: [{ id: 'F', mag: F, dir: 0 }] }),
            { id: 'B', type: 'block', on: 'A', size: [0.5, 0.5], mass: 1, mu, forces: 'auto' },
        ], { max: 0.4 }).at(0.2);
        const together = at(12, 0.5);
        expect(together.num('A.ax')).toBeCloseTo(3, 4);
        expect(together.num('B.ax')).toBeCloseTo(3, 4);
        expect(together.num('B.f.x')).toBeCloseTo(3, 4);
        expect(together.num('A.f_B.x')).toBeCloseTo(-3, 4);
        const slips = at(40, 0.2);
        expect(slips.num('B.ax')).toBeCloseTo(0.2 * g, 3);
        expect(slips.num('A.ax')).toBeCloseTo((40 - 0.2 * g) / 3, 3);
    });

    it('blocco premuto contro il muro: scende se μ non basta', () => {
        const at = (mu) => solved([
            { id: 'w', type: 'wall', at: [0, 0], height: 8, side: 'right' },
            { id: 'A', type: 'block', on: 'w', pos: 0.8, mass: 2, mu, size: [1, 1], forces: 'auto', add: [{ id: 'F', mag: 50, dir: 'right' }] },
        ], { max: 0.5 }).at(0.3);
        expect(at(0.5).num('A.ay')).toBeCloseTo(0, 6);
        expect(at(0.5).num('A.f.mag')).toBeCloseTo(2 * g, 6);
        expect(at(0.5).num('A.N.mag')).toBeCloseTo(50, 6);
        expect(at(0.2).num('A.ay')).toBeCloseTo(-(2 * g - 10) / 2, 3);
    });

    it('massa appesa a una molla: oscilla con T = 2π√(m/k)', () => {
        const s = solved([
            { id: 'A', type: 'block', at: [0, -1], size: [0.4, 0.4], mass: 1, forces: 'auto' },
            { type: 'spring', from: [0, 1], to: 'A.top', k: 40, rest: 1.8 },
        ], { max: 3 });
        const T = 2 * Math.PI / Math.sqrt(40);
        expect(s.at(T / 2).num('A.y')).toBeCloseTo(-1 - 2 * g / 40, 4);
        expect(s.at(T).num('A.y')).toBeCloseTo(-1, 4);
    });

    it('corpo libero: proiettile con v0, e si ferma a terra', () => {
        const s = solved([ground, { id: 'A', type: 'ball', radius: 0.2, at: [0, 1.2], mass: 1, forces: 'auto', v0: [6, 4] }], { max: 5 });
        const tf = (4 + Math.sqrt(16 + 2 * g)) / g;
        expect(s.sim.tEnd).toBeCloseTo(tf, 3);
        expect(s.at(0.5).num('A.x')).toBeCloseTo(3, 6);
        expect(s.num('A.y')).toBeCloseTo(1.2 + 2 - g / 8, 6);
    });

    it('caduta con resistenza dell\'aria: velocità limite', () => {
        const at = (air) => solved([{ id: 'A', type: 'particle', at: [0, 1000], mass: 80, forces: 'auto', air }], { max: 60 }).at(60);
        expect(at({ k: 0.25 }).num('A.speed')).toBeCloseTo(Math.sqrt(80 * g / 0.25), 2);
        expect(at({ b: 16 }).num('A.speed')).toBeCloseTo(80 * g / 16, 1);
        expect(at({ k: 0.25 }).num('A.Fa.mag')).toBeCloseTo(80 * g, 1);
    });

    it('macchina di Atwood con carrucola pesante: T diverse ai due lati', () => {
        const at = (mass) => solved([
            { id: 'p', type: 'pulley', at: [0, 6], radius: 0.5, ...(mass ? { mass } : {}) },
            { id: 'A', type: 'block', at: [-0.5, 0], size: [0.6, 0.6], mass: 3, forces: 'auto' },
            { id: 'B', type: 'block', at: [0.5, 0], size: [0.6, 0.6], mass: 2, forces: 'auto' },
            { type: 'rope', from: 'A.top', to: 'B.top', over: ['p'] },
        ], { max: 0.8 }).at(0.4);
        expect(at(0).num('B.ay')).toBeCloseTo(g / 5, 4);
        const s = at(2), a = g / (5 + 1);
        expect(s.num('B.ay')).toBeCloseTo(a, 4);
        expect(s.num('A.T.mag')).toBeCloseTo(3 * (g - a), 4);
        expect(s.num('B.T.mag')).toBeCloseTo(2 * (g + a), 4);
        // A (on the left) goes down: the pulley turns counter-clockwise by s/R
        expect(s.resolver.state('p').turn).toBeCloseTo(a * 0.16 / 2 / 0.5, 5);
    });

    it('carrucola mobile risolta: il carico va alla metà', () => {
        const s = solved([
            { id: 'M', type: 'block', at: [0, 0], size: [1, 1], mass: 6, forces: 'auto' },
            { id: 'pm', type: 'pulley', at: { from: 'M.top', offset: [0, 1] }, radius: 0.5 },
            { id: 'pf', type: 'pulley', at: [1, 7], radius: 0.5 },
            { id: 'C', type: 'block', at: [1.5, 3], size: [0.4, 0.4], mass: 5, forces: 'auto' },
            { id: 'r', type: 'rope', from: [-0.5, 7], to: 'C.top', over: ['pm:ccw', 'pf:cw'] },
        ], { max: 0.6 }).at(0.3);
        // 2T − 6g = 6a, 5g − T = 5·2a
        const a = 4 * g / 26;
        expect(s.num('M.ay')).toBeCloseTo(a, 4);
        expect(s.num('C.ay')).toBeCloseTo(-2 * a, 4);
        expect(s.num('C.T.mag')).toBeCloseTo(5 * (g - 2 * a), 4);
        expect(s.warnings).toEqual([]);
    });

    it('secchio nel pozzo: la fune si svolge da un cilindro', () => {
        const s = solved([
            { id: 'd', type: 'disk', at: [0, 6], radius: 0.5, mass: 4 },
            { id: 'S', type: 'block', at: [0.5, 3], size: [0.6, 0.6], mass: 3, forces: 'auto' },
            { type: 'rope', from: 'S.top', to: 'd.right' },
        ], { max: 0.6 }).at(0.3);
        const a = 3 * g / (3 + 2);
        expect(s.num('S.ay')).toBeCloseTo(-a, 4);
        expect(s.num('S.T.mag')).toBeCloseTo(2 * a, 4);
        expect(s.resolver.state('d').turn).toBeCloseTo(-a * 0.045 / 0.5, 5);
    });

    it('cassa in un ascensore che si muove: si risolve nel riferimento del piano', () => {
        const s = solved([
            { id: 't', type: 'table', at: [0, '-3 + t^2'], width: 6, height: 0.3 },
            { id: 'A', type: 'block', on: 't', pos: 0.3, mass: 10, friction: 'none', forces: 'auto', v0: 1 },
        ], { max: 1.5 }).at(1);
        expect(s.num('A.N.mag')).toBeCloseTo(10 * (g + 2), 2);
        expect(s.num('A.vx')).toBeCloseTo(1, 4);
        expect(s.num('A.vy')).toBeCloseTo(2, 3);
    });

    it('gli avvisi del moto restano dopo un nuovo disegno', () => {
        const s = solved([ground, { id: 'A', type: 'block', at: [0, 3], forces: 'auto', mass: 1 }, { type: 'rope', from: 'A.top', to: [2, 6] }]);
        s.warnings.length = 0;
        s.at(0.2);
        expect(s.warnings.join()).toMatch(/not vertical/);
    });
});

describe('Rotolamento e rotazione', () => {
    const slope = { id: 's', type: 'slope', at: [0, 0], angle: 30, length: 10 };
    const rolls = (extra) => solved([slope, { id: 'A', type: 'ball', radius: 0.3, on: 's', pos: 0.9, mass: 2, mu: 0.5, forces: 'auto', ...extra }], { max: 1 }).at(0.8);

    it('sfera, cilindro e anello giù da un piano: a = g sin α /(1 + β)', () => {
        [[undefined, 0.4], ['disk', 0.5], ['ring', 1], ['hollow-sphere', 2 / 3]].forEach(([inertia, beta]) => {
            const s = rolls(inertia ? { inertia } : {});
            expect(s.num('A.acc')).toBeCloseTo(g / 2 / (1 + beta), 3);
            expect(s.num('A.f.mag')).toBeCloseTo(2 * g / 2 * beta / (1 + beta), 3);
            expect(Math.abs(s.num('A.omega')) * 0.3).toBeCloseTo(s.num('A.speed'), 3);
        });
    });

    it('scendendo verso sinistra gira in senso antiorario', () => {
        expect(rolls({}).num('A.omega')).toBeGreaterThan(0);
    });

    it('con poco attrito slitta: a = g (sin α − μ cos α), α = 5 μ g cos α / (2R)', () => {
        const s = rolls({ mu: 0.1 });
        expect(s.num('A.acc')).toBeCloseTo(g * (0.5 - 0.1 * Math.cos(rad(30))), 3);
        expect(s.num('A.alpha')).toBeCloseTo(2.5 * 0.1 * g * Math.cos(rad(30)) / 0.3, 2);
    });

    it('"roll": false la fa scivolare come un blocco', () => {
        expect(rolls({ roll: false, friction: 'none' }).num('A.acc')).toBeCloseTo(g / 2, 3);
    });

    it('palla da bowling lanciata senza rotazione: rotola a 5/7 v0', () => {
        const s = solved([ground, { id: 'A', type: 'ball', radius: 0.2, on: 'gr', pos: 0.2, mass: 5, mu: 0.3, forces: 'auto', v0: 5, omega0: 0 }], { max: 2 }).at(1.8);
        expect(s.num('A.vx')).toBeCloseTo(25 / 7, 2);
        expect(s.num('A.omega')).toBeCloseTo(-25 / 7 / 0.2, 1);
    });

    it('asta incernierata che cade da orizzontale: α = 3g/(2L), ω² = 3g/L in basso', () => {
        const s = solved([{ id: 'b', type: 'rod', from: [0, 0], to: [2, 0], pivot: 'start', mass: 3, forces: 'auto' }], { max: 1.2 });
        expect(s.at(0).num('b.alpha')).toBeCloseTo(-3 * g / 4, 2);
        // At t = 0 the hinge holds a quarter of the weight
        expect(s.num('b.R.y')).toBeCloseTo(3 * g / 4, 1);
        let best = 9, w = 0;
        for (let t = 0; t < 1.2; t += 0.001) {
            const y = s.sim._stateAt(t);
            if (Math.abs(y[0] + Math.PI / 2) < best) { best = Math.abs(y[0] + Math.PI / 2); w = y[1]; }
        }
        expect(w * w).toBeCloseTo(3 * g / 2, 1);
    });

    it('disco spinto da una forza tangente: α = 2F/(mR)', () => {
        const s = solved([{ id: 'd', type: 'disk', at: [0, 0], radius: 0.5, mass: 4, forces: 'auto', add: [{ id: 'F', mag: 6, dir: 'up', at: 'd.right' }] }], { max: 2 }).at(1);
        expect(s.num('d.alpha')).toBeCloseTo(6, 3);
        expect(s.num('d.omega')).toBeCloseTo(6, 3);
    });
});

describe('Guide curve', () => {
    const loop = (v0, extra = {}) => solved([
        { id: 'L', type: 'path', arc: { center: [0, 2], radius: 2, from: -90, to: 270 } },
        { id: 'A', type: 'particle', on: 'L', pos: 0, mass: 1, friction: 'none', forces: 'auto', v0, ...extra },
    ], { max: 3 });

    it('conserva l\'energia e preme sulla guida con N = m v²/r + m g cos θ', () => {
        const v0 = 12, s = loop(v0);
        expect(s.at(0).num('A.N.mag')).toBeCloseTo(v0 * v0 / 2 + g, 2);
        s.at(0.3);
        const y = s.num('A.y'), v2 = v0 * v0 - 2 * g * y;
        expect(s.num('A.speed^2')).toBeCloseTo(v2, 1);
        expect(s.num('A.N.mag')).toBeCloseTo(v2 / 2 + g * (2 - y) / 2, 1);
    });

    it('il giro della morte riesce solo con v² ≥ 5 g R', () => {
        const top = (v0) => {
            const s = loop(v0);
            return s.sim.run.events.find(e => /leaves/.test(e.label));
        };
        expect(top(Math.sqrt(5 * g * 2) * 1.01)).toBeUndefined();
        expect(top(Math.sqrt(5 * g * 2) * 0.97)).toBeDefined();
        // On a wire ("hold") it goes round from v² = 4 g R
        const bead = loop(Math.sqrt(4 * g * 2) * 1.02, { hold: true });
        expect(bead.sim.run.events.length).toBe(0);
        expect(Math.max(...bead.sim.run.states.map(y => y[0]))).toBeGreaterThan(4 * Math.PI);
    });

    it('scivolando da una cupola si stacca a cos θ = 2/3', () => {
        const s = solved([
            { id: 'D', type: 'path', arc: { center: [0, 0], radius: 4, from: 180, to: 0 } },
            { id: 'A', type: 'particle', on: 'D', pos: 0.5, mass: 1, friction: 'none', forces: 'auto', v0: 0.05 },
        ], { max: 6 });
        const e = s.sim.run.events.find(ev => /leaves/.test(ev.label));
        s.at(e.t);
        expect(s.num('A.y') / 4).toBeCloseTo(2 / 3, 2);
        // Then it flies
        s.at(Math.min(s.sim.tEnd, e.t + 0.1));
        expect(s.num('A.ay')).toBeCloseTo(-g, 2);
        expect(s.num('A.N.mag')).toBeCloseTo(0, 9);
    });

    it('montagne russe per punti: v² = 2 g h lungo tutto il tracciato', () => {
        const s = solved([
            { id: 'P', type: 'path', smooth: true, points: [[-8, 6], [-4, 1], [0, 3.5], [4, 0.5], [8, 2]] },
            { id: 'A', type: 'cart', size: [0.6, 0.3], on: 'P', pos: 0.02, mass: 100, friction: 'none', forces: 'auto' },
        ], { max: 8 });
        const y0 = s.at(0).num('A.y');
        [1, 1.8, 2.5].forEach(t => {
            s.at(t);
            expect(s.num('A.speed^2') / (2 * g * (y0 - s.num('A.y')))).toBeCloseTo(1, 2);
        });
    });
});
