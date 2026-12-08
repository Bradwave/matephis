/**
 * Ink palette for Matephis Board: pens and highlighters from the site palette
 * (_data/palette.json -> assets/js/matephis-palette-src/palette.js, #104).
 *
 * Pen and highlighter ids are saved in boards (stroke.color), so an id never changes
 * meaning: retired pens keep their id, resolve to their nearest palette colour, and
 * are left out of the tray.
 */
import { COLORS, DATA } from '../../matephis-palette-src/palette.js';

/** Palette colour as hex in the given theme ('light' | 'dark'). */
export function paletteHex(name, theme = 'light') {
    return COLORS[theme === 'dark' ? 'dark' : 'light'][name];
}

/** '#RRGGBB' + alpha -> 'rgba(r, g, b, a)'. */
export function withAlpha(hex, alpha) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

const penEntry = ({ id, name, color, quick = false }) => ({
    id, name, quick, color,
    light: paletteHex(color, 'light'),
    dark: paletteHex(color, 'dark'),
});

/** Pens in tray order: the quick ones first (always one tap away), then the tray. */
export const PEN_COLORS = DATA.boardPens.map(penEntry);

/** Retired pens: still drawn in old boards, never offered. */
export const LEGACY_PEN_COLORS = DATA.boardPensLegacy.map(penEntry);

export const HIGHLIGHTER_COLORS = DATA.boardHighlighters.map(({ id, name, light, dark }) => ({
    id, name,
    light: withAlpha(paletteHex(light[0], 'light'), light[1]),
    dark: withAlpha(paletteHex(dark[0], 'dark'), dark[1]),
}));

// World-space widths in millimeters (landscape A4 = 297 x 210 mm)
export const PEN_SIZES = [
    { id: 'xs', label: 'Sottile', width: 0.30 },
    { id: 'sm', label: 'Fine',    width: 0.45 },
    { id: 'md', label: 'Medio',   width: 0.70 },
    { id: 'lg', label: 'Spesso',  width: 1.05 },
];

export const HIGHLIGHTER_SIZES = [
    { id: 'sm', label: 'Sottile', width: 4.5 },
    { id: 'md', label: 'Medio',   width: 7.0 },
    { id: 'lg', label: 'Largo',   width: 10.5 },
];

export const ERASER_SIZES = [
    { id: 'xs', label: 'Precisa', radius: 1.0 },
    { id: 'sm', label: 'Fine',    radius: 3.0 },
    { id: 'md', label: 'Media',   radius: 7.0 },
    { id: 'lg', label: 'Ampia',   radius: 15.0 },
];

export const PEN_STYLES = [
    { id: 'solid',  label: 'Continua' },
    { id: 'dashed', label: 'Tratteggiata' },
    { id: 'dotted', label: 'Punteggiata' },
];

const PEN_COLOR_MAP = new Map([...PEN_COLORS, ...LEGACY_PEN_COLORS].map((c) => [c.id, c]));
const HIGHLIGHTER_COLOR_MAP = new Map(HIGHLIGHTER_COLORS.map((c) => [c.id, c]));

export function resolveInkColor(colorId, theme = 'light') {
    const mode = theme === 'dark' ? 'dark' : 'light';
    if (typeof colorId === 'number' && PEN_COLOR_MAP.has(colorId)) {
        return PEN_COLOR_MAP.get(colorId)[mode];
    }
    if (typeof colorId === 'string' && HIGHLIGHTER_COLOR_MAP.has(colorId)) {
        return HIGHLIGHTER_COLOR_MAP.get(colorId)[mode];
    }
    if (typeof colorId === 'string' && (colorId.startsWith('#') || colorId.startsWith('rgb'))) {
        return colorId;
    }
    return PEN_COLORS[0][mode];
}
