import { describe, it, expect, beforeAll, beforeEach } from 'vitest';

/*
 * mp-slider's drag cursor against a small fake DOM (same approach as ui-select-dom.test.js).
 * A mouse or pen drag puts html.mp-grabbing on the page until the pointer is released
 * anywhere; the input is never pointer-captured, because in WebKit (Safari) a capture on
 * <input type=range> stops its own drag (#123 review).
 */
class FakeEl {
    constructor(tag) {
        this.tagName = tag.toUpperCase();
        this.children = [];
        this.attrs = {};
        this.listeners = {};
        this.dataset = {};
        this.parentNode = null;
        this._text = '';
        this.captured = [];
        const props = {};
        this.style = { setProperty: (k, v) => { props[k] = v; }, getPropertyValue: (k) => props[k] ?? '' };
        const cls = new Set();
        this.classList = {
            add: (...c) => c.forEach((x) => cls.add(x)),
            remove: (...c) => c.forEach((x) => cls.delete(x)),
            toggle: (c, on) => (on ?? !cls.has(c)) ? cls.add(c) : cls.delete(c),
            contains: (c) => cls.has(c),
        };
    }
    set className(v) { this.classList.add(...String(v).split(/\s+/).filter(Boolean)); }
    set innerHTML(v) { this.children = []; this._html = v; }
    get textContent() { return this.children.length ? this.children.map((c) => c.textContent).join('') : this._text; }
    set textContent(v) { this.children = []; this._text = String(v); }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    append(...cs) { for (const c of cs) { c.parentNode = this; this.children.push(c); } }
    replaceWith(el) { const p = this.parentNode; p.children.splice(p.children.indexOf(this), 1, el); el.parentNode = p; }
    contains(el) { for (let e = el; e; e = e.parentNode) if (e === this) return true; return false; }
    addEventListener(t, fn) { (this.listeners[t] ||= []).push(fn); }
    removeEventListener(t, fn) { this.listeners[t] = (this.listeners[t] || []).filter((f) => f !== fn); }
    dispatchEvent(e) { (this.listeners[e.type] || []).forEach((fn) => fn(e)); return true; }
    setPointerCapture(id) { this.captured.push(id); }
    focus() {}
}

const win = new FakeEl('window');
let createSlider;
beforeAll(async () => {
    globalThis.document = { createElement: (t) => new FakeEl(t), documentElement: new FakeEl('html') };
    globalThis.addEventListener = (t, fn) => win.addEventListener(t, fn);
    globalThis.removeEventListener = (t, fn) => win.removeEventListener(t, fn);
    ({ createSlider } = await import('../assets/js/matephis-ui/slider.js'));
});
beforeEach(() => { win.listeners = {}; document.documentElement.classList.remove('mp-grabbing'); });

const html = () => document.documentElement.classList;
const make = () => {
    const s = createSlider({ label: 'k', min: 0, max: 10, step: 1, value: 2 }, { layout: 'manual', touch: false });
    const track = s.input.parentNode;
    const down = (pointerType) => track.dispatchEvent({ type: 'pointerdown', pointerType, pointerId: 7, target: s.input });
    return { s, track, down };
};

describe('mp-slider: il cursore durante il trascinamento (#123)', () => {
    it('mouse e penna: html.mp-grabbing fino al rilascio, ovunque avvenga', () => {
        for (const kind of ['mouse', 'pen']) {
            const { track, down } = make();
            down(kind);
            expect(html().contains('mp-grabbing')).toBe(true);
            expect(track.classList.contains('is-drag')).toBe(true);
            win.dispatchEvent({ type: 'pointerup' });
            expect(html().contains('mp-grabbing')).toBe(false);
            expect(track.classList.contains('is-drag')).toBe(false);
        }
    });

    it('anche un pointercancel toglie la classe, e i listener sulla finestra se ne vanno', () => {
        const { down } = make();
        down('mouse');
        win.dispatchEvent({ type: 'pointercancel' });
        expect(html().contains('mp-grabbing')).toBe(false);
        expect(win.listeners.pointerup).toHaveLength(0);
        expect(win.listeners.pointercancel).toHaveLength(0);
    });

    it('il dito non cambia il cursore', () => {
        const { down } = make();
        down('touch');
        expect(html().contains('mp-grabbing')).toBe(false);
        win.dispatchEvent({ type: 'pointerup' });
    });

    it('l\'input non viene mai catturato: in WebKit la cattura ferma il trascinamento nativo', () => {
        const { s, down } = make();
        for (const kind of ['mouse', 'pen', 'touch']) { down(kind); win.dispatchEvent({ type: 'pointerup' }); }
        expect(s.input.captured).toEqual([]);
    });

    it('destroy a metà trascinamento toglie la classe', () => {
        const { s, down } = make();
        down('mouse');
        s.destroy();
        expect(html().contains('mp-grabbing')).toBe(false);
    });

    it('il tasto destro non lascia mp-grabbing attivo e show() imposta step="any" per valori fuori griglia', () => {
        const { s, track } = make();
        track.dispatchEvent({ type: 'pointerdown', pointerType: 'mouse', button: 2, pointerId: 9, target: s.input });
        expect(html().contains('mp-grabbing')).toBe(false);
        s.show(Math.PI);
        expect(s.input.step).toBe('any');
        s.set(3);
        expect(s.input.step).toBe(1);
    });
});
