/**
 * mp-select, the choices (#100, docs/ui-guidelines.md §4). No DOM here: select.js draws the
 * list, this file decides which option a key reaches. Options are given as two parallel
 * arrays, `labels` (strings) and `disabled` (booleans); a disabled option is never reached.
 */

/** Text for matching: lower case, no accents ("È" → "e"), no leading spaces. */
export const normalize = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trimStart();

/** The first (dir = 1) or last (dir = -1) option that can be chosen, or -1. */
export function edge(disabled, dir = 1) {
    const n = disabled.length;
    for (let k = 0; k < n; k++) {
        const i = dir > 0 ? k : n - 1 - k;
        if (!disabled[i]) return i;
    }
    return -1;
}

/**
 * The option `by` places after `from` (negative: before), skipping disabled ones and
 * stopping at the ends (no wrap, like a native list). From -1 (nothing active) a move
 * down reaches the first option and a move up the last.
 */
export function move(disabled, from, by) {
    const n = disabled.length;
    if (from < 0 || from >= n) return edge(disabled, by > 0 ? 1 : -1);
    const dir = by > 0 ? 1 : -1;
    let best = from;
    for (let i = from + dir, left = Math.abs(by); i >= 0 && i < n && left > 0; i += dir) {
        if (!disabled[i]) { best = i; left--; }
    }
    return best;
}

/**
 * Type-ahead: the option whose label starts with what was typed. Typing the same letter
 * again moves on to the next option with that letter ("m", "m" cycles through the m's);
 * a longer word is searched from the active option itself, so typing on refines it.
 * Returns -1 when nothing matches (the active option stays).
 */
export function typeAhead(labels, disabled, from, typed) {
    const q = normalize(typed);
    const n = labels.length;
    if (!q || !n) return -1;
    const same = [...q].every((c) => c === q[0]);
    const needle = same ? q[0] : q;
    const start = from < 0 ? 0 : from + (same ? 1 : 0);
    for (let k = 0; k < n; k++) {
        const i = (start + k) % n;
        if (!disabled[i] && normalize(labels[i]).startsWith(needle)) return i;
    }
    return -1;
}
