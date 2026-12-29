import { describe, it, expect } from 'vitest';
import { Look, sphere, face } from '../assets/js/matephis-physics-src/core/look.js';
import { Grain, GRAINS } from '../assets/js/matephis-physics-src/core/grain.js';

const scene = (config) => ({ config, warnings: [], _addWarning(m) { this.warnings.push(m); }, _isDark: () => false });

/** Share of the cells of a 64 × 64 patch that carry a mark, for an even tone. */
const coverage = (kind, tone) => {
    const g = new Grain(kind, 1, scene({}));
    let sum = 0;
    for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) sum += g.mark(i, j, tone);
    return sum / 128 ** 2;
};

describe('look', () => {
    it('is off unless asked for', () => {
        expect(Look.of(scene({}), undefined)).toBe(null);
        expect(Look.of(scene({ look: 'classic' }), 'line')).toBe(null);
        expect(Look.of(scene({}), 'line').grain).toBe(null);
        GRAINS.forEach(k => {
            expect(Look.of(scene({ look: k })).grain.kind).toBe(k);
            expect(Look.of(scene({ look: { grain: k, size: 2 } })).grain.kind).toBe(k);
        });
    });
    it('warns about unknown names and draws as usual', () => {
        ['oil', { grain: 'oil' }, ['dither']].forEach(look => {
            const s = scene({ look });
            expect(Look.of(s)).toBe(null);
            expect(s.warnings.length).toBe(1);
        });
    });
    it('treats a still scene with nothing to rest on as a diagram', () => {
        expect(new Look({}, scene({ objects: [{ type: 'block' }] })).diagram).toBe(true);
        expect(new Look({}, scene({ objects: [{ type: 'block' }, { type: 'ground' }] })).diagram).toBe(false);
    });
    it('lights bodies from the upper left', () => {
        expect(sphere(-0.5, -0.5)).toBeLessThan(sphere(0.5, 0.5));
        expect(sphere(1, 1)).toBeLessThan(0);
        expect(face(0.1, 0.1, 9, 9)).toBeLessThan(face(0.9, 0.9, 9, 9));
        expect(face(0.5, 0.5, 9, 9)).toBeLessThan(face(0.5, 0.5, 0.5, 9));
    });
    it('puts more ink where the tone is darker', () => {
        ['halftone', 'engraving', 'smooth'].forEach(k => {
            const c = [0, 0.2, 0.5, 0.8].map(t => coverage(k, t));
            expect(c[0]).toBeLessThan(0.03);
            c.slice(1).forEach((v, i) => expect(v).toBeGreaterThan(c[i]));
        });
    });
    it('repeats its marks after the period, so that a moving surface can be cut', () => {
        ['halftone', 'engraving'].forEach(k => {
            const g = new Grain(k, 1, scene({})), p = g.period * g.dpr;
            [0, 3, 11].forEach(i => expect(g.mark(i + p, 5, 0.5)).toBeCloseTo(g.mark(i, 5, 0.5), 6));
        });
    });
});
