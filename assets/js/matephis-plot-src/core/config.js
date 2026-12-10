/**
 * Matephis Plot Configuration, Palettes & Validation
 */

import { COLORS, DATA } from '../../matephis-palette-src/palette.js';

export const VALID_ROOT_KEYS = [
    "width", "height", "aspectRatio", "cssWidth", "fullWidth", "align",
    "marginLeft", "marginRight", "border", "sliderBorder", "sliderLayout",
    "xlim", "ylim", "interactive", "theme", "legend", "legendWidth", "legendPosition",
    "padding", "marginBottom", "grid", "gridOpacity", "axisArrows", "axisLabels",
    "xStep", "yStep", "xStepSecondary", "yStepSecondary", "showSecondaryGrid", "showGrid",
    "xNumberStep", "yNumberStep", "showXNumbers", "showYNumbers",
    "showXAxis", "showYAxis",
    "showXTicks", "showYTicks", "secondaryGridOpacity",
    "sampleStep", "fontSize", "renderOrder", "params", "showSliders", "data", "labelWeight",
    "numberSize", "labelSize", "legendSize",
    "axisLabelWeight", "axisLabelStyle", "labelStyle", "axisLabelOffset", "axisUnitMeasures",
    "boxPlot", "boxPlotPartial", "constrainView", "boxNumbersInside",
    "pointSelection", "slopeSelection", "tangentSelection", "slopeLabel", "specifySlope", "showCoordinates",
    "derivativeTitle", "derivativeAutoY", "hideFunctions", "derivativeYScale", "showDerivative", "traceDerivative",
    "addDerivativePlot", "showDerivativeFunction", "showToolbar", "showDerivativeToolbar", "showPoints",
    "derivativeToggle", "derivativeYLim", "showDerivativePoint", "derivativeAspectRatio",
    "animate", "isDerivativePlot", "slopeUnitMeasure",
    "polar", "polarUnits", "polarStep", "xScale", "yScale",
    "complexMode", "draggablePoints", "equalAspect",
    "selectionColor", "selectionRadius", "selectionOutlineColor", "selectionOutlineWidth",
    "snapToPoints", "pointSelectionIcon", "slopeSelectionIcon", "tangentSelectionIcon",
    "title", "caption", "ariaLabel", "download", "sampleTolerance", "implicitResolution", "labelHalo"
];

export const VALID_DATA_KEYS = [
    "type", "fn", "implicit", "points", "x", "vector", "angle", "range", "domain",
    "parametric", "r", "series",
    "color", "width", "strokeWidth", "dash", "opacity", "fillColor", "strokeColor", "radius",
    "label", "labelAt", "labelOffset", "labelAnchor", "derivativeColor",
    "smoothness", "sampling", "showPoints", "pointColor", "pointRadius", "pointOpacity", "pointStroke", "pointStrokeWidth", "param",
    "freeCoordinates", "name", "from", "to", "arrow", "arrowSize",
    "components", "componentColor", "draggable", "snap", "showValue", "rightAngle",
    "fill", "fillOpacity", "id", "riemann",
    "liveFill" // set by hosts (physics graphs): the fill changes every frame, see updateFills
];

/** Keys of a multi-plot group block ({ "plots": [...] }). */
export const VALID_GROUP_KEYS = [
    "plots", "layout", "columns", "mobileColumns", "labels", "gap", "shared", "align", "cssWidth", "fullWidth",
    "marginBottom", "caption"
];

/**
 * Plot palettes as palette names (_data/palette.json, #103). Each slot keeps the meaning it had
 * before the palette (red1 brand red, summer2 navy, black4 a light grey, ...), so the numbered
 * names notes write ("red1", "summer6") still pick the nearest colour. The hex comes from the
 * palette, per theme.
 */
export const PALETTE_NAMES = {
    black: ['grey-title', 'grey-soft', 'grey-muted', 'grey-aux', 'grey-rule', 'grey-border'],
    red: ['red', 'red-deep', 'red-soft', 'sunrise-deep', 'sunrise', 'sunrise-soft'],
    sunburst: ['red-deep', 'red', 'red-soft', 'sunrise', 'sunrise-soft'],
    coastal: ['grey-title', 'grey-soft', 'grey-surface', 'red-soft', 'red'],
    seaside: ['lake-deep', 'lake-soft', 'pine', 'pine-soft', 'sunrise-soft'],
    default: ['lake', 'red', 'pine', 'sunrise', 'lavender'],
    summer: ['red', 'lake-deep', 'lake', 'lake-soft', 'sunrise-soft', 'sunrise', 'pine'],
};

/** WCAG relative luminance of a "#rrggbb" colour. */
function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map(i => {
        const v = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Dark-theme palette colours that read as lines on the dark background (3:1 or more): drawn as
 * they are. The few below ("lake-soft", "grey-rule", "grey-border") are lightened like any colour.
 */
const DARK_BG = luminance(COLORS.dark['grey-bg']);
const DARK_PALETTE_HEX = new Set(Object.values(COLORS.dark)
    .filter(h => (luminance(h) + 0.05) / (DARK_BG + 0.05) >= 3)
    .map(h => h.toLowerCase()));

/**
 * Returns palettes plus granular accessors (red1, red2, ...) and every palette colour by name
 * ("lake", "pine-deep") and by the names notes wrote before the palette ("blue", "green", "gray").
 * @param {boolean} [isDark=false]
 */
export function createPalettes(isDark = false) {
    const table = COLORS[isDark ? 'dark' : 'light'];
    const palettes = {};
    Object.keys(PALETTE_NAMES).forEach(key => {
        const hexes = PALETTE_NAMES[key].map(name => table[name]);
        palettes[key] = hexes;
        hexes.forEach((c, i) => { palettes[`${key}${i + 1}`] = c; });
    });
    Object.keys(table).forEach(name => { if (!(name in palettes)) palettes[name] = table[name]; });
    Object.keys(DATA.names).forEach(name => {
        if (name.startsWith('$') || name in palettes) return;
        palettes[name] = table[DATA.names[name]];
    });
    return palettes;
}

/**
 * The default cycle of a plot without "theme" (_data/palette.json data.plotCycle): red and ink
 * first, told apart by line style, then lake, sunrise, pine and lavender.
 * @returns {{color: string, style: string}} a palette name and a line style name
 */
export function cycleStyle(index) {
    const cycle = DATA.plotCycle;
    return cycle[((index % cycle.length) + cycle.length) % cycle.length];
}

/** SVG dasharray of a line style name ("dashed"), or null for anything else. */
export function lineStyleDash(name) {
    if (typeof name !== 'string') return null;
    const key = name.trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(DATA.lineStyles, key) && !key.startsWith('$') ? DATA.lineStyles[key] : null;
}

/** The colour list of a plot theme ("red", "summer"), or the default one. */
export function themePalette(palettes, theme) {
    const p = palettes[theme || 'red'];
    return Array.isArray(p) ? p : palettes.default;
}

/**
 * Validates a plot configuration. Returns a list of warning strings.
 * @param {object} config
 * @param {object} [palettes] - used to detect misspelled palette colors ("sumemr1")
 */
export function validateConfig(config, palettes = null) {
    const warnings = [];

    for (let key in config) {
        if (!VALID_ROOT_KEYS.includes(key)) warnings.push(`Unknown global option: '${key}'`);
    }

    const checkColor = (val, where) => {
        if (!palettes || typeof val !== 'string') return;
        // Looks like a palette reference (letters + optional number) but is neither a palette nor a CSS color name
        if (/^[a-z]+\d+$/i.test(val) && !palettes[val]) {
            warnings.push(`Unknown palette color '${val}' in ${where}`);
        }
    };

    if (config.data && Array.isArray(config.data)) {
        config.data.forEach((item, i) => {
            for (let key in item) {
                if (!VALID_DATA_KEYS.includes(key)) warnings.push(`Unknown data option in item ${i + 1}: '${key}'`);
            }
            const hasContent = item.fn || item.implicit || item.points || item.x !== undefined || item.vector ||
                item.type === 'vector' || item.angle || item.parametric || item.r || item.series;
            if (!hasContent) {
                warnings.push(`Data item ${i + 1} has no content (missing 'fn', 'points', 'implicit', 'x', 'vector', 'parametric', 'r' or 'angle').`);
            }
            ['color', 'fillColor', 'strokeColor', 'pointColor', 'pointStroke', 'derivativeColor', 'componentColor']
                .forEach(k => checkColor(item[k], `item ${i + 1} (${k})`));
        });
    }

    return warnings;
}

/** Parses "16:9", "3/2" or a number into a width/height ratio. */
export function parseAspectRatio(val) {
    if (val === undefined || val === null) return null;
    if (typeof val === 'string' && /[:/]/.test(val)) {
        const [w, h] = val.split(/[:/]/).map(parseFloat);
        return w > 0 && h > 0 ? w / h : null;
    }
    const r = parseFloat(val);
    return r > 0 ? r : null;
}

/** Converts a number to a CSS length ("12" -> "12px"), strings pass through. */
export function cssLength(val) {
    return typeof val === 'number' ? `${val}px` : val;
}

/** Lightens dark colors in dark mode so they stay readable. Dark-theme palette colours pass as they are. */
export function adaptColorForTheme(color, isDark) {
    if (!color || typeof color !== 'string' || !isDark) return color;
    const c = color.toLowerCase().trim();
    if (DARK_PALETTE_HEX.has(c)) return color;
    if (c === '#000' || c === '#000000' || c === 'black') return COLORS.dark['grey-title'];
    let hex = c;
    if (!hex.startsWith('#')) return color;
    hex = hex.slice(1);
    if (hex.length === 3) hex = hex.split('').map(ch => ch + ch).join('');
    if (hex.length !== 6 && hex.length !== 8) return color;
    const r = parseInt(hex.substring(0, 2), 16), g = parseInt(hex.substring(2, 4), 16), b = parseInt(hex.substring(4, 6), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (lum >= 0.42) return color;

    const rN = r / 255, gN = g / 255, bN = b / 255;
    const max = Math.max(rN, gN, bN), min = Math.min(rN, gN, bN);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === rN) h = (gN - bN) / d + (gN < bN ? 6 : 0);
        else if (max === gN) h = (bN - rN) / d + 2;
        else h = (rN - gN) / d + 4;
        h /= 6;
    }
    const L = Math.max(0.68, l * 2.0);
    const S = Math.min(0.9, Math.max(0.65, s));
    const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
    };
    const q = L < 0.5 ? L * (1 + S) : L + S - L * S;
    const p = 2 * L - q;
    return `rgb(${Math.round(hue2rgb(p, q, h + 1 / 3) * 255)}, ${Math.round(hue2rgb(p, q, h) * 255)}, ${Math.round(hue2rgb(p, q, h - 1 / 3) * 255)})`;
}
