import { describe, it, expect, beforeEach } from 'vitest';
import { openLightbox } from '../assets/js/matephis-ui/lightbox.js';

class FakeEl {
    constructor(tag = 'div') {
        this.tagName = tag.toUpperCase();
        this.children = [];
        this.attrs = {};
        this.listeners = {};
        this.hidden = false;
        this.inert = false;
        this.parentNode = null;
        this.offsetParent = {};
        this.textContent = '';
        this.focused = 0;
        const cls = new Set();
        this.classList = {
            add: (...c) => c.forEach((x) => cls.add(x)),
            remove: (...c) => c.forEach((x) => cls.delete(x)),
            contains: (c) => cls.has(c),
        };
    }
    set className(v) { String(v).split(/\s+/).filter(Boolean).forEach((c) => this.classList.add(c)); }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    append(...cs) { cs.forEach((c) => { c.parentNode = this; this.children.push(c); }); }
    appendChild(c) { this.append(c); return c; }
    replaceChildren(...cs) { this.children = []; this.append(...cs); }
    contains(el) { for (let e = el; e; e = e.parentNode) if (e === this) return true; return false; }
    querySelector(sel) {
        const cls = sel.replace(/^\./, '');
        const walk = (n) => {
            for (const c of n.children) {
                if (c.classList.contains(cls)) return c;
                const found = walk(c);
                if (found) return found;
            }
            return null;
        };
        return walk(this);
    }
    querySelectorAll() {
        const out = [];
        const walk = (n) => {
            for (const c of n.children) {
                if (c.tagName === 'BUTTON' && !c.hidden) out.push(c);
                walk(c);
            }
        };
        walk(this);
        return out;
    }
    addEventListener(t, fn) { (this.listeners[t] ||= []).push(fn); }
    removeEventListener(t, fn) { this.listeners[t] = (this.listeners[t] || []).filter((f) => f !== fn); }
    fire(t, e) { (this.listeners[t] || []).forEach((fn) => fn(e)); }
    focus() { this.focused++; globalThis.document.activeElement = this; }
}

let docEl, body, docListeners;

beforeEach(() => {
    docEl = new FakeEl('html');
    body = new FakeEl('body');
    docListeners = {};
    globalThis.document = {
        documentElement: docEl,
        body,
        activeElement: null,
        createElement: (t) => new FakeEl(t),
        querySelector: (sel) => body.querySelector(sel),
        addEventListener: (t, fn) => { (docListeners[t] ||= []).push(fn); },
        removeEventListener: (t, fn) => { docListeners[t] = (docListeners[t] || []).filter((f) => f !== fn); },
    };
});

describe('lightbox.js: dialog ARIA, inert preservation, focus trap, and Escape', () => {
    it('sets aria-label, marks siblings inert without clobbering pre-inert container, traps Tab, and restores focus on Esc', () => {
        const container = new FakeEl('div');
        container.className = 'container';
        container.inert = true; // already inert (e.g. oral exam overlay open)
        const exam = new FakeEl('div');
        exam.className = 'exam-overlay';
        const trigger = new FakeEl('button');
        exam.append(trigger);
        const tip = new FakeEl('div');
        tip.className = 'mp-tooltip';
        body.append(container, exam, tip);
        trigger.focus();

        const stageBtn = new FakeEl('button');
        const close = openLightbox(stageBtn, { caption: 'Figura 1' });
        const lb = body.querySelector('.matephis-lightbox');
        const closeBtn = lb.querySelector('.matephis-lightbox-close');

        expect(lb.getAttribute('role')).toBe('dialog');
        expect(lb.getAttribute('aria-modal')).toBe('true');
        expect(lb.getAttribute('aria-label')).toBeTruthy();
        expect(docEl.classList.contains('matephis-lightbox-open')).toBe(true);
        // Exam overlay became inert; tooltip stayed non-inert; container remained inert
        expect(exam.inert).toBe(true);
        expect(tip.inert).toBe(false);
        expect(container.inert).toBe(true);
        expect(document.activeElement).toBe(closeBtn);

        // Shift+Tab from first focusable wraps to last (stageBtn)
        let prevented = false;
        (docListeners.keydown || []).forEach((fn) => fn({ key: 'Tab', shiftKey: true, preventDefault() { prevented = true; } }));
        expect(prevented).toBe(true);
        expect(document.activeElement).toBe(stageBtn);

        // Tab from last focusable wraps back to closeBtn
        (docListeners.keydown || []).forEach((fn) => fn({ key: 'Tab', shiftKey: false, preventDefault() {} }));
        expect(document.activeElement).toBe(closeBtn);

        // Escape closes lightbox, stops immediate propagation, restores exam.inert=false, preserves container.inert=true
        let stopped = false;
        (docListeners.keydown || []).forEach((fn) => fn({ key: 'Escape', preventDefault() {}, stopImmediatePropagation() { stopped = true; } }));
        expect(stopped).toBe(true);
        expect(lb.hidden).toBe(true);
        expect(docEl.classList.contains('matephis-lightbox-open')).toBe(false);
        expect(exam.inert).toBe(false);
        expect(container.inert).toBe(true);
        expect(document.activeElement).toBe(trigger);
        close(); // idempotent
    });
});
