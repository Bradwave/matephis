/**
 * Units and numbers shown to the reader.
 *
 * Scenes are computed in SI units. "units" changes how times, lengths,
 * velocities... are written, for motions that are not of a human size:
 *
 *   "units": { "time": "giorni", "length": "km", "velocity": "km/s",
 *              "energy": { "label": "TJ", "value": 1e12 } }
 *
 * It applies to the clock, to the time axis of graphs, to the values of
 * vectors and dimensions, and to readouts of a single property ("A.speed").
 * Numbers from a million up are written in powers of ten.
 */
import { formatNumber } from '../../matephis-plot-src/parser/expression-parser.js';

const YEAR = 365.25 * 86400;
const KNOWN = {
    s: 1, ms: 1e-3, min: 60, h: 3600, d: 86400, giorni: 86400, mesi: YEAR / 12, anni: YEAR,
    m: 1, cm: 1e-2, mm: 1e-3, km: 1e3, Mm: 1e6, Gm: 1e9, UA: 1.495978707e11, AU: 1.495978707e11,
    'm/s': 1, 'km/s': 1e3, 'km/h': 1 / 3.6, 'm/s²': 1, 'mm/s²': 1e-3,
    N: 1, kN: 1e3, MN: 1e6, J: 1, kJ: 1e3, MJ: 1e6, GJ: 1e9, W: 1, kW: 1e3,
};

/** SI units of the quantities "units" can change. */
export const SI = { time: 's', length: 'm', velocity: 'm/s', acceleration: 'm/s²', force: 'N', momentum: 'kg·m/s', energy: 'J', power: 'W' };

/**
 * The unit a quantity is shown in: { label, value }, value being its size in SI.
 * @param {object} config - scene root config
 * @param {string} quantity - a key of SI
 */
export function unitFor(config, quantity) {
    const u = config && config.units && typeof config.units === 'object' ? config.units[quantity] : undefined;
    if (typeof u === 'string' && KNOWN[u] > 0) return { label: u, value: KNOWN[u] };
    if (u && typeof u === 'object' && Number(u.value) > 0) return { label: String(u.label !== undefined ? u.label : ''), value: Number(u.value) };
    return { label: SI[quantity] || '', value: 1 };
}

/** Problems in "units", as warnings. */
export function unitWarnings(units) {
    if (units === undefined) return [];
    if (!units || typeof units !== 'object') return ['units must be an object, like { "time": "h", "length": "km" }'];
    return Object.entries(units).flatMap(([k, u]) => {
        if (!SI[k]) return [`units: '${k}' is not one of ${Object.keys(SI).join(', ')}`];
        if ((typeof u === 'string' && KNOWN[u]) || (u && typeof u === 'object' && Number(u.value) > 0)) return [];
        return [`units ${k}: '${typeof u === 'string' ? u : JSON.stringify(u)}' is not known: use ${Object.keys(KNOWN).join(', ')}, or { "label": "...", "value": <its size in SI> }`];
    });
}

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

/** "5.97·10²⁴" */
export function scientific(v, digits = 2) {
    if (!isFinite(v) || v === 0) return String(v);
    let e = Math.floor(Math.log10(Math.abs(v)));
    let m = v / 10 ** e;
    if (Math.abs(+m.toFixed(digits)) >= 10) { m /= 10; e += 1; }
    return `${m.toFixed(digits)}·10${String(e).split('').map(c => SUP[c]).join('')}`;
}

/** A number for the reader: as formatNumber, in powers of ten when large ("sci": true: always). */
export function showNumber(v, digits = 2, sci = false) {
    return sci || Math.abs(v) >= 1e6 ? scientific(v, Math.max(1, digits)) : formatNumber(v, digits);
}
