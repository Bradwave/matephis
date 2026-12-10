import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildCss, buildJs, readPalette, tokens, resolve, CSS_OUT, JS_OUT } from '../tools/build/palette.mjs';
import { COLORS, DATA, paletteColor, cssVar } from '../assets/js/matephis-palette-src/palette.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const palette = readPalette();

// WCAG relative luminance and contrast ratio.
const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
};

describe('palette (#101)', () => {
    it('generated files match _data/palette.json', () => {
        expect(read(CSS_OUT)).toBe(buildCss(palette));
        expect(read(JS_OUT)).toBe(buildJs(palette));
    });

    it('keeps the brand red', () => {
        expect(COLORS.light.red).toBe('#B01A00');
        expect(COLORS.dark.red).toBe('#FF523D');
    });

    it('gives every accent the five steps, in both themes', () => {
        for (const hue of ['red', 'lake', 'pine', 'sunrise', 'lavender']) {
            for (const name of [hue, `${hue}-deep`, `${hue}-soft`, `${hue}-tint`, `${hue}-wash`]) {
                expect(COLORS.light[name]).toMatch(/^#[0-9A-F]{6}$/);
                expect(COLORS.dark[name]).toMatch(/^#[0-9A-F]{6}$/);
            }
        }
    });

    it('defines every token in :root, and the dark block only overrides', () => {
        const css = read(CSS_OUT);
        const [root, dark] = css.split('[data-theme="dark"]');
        const declared = (s) => [...s.matchAll(/^\s+--([a-z0-9-]+):/gm)].map((m) => m[1]);
        const names = tokens(palette).map((t) => t.name);
        expect(declared(root)).toEqual(names);
        const darkNames = declared(dark);
        for (const n of darkNames) expect(names).toContain(n);
        // Reference tokens must also re-declare in [data-theme="dark"] so nested dark subtrees recompute
        for (const refName of ['status-error', 'status-info', 'diff-t-bg', 'data-physics-force']) {
            expect(darkNames, refName).toContain(refName);
        }
        expect(Object.keys(COLORS.light)).toEqual(names);
    });

    it('rejects unknown references, bad pairs, unknown accent steps, and invalid highlighter opacity', () => {
        const bad = structuredClone(palette);
        bad.status.success = 'teal';
        expect(() => tokens(bad)).toThrow(/unknown teal/);

        const badPair = structuredClone(palette);
        badPair.greys.bg = ['#FFFFFF', '#0F1114', '#000000'];
        expect(() => tokens(badPair)).toThrow(/length 2/);

        const badStep = structuredClone(palette);
        badStep.accents.red.ultra = ['#111111', '#222222'];
        expect(() => tokens(badStep)).toThrow(/unknown step ultra/);

        const badOp = structuredClone(palette);
        badOp.data.boardHighlighters[0].light[1] = 1.5;
        expect(() => tokens(badOp)).toThrow(/highlighter opacity/);
    });

    it('resolves palette names, -base aliases, case-insensitive themes, and freezes exports', () => {
        expect(paletteColor('lake')).toBe(COLORS.light.lake);
        expect(paletteColor('red-base')).toBe(COLORS.light.red);
        expect(paletteColor('blue', 'dark')).toBe(COLORS.dark.lake);
        expect(paletteColor('blue', 'DARK')).toBe(COLORS.dark.lake);
        expect(paletteColor('blue', true)).toBe(COLORS.dark.lake);
        expect(paletteColor('Black')).toBe(COLORS.light['grey-title']);
        expect(paletteColor('lake-deep', 'dark')).toBe(COLORS.dark['lake-deep']);
        expect(paletteColor('#ff0000')).toBeNull();
        expect(paletteColor('teal')).toBeNull();
        expect(cssVar('pine-tint')).toBe('var(--pine-tint)');
        expect(Object.isFrozen(COLORS)).toBe(true);
        expect(Object.isFrozen(COLORS.light)).toBe(true);
        expect(Object.isFrozen(DATA)).toBe(true);
    });

    it('keeps text greys and line colours legible', () => {
        for (const theme of ['light', 'dark']) {
            const c = COLORS[theme];
            const bg = c['grey-bg'];
            expect(contrast(c['grey-text'], bg)).toBeGreaterThanOrEqual(7);
            expect(contrast(c['grey-muted'], bg)).toBeGreaterThanOrEqual(4.5);
            for (const hue of ['red', 'lake', 'red-deep', 'lake-deep']) {
                expect(contrast(c[hue], bg)).toBeGreaterThanOrEqual(4.5);
            }
            for (const hue of ['pine', 'sunrise', 'lavender']) {
                expect(contrast(c[hue], bg)).toBeGreaterThanOrEqual(theme === 'dark' ? 4.5 : 2.9);
            }
        }
    });

    it('keeps difficulty chip text at 4.5:1 or more (including T and E)', () => {
        for (const theme of ['light', 'dark']) {
            const c = COLORS[theme];
            expect(contrast(c['diff-t-bg'], c['diff-t-fg'])).toBeGreaterThanOrEqual(4.5);
            expect(contrast(c['diff-e-bg'], c['diff-e-fg'])).toBeGreaterThanOrEqual(4.5);
            for (const chip of ['ee', 'f', 'pd', 'ad', 'd', 'td', 'ed']) {
                const fg = chip === 'ee' ? c['diff-ee-fg'] : c['diff-red-fg'];
                expect(contrast(c[`diff-${chip}-bg`], fg)).toBeGreaterThanOrEqual(4.5);
            }
            expect(contrast(c['diff-ee-f-bg'], c['diff-ee-f-fg'])).toBeGreaterThanOrEqual(4.5);
        }
    });

    it('data palettes name only palette colours', () => {
        const all = new Set(Object.keys(resolve(tokens(palette), 'light')));
        for (const c of DATA.plotCycle) {
            expect(all.has(c.color)).toBe(true);
            expect(DATA.lineStyles).toHaveProperty(c.style);
        }
        expect(DATA.plotCycle.slice(0, 6).map((c) => c.color)).toEqual(
            ['red', 'grey-title', 'red', 'grey-title', 'red', 'grey-title']);
        for (const p of DATA.boardPens.filter((x) => x.quick)) expect(all.has(p.color)).toBe(true);
        expect(DATA.boardPens.filter((x) => x.quick).map((p) => p.color))
            .toEqual(['grey-title', 'red', 'lake', 'pine', 'sunrise']);
        expect(DATA).not.toHaveProperty('$about');
    });

    it('is loaded by every layout before style.css', () => {
        for (const layout of ['_layouts/Post.html', '_layouts/Board.html', '_layouts/BoardBench.html']) {
            const html = read(layout);
            const at = html.indexOf('matephis-palette.css?v={{ site.data.engines.palette.css }}');
            expect(at).toBeGreaterThan(-1);
            expect(at).toBeLessThan(html.indexOf('style.css?v='));
        }
        expect(read('_data/engines.yml')).toMatch(/^palette:\n  css: "[\d.]+"/m);
    });

    it('UI roles (layer 2) hold only var() of the palette, all of which exist (#102)', () => {
        const tokensCss = read('assets/css/matephis-tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');
        expect(tokensCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
        const palette = new Set(Object.keys(COLORS.light));
        const roles = new Set([...tokensCss.matchAll(/--(mp-[a-z0-9-]+):/g)].map((m) => m[1]));
        for (const [, name] of tokensCss.matchAll(/var\(--([a-z0-9-]+)\)/g)) {
            expect(palette.has(name) || roles.has(name), name).toBe(true);
        }
    });

    it('keeps text on the accent and code colours legible (#102)', () => {
        for (const theme of ['light', 'dark']) {
            const c = COLORS[theme];
            expect(contrast(c['grey-bg'], c.red)).toBeGreaterThanOrEqual(4.5); // --mp-on-accent
            const code = c['grey-bg2'];
            const literals = theme === 'dark' ? ['lake-deep'] : ['lake', 'lake-deep'];
            for (const name of ['red', 'red-deep', 'grey-muted', 'grey-soft', 'grey-title', ...literals]) {
                expect(contrast(c[name], code), `${theme} ${name}`).toBeGreaterThanOrEqual(4.5);
            }
            for (const [fg, bg] of [['lake-deep', 'lake-wash'], ['pine-deep', 'pine-wash'], ['sunrise-deep', 'sunrise-wash'], ['red-deep', 'red-wash']]) {
                expect(contrast(c[fg], c[bg]), `${theme} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
            }
        }
    });
});
