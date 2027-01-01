import { describe, it, expect } from 'vitest';
import { Resolver } from '../assets/js/matephis-physics-src/core/resolver.js';
import { PhysicsCompiler } from '../assets/js/matephis-physics-src/core/compiler.js';
import { OBJECT_TYPES } from '../assets/js/matephis-physics-src/objects/index.js';
import { validateConfig } from '../assets/js/matephis-physics-src/core/config.js';
import { frameMap, viewTransform, transformStates } from '../assets/js/matephis-physics-src/core/views.js';

const VIEW = { xMin: 0, xMax: 10, yMin: 0, yMax: 5 };
function resolve(objects) {
    const warnings = [], config = { objects };
    let r = null;
    const compiler = new PhysicsCompiler({ getParams: () => ({ g: 9.81 }), getPoints: () => (r ? r.resolved : {}), paramNames: ['g'], pointNames: objects.map(o => o.id).filter(Boolean) });
    r = new Resolver({ objects, types: OBJECT_TYPES, compiler, config, warn: (m) => warnings.push(m) });
    compiler.setIds(r.ids);
    return { r, warnings, states: r.resolveAll(VIEW) };
}

describe('observer', () => {
    const car = { id: 'T', type: 'block', at: [3, 1], size: [2, 1] };
    it('stands at a point or rides on a body, with upright axes', () => {
        const objects = [car, { type: 'observer', at: [1, 0] }, { type: 'observer', on: 'T' }, { type: 'observer', at: { from: 'T', offset: [-0.5, -0.5] } }];
        const { r, warnings, states } = resolve(objects), at = (i) => { const p = states.get(r.objects[i]).pos; return [p.x, p.y]; };
        expect([at(1), at(2), at(3)]).toEqual([[1, 0], [3, 1], [2.5, 0.5]]);
        expect(states.get(r.objects[1]).frame.t).toMatchObject({ x: 1, y: 0 });
        expect(warnings).toEqual([]);
        expect(validateConfig({ objects }, OBJECT_TYPES)).toEqual([]);
    });
    it('can turn its axes with a slope', () => {
        const { r, states } = resolve([{ id: 's', type: 'slope', at: [1, 0], angle: 30, length: 5 }, { type: 'observer', at: [1, 0], frame: 's' }]);
        expect(states.get(r.objects[1]).angle).toBeCloseTo(Math.PI / 6, 6);
    });
    it('says what it needs', () => {
        const { warnings } = resolve([{ type: 'observer' }]);
        expect(warnings[0]).toMatch(/observer.*'at'.*'on'/);
    });
    it('stands still in the view of the body that carries it', () => {
        const { r, states } = resolve([car, { type: 'observer', on: 'T' }]);
        const frame = { name: 't', of: 'T' }, start = { pos: { x: 1, y: 1, z: 0 }, angle: 0 };
        const T = viewTransform('front', () => frameMap(frame, { pos: { x: 3, y: 1, z: 0 }, angle: 0 }, start));
        expect(transformStates(states, T).get(r.objects[1]).pos).toMatchObject({ x: 1, y: 1 });
    });
});
