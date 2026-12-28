/**
 * Rotation: moments of forces, lever arms, angular momentum.
 *
 *   { "type": "moment", "of": "A.P", "about": "b.pivot", "showValue": true }
 *   { "type": "moment", "on": "b" }                 all the forces on b, about its pivot
 *   { "type": "moment", "on": "T", "about": "S", "quantity": "L" }   angular momentum m r × v (+ I ω)
 *   { "type": "lever-arm", "of": "F", "about": [0, 0], "label": "b" }
 *
 * A moment is drawn as a curved arrow around `about`, in the way it turns;
 * positive values are counter-clockwise. Expressions read M.z (with its
 * sign) and M.mag. A lever arm draws the line of action of the force and the
 * perpendicular to it from `about`; its length is b.mag.
 */
import { add, sub, scale, norm, cross, dot, perp, angleOf, len } from '../core/vec.js';
import { polyline, arrow, anchorFor, polar } from '../core/draw.js';
import { normalizeLabel } from '../core/labels.js';
import { massOf, inertiaOf } from './shared.js';
import { showNumber, unitFor } from '../core/units.js';

const listOf = (v) => (Array.isArray(v) ? v : v !== undefined ? [v] : []);

/** Point the moments are taken about: "about", else the pivot of the body, else its centre of mass. */
function pole(obj, r, body, where) {
    if (obj.about !== undefined) return r.point(obj.about, `${where} about`);
    const st = body !== undefined ? r.state(body) : null;
    return st ? st.pivot || st.com || st.pos : null;
}

const moment = {
    keys: ['of', 'on', 'about', 'value', 'quantity', 'radius', 'showValue', 'digits', 'unit', 'width'],
    layer: 'annotations',
    anchorNames: ['center'],
    resolve(obj, r) {
        const where = `moment${obj.id ? ` '${obj.id}'` : ''}`;
        const ids = listOf(obj.of);
        const forces = obj.of !== undefined ? ids.map(id => r.objectById(id)) : r.objects.filter(o => o.type === 'force' && o.on === obj.on);
        if (obj.of !== undefined && forces.some(f => !f || f.type !== 'force')) {
            r.warn(`${where}: 'of' must be the id of a force (or a list), 'on' a body`);
            return null;
        }
        const body = obj.on !== undefined ? obj.on : forces.length && forces[0] ? forces[0].on : undefined;
        const pos = pole(obj, r, body, where);
        if (!pos) {
            r.warn(`${where}: needs 'of' (a force) or 'on' (a body), or 'about' a point`);
            return null;
        }
        let z = 0;
        if (obj.value !== undefined) z = r.num(obj.value, `${where} value`);
        else if (obj.quantity === 'L') {
            const st = r.state(body), o = r.objectById(body);
            const k = r.timeline && r.timeline.kin.get(body);
            if (!st || !o) { r.warn(`${where}: "quantity": "L" needs 'on', a body`); return null; }
            if (k) z = massOf(o, r) * cross(sub(st.com || st.pos, pos), k.v) + (isFinite(k.omega) && o.type !== 'pendulum' ? inertiaOf(o, r, st) * k.omega : 0);
        } else {
            if (!forces.length) {
                r.warn(`${where}: no forces on '${obj.on}'`);
                return null;
            }
            forces.forEach(f => { const fs = r.stateOf(f); if (fs) z += cross(sub(fs.pos, pos), fs.vec); });
        }
        if (!isFinite(z)) return null;
        return { pos, z, values: { x: pos.x, y: pos.y, z, mag: Math.abs(z), angle: 0, rad: 0, deg: 0 } };
    },
    anchor(st, name) {
        return name === 'center' ? st.pos : null;
    },
    render(obj, st, ctx, g) {
        const r = ctx.r;
        const isL = obj.quantity === 'L';
        const color = obj.color ? ctx.color(obj.color) : isL ? ctx.kindColor('momentum') : ctx.kindColor('force');
        const R = obj.radius !== undefined ? r.num(obj.radius, 'moment radius') : 26;
        const digits = obj.digits !== undefined ? r.num(obj.digits, 'digits') : 1;
        const unit = obj.unit !== undefined ? obj.unit : isL ? 'kg·m²/s' : 'N·m';
        const zero = Math.abs(st.z) < 0.5 * 10 ** -digits * (obj.showValue ? 1 : 1e-6);
        const label = obj.label !== undefined ? obj.label : isL ? '$L$' : '$M$';
        const value = `${showNumber(zero ? 0 : st.z, digits)}${unit ? ` ${unit}` : ''}`;
        const text = obj.showValue || zero ? (label ? `${normalizeLabel(label)} = ${zero ? 0 : value}` : value) : label;
        const c = ctx.map(st.pos);
        if (!zero) {
            // Three quarters of a turn, open on the right, the arrow at the end it turns towards
            const sign = Math.sign(st.z), a0 = sign > 0 ? Math.PI * 0.25 : Math.PI * 0.75, sweep = Math.PI * 1.25;
            const at = (a, d = R) => polar(c, a, d);
            const p0 = at(a0), p1 = at(a0 + sign * sweep);
            const width = obj.width !== undefined ? r.num(obj.width, 'width') : 2;
            ctx.svg('path', { d: `M${p0.x.toFixed(2)} ${p0.y.toFixed(2)}A${R} ${R} 0 1 ${sign > 0 ? 0 : 1} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`, fill: 'none', stroke: color, 'stroke-width': width }, g);
            const back = at(a0 + sign * (sweep - 0.35));
            const tip = at(a0 + sign * (sweep + 0.12));
            arrow(ctx, back, tip, { color, width: 0.01, head: 'filled', noObstacle: true }, g);
            for (let i = 0; i < 8; i++) ctx.obstacle(at(a0 + sign * sweep * i / 8), at(a0 + sign * sweep * (i + 1) / 8));
        }
        if (text) {
            const d = zero ? 14 : R + 6;
            ctx.placeText(text, [Math.PI / 2, Math.PI / 4, 3 * Math.PI / 4, -Math.PI / 2, 0, Math.PI].map(a => ({ ...polar(c, a, d), ...anchorFor(a) })), { color, parent: g });
        }
    },
};

const leverArm = {
    keys: ['of', 'about', 'showValue', 'digits', 'unit', 'line'],
    layer: 'annotations',
    anchorNames: ['foot'],
    resolve(obj, r) {
        const where = `lever-arm${obj.id ? ` '${obj.id}'` : ''}`;
        const f = r.objectById(obj.of);
        const fs = f && f.type === 'force' ? r.state(obj.of) : null;
        if (!fs) {
            if (!f || f.type !== 'force') r.warn(`${where}: 'of' must be the id of a force`);
            return null;
        }
        const pos = pole(obj, r, f.on, where);
        const u = norm(fs.vec);
        if (!pos || (!u.x && !u.y)) return null;
        const foot = add(fs.pos, scale(u, dot(sub(pos, fs.pos), u)));
        const b = len(sub(foot, pos));
        return { pos, foot, u, from: fs.pos, values: { x: foot.x, y: foot.y, z: 0, mag: b, angle: 0, rad: 0, deg: 0 }, arm: b };
    },
    anchor(st, name) {
        return name === 'foot' ? st.foot : null;
    },
    render(obj, st, ctx, g) {
        const color = obj.color ? ctx.color(obj.color) : ctx.ink;
        const view = ctx.r.view, over = 0.06 * Math.min(view.xMax - view.xMin, view.yMax - view.yMin);
        if (obj.line !== false) {
            // The line of action, a little beyond the foot of the perpendicular and the force
            const s = dot(sub(st.foot, st.from), st.u);
            const a = add(st.from, scale(st.u, Math.min(0, s) - over)), b = add(st.from, scale(st.u, Math.max(0, s) + over));
            polyline(ctx, [a, b], { fill: 'none', stroke: color, 'stroke-width': 1, 'stroke-dasharray': '5 4', opacity: 0.7 }, g);
        }
        if (st.arm < 1e-9) return;
        const n = norm(sub(st.foot, st.pos));
        polyline(ctx, [st.pos, st.foot], { fill: 'none', stroke: color, 'stroke-width': 2 }, g);
        ctx.obstaclePath([st.pos, st.foot]);
        // Right-angle mark at the foot
        const k = Math.min(8 / ctx.pxPerMetre, st.arm / 3), p = perp(n);
        polyline(ctx, [add(st.foot, scale(n, -k)), add(add(st.foot, scale(n, -k)), scale(p, k)), add(st.foot, scale(p, k))], { fill: 'none', stroke: color, 'stroke-width': 1 }, g);
        const unit = obj.unit !== undefined ? { label: obj.unit, value: 1 } : unitFor(ctx.r.config, 'length');
        const value = obj.showValue ? `${showNumber(st.arm / unit.value, obj.digits !== undefined ? ctx.r.num(obj.digits, 'digits') : 2)} ${unit.label}`.trim() : null;
        const label = obj.label !== undefined ? obj.label : value ? null : '$b$';
        const text = label && value ? `${normalizeLabel(label)} = ${value}` : label || value;
        if (!text) return;
        const m = ctx.map(scale(add(st.pos, st.foot), 0.5));
        ctx.placeText(text, [p, scale(p, -1)].map(q => { const a = angleOf(q); return { ...polar(m, a, 7), ...anchorFor(a) }; }), { color, parent: g });
    },
};

export const ROTATION_TYPES = { moment, 'lever-arm': leverArm };
