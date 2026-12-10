// Engine data colours on the palette (#103): plot palettes, note colour names, physics and
// sets roles, and the board's plot swatches all come from _data/palette.json.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { COLORS, DATA } from '../assets/js/matephis-palette-src/palette.js';
import { createPalettes, themePalette, cycleStyle, lineStyleDash, adaptColorForTheme, PALETTE_NAMES, validateConfig } from '../assets/js/matephis-plot-src/core/config.js';
import { ROLE_COLORS } from '../assets/js/matephis-sets-src/core/scene.js';
import { PLOT_PALETTE_IDS, PLOT_SWATCHES } from '../assets/js/matephis-board-src/ui/plot-editor.js';
import { MatephisPlot } from '../assets/js/matephis-plot-src/core/plot.js';
import { MatephisPhysics } from '../assets/js/matephis-physics-src/core/scene.js';

const THEMES = ['light', 'dark'];
const OLD_LENGTHS = { black: 6, red: 6, sunburst: 5, coastal: 5, seaside: 5, default: 5, summer: 7 };

describe('plot palettes', () => {
    it('are palette names, with the slots notes number ("red1", "summer7")', () => {
        expect(Object.keys(PALETTE_NAMES).sort()).toEqual(Object.keys(OLD_LENGTHS).sort());
        for (const [key, names] of Object.entries(PALETTE_NAMES)) {
            expect(names).toHaveLength(OLD_LENGTHS[key]);
            names.forEach((n) => expect(COLORS.light[n], `${key}: ${n}`).toBeTruthy());
        }
    });

    it('resolve to the palette hex of each theme', () => {
        THEMES.forEach((t) => {
            const p = createPalettes(t === 'dark');
            for (const [key, names] of Object.entries(PALETTE_NAMES)) {
                expect(p[key]).toEqual(names.map((n) => COLORS[t][n]));
                names.forEach((n, i) => expect(p[`${key}${i + 1}`]).toBe(COLORS[t][n]));
            }
        });
    });

    it('keep the brand red first in the red and summer palettes', () => {
        expect(createPalettes(false).red1).toBe('#B01A00');
        expect(createPalettes(true).red1).toBe('#FF523D');
        expect(createPalettes(false).summer1).toBe('#B01A00');
    });

    it('fall back to the default palette for a theme that is a single colour', () => {
        const p = createPalettes(false);
        expect(themePalette(p, 'lake')).toBe(p.default);
        expect(themePalette(p, undefined)).toBe(p.red);
        expect(themePalette(p, 'summer')).toBe(p.summer);
    });
});

describe('default cycle', () => {
    it('is red and ink first, told apart by line style', () => {
        expect([0, 1, 2, 3, 4, 5].map((i) => [cycleStyle(i).color, cycleStyle(i).style])).toEqual([
            ['red', 'solid'], ['grey-title', 'solid'], ['red', 'dashed'], ['grey-title', 'dashed'], ['red', 'dotted'], ['grey-title', 'dotted'],
        ]);
        expect(cycleStyle(DATA.plotCycle.length)).toEqual(cycleStyle(0));
    });

    it('resolves every default cycle slot to a single hex colour (never an array)', () => {
        for (const isDark of [false, true]) {
            const fake = {
                config: {},
                palettes: createPalettes(isDark),
                _isDark: () => isDark,
                _adaptColorForTheme: (c) => adaptColorForTheme(c, isDark),
                _getColor: MatephisPlot.prototype._getColor,
            };
            for (let i = 0; i < DATA.plotCycle.length; i++) {
                const got = fake._getColor(i);
                expect(typeof got, `theme=${isDark} slot=${i}`).toBe('string');
                expect(got, `theme=${isDark} slot=${i}`).toMatch(/^#[0-9A-F]{6}$/i);
            }
            expect(fake._getColor(0)).toBe(COLORS[isDark ? 'dark' : 'light'].red);
        }
    });

    it('line style names are dasharrays', () => {
        expect(lineStyleDash('dashed')).toBe(DATA.lineStyles.dashed);
        expect(lineStyleDash('solid')).toBe('');
        expect(lineStyleDash('4,4')).toBe(null);
        expect(lineStyleDash('$about')).toBe(null);
    });
});

describe('note colour names', () => {
    it('every palette colour is a name, in both themes', () => {
        THEMES.forEach((t) => {
            const p = createPalettes(t === 'dark');
            ['lake', 'pine-deep', 'sunrise-soft', 'lavender', 'grey-muted'].forEach((n) => expect(p[n]).toBe(COLORS[t][n]));
        });
    });

    it('old names are aliases of the nearest palette colour', () => {
        THEMES.forEach((t) => {
            const p = createPalettes(t === 'dark');
            expect(p.blue).toBe(COLORS[t].lake);
            expect(p.green).toBe(COLORS[t].pine);
            expect(p.orange).toBe(COLORS[t].sunrise);
            expect(p.purple).toBe(COLORS[t].lavender);
            expect(p.gray).toBe(COLORS[t]['grey-muted']);
            expect(p.grey).toBe(COLORS[t]['grey-muted']);
            expect(p.ink).toBe(COLORS[t]['grey-title']);
            // "red" and "black" are palettes: the first colour is what a note gets
            expect(p.red[0]).toBe(COLORS[t].red);
            expect(p.black[0]).toBe(COLORS[t]['grey-title']);
        });
    });

    it('validate without warnings', () => {
        const cfg = { data: [{ fn: 'x', color: 'lake' }, { fn: 'x', color: 'red-deep' }, { fn: 'x', color: 'blue' }, { fn: 'x', color: 'summer6' }] };
        expect(validateConfig(cfg, createPalettes(false))).toEqual([]);
    });
});

describe('dark theme', () => {
    it('palette colours that read on the dark background pass unchanged, other dark colours are still lightened', () => {
        ['red', 'red-soft', 'lake', 'lake-deep', 'pine', 'sunrise', 'lavender', 'grey-title', 'grey-muted', 'grey-aux'].forEach((n) => {
            expect(adaptColorForTheme(COLORS.dark[n], true), n).toBe(COLORS.dark[n]);
        });
        ['lake-soft', 'grey-rule'].forEach((n) => expect(adaptColorForTheme(COLORS.dark[n], true), n).not.toBe(COLORS.dark[n]));
        expect(adaptColorForTheme('#000', true)).toBe(COLORS.dark['grey-title']);
        expect(adaptColorForTheme('#1d4ed8', true)).not.toBe('#1d4ed8');
        expect(adaptColorForTheme('#1d4ed8', false)).toBe('#1d4ed8');
    });
});

describe('roles', () => {
    it('sets layers use the palette sets roles', () => {
        const p = createPalettes(false);
        expect(ROLE_COLORS.image).toBe(DATA.sets.image);
        expect(ROLE_COLORS.preimage).toBe(DATA.sets.preimage);
        expect(ROLE_COLORS.collisions).toBe(DATA.sets.collision);
        expect(ROLE_COLORS.probe).toBe(DATA.sets.probe);
        Object.values(ROLE_COLORS).forEach((n) => expect(p[n]).toBeTruthy());
    });

    it('physics roles resolve to single hex colours (including force -> red)', () => {
        for (const isDark of [false, true]) {
            const fake = {
                config: {},
                palettes: createPalettes(isDark),
                _isDark: () => isDark,
                _color: MatephisPhysics.prototype._color,
                _roleColor: MatephisPhysics.prototype._roleColor,
                _kindColor: MatephisPhysics.prototype._kindColor,
            };
            for (const [role] of Object.entries(DATA.physics).filter(([k]) => !k.startsWith('$'))) {
                const got = fake._roleColor(role);
                expect(typeof got, `theme=${isDark} role=${role}`).toBe('string');
                expect(got, `theme=${isDark} role=${role}`).toMatch(/^#[0-9A-F]{6}$/i);
            }
            expect(fake._kindColor('vector')).toBe(COLORS[isDark ? 'dark' : 'light'].red);
        }
    });
});

describe('board plot swatches', () => {
    it('are palette names the plot engine resolves and CSS variables for live swatches', () => {
        const p = createPalettes(false);
        expect(PLOT_SWATCHES).toHaveLength(PLOT_PALETTE_IDS.length);
        PLOT_PALETTE_IDS.forEach((id, i) => {
            expect(COLORS.light[id], id).toBeTruthy();
            const got = Array.isArray(p[id]) ? p[id][0] : p[id];  // "red" is also a palette
            expect(got).toBe(COLORS.light[id]);
            expect(typeof PLOT_SWATCHES[i], id).toBe('string');
            expect(PLOT_SWATCHES[i]).toBe(`var(--${id})`);
        });
    });
});

describe('engine sources', () => {
    it('hold no data colour hex of their own', () => {
        const files = [
            'assets/js/matephis-plot-src/core/config.js',
            'assets/js/matephis-physics-src/core/graphs.js',
            'assets/js/matephis-physics-src/objects/energy.js',
        ];
        // '#000000' is an input the dark-theme adapter recognises, not a colour it draws
        files.forEach((f) => expect(readFileSync(f, 'utf8').replace("'#000000'", ''), f).not.toMatch(/#[0-9a-fA-F]{6}\b/));
    });
});
