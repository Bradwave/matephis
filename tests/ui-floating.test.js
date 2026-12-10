import { describe, it, expect, beforeEach } from 'vitest';
import { placeFloating, placeDropdown, clearFloating } from '../assets/js/matephis-ui/floating.js';

function makeBox(rect) {
    return {
        hidden: false,
        style: {},
        dataset: {},
        _rect: typeof rect === 'function' ? rect : { ...rect },
        getBoundingClientRect() {
            return typeof this._rect === 'function' ? this._rect(this) : this._rect;
        },
    };
}

beforeEach(() => {
    globalThis.window = { innerWidth: 1017, innerHeight: 768 };
    globalThis.document = { documentElement: { clientWidth: 1000, clientHeight: 768 } };
});

describe('floating.js: placeFloating, placeDropdown, clearFloating', () => {
    it('clamps to documentElement.clientWidth (excluding scrollbar) and flips right -> left when narrow', () => {
        const anchor = makeBox({ left: 900, right: 980, top: 200, bottom: 240, width: 80, height: 40 });
        const pop = makeBox({ width: 220, height: 120 });
        placeFloating(pop, anchor, 'right');
        // Not enough room on the right (1000 - 980 - 18 = 2px), so it flips left of anchor: 900 - 10 - 220 = 670
        expect(pop.style.left).toBe('670px');
        expect(parseInt(pop.style.top, 10)).toBeGreaterThanOrEqual(8);
    });

    it('never places side="right" at negative x on very narrow viewports', () => {
        globalThis.document.documentElement.clientWidth = 200;
        const anchor = makeBox({ left: 10, right: 50, top: 100, bottom: 140, width: 40, height: 40 });
        const pop = makeBox({ width: 240, height: 80 });
        placeFloating(pop, anchor, 'right');
        expect(parseInt(pop.style.left, 10)).toBeGreaterThanOrEqual(8);
    });

    it('placeDropdown flips above near the bottom edge and re-measures width after maxHeight adds a scrollbar', () => {
        const anchor = makeBox({ left: 820, right: 960, top: 700, bottom: 740, width: 140, height: 40 });
        const list = makeBox((el) => {
            // Simulate vertical scrollbar widening the box once maxHeight is applied
            const w = el.style.maxHeight ? 200 : 180;
            return { width: w, height: 300 };
        });
        const side = placeDropdown(list, anchor);
        expect(side).toBe('above');
        expect(list.dataset.side).toBe('above');
        // Clamped against clientWidth (1000) with post-maxHeight width (200): 1000 - 200 - 8 = 792
        expect(list.style.left).toBe('792px');
        expect(parseInt(list.style.top, 10)).toBe(700 - 4 - 300);
    });

    it('clearFloating clears minWidth and dataset.side as well as geometry', () => {
        const anchor = makeBox({ left: 40, right: 180, top: 40, bottom: 80, width: 140, height: 40 });
        const list = makeBox({ width: 140, height: 120 });
        placeDropdown(list, anchor);
        expect(list.style.minWidth).toBe('140px');
        expect(list.dataset.side).toBe('below');
        clearFloating(list);
        expect(list.style.left).toBe('');
        expect(list.style.top).toBe('');
        expect(list.style.minWidth).toBe('');
        expect(list.style.maxWidth).toBe('');
        expect(list.style.maxHeight).toBe('');
        expect(list.dataset.side).toBeUndefined();
    });
});
