/**
 * Helpers shared by object types.
 */
import { lerp, sub, norm, perp, scale, dot } from '../core/vec.js';

const NUMBER = /^[-+]?(\d+\.?\d*|\.\d+)$/;

/** Numeric argument of a parametric anchor ("0.6", "u + 0.1"). */
export function argNum(arg, r, where) {
    if (arg === null || arg === '') return NaN;
    return r.num(NUMBER.test(arg) ? Number(arg) : arg, where);
}

/** Angle argument of a parametric anchor: "90" follows angleUnit, "pi/2" or "90°" are expressions. */
export function argAngle(arg, r, where) {
    if (arg === null || arg === '') return NaN;
    return r.angle(NUMBER.test(arg) ? Number(arg) : arg, where);
}

/** Labels of a surface frame: along and perpendicular to it. */
export const SURFACE_LABELS = ['\\parallel', '\\perp'];

/**
 * A straight surface from a to b whose free side is `normal`.
 * @returns {{surface: (u: number) => {point, tangent, normal}, surfaceLength: number, frame}}
 */
export function straightSurface(a, b, normal) {
    const t = norm(sub(b, a));
    return {
        surface: (u) => ({ point: lerp(a, b, u), tangent: t, normal }),
        surfaceLength: Math.hypot(b.x - a.x, b.y - a.y),
        frame: { t, n: normal, labels: SURFACE_LABELS },
    };
}

/** Unit normal of a→b on the side where `side` points (any vector on the free side). */
export function normalTowards(a, b, side) {
    const n = perp(norm(sub(b, a)));
    return dot(n, side) >= 0 ? n : scale(n, -1);
}

/** Polygon approximating a circle (world), for registering round bodies as label obstacles. */
export function circlePoints(c, r, n = 16) {
    return Array.from({ length: n + 1 }, (_, i) => ({ x: c.x + r * Math.cos(2 * Math.PI * i / n), y: c.y + r * Math.sin(2 * Math.PI * i / n), z: 0 }));
}

/** Mass of an object config (kg), default 1. */
export function massOf(obj, r) {
    if (obj.mass === undefined) return 1;
    const m = r.num(obj.mass, 'mass');
    return isFinite(m) ? m : 1;
}

/** "B" for "$\vec B$", "F_1" for "\vec{F_1}": the bare symbol of a vector label. */
export function labelSymbol(label) {
    if (typeof label !== 'string') return null;
    const s = label.replace(/\$/g, '').replace(/\\(vec|overrightarrow|mathbf|boldsymbol)\s*/g, '').replace(/[{}]/g, '').trim();
    return s || null;
}

/** I = β m R² (about the centre) for the shapes a round body can have. */
const SHAPES = { sphere: 2 / 5, 'hollow-sphere': 2 / 3, disk: 1 / 2, ring: 1 };

/** β of a round body: from "inertia" (a shape, or kg·m²), else a full sphere (ball) or disk. */
export function rollingFactor(obj, r, m, R) {
    if (obj.inertia === undefined) return obj.type === 'ball' ? SHAPES.sphere : SHAPES.disk;
    if (SHAPES[obj.inertia] !== undefined) return SHAPES[obj.inertia];
    return m > 0 && R > 0 ? r.num(obj.inertia, 'inertia') / (m * R * R) : NaN;
}

/** Moment of inertia (kg·m²) about the centre of mass: "inertia", else from the shape drawn. */
export function inertiaOf(obj, r, st) {
    const m = massOf(obj, r);
    if (obj.inertia !== undefined && SHAPES[obj.inertia] === undefined) return r.num(obj.inertia, 'inertia');
    if (st && st.a && st.b) return m * ((st.b.x - st.a.x) ** 2 + (st.b.y - st.a.y) ** 2) / 12;
    if (st && st.radius) return rollingFactor(obj, r, m, st.radius) * m * st.radius * st.radius;
    if (st && st.w && st.h) return m * (st.w * st.w + st.h * st.h) / 12;
    return 0;
}

/** Air resistance, "air": { "b": kg/s } (−b v) and / or { "k": kg/m } (−k |v| v), as v => force; null without. */
export function airDrag(obj, r, where = obj.id) {
    if (obj.air === undefined || obj.air === false) return null;
    if (!obj.air || typeof obj.air !== 'object' || (obj.air.b === undefined && obj.air.k === undefined)) {
        r.warn(`${where} air: { "b": ... } (kg/s, F = b v) or { "k": ... } (kg/m, F = k v²)`);
        return null;
    }
    const b = obj.air.b !== undefined ? r.num(obj.air.b, `${where} air b`) : 0;
    const k = obj.air.k !== undefined ? r.num(obj.air.k, `${where} air k`) : 0;
    return (v) => scale(v, -(b + k * Math.hypot(v.x, v.y)));
}
