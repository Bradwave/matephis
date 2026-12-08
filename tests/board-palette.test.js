import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { COLORS, DATA } from '../assets/js/matephis-palette-src/palette.js';
import {
    PEN_COLORS,
    LEGACY_PEN_COLORS,
    HIGHLIGHTER_COLORS,
    resolveInkColor,
    withAlpha,
} from '../assets/js/matephis-board-src/ink/palette.js';

const SRC = new URL('../assets/js/matephis-board-src/', import.meta.url).pathname;
const files = (dir) => readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === 'bench' ? [] : files(p);
    return p.endsWith('.js') ? [p] : [];
});

describe('board colours from the site palette (#104)', () => {
    it('keeps every saved pen id drawable in both themes', () => {
        for (const id of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
            for (const theme of ['light', 'dark']) {
                expect(resolveInkColor(id, theme), `pen ${id} ${theme}`).toMatch(/^#[0-9A-F]{6}$/);
            }
        }
        // retired pens resolve to their nearest palette colour but are not offered
        expect(resolveInkColor(6, 'light')).toBe(COLORS.light['pine-deep']);
        expect(resolveInkColor(7, 'dark')).toBe(COLORS.dark['sunrise-deep']);
        expect(resolveInkColor(8, 'light')).toBe(COLORS.light['lavender-deep']);
        expect(PEN_COLORS.map((p) => p.id)).not.toContain(6);
        expect(LEGACY_PEN_COLORS.map((p) => p.id)).toEqual([6, 7, 8]);
    });

    it('offers the palette pens in palette order, quick ones first', () => {
        expect(PEN_COLORS.map((p) => p.id)).toEqual(DATA.boardPens.map((p) => p.id));
        expect(PEN_COLORS.filter((p) => p.quick).map((p) => p.color))
            .toEqual(['grey-title', 'red', 'lake', 'pine', 'sunrise']);
        for (const p of PEN_COLORS) {
            expect(p.light).toBe(COLORS.light[p.color]);
            expect(p.dark).toBe(COLORS.dark[p.color]);
        }
        const ids = [...PEN_COLORS, ...LEGACY_PEN_COLORS].map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('takes all four highlighters from the palette, translucent', () => {
        expect(HIGHLIGHTER_COLORS.map((h) => h.id)).toEqual(['h0', 'h1', 'h2', 'h3']);
        expect(resolveInkColor('h0', 'light')).toBe(withAlpha(COLORS.light['sunrise-soft'], 0.44));
        expect(resolveInkColor('h0', 'dark')).toBe(withAlpha(COLORS.dark.sunrise, 0.28));
        for (const h of HIGHLIGHTER_COLORS) {
            for (const theme of ['light', 'dark']) {
                const a = Number(/rgba\(\d+, \d+, \d+, ([\d.]+)\)/.exec(h[theme])[1]);
                expect(a).toBeGreaterThan(0.2);
                expect(a).toBeLessThan(0.5);
            }
        }
    });

    it('withAlpha turns a hex into rgba()', () => {
        expect(withAlpha('#B01A00', 0.06)).toBe('rgba(176, 26, 0, 0.06)');
    });

    it('has no hard-coded colour left in the board source', () => {
        const hex = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/;
        const offenders = [];
        for (const f of files(SRC)) {
            readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
                const code = line.replace(/\/\/.*$/, '');
                if (/^\s*\*/.test(line)) return;
                if (hex.test(code) && !/fill="#|href="#|url\(#|#board-/.test(code)) offenders.push(`${f.slice(SRC.length)}:${i + 1}`);
            });
        }
        expect(offenders).toEqual([]);
    });
});
