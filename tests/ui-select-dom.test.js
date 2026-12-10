import { describe, it, expect, beforeAll } from 'vitest';

/*
 * mp-select against a small fake DOM (the repo has no DOM library; same approach as
 * board-export.test.js). It runs the real select.js: the native <select> is the value
 * holder, and whatever code does to it must show on the control (#121).
 */
class FakeEl {
    constructor(tag) {
        this.tagName = tag.toUpperCase();
        this.children = [];
        this.attrs = {};
        this.listeners = {};
        this.style = {};
        this.dataset = {};
        this.hidden = false;
        this.parentNode = null;
        this._text = '';
        const cls = new Set();
        this.classList = {
            add: (...c) => c.forEach((x) => cls.add(x)),
            remove: (...c) => c.forEach((x) => cls.delete(x)),
            toggle: (c, on) => (on ?? !cls.has(c)) ? cls.add(c) : cls.delete(c),
            contains: (c) => cls.has(c),
        };
    }
    set className(v) { this.classList.add(...String(v).split(/\s+/).filter(Boolean)); }
    get textContent() { return this.children.length ? this.children.map((c) => c.textContent).join('') : this._text; }
    set textContent(v) { this.children.forEach((c) => { c.parentNode = null; }); this.children = []; this._text = String(v); }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    hasAttribute(k) { return k in this.attrs; }
    removeAttribute(k) { delete this.attrs[k]; }
    append(...cs) { for (const c of cs) { if (c.parentNode) c.parentNode.children.splice(c.parentNode.children.indexOf(c), 1); c.parentNode = this; this.children.push(c); } }
    before(el) { const p = this.parentNode; el.parentNode = p; p.children.splice(p.children.indexOf(this), 0, el); }
    replaceWith(el) { const p = this.parentNode; p.children.splice(p.children.indexOf(this), 1, el); el.parentNode = p; }
    contains(el) { for (let e = el; e; e = e.parentNode) if (e === this) return true; return false; }
    closest(sel) { const c = sel.replace(/^\./, ''); for (let e = this; e; e = e.parentNode) if (e.classList.contains(c)) return e; return null; }
    addEventListener(t, fn) { (this.listeners[t] ||= []).push(fn); }
    removeEventListener(t, fn) { this.listeners[t] = (this.listeners[t] || []).filter((f) => f !== fn); }
    dispatchEvent(e) { (this.listeners[e.type] || []).forEach((fn) => fn(e)); return true; }
    getBoundingClientRect() { return { left: 10, top: 20, right: 110, bottom: 50, width: 100, height: 30 }; }
    focus() {}
}

let observers = [];
const flush = () => observers.forEach((o) => o.cb([]));

class FakeSelect extends FakeEl {
    constructor(opts) {
        super('select');
        this.multiple = false; this.size = 0; this.disabled = false; this.labels = []; this.form = null;
        this.options = [];
        this._index = -1;
        opts.forEach(([value, text]) => this.add(value, text));
        if (this.options.length) this._index = 0;
    }
    add(value, text) {
        const o = { value, text, label: '', disabled: false, parentElement: this };
        this.options.push(o);
        return o;
    }
    get selectedIndex() { return this._index; }
    set selectedIndex(i) { this._index = i >= 0 && i < this.options.length ? i : -1; }
    get value() { return this._index >= 0 ? this.options[this._index].value : ''; }
    set value(v) { this._index = this.options.findIndex((o) => o.value === String(v)); }
}

let upgradeSelect;
beforeAll(async () => {
    globalThis.HTMLSelectElement = FakeSelect;
    globalThis.document = {
        createElement: (t) => new FakeEl(t),
        getElementById: () => null,
        documentElement: { clientWidth: 1024, clientHeight: 768 },
        addEventListener: () => {},
        removeEventListener: () => {},
    };
    globalThis.window = { innerWidth: 1024, innerHeight: 768 };
    globalThis.addEventListener = () => {};
    globalThis.removeEventListener = () => {};
    globalThis.MutationObserver = class { constructor(cb) { this.cb = cb; } observe() { observers.push(this); } disconnect() { observers = observers.filter((o) => o !== this); } };
    ({ upgradeSelect } = await import('../assets/js/matephis-ui/select.js'));
});

function make(opts, attrs = {}) {
    const host = new FakeEl('div');
    const sel = new FakeSelect(opts);
    for (const [k, v] of Object.entries(attrs)) sel.setAttribute(k, v);
    host.append(sel);
    const api = upgradeSelect(sel);
    const shown = () => api.button.children[0].children[1].textContent;
    const options = () => api.list.children.filter((c) => c.getAttribute('role') === 'option');
    return { sel, api, shown, options };
}

describe('mp-select: il controllo mostra sempre il valore della select nativa', () => {
    it('all\'inizio mostra l\'opzione scelta; il nome viene da aria-label', () => {
        const { api, shown } = make([['physics', 'physics'], ['sets', 'sets (insiemi)']], { 'aria-label': 'Motore' });
        expect(shown()).toBe('physics');
        expect(api.button.getAttribute('aria-label')).toBe('Motore');
        expect(api.button.getAttribute('role')).toBe('combobox');
        // the width sizer draws its labels from CSS: the button's own text is the value only
        expect(api.button.textContent).toBe('physics');
    });

    it('un valore impostato dal codice aggiorna l\'etichetta (.value e .selectedIndex)', () => {
        const { sel, shown } = make([['', '—'], ['a', 'Griglia e assi'], ['b', 'Piano inclinato']]);
        sel.value = 'b';
        expect(shown()).toBe('Piano inclinato');
        expect(sel.value).toBe('b');
        sel.selectedIndex = 1;
        expect(shown()).toBe('Griglia e assi');
    });

    it('riportato a "" mostra l\'opzione vuota; un valore che non esiste non mostra nulla', () => {
        const { sel, shown } = make([['', '—'], ['a', 'Griglia e assi']]);
        sel.value = 'a';
        sel.value = '';
        expect(shown()).toBe('—');
        sel.value = 'nessuno';
        expect(sel.selectedIndex).toBe(-1);
        expect(shown()).toBe('');
    });

    it('un\'opzione aggiunta dopo compare nella lista e si può mostrare', () => {
        const { sel, shown, options } = make([['', '—']]);
        sel.add('x', 'Composizione');
        sel.value = 'x';
        expect(shown()).toBe('Composizione'); // anche prima che l'osservatore aggiorni la lista
        flush();
        expect(options().map((o) => o.textContent)).toEqual(['—', 'Composizione']);
        expect(options()[1].getAttribute('aria-selected')).toBe('true');
    });

    it('scegliere un\'opzione con un tocco cambia il valore e manda un solo change', () => {
        const { sel, api, shown, options } = make([['physics', 'physics'], ['sets', 'sets (insiemi)']]);
        let changes = 0;
        sel.addEventListener('change', () => changes++);
        const click = (target) => api.list.dispatchEvent({ type: 'click', target, preventDefault() {} });
        click(options()[1]);
        expect(sel.value).toBe('sets');
        expect(shown()).toBe('sets (insiemi)');
        expect(changes).toBe(1);
        click(options()[1]); // la stessa: nessun change
        expect(changes).toBe(1);
    });

    it('refresh mentre la lista è aperta non crasha se le opzioni si accorciano o si svuotano', () => {
        const { sel, api, options } = make([['a', 'Uno'], ['b', 'Due'], ['c', 'Tre']]);
        sel.selectedIndex = 2;
        api.open();
        expect(api.button.getAttribute('aria-expanded')).toBe('true');

        // Shrink options while open (old active = 2 is now out of bounds)
        sel.options.length = 1;
        sel.options[0].disabled = false;
        expect(() => api.refresh()).not.toThrow();
        expect(api.button.getAttribute('aria-activedescendant')).toBe(options()[0].id);

        // Clear all options while open: closes cleanly without crashing
        sel.options.length = 0;
        expect(() => api.refresh()).not.toThrow();
        expect(api.button.getAttribute('aria-expanded')).toBe('false');
        expect(api.button.getAttribute('aria-activedescendant')).toBeNull();
    });

    it('aggiorna il testo mostrato anche con .value sincrono dopo cambio opzioni e espone aria-describedby', () => {
        const { sel, api, shown } = make([['old', 'Vecchio']], { 'aria-label': 'Scelta' });
        expect(api.button.getAttribute('aria-describedby')).toBe(api.button.children[0].children[1].id);
        sel.options.length = 0;
        sel.add('new', 'Nuovo');
        sel.value = 'new';
        expect(shown()).toBe('Nuovo');
    });
});
