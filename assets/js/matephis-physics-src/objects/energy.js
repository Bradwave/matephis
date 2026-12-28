/**
 * Energy bars for one body or a system of bodies, in a panel under the scene.
 *
 *   { "type": "energy", "of": "A", "bars": ["K", "Ug", "Uel", "Q"], "total": true,
 *     "zero": "h0", "drag": "h0" }
 *
 *   K    kinetic, ½ m v² (v from the motion over time), with ½ I ω² for balls,
 *        disks, rods and pulleys that turn, unless Kr is shown by itself
 *   Kr   kinetic energy of rotation, ½ I ω²
 *   Ug   gravitational, m g (y − zero), y of the centre of mass; with
 *        "gravity": "universal", −G m M / r with the other bodies
 *   Uel  elastic, ½ k (L − rest)², springs attached to the bodies (or listed in "of")
 *   W    work done since t = 0 by the hand-written forces on the bodies
 *   Q    energy turned into heat since t = 0: E(0) + W − E(t); it is the work of
 *        friction and drag, with W 0 unless hand-written forces do work
 * E, the mechanical energy, adds up K, Ug and Uel among the bars shown (all
 * three when none is): a block on a horizontal spring needs no Ug.
 *   { "label": "W", "value": "...", "color": "purple" }   any other bar
 *
 * All bars share one scale, the largest value over the whole motion, so they
 * grow and shrink as time runs. "total": true adds E as an outline bar.
 * "zero" is the reference level of Ug, drawn as a dashed line in the scene;
 * with "drag" on a param the student moves it and sees that only differences
 * of Ug matter.
 */
import { len, sub } from '../core/vec.js';
import { createSvgElement } from '../../matephis-plot-src/renderers/svg-factory.js';
import { massOf, inertiaOf } from './shared.js';
import { showNumber, unitFor } from '../core/units.js';
import { ownerId } from './autoforces.js';
import { typesetElements } from '../../matephis-plot-src/renderers/mathjax-bridge.js';

const BUILT_IN = ['K', 'Kr', 'Ug', 'Uel', 'W', 'Q'];
const TEX = { K: 'K', Kr: 'K_r', Ug: 'U_g', Uel: 'U_{el}', W: 'W', Q: 'Q', E: 'E', Uint: '\\Delta U_{int}' };
/** Bodies whose rotation counts (a pendulum's bob is a point). */
const TURNING = ['ball', 'disk', 'rod', 'pulley'];
const PANEL_H = 200;

const listOf = (v) => (Array.isArray(v) ? v : v !== undefined ? [v] : []);

/** Reference level of Ug: "zero", else the param dragged, else 0. */
function zeroLevel(obj, r) {
    if (obj.zero !== undefined) return r.num(obj.zero, 'energy zero');
    const d = typeof obj.drag === 'string' ? obj.drag : obj.drag && typeof obj.drag.param === 'string' ? obj.drag.param : null;
    return d ? r.num(d, 'energy zero') : 0;
}

/** Springs whose energy counts: listed in "of", or attached to a body in it. */
function springsOf(obj, r, ids) {
    return r.objects.filter(o => o.type === 'spring'
        && ((o.id && ids.includes(o.id)) || ids.includes(ownerId(o.from)) || ids.includes(ownerId(o.to))));
}

/**
 * Mechanical energies now: { K, Kr, Ug, Uel, zero }. Speeds come from the
 * timeline's kinematics (the simulation computes them for every "of" body).
 */
export function mechanicalEnergy(obj, r) {
    const ids = listOf(obj.of).map(String);
    const g = r.num('g', 'g');
    const zero = zeroLevel(obj, r);
    const universal = r.config.gravity === 'universal';
    let K = 0, Kr = 0, Ug = 0, Uel = 0;
    ids.forEach(id => {
        const o = r.objectById(id);
        if (!o || o.type === 'spring') return;
        const st = r.state(id);
        if (!st) return;
        const m = massOf(o, r);
        const k = r.timeline && r.timeline.kin.get(id);
        if (k) K += 0.5 * m * (k.v.x * k.v.x + k.v.y * k.v.y);
        if (k && isFinite(k.omega) && TURNING.includes(o.type)) Kr += 0.5 * inertiaOf(o, r, st) * k.omega * k.omega;
        if (!universal) {
            Ug += m * g * ((st.com || st.pos).y - zero);
            return;
        }
        // Each pair once: with every body outside the system, and with those listed before this one
        const p = st.com || st.pos;
        r.objects.forEach(q => {
            if (q === o || !q.id || q.mass === undefined || (ids.includes(q.id) && ids.indexOf(q.id) > ids.indexOf(id))) return;
            const qs = r.state(q.id);
            const d = qs ? len(sub(qs.com || qs.pos, p)) : 0;
            if (d > 0) Ug -= r.num('G', 'G') * m * massOf(q, r) / d;
        });
    });
    if (!listOf(obj.bars).includes('Kr')) K += Kr;
    springsOf(obj, r, ids).forEach(sp => {
        const ss = r.stateOf(sp);
        if (!ss || sp.k === undefined || sp.rest === undefined) return;
        const ext = len(sub(ss.b, ss.a)) - r.num(sp.rest, 'spring rest');
        Uel += 0.5 * r.num(sp.k, 'spring k') * ext * ext;
    });
    return { K, Kr, Ug, Uel, zero };
}

/** Hand-written forces on the bodies of a system: what their work is taken from. */
export function externalForces(obj, r) {
    const ids = listOf(obj.of).map(String);
    return r.objects.filter(o => o.type === 'force' && !o.__auto && ids.includes(o.on));
}

/** Work done since t = 0 by those forces, at time t. */
function externalWork(obj, r, t) {
    const tl = r.timeline;
    return tl && tl.workAt ? externalForces(obj, r).reduce((s, f) => s + tl.workAt(f, t).work, 0) : 0;
}

/** The bars asked for, as [{ key, label, color? , value? }] (value only for custom bars). */
function barSpecs(obj, r, ids) {
    let bars = obj.bars;
    if (bars === undefined) {
        bars = ['K', 'Ug'];
        if (springsOf(obj, r, ids).length) bars.push('Uel');
    }
    return listOf(bars).map((b, i) => {
        if (typeof b === 'string' && BUILT_IN.includes(b)) return { key: b, label: TEX[b] };
        if (b && typeof b === 'object' && b.value !== undefined) return { key: `custom${i}`, label: b.label !== undefined ? String(b.label) : `#${i + 1}`, value: b.value, color: b.color };
        r.warn(`energy bars[${i}]: use "K", "Kr", "Ug", "Uel", "W", "Q" or { "label": ..., "value": ... }`);
        return null;
    }).filter(Boolean);
}

/** Mechanical energy: K, Kr, Ug and Uel among the bars shown (all of them when none is). */
export function totalEnergy(obj, mech) {
    const shown = listOf(obj.bars).filter(b => ['K', 'Kr', 'Ug', 'Uel'].includes(b));
    return (shown.length ? shown : ['K', 'Ug', 'Uel']).reduce((s, k) => s + mech[k], 0);
}

/**
 * Values of all bars now (Q needs E at t = 0, which the simulation keeps).
 * @returns {{ bars: {key, label, value, color}[], E: number, zero: number }}
 */
export function energyValues(obj, r) {
    const ids = listOf(obj.of).map(String);
    const mech = mechanicalEnergy(obj, r);
    const E = totalEnergy(obj, mech);
    const tl = r.timeline;
    const E0 = tl && tl.energy && tl.energy.get(obj) ? tl.energy.get(obj).E0 : E;
    const W = externalWork(obj, r, tl ? tl.t : 0);
    const bars = barSpecs(obj, r, ids).map(b => ({
        ...b,
        value: b.key === 'Q' ? E0 + W - E : b.key === 'W' ? W : b.value !== undefined ? r.num(b.value, `energy ${b.label}`) : mech[b.key],
    }));
    return { bars, E, zero: mech.zero };
}

const energy = {
    keys: ['of', 'bars', 'total', 'zero', 'unit', 'digits', 'size'],
    layer: 'annotations',
    anchorNames: [],
    panel: true,
    resolve(obj, r) {
        const ids = listOf(obj.of);
        if (!ids.length || ids.some(id => !r.objectById(id))) {
            r.warn(`energy: 'of' must be the id of a body (or a list of ids)`);
            return null;
        }
        const v = energyValues(obj, r);
        const tl = r.timeline && r.timeline.energy && r.timeline.energy.get(obj);
        return { pos: { x: 0, y: v.zero, z: 0 }, ...v, maxPos: tl ? tl.maxPos : 0, maxNeg: tl ? tl.maxNeg : 0 };
    },
    /** The reference level of Ug, dashed across the scene, when it is set or dragged. */
    render(obj, st, ctx, g) {
        if (obj.zero === undefined && obj.drag === undefined) return;
        const v = ctx.r.view;
        const a = ctx.map({ x: v.xMin, y: st.zero }), b = ctx.map({ x: v.xMax, y: st.zero });
        ctx.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: 'mp-ink', 'stroke-width': 1.2, 'stroke-dasharray': '6 5', opacity: 0.7 }, g);
        // A wide transparent line is easier to grab
        if (obj.drag !== undefined) ctx.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: 'transparent', 'stroke-width': 14 }, g);
        ctx.text(a.x + 6, a.y - 4, '$U_g = 0$', { anchor: 'start', baseline: 'auto', color: ctx.ink, size: 13, parent: g });
    },
    /** Bar chart in its own panel; one scale over the whole motion. */
    renderPanel(obj, st, ctx, host) {
        const r = ctx.r;
        const bars = st.bars.slice();
        if (obj.total === true) bars.push({ key: 'E', label: TEX.E, value: st.E, outline: true });
        const n = bars.length;
        const barW = 30, gap = 18, padX = 18;
        const W = Math.max(150, padX * 2 + n * barW + (n - 1) * gap);
        const H = obj.size !== undefined ? r.num(obj.size, 'energy size') : PANEL_H;
        const values = bars.map(b => b.value).filter(isFinite);
        // The range of the whole run, so bars keep one scale while time runs
        const up = Math.max(st.maxPos || 0, ...values, 0);
        const down = Math.max(st.maxNeg || 0, ...values.map(v => -v), 0);
        // Room under the lowest negative bar for its value, above the names
        const top = 24, bottom = down > 1e-3 * up ? 46 : 30;
        const k = (H - top - bottom) / Math.max(up + down, 1e-9);
        const base = top + up * k;

        const panel = document.createElement('figure');
        panel.className = 'matephis-physics-fbd matephis-physics-energy';
        const svg = createSvgElement('svg', {
            width: W, height: H, viewBox: `0 0 ${W} ${H}`,
            class: 'matephis-plot-svg matephis-physics-svg', role: 'img', 'aria-label': 'Grafico a barre delle energie',
        });
        svg.style.fontFamily = 'var(--mp-font-plot, monospace)';
        // Its own size: a long caption must not stretch the chart
        svg.style.width = `${W}px`;
        panel.appendChild(svg);
        host.appendChild(panel);
        const g = createSvgElement('g', {});
        svg.appendChild(g);

        const unitOf = unitFor(r.config, 'energy');
        const unit = obj.unit !== undefined ? String(obj.unit) : unitOf.label;
        const digits = obj.digits !== undefined ? r.num(obj.digits, 'energy digits') : 1;
        const colors = energyColors(ctx);
        ctx.svg('line', { x1: padX / 2, y1: base, x2: W - padX / 2, y2: base, class: 'mp-ink', 'stroke-width': 1.2 }, g);
        bars.forEach((b, i) => {
            const x = padX + i * (barW + gap);
            const v = isFinite(b.value) ? b.value : 0;
            const h = Math.abs(v) * k;
            const y = v >= 0 ? base - h : base;
            const color = b.outline ? ctx.ink : b.color ? ctx.color(b.color) : colors[b.key] || ctx.paletteColor(0);
            ctx.svg('rect', b.outline
                ? { x, y, width: barW, height: Math.max(h, 0.5), fill: 'none', stroke: color, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }
                : { x, y, width: barW, height: Math.max(h, 0.5), fill: color, opacity: 0.85 }, g);
            ctx.text(x + barW / 2, H - 17, `$${b.label}$`, { anchor: 'middle', baseline: 'hanging', color: b.outline ? ctx.ink : color, size: 14, parent: g });
            const vy = v >= 0 ? y - 4 : y + h + 4;
            ctx.text(x + barW / 2, vy, showNumber(v / unitOf.value, digits), { anchor: 'middle', baseline: v >= 0 ? 'auto' : 'hanging', color: ctx.ink, size: 11, parent: g });
        });
        const cap = document.createElement('figcaption');
        cap.textContent = obj.label !== undefined ? `${obj.label} (${unit})` : `Energia (${unit})`;
        panel.appendChild(cap);
    },
};

/** Colours of the energies, the same in every chart. */
function energyColors(ctx) {
    return {
        K: ctx.roleColor('kinetic'), Kr: ctx.paletteColor(0), Ug: ctx.roleColor('gravitational'), Uel: ctx.roleColor('elastic'),
        Q: ctx.roleColor('heat'), Uint: ctx.roleColor('heat'), W: ctx.kindColor('force'),
    };
}

/**
 * Work–energy bar chart ("diagramma dell'energia"): the energies of a system
 * at the start, the work done on it from outside, the energies at the end.
 *
 *   { "type": "energy-chart", "initial": { "Ug": "m*g*h" }, "work": "F*d",
 *     "final": { "K": "...", "Uint": "..." } }
 *   { "type": "energy-chart", "of": "A", "from": 0, "to": 2 }
 *
 * With "of" the values come from the motion ("to": "now" follows the clock,
 * the default when there is one); "bars" chooses the energies. Uint, the
 * growth of internal energy, is what is missing in the balance unless given.
 * "blank": true leaves the columns empty, for the student to fill in.
 */
const CHART_KEYS = ['K', 'Kr', 'Ug', 'Uel'];

const energyChart = {
    keys: ['of', 'from', 'to', 'initial', 'work', 'final', 'bars', 'zero', 'blank', 'showValues', 'equation', 'unit', 'digits', 'size', 'button'],
    layer: 'annotations',
    anchorNames: [],
    panel: true,
    resolve(obj, r) {
        const where = 'energy-chart';
        const read = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).map(([k, v]) => [k, r.num(v, `${where} ${k}`)]));
        let initial = read(obj.initial), final = read(obj.final), work = obj.work !== undefined ? r.num(obj.work, `${where} work`) : 0;
        if (obj.of !== undefined) {
            const ids = listOf(obj.of);
            if (ids.some(id => !r.objectById(id))) { r.warn(`${where}: 'of' must be the id of a body (or a list of ids)`); return null; }
            const tl = r.timeline;
            const got = tl && tl.charts && tl.charts.get(obj);
            if (!got) return null;
            const now = () => ({ ...mechanicalEnergy({ of: obj.of, zero: obj.zero, bars: obj.bars || CHART_KEYS }, r), W: externalWork(obj, r, tl.t) });
            const end = got.final || now();
            const pick = (e) => Object.fromEntries(CHART_KEYS.map(k => [k, e[k]]));
            initial = { ...pick(got.initial), ...initial };
            final = { ...pick(end), ...final };
            if (obj.work === undefined) work = end.W - got.initial.W;
        }
        const sum = (e) => Object.entries(e).reduce((s, [k, v]) => (k === 'Uint' ? s : s + (isFinite(v) ? v : 0)), 0);
        const gap = sum(initial) + work - sum(final);
        const size = Math.max(...Object.values(initial).map(Math.abs), ...Object.values(final).map(Math.abs), Math.abs(work), 1e-12);
        if (final.Uint === undefined) final.Uint = Math.abs(gap) < 1e-3 * size ? 0 : gap;
        else if (Math.abs(gap - final.Uint) > 0.01 * size) r.warn(`${where}: the energies do not balance: initial + work − final = ${+(gap - final.Uint).toPrecision(3)} J too much`);
        if (final.Uint < -1e-3 * size) r.warn(`${where}: the final energy is larger than the initial one plus the work: a force that does work is missing`);
        const tl = r.timeline && r.timeline.charts && r.timeline.charts.get(obj);
        return { pos: { x: 0, y: 0, z: 0 }, initial, work, final, top: tl ? tl.top : 0, low: tl ? tl.low : 0 };
    },
    render() {},
    renderPanel(obj, st, ctx, host) {
        const r = ctx.r;
        // The energies to show: those asked for, else those that are not zero at some moment
        const used = (k) => [st.initial[k], st.final[k]].some(v => v !== undefined && Math.abs(v) > 1e-9);
        let keys = Array.isArray(obj.bars) ? obj.bars.filter(k => CHART_KEYS.includes(k)) : CHART_KEYS.filter(k => used(k) || (k in (obj.initial || {})) || (k in (obj.final || {})));
        if (!keys.length) keys = ['K', 'Ug'];
        const asked = Array.isArray(obj.bars) ? obj.bars : [];
        const heat = asked.includes('Uint') || !Array.isArray(obj.bars);
        const showW = asked.includes('W') || !Array.isArray(obj.bars);
        const blank = obj.blank === true;
        const sides = [
            { title: 'Iniziale', bars: keys.map(k => ({ key: k, tex: `${TEX[k]}`, sub: 'i', value: st.initial[k] || 0 })) },
            ...(showW ? [{ title: 'Lavoro', bars: [{ key: 'W', tex: 'W', value: st.work }], op: '+' }] : []),
            { title: 'Finale', op: '=', bars: [...keys.map(k => ({ key: k, tex: `${TEX[k]}`, sub: 'f', value: st.final[k] || 0 })), ...(heat ? [{ key: 'Uint', tex: TEX.Uint, value: st.final.Uint || 0 }] : [])] },
        ];
        const barW = 26, gap = 14, opW = 30, padX = 14, top = 40, bottom = 34;
        const H = obj.size !== undefined ? r.num(obj.size, 'energy-chart size') : 210;
        const widthOf = (s) => s.bars.length * barW + (s.bars.length - 1) * gap;
        const W = Math.max(200, padX * 2 + sides.reduce((s, x) => s + widthOf(x), 0) + (sides.length - 1) * (opW + gap));
        const values = sides.flatMap(s => s.bars.map(b => b.value)).filter(isFinite);
        const up = blank ? 1 : Math.max(st.top, ...values, 0), down = blank ? 0 : Math.max(st.low, ...values.map(v => -v), 0);
        const k = (H - top - bottom - (down > 1e-3 * up ? 14 : 0)) / Math.max(up + down, 1e-12);
        const base = top + up * k;

        const panel = document.createElement('figure');
        panel.className = 'matephis-physics-fbd matephis-physics-energy';
        const eq = `${sides.map(s => (s.op ? ` ${s.op} ` : '') + s.bars.map(b => `${b.tex.replace(/_(\{?)(\w+)\}?$/, (m, q, x) => `_{${x}${b.sub ? `,${b.sub}` : ''}}`)}${/_/.test(b.tex) || !b.sub ? '' : `_${b.sub}`}`).join(' + ')).join('')}`;
        const svg = createSvgElement('svg', {
            width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: 'matephis-plot-svg matephis-physics-svg', role: 'img',
            'aria-label': `Diagramma dell'energia: ${sides.map(s => `${s.title.toLowerCase()} ${s.bars.map(b => `${b.key} ${blank ? '…' : showNumber(b.value, 1)}`).join(', ')}`).join('; ')}`,
        });
        svg.style.fontFamily = 'var(--mp-font-plot, monospace)';
        svg.style.width = `${W}px`;
        panel.appendChild(svg);
        host.appendChild(panel);
        const g = createSvgElement('g', {});
        svg.appendChild(g);
        const unitOf = unitFor(r.config, 'energy');
        const digits = obj.digits !== undefined ? r.num(obj.digits, 'energy-chart digits') : 1;
        const colors = energyColors(ctx);
        let x = padX;
        sides.forEach(s => {
            if (s.op) {
                ctx.text(x + opW / 2 - gap / 2, base - 10, s.op, { anchor: 'middle', baseline: 'middle', color: ctx.ink, size: 18, parent: g });
                x += opW;
            }
            const w = widthOf(s);
            ctx.svg('line', { x1: x - 5, y1: base, x2: x + w + 5, y2: base, class: 'mp-ink', 'stroke-width': 1.2 }, g);
            ctx.text(x + w / 2, 6, s.title, { anchor: 'middle', baseline: 'hanging', color: ctx.ink, size: 12, parent: g });
            s.bars.forEach((b, i) => {
                const bx = x + i * (barW + gap), v = isFinite(b.value) ? b.value : 0, h = Math.abs(v) * k, y = v >= 0 ? base - h : base;
                const color = colors[b.key];
                if (blank) ctx.svg('rect', { x: bx, y: top, width: barW, height: base - top, fill: 'none', class: 'mp-ink', 'stroke-width': 0.8, 'stroke-dasharray': '3 3', opacity: 0.6 }, g);
                else ctx.svg('rect', { x: bx, y, width: barW, height: Math.max(h, 0.5), fill: color, opacity: 0.85 }, g);
                ctx.text(bx + barW / 2, H - bottom + 13, `$${b.tex}$`, { anchor: 'middle', baseline: 'hanging', color: blank ? ctx.ink : color, size: 13, parent: g });
                if (!blank && obj.showValues !== false) ctx.text(bx + barW / 2, v >= 0 ? y - 4 : y + h + 4, showNumber(v / unitOf.value, digits), { anchor: 'middle', baseline: v >= 0 ? 'auto' : 'hanging', color: ctx.ink, size: 11, parent: g });
            });
            x += w + gap;
        });
        const cap = document.createElement('figcaption');
        const unit = obj.unit !== undefined ? String(obj.unit) : unitOf.label;
        cap.textContent = obj.label !== undefined ? `${obj.label}${blank ? '' : ` (${unit})`}` : `Diagramma dell'energia${blank ? '' : ` (${unit})`}`;
        panel.appendChild(cap);
        if (obj.equation) {
            const line = document.createElement('figcaption');
            line.textContent = `$${eq}$`;
            panel.appendChild(line);
            typesetElements([line]);
        }
    },
};

export const ENERGY_TYPES = { energy, 'energy-chart': energyChart };
