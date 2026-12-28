import { describe, it, expect } from 'vitest';
import { Look, LOOKS, litPolygon } from '../assets/js/matephis-physics-src/core/look.js';

const area = (pts) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;
const scene = (config) => ({ config, warnings: [], _addWarning(m) { this.warnings.push(m); }, _isDark: () => false });

describe('looks', () => {
    it('are off unless asked for', () => {
        expect(Look.of(scene({}), undefined)).toBe(null);
        expect(Look.of(scene({ look: 'classic' }), 'volume')).toBe(null);
        expect(Look.of(scene({}), 'plate').name).toBe('plate');
        LOOKS.forEach(l => expect(Look.of(scene({ look: l })).name).toBe(l));
    });
    it('warn about an unknown name', () => {
        const s = scene({ look: 'oil' });
        expect(Look.of(s)).toBe(null);
        expect(s.warnings.length).toBe(1);
    });
    it('light the part of a shape its moved copy covers, either way round', () => {
        const sq = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
        expect(area(litPolygon(sq, { x: -2, y: -1 }))).toBeCloseTo(72);
        expect(area(litPolygon([...sq].reverse(), { x: -2, y: -1 }))).toBeCloseTo(72);
        expect(litPolygon(sq, { x: 20, y: 0 }).length).toBeLessThan(3);
    });
    it('treat a still scene with nothing to rest on as a diagram', () => {
        expect(new Look('volume', scene({ objects: [{ type: 'block' }] })).diagram).toBe(true);
        expect(new Look('volume', scene({ objects: [{ type: 'block' }, { type: 'ground' }] })).diagram).toBe(false);
    });
});
