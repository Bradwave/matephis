// Palette build (#101): _data/palette.json -> assets/css/matephis-palette.css + assets/js/matephis-palette-src/palette.js
//
//   node tools/build/palette.mjs          write both files
//   node tools/build/palette.mjs --check  exit 1 if either file is out of date
//
// palette.json is the single source. The CSS holds layer-1 custom properties for both themes
// (:root and [data-theme="dark"]); the JS module holds the same colours resolved to hex, plus the
// data palettes, for canvas and SVG code that cannot read CSS. Keys starting with "$" are comments.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../../', import.meta.url);
export const SOURCE = '_data/palette.json';
export const CSS_OUT = 'assets/css/matephis-palette.css';
export const JS_OUT = 'assets/js/matephis-palette-src/palette.js';

const HEX = /^#[0-9A-Fa-f]{6}$/;
const STEPS = ['deep', 'base', 'soft', 'tint', 'wash'];
const THEMES = ['light', 'dark'];
const HEADER = 'Generated from _data/palette.json by tools/build/palette.mjs (npm run build:palette). Do not edit by hand.';

const entries = (obj) => Object.entries(obj).filter(([k]) => !k.startsWith('$'));
const strip = (v) => Array.isArray(v) ? v.map(strip)
    : v && typeof v === 'object' ? Object.fromEntries(entries(v).map(([k, x]) => [k, strip(x)])) : v;

/**
 * Flattens palette.json into ordered tokens: { name, light, dark }, where each value is a hex
 * colour or { ref: tokenName }. Throws on malformed values or unknown references.
 */
export function tokens(palette) {
    const out = [];
    const add = (name, pair) => {
        if (Array.isArray(pair) && pair.length !== 2) {
            throw new Error(`palette: ${name} pair must have length 2, got ${pair.length}`);
        }
        const [light, dark] = Array.isArray(pair) ? pair : [pair, pair];
        out.push({ name, light: parse(light), dark: parse(dark) });
    };
    const parse = (v) => {
        if (typeof v !== 'string') throw new Error(`palette: bad value ${JSON.stringify(v)}`);
        return HEX.test(v) ? v.toUpperCase() : { ref: refName(v) };
    };

    const stepSet = new Set(STEPS);
    for (const [step, pair] of entries(palette.greys)) add(`grey-${step}`, pair);
    for (const [hue, ramp] of entries(palette.accents)) {
        for (const [key] of entries(ramp)) {
            if (!stepSet.has(key)) throw new Error(`palette: ${hue} has unknown step ${key}`);
        }
        for (const step of STEPS) {
            if (!ramp[step]) throw new Error(`palette: ${hue} has no ${step} step`);
            add(step === 'base' ? hue : `${hue}-${step}`, ramp[step]);
        }
    }
    for (const [name, v] of entries(palette.status)) add(`status-${name}`, v);
    for (const [name, v] of entries(palette.difficulty)) add(`diff-${name}`, v);
    const data = palette.data;
    data.categorical.forEach((v, i) => add(`data-cat-${i + 1}`, v));
    for (const [name, v] of entries(data.physics)) add(`data-physics-${name}`, v);
    for (const [name, v] of entries(data.sets)) add(`data-sets-${name}`, v);

    const known = new Set(out.map((t) => t.name));
    for (const t of out) for (const th of THEMES) {
        if (t[th].ref && !known.has(t[th].ref)) throw new Error(`palette: ${t.name} refers to unknown ${t[th].ref}`);
    }
    // Every colour name in the data palettes must resolve too.
    const names = [...entries(data.names).map(([, v]) => v), ...data.plotCycle.map((c) => c.color),
        ...data.boardPens.map((p) => p.color), ...(data.boardPensLegacy || []).map((p) => p.color),
        ...(data.boardHighlighters || []).flatMap((h) => [h.light[0], h.dark[0]])];
    for (const n of names) if (!known.has(refName(n))) throw new Error(`palette: unknown colour ${n}`);
    for (const c of data.plotCycle) if (!(c.style in data.lineStyles)) throw new Error(`palette: unknown line style ${c.style}`);
    for (const h of data.boardHighlighters || []) {
        for (const th of THEMES) {
            const op = h[th]?.[1];
            if (typeof op !== 'number' || !Number.isFinite(op) || op < 0 || op > 1) {
                throw new Error(`palette: bad highlighter opacity for ${h.id}.${th}: ${op}`);
            }
        }
    }
    const penIds = [...data.boardPens, ...(data.boardPensLegacy || [])].map((p) => p.id);
    if (new Set(penIds).size !== penIds.length) throw new Error('palette: duplicate board pen id');
    return out;
}

/** "red" -> "red", "lake-deep" -> "lake-deep", "grey-muted" -> "grey-muted". */
const refName = (v) => v.replace(/-base$/, '');

/** Resolves every token to hex for one theme. */
export function resolve(list, theme) {
    const byName = new Map(list.map((t) => [t.name, t]));
    const seen = new Set();
    const get = (name) => {
        const v = byName.get(name)[theme];
        if (!v.ref) return v;
        if (seen.has(name)) throw new Error(`palette: reference loop at ${name}`);
        seen.add(name);
        const hex = get(v.ref);
        seen.delete(name);
        return hex;
    };
    return Object.fromEntries(list.map((t) => [t.name, get(t.name)]));
}

const cssValue = (v) => (v.ref ? `var(--${v.ref})` : v);

export function buildCss(palette) {
    const list = tokens(palette);
    const decl = (t, th) => `  --${t.name}: ${cssValue(t[th])};`;
    const light = list.map((t) => decl(t, 'light'));
    // Include var() reference tokens in [data-theme="dark"] so nested dark subtrees recompute
    // against the dark-theme targets instead of inheriting computed light hexes from :root.
    const dark = list.filter((t) => cssValue(t.light) !== cssValue(t.dark) || t.dark.ref).map((t) => decl(t, 'dark'));
    return `/* ${HEADER}
   Layer 1 of the colour system: named colours only. Components never read these directly;
   they read the --mp-* roles (layer 2), which point here. See docs/palette.md. */

:root,
[data-theme="light"] {
  color-scheme: light;
${light.join('\n')}
}

[data-theme="dark"] {
  color-scheme: dark;
${dark.join('\n')}
}
`;
}

export function buildJs(palette) {
    const list = tokens(palette);
    const colors = { light: resolve(list, 'light'), dark: resolve(list, 'dark') };
    const data = strip(palette.data);
    return `// ${HEADER}
// Layer-1 colours resolved to hex for both themes, and the data palettes, for canvas and SVG code.
// Colour names in DATA are palette names: resolve them with paletteColor(). See docs/palette.md.

export const COLORS = Object.freeze({
    light: Object.freeze(${JSON.stringify(colors.light, null, 4).replace(/\n/g, '\n    ')}),
    dark: Object.freeze(${JSON.stringify(colors.dark, null, 4).replace(/\n/g, '\n    ')}),
});

export const DATA = Object.freeze(${JSON.stringify(data, null, 4)});

/**
 * Hex for a palette name ("red", "lake-deep", "grey-muted") or a colour name notes may write
 * ("blue", "black"), in the given theme. Returns null for anything else.
 */
export function paletteColor(name, theme = 'light') {
    const isDark = theme === true || (typeof theme === 'string' && theme.trim().toLowerCase() === 'dark');
    const table = COLORS[isDark ? 'dark' : 'light'];
    if (typeof name !== 'string') return null;
    const key = name.trim().toLowerCase().replace(/-base$/, '');
    const alias = Object.prototype.hasOwnProperty.call(DATA.names, key) ? DATA.names[key] : key;
    return Object.prototype.hasOwnProperty.call(table, alias) ? table[alias] : null;
}

/** CSS reference to a palette colour, e.g. cssVar("lake") -> "var(--lake)". */
export function cssVar(name) {
    return \`var(--\${name})\`;
}
`;
}

export function readPalette() {
    return JSON.parse(readFileSync(new URL(SOURCE, ROOT), 'utf8'));
}

function main() {
    const palette = readPalette();
    const outputs = [[CSS_OUT, buildCss(palette)], [JS_OUT, buildJs(palette)]];
    if (process.argv.includes('--check')) {
        const stale = outputs.filter(([p, s]) => {
            try { return readFileSync(new URL(p, ROOT), 'utf8') !== s; } catch { return true; }
        });
        for (const [p] of stale) console.error(`palette: ${p} is out of date; run npm run build:palette`);
        process.exit(stale.length ? 1 : 0);
    }
    for (const [p, s] of outputs) {
        writeFileSync(new URL(p, ROOT), s);
        console.log(`palette: wrote ${p}`);
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
