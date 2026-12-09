/**
 * Plot chrome colours (grid, axes, numbers, halo, legend box) from the UI tokens (#123,
 * docs/ui-guidelines.md: canvas and SVG drawing read colours at run time). The SVG gets the
 * resolved colour, so a downloaded or exported picture keeps it without the page's CSS.
 *
 *   --mp-plot-axis    axes, arrows, axis labels
 *   --mp-plot-grid    grid lines (drawn at the grid's own opacity)
 *   --mp-plot-text    numbers on the axes
 *   --mp-plot-halo    the outline that keeps text readable over the grid
 *   --mp-plot-bg      the plot's background (legend box, exported picture)
 *   --mp-plot-border  the legend box's line
 *   --mp-muted        numbers held at the edge when the axis is off screen
 *
 * Data colours (curves, points, the note colour names) are not here: they come from
 * config.js palettes (#103).
 */

/** Today's colours, for a host without a DOM (tests, export workers) or a plot whose theme differs from its page's. */
export const FALLBACK = {
    light: { axis: '#333', grid: '#808080', text: '#666', muted: '#999', halo: '#fff', bg: '#fff', border: '#eee' },
    dark: { axis: '#e2e8f0', grid: '#404040', text: '#e2e8f0', muted: '#999', halo: '#181818', bg: '#181818', border: '#333' },
};

const TOKENS = { axis: '--mp-plot-axis', grid: '--mp-plot-grid', text: '--mp-plot-text', muted: '--mp-muted', halo: '--mp-plot-halo', bg: '--mp-plot-bg', border: '--mp-plot-border' };

/** The theme the element's CSS is in: its nearest [data-theme], else the page's. */
function themeOf(el) {
    const host = el && el.closest ? el.closest('[data-theme]') : null;
    const t = host ? host.getAttribute('data-theme') : (typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') : null);
    return t === 'dark' ? 'dark' : 'light';
}

/**
 * The chrome colours for a plot (or a physics/sets scene): tokens read from its wrapper,
 * once per theme. host needs _isDark() and, in a page, wrapper.
 * @returns {{axis: string, grid: string, text: string, muted: string, halo: string, bg: string, border: string}}
 */
export function chromeColors(host) {
    const dark = typeof host._isDark === 'function' ? !!host._isDark() : false;
    const key = dark ? 'dark' : 'light';
    const cache = host._chromeCache;
    if (cache && cache.key === key) return cache.colors;
    const el = host.wrapper || (typeof document !== 'undefined' ? document.documentElement : null);
    const colors = { ...FALLBACK[key] };
    // Tokens only when the CSS around the plot is in the plot's theme ("theme": "dark" on a light page keeps the fallback)
    if (el && el.isConnected && typeof getComputedStyle === 'function' && themeOf(el) === key) {
        const cs = getComputedStyle(el);
        for (const k in TOKENS) {
            const v = cs.getPropertyValue(TOKENS[k]).trim();
            if (v) colors[k] = v;
        }
    }
    // Before the wrapper is in the page nothing is cached, so the first real draw reads the tokens
    if (el && el.isConnected) host._chromeCache = { key, colors };
    return colors;
}

/** Forget the colours read (theme or palette changed). */
export function resetChrome(host) {
    host._chromeCache = null;
}
