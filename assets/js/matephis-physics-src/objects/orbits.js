/**
 * Areas swept by the line from a centre to a body (Kepler's second law).
 *
 *   { "type": "areas", "of": "T", "about": "S", "span": 30*86400, "every": 90*86400 }
 *   { "type": "areas", "of": "T", "about": "S", "intervals": [[0, 1], [4, 5]], "showValue": true }
 *
 * Sectors swept in equal times have equal areas when the force points to the
 * centre; "intervals" lists them one by one, "span" and "every" repeat one
 * along the run ("count" at most). With a clock they grow as the body moves.
 */
import { formatNumber } from '../../matephis-plot-src/parser/expression-parser.js';
import { polyline } from '../core/draw.js';
import { scientific, unitFor } from '../core/units.js';

const areas = {
    keys: ['of', 'about', 'intervals', 'span', 'every', 'count', 'upTo', 'showValue', 'digits', 'colors'],
    layer: 'environment',
    anchorNames: [],
    resolve(obj, r) {
        if (!r.objectById(obj.of)) {
            r.warn(`areas: 'of' must be the id of a body`);
            return null;
        }
        const tl = r.timeline;
        const list = tl && tl.areas && tl.areas.get(obj);
        if (!list || !list.length) return null;
        const live = obj.upTo !== undefined ? obj.upTo === 'now' : tl.live;
        const sectors = list.map(s => {
            const pts = live ? s.points.filter(p => p.t <= tl.t + 1e-9 * tl.tEnd) : s.points;
            return pts.length < 2 ? null : { ...s, points: pts.map(p => p.pos), whole: pts.length === s.points.length };
        }).filter(Boolean);
        return sectors.length ? { pos: sectors[0].centre, sectors } : null;
    },
    render(obj, st, ctx, g) {
        const r = ctx.r;
        const colors = Array.isArray(obj.colors) ? obj.colors : obj.color ? [obj.color] : null;
        const len = unitFor(r.config, 'length');
        const digits = obj.digits !== undefined ? r.num(obj.digits, 'digits') : 2;
        st.sectors.forEach((s, i) => {
            const color = colors ? ctx.color(colors[i % colors.length]) : ctx.paletteColor([0, 3, 2, 4][i % 4]);
            const pts = [s.centre, ...s.points];
            polyline(ctx, pts, { fill: color, 'fill-opacity': 0.28, stroke: color, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g, true);
            if (!obj.showValue || !s.whole) return;
            const A = s.area / (len.value * len.value);
            const mid = s.points[Math.floor(s.points.length / 2)];
            const c = ctx.map({ x: s.centre.x + (mid.x - s.centre.x) * 0.62, y: s.centre.y + (mid.y - s.centre.y) * 0.62 });
            ctx.text(c.x, c.y, `${A >= 1e5 || A < 1e-3 ? scientific(A, digits) : formatNumber(A, digits)} ${len.label}²`, { color: ctx.ink, size: 12, parent: g });
        });
    },
};

export const ORBIT_TYPES = { areas };
