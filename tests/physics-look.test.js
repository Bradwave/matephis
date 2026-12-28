import { describe, it, expect } from 'vitest';
import { Look, FILLS, TOUCHES, clipLine, inertia } from '../assets/js/matephis-physics-src/core/look.js';

const scene = (config) => ({ config, warnings: [], _addWarning(m) { this.warnings.push(m); }, _isDark: () => false });

describe('look', () => {
    it('is off unless asked for', () => {
        expect(Look.of(scene({}), undefined)).toBe(null);
        expect(Look.of(scene({ look: 'classic' }), 'line')).toBe(null);
        expect(Look.of(scene({}), 'line').fill).toBe('none');
        FILLS.forEach(f => expect(Look.of(scene({ look: { fill: f } })).fill).toBe(f));
    });
    it('warns about unknown names, and keeps the touches it knows', () => {
        const s = scene({ look: { fill: 'oil' } });
        expect(Look.of(s)).toBe(null);
        expect(s.warnings.length).toBe(1);
        const u = scene({ look: { touches: ['roll', 'fly'] } });
        expect([...Look.of(u).touches]).toEqual(['roll']);
        expect(u.warnings.length).toBe(1);
        Object.keys(TOUCHES).forEach(t => expect(Look.of(scene({ look: { touches: [t] } })).has(t)).toBe(true));
    });
    it('works nothing out with "motion": false', () => {
        const s = scene({ look: { fill: 'loose', touches: ['lines'], motion: false } });
        s.sim = { hasClock: true, tEnd: 2, t: 1, run: {} };
        expect(Look.of(s).life).toBe(null);
    });
    it('cuts a polygon along a line', () => {
        const sq = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
        const wet = clipLine(sq, { x: 5, y: 6 }, { x: 0, y: 1 });
        expect(Math.min(...wet.map(p => p.y))).toBeCloseTo(6);
        expect(clipLine(sq, { x: 5, y: 20 }, { x: 0, y: 1 }).length).toBe(0);
    });
    it('settles on a steady acceleration after swinging past it', () => {
        const a = Array.from({ length: 300 }, (_, i) => ({ x: i < 10 ? 0 : 2, y: 0 })), q = inertia(a, 1 / 60);
        expect(q[5].x).toBeCloseTo(0);
        expect(Math.max(...q.map(p => p.x))).toBeGreaterThan(2.3);
        expect(q[299].x).toBeCloseTo(2, 2);
    });
    it('treats a still scene with nothing to rest on as a diagram', () => {
        expect(new Look({}, scene({ objects: [{ type: 'block' }] })).diagram).toBe(true);
        expect(new Look({}, scene({ objects: [{ type: 'block' }, { type: 'ground' }] })).diagram).toBe(false);
    });
});
