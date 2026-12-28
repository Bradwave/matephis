import { Resolver } from '../../assets/js/matephis-physics-src/core/resolver.js';
import { Simulation } from '../../assets/js/matephis-physics-src/core/simulation.js';
import { PhysicsCompiler, kinematicIds, workIds } from '../../assets/js/matephis-physics-src/core/compiler.js';
import { parseFrames } from '../../assets/js/matephis-physics-src/core/views.js';
import { OBJECT_TYPES } from '../../assets/js/matephis-physics-src/objects/index.js';

export const VIEW = { xMin: -10, xMax: 20, yMin: -10, yMax: 10 };

/**
 * A scene without DOM: compiler, resolver and simulation wired as
 * MatephisPhysics wires them. `at(t)` resolves everything at time t, `num(expr)`
 * reads a value there. Without "time" (and nothing solved) it is a static figure.
 */
export function scene(config, params = {}, view = VIEW) {
    const warnings = [];
    const p = { g: 9.81, G: 6.674e-11, ...params };
    const objects = config.objects.filter(o => OBJECT_TYPES[o.type]);
    const ids = objects.map(o => o.id).filter(Boolean);
    const stateNames = config.state ? Object.keys(config.state) : [];
    const s = { config, params: p, warnings };
    s._addWarning = (m) => { if (!warnings.includes(m)) warnings.push(m); };
    s._num = (v, where) => {
        if (typeof v === 'number') return v;
        try { return s.compiler.eval(v); } catch (e) { s._addWarning(`${where}: ${e.message}`); return NaN; }
    };
    s.compiler = new PhysicsCompiler({
        getParams: () => p, getPoints: () => s.resolver.resolved,
        paramNames: ['g', 'G', 't', ...stateNames, ...Object.keys(params)], pointNames: ids,
    });
    s.resolver = new Resolver({ objects, types: OBJECT_TYPES, compiler: s.compiler, config, warn: (m) => s._addWarning(m) });
    s.compiler.setIds(s.resolver.ids);
    s.kinIds = kinematicIds(config, ids);
    s.workIds = workIds(config, s.resolver.ids);
    s.frameDefs = parseFrames(config, (m) => s._addWarning(m));
    if (config.magnitudes === 'solve' || config.time || config.state) s.sim = new Simulation(s, stateNames);
    s.at = (t = 0) => {
        if (s.sim) {
            s.sim.prepare(view);
            s.sim.seek(t);
            s.sim.prepare(view);
            s.resolver.timeline = s.sim.timeline();
        }
        s.resolver.resolveAll(view);
        return s;
    };
    s.num = (expr) => s.resolver.num(expr);
    s.at(0);
    return s;
}

/** Solved scene: "magnitudes": "solve" and a time span. */
export const solved = (objects, { max = 1, ...rest } = {}, params = {}) => scene({ magnitudes: 'solve', time: { max }, objects, ...rest }, params);
