import { describe, it, expect } from 'vitest';
import { Look, reliefPath } from '../assets/js/matephis-physics-src/core/look.js';

const scene = (config) => ({ config, warnings: [], _addWarning(m) { this.warnings.push(m); }, _isDark: () => false });
/** The corners of the two outlines of a relief path. */
const outlines = (d) => d.split('Z').filter(Boolean).map(s => s.slice(1).split('L').map(p => p.split(' ').map(Number)));

describe('look', () => {
    it('is off unless asked for', () => {
        expect(Look.of(scene({}), undefined)).toBe(null);
        expect(Look.of(scene({ look: 'classic' }), 'tint')).toBe(null);
        expect(Look.of(scene({}), 'map').tint).toBe(false);
        expect(Look.of(scene({ look: 'tint' })).tint).toBe(true);
        expect(Look.of(scene({ look: { ground: 'bare' } })).ground).toBe('bare');
    });
    it('warns about unknown names and draws as usual', () => {
        ['oil', 'constructor', { ground: 'oil' }, ['tint']].forEach(look => {
            const s = scene({ look });
            expect(Look.of(s)).toBe(null);
            expect(s.warnings.length).toBe(1);
        });
    });
    it('keeps marks that move with the ground in scenes with moving frames', () => {
        expect(Look.of(scene({}), 'map').ground).toBe('shore');
        expect(Look.of(scene({ frames: { train: {} } }), 'map').ground).toBe('ticks');
    });
    it('treats a still scene with nothing to rest on as a diagram', () => {
        expect(new Look({}, scene({ objects: [{ type: 'block' }] })).diagram).toBe(true);
        expect(new Look({}, scene({ objects: [{ type: 'block' }, { type: 'ground' }] })).diagram).toBe(false);
    });
    it('gives each side of an outline its own width, whichever way it is drawn', () => {
        const sq = [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 40 }, { x: 0, y: 40 }];
        const width = (n) => (n.x > 0.5 || n.y > 0.5 ? 3 : 1); // right and bottom, on the screen
        [sq, [...sq].reverse()].forEach(P => {
            const [out, inn] = outlines(reliefPath(P, width)), lim = (c, i, f) => f(...c.map(p => p[i]));
            expect(lim(inn, 0, Math.min) - lim(out, 0, Math.min)).toBeCloseTo(1);
            expect(lim(inn, 1, Math.min) - lim(out, 1, Math.min)).toBeCloseTo(1);
            expect(lim(out, 0, Math.max) - lim(inn, 0, Math.max)).toBeCloseTo(3);
            expect(lim(out, 1, Math.max) - lim(inn, 1, Math.max)).toBeCloseTo(3);
        });
    });
});
