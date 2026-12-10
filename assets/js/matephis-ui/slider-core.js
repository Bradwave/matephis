/**
 * mp-slider, the numbers (#99, docs/ui-guidelines.md §4.1). No DOM here: slider.js draws,
 * this file decides what a value may be. Every path that changes a value (drag, keys, ‹ ›,
 * typing, play) goes through snap(), so the value never leaves [min, max] and always has
 * the step's decimals.
 *
 * A spec is { min, max, step, unit?, decimals? } with numbers; step may be 'any' (two
 * decimals). decimals, when given, is how many the value shows (the plot's "round"); the
 * grid still comes from the step.
 */

/** Fractional digits of a finite number (0 for integers and 0). */
function fracDigits(n) {
    const a = Math.abs(+n);
    if (!Number.isFinite(a) || a === 0) return 0;
    const s = String(a);
    const e = s.match(/e-(\d+)$/i);
    if (e) return +e[1] + ((s.split('e')[0].split('.')[1] || '').length);
    return (s.split('.')[1] || '').length;
}

/** Decimals a step allows: 0.01 → 2, 5 → 0, 2.5 → 1, 1e-3 → 3, 'any' → 2. */
export function decimals(step) {
    if (step === 'any' || !(+step > 0)) return 2;
    return fracDigits(+step);
}

/** Decimals the value shows: the spec's own, else the step's. */
export const shown = (spec) => (typeof spec.decimals === 'number' && spec.decimals >= 0 ? Math.min(12, Math.floor(spec.decimals)) : decimals(spec.step));

/**
 * Decimals a snapped value is rounded to: enough for the step, for a min off the step's
 * grid (0.05 + k·0.1 or -0.005 + k·0.1) and for what is shown. Only removes float noise.
 */
function places(spec) {
    const m = Number.isFinite(+spec.min) ? fracDigits(+(+spec.min).toPrecision(12)) : 0;
    const st = spec.step === 'any' || !(+spec.step > 0) ? 2 : fracDigits(+(+spec.step).toPrecision(12));
    return Math.min(12, Math.max(st, m, shown(spec)));
}

/** The step as a number ('any' moves by one hundredth). */
export const stepOf = (spec) => (spec.step === 'any' || !(+spec.step > 0) ? 0.01 : +spec.step);

/**
 * The value the slider can hold nearest to v: clamped to [min, max], on the grid
 * min + k·step, rounded to the step's decimals (no 0.30000000000000004), never past max
 * when max is off the grid. NaN gives min.
 */
export function snap(v, spec) {
    const min = Math.min(+spec.min, +spec.max);
    const max = Math.max(+spec.min, +spec.max);
    const d = places(spec);
    v = +v;
    if (Number.isNaN(v)) return min;
    v = Math.min(max, Math.max(min, v));
    if (spec.step !== 'any' && +spec.step > 0) {
        const st = +spec.step;
        let k = Math.round((v - min) / st);
        if (min + k * st > max + st * 1e-9) k -= 1;
        v = min + k * st;
    }
    v = +v.toFixed(d);
    v = Math.min(max, Math.max(min, v));
    return Object.is(v, -0) ? 0 : v;
}

/**
 * v kept inside [min, max] but off the grid: for values set from code that the step does
 * not reach (an animation's own speed, a start value such as π).
 */
export function clamp(v, spec) {
    const min = Math.min(+spec.min, +spec.max);
    const max = Math.max(+spec.min, +spec.max);
    v = +v;
    if (Number.isNaN(v)) return min;
    v = Math.min(max, Math.max(min, v));
    return Object.is(v, -0) ? 0 : v;
}

/** The value as shown: always the same decimals (shown()), a real minus sign, never "−0". */
export function format(v, spec) {
    let t = (+v).toFixed(shown(spec));
    if (/^-0(\.0*)?$/.test(t)) t = t.slice(1);
    return t.replace('-', '−');
}

/** What the user typed, as a number: "−1,5" → -1.5. */
export const parse = (t) => parseFloat(String(t).replace(/−/g, '-').replace(/,/g, '.'));

/** Decimals accepted while typing: at least what is shown and what the step allows. */
const inputDecimals = (spec) => (spec.step === 'any' || !(+spec.step > 0) ? shown(spec) : Math.max(shown(spec), decimals(spec.step)));

/** Longest text the field may hold: the longer bound, as typed (ASCII minus). */
export function maxChars(spec) {
    const minS = clean(format(spec.min, spec), spec, Infinity);
    const maxS = clean(format(spec.max, spec), spec, Infinity);
    const extraNeg = spec.min < 0 && !minS.startsWith('-') ? 1 : 0;
    const extraDec = Math.max(0, inputDecimals(spec) - shown(spec));
    const sepBonus = extraDec > 0 && shown(spec) === 0 ? 1 : 0;
    return Math.max(minS.length + extraNeg, maxS.length) + extraDec + sepBonus;
}

/**
 * Only what the slider can hold: digits, one separator (a comma becomes a point), at most
 * the step's decimals, a minus only when min < 0, and no more characters than the longest
 * bound.
 */
export function clean(t, spec, limit = maxChars(spec)) {
    const d = inputDecimals(spec);
    t = String(t).replace(/−/g, '-').replace(/,/g, '.');
    const neg = spec.min < 0 && t.trimStart().startsWith('-');
    t = t.replace(/[^0-9.]/g, '');
    const i = t.indexOf('.');
    if (i >= 0) t = d ? t.slice(0, i + 1) + t.slice(i + 1).replace(/\./g, '').slice(0, d) : t.slice(0, i);
    return ((neg ? '-' : '') + t).slice(0, limit);
}

/** Width of the value box in ch: the longer bound plus half a character. */
export const boxCh = (spec) => Math.max(format(spec.min, spec).length, format(spec.max, spec).length) + 0.5;

/** Where the fill starts, 0..1: at zero when the range crosses zero, otherwise at min. */
export const origin = (spec) => (spec.min < 0 && spec.max > 0 ? -spec.min / (spec.max - spec.min) : 0);

/** Ticks show with 24 steps or fewer; returns their count (0 = none). */
export function tickCount(spec) {
    if (spec.step === 'any') return 0;
    const n = Math.round((spec.max - spec.min) / stepOf(spec));
    return n > 0 && n <= 24 ? n : 0;
}

/** A short name (a, k, θ) fits on one row; anything longer stacks above the track. */
export const isShort = (label) => [...String(label)].length <= 3;

/**
 * Layout from one width measurement (px, already divided by the UI scale):
 * one row only for a short name in a panel 380 px or wider; min/max at the track ends
 * when a stacked slider has 460 px, under the track otherwise.
 */
export function layout(label, width) {
    const stacked = !isShort(label) || width < 380;
    return { stacked, bounds: stacked && width >= 460 ? 'ends' : 'under' };
}

/**
 * The text being typed, read against the bounds: the value it commits to (snapped and
 * clamped) and whether it is out of range (shown in red). Empty or "-" → null.
 */
export function preview(text, spec) {
    const n = parse(text);
    if (Number.isNaN(n)) return null;
    return { value: snap(n, spec), out: n < spec.min || n > spec.max };
}
