import { describe, it, expect, vi, beforeAll } from 'vitest';

/*
 * The physics clock row on the shared controls (#128): the time is an mp-slider. While a time
 * is typed in its field, the redraws the typing causes must not write the time back into the
 * field ("1,25" used to end as 1.00). The slider is a stub here; slider.js has its own tests.
 */
const shows = [];
let editing = false;
let onInput = null;
vi.mock('../assets/js/matephis-plot-src/ui/slider-manager.js', () => ({
    createSlider: (spec, opts) => {
        onInput = opts.onInput;
        return {
            el: { dataset: {}, querySelector: (s) => (s === '.mp-slider-val.is-editing' && editing ? {} : null) },
            show: (v) => shows.push(v),
            setBounds: () => {},
            destroy: () => {},
        };
    },
}));

class FakeEl {
    constructor() { this.children = []; this.attrs = {}; this.style = {}; this.dataset = {}; this.listeners = {}; }
    set className(v) { this.cls = v; }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return this.attrs[k] ?? null; }
    appendChild(c) { this.children.push(c); return c; }
    append(...cs) { this.children.push(...cs); }
    addEventListener(t, fn) { (this.listeners[t] ||= []).push(fn); }
}

let Clock;
beforeAll(async () => {
    globalThis.document = { createElement: () => new FakeEl(), addEventListener: () => {}, removeEventListener: () => {} };
    ({ Clock } = await import('../assets/js/matephis-physics-src/core/clock.js'));
});

const make = () => {
    const sim = { time: {}, t: 0, tEnd: 4, clockEnd: 4, seek(t) { this.t = t; } };
    const scene = { _num: Number, wrapper: {}, requestDraw() { clock.update(); } };
    const clock = new Clock(scene, sim);
    return { clock, sim };
};

describe('physics clock: the time slider', () => {
    it('follows the simulation time', () => {
        const { clock, sim } = make();
        shows.length = 0;
        sim.t = 1.5; clock.update();
        expect(shows).toEqual([1.5]);
    });

    it('does not rewrite the field while a time is typed', () => {
        const { sim } = make();
        shows.length = 0; editing = true;
        onInput(1.2);                    // typing "1,2": seek, and the redraw calls update()
        expect(sim.t).toBe(1.2);
        expect(shows).toEqual([]);
        editing = false;
    });

    it('marks play as pressed while playing', () => {
        globalThis.requestAnimationFrame = () => 1; globalThis.cancelAnimationFrame = () => {};
        const { clock } = make();
        clock.play();
        expect(clock.playBtn.getAttribute('aria-pressed')).toBe('true');
        expect(clock.playBtn.getAttribute('aria-label')).toBe('Pausa');
        clock.pause();
        expect(clock.playBtn.getAttribute('aria-pressed')).toBe('false');
    });
});
