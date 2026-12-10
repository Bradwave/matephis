import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { installTooltips } from '../assets/js/matephis-ui/tooltip.js';

class FakeNode {
    constructor(tag = 'div') {
        this.tagName = tag.toUpperCase();
        this.children = [];
        this.attrs = {};
        this.dataset = {};
        this.style = {};
        this.listeners = {};
        this.hidden = false;
        this.disabled = false;
        this.isConnected = true;
        this.parentNode = null;
        this.textContent = '';
        this.clicks = 0;
        this._rect = { left: 100, top: 100, right: 140, bottom: 140, width: 40, height: 40 };
    }
    set className(v) { this.attrs.class = v; }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    hasAttribute(k) { return k in this.attrs; }
    removeAttribute(k) { delete this.attrs[k]; }
    append(...cs) { cs.forEach((c) => { c.parentNode = this; this.children.push(c); }); }
    remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((c) => c !== this); this.parentNode = null; }
    contains(el) { for (let e = el; e; e = e.parentNode) if (e === this) return true; return false; }
    matches(sel) {
        if (sel === ':focus-visible') return !!this._focusVisible;
        if (sel === '[data-tip], [title]') return Boolean(this.dataset.tip || 'title' in this.attrs);
        return false;
    }
    closest(sel) { for (let e = this; e; e = e.parentNode) if (e.matches(sel)) return e; return null; }
    getBoundingClientRect() { return typeof this._rect === 'function' ? this._rect(this) : this._rect; }
    addEventListener(t, fn) { (this.listeners[t] ||= []).push(fn); }
    removeEventListener(t, fn) { this.listeners[t] = (this.listeners[t] || []).filter((f) => f !== fn); }
    fire(t, e = {}) { (this.listeners[t] || []).forEach((fn) => fn(e)); }
    click() { this.clicks++; this.fire('click', { target: this, isTrusted: false }); }
}

let root, winListeners, removeTooltips;

beforeEach(() => {
    vi.useFakeTimers();
    root = new FakeNode('body');
    winListeners = {};
    globalThis.document = {
        body: root,
        documentElement: { clientWidth: 1000, clientHeight: 800 },
        createElement: (tag) => {
            const n = new FakeNode(tag);
            n._rect = (el) => ({ left: 0, top: 0, right: 120, bottom: 28, width: el.style.left === '0px' ? 120 : 20, height: 28 });
            return n;
        },
    };
    globalThis.addEventListener = (t, fn) => { (winListeners[t] ||= []).push(fn); };
    globalThis.removeEventListener = (t, fn) => { winListeners[t] = (winListeners[t] || []).filter((f) => f !== fn); };
    removeTooltips = installTooltips(root);
});

afterEach(() => {
    removeTooltips();
    vi.useRealTimers();
});

describe('tooltip.js: lifecycle, scroll, ARIA, and touch long-press', () => {
    it('cancels pending hover timer on scroll so stale tips never pop up', () => {
        const btn = new FakeNode('button');
        btn.setAttribute('title', 'Penna');
        root.append(btn);
        const tip = root.children[0];

        root.fire('pointerover', { target: btn, pointerType: 'mouse', buttons: 0 });
        expect(btn.hasAttribute('title')).toBe(false);
        expect(btn.getAttribute('aria-label')).toBe('Penna');
        // Scroll during the 500 ms hover delay
        (winListeners.scroll || []).forEach((fn) => fn());
        vi.advanceTimersByTime(600);
        expect(tip.hidden).toBe(true);
    });

    it('preserves pre-existing aria-describedby tokens and stops Escape propagation when open', () => {
        const btn = new FakeNode('button');
        btn.dataset.tip = 'Dettaglio extra';
        btn.textContent = 'Salva';
        btn.setAttribute('aria-describedby', 'existing-hint');
        btn._focusVisible = true;
        root.append(btn);
        const tip = root.children[0];

        root.fire('focusin', { target: btn });
        expect(tip.hidden).toBe(false);
        expect(btn.getAttribute('aria-describedby')).toBe(`existing-hint ${tip.id}`);

        let stopped = false;
        root.fire('keydown', { key: 'Escape', stopPropagation() { stopped = true; } });
        expect(stopped).toBe(true);
        expect(tip.hidden).toBe(true);
        expect(btn.getAttribute('aria-describedby')).toBe('existing-hint');
    });

    it('does not synthetically click a destructive button when finger slides outside bounds on long-press', () => {
        const btn = new FakeNode('button');
        btn.dataset.tip = 'Cancella tutto';
        root.append(btn);

        root.fire('pointerdown', { target: btn, pointerType: 'touch', isPrimary: true, pointerId: 1, clientX: 120, clientY: 120 });
        vi.advanceTimersByTime(550);
        // Finger lifted outside button rect (100..140, 100..140), even though target is still btn (implicit capture)
        root.fire('pointerup', { target: btn, pointerType: 'touch', clientX: 250, clientY: 250 });
        vi.advanceTimersByTime(200);
        expect(btn.clicks).toBe(0);
    });

    it('fires once when long-press releases inside bounds and suppresses a late native duplicate click', () => {
        const btn = new FakeNode('button');
        btn.dataset.tip = 'Penna';
        root.append(btn);

        root.fire('pointerdown', { target: btn, pointerType: 'touch', isPrimary: true, pointerId: 1, clientX: 120, clientY: 120 });
        vi.advanceTimersByTime(550);
        root.fire('pointerup', { target: btn, pointerType: 'touch', clientX: 120, clientY: 120 });
        vi.advanceTimersByTime(100);
        expect(btn.clicks).toBe(1);

        let prevented = false, stopped = false;
        root.fire('click', {
            target: btn,
            isTrusted: true,
            preventDefault() { prevented = true; },
            stopImmediatePropagation() { stopped = true; },
        });
        expect(prevented).toBe(true);
        expect(stopped).toBe(true);
    });
});
