/**
 * mp-select (#100, docs/ui-guidelines.md §4): a dropdown drawn by us instead of the system's
 * popup, which cannot be styled.
 *
 *   upgradeSelects(root)        // every <select class="mp-select"> inside root (default: document)
 *   upgradeSelect(select)       // one; returns { button, list, refresh, open, close, destroy }
 *
 * The native <select> stays in the page, hidden, as the value holder: forms submit it, code
 * keeps reading `.value` and listening to `change` (fired, with `input`, when the user picks a
 * different option). Setting `.value` or `.selectedIndex` from code, or changing the options,
 * updates the dropdown by itself. Multi-selects and list boxes (`multiple`, `size` > 1) stay
 * native.
 *
 * What people meet is a button with role="combobox" (the ARIA "select-only combobox"): it
 * shows the chosen option, keeps the focus while the list is open (aria-activedescendant) and
 * takes its name from the select's <label> or aria-label. The list:
 * - opens on a click or tap, ↓ ↑ Enter Space (Alt+↓) or a typed letter; Home/End too;
 * - ↓ ↑ PageDown PageUp Home End move, typing jumps to the option that starts with it
 *   (the same letter again cycles), Enter / Space / Tab / Alt+↑ choose, Esc closes unchanged;
 * - a tap or click on an option chooses it, a finger can scroll the list (a scroll never
 *   chooses), a tap anywhere else closes it; nothing depends on hover;
 * - sits under the control, at least as wide, flips above it near the bottom edge and scrolls
 *   when long (floating.js), and follows the control when the page scrolls.
 * The button is as wide as the longest option, like the native select, so choosing never
 * moves what is next to it.
 */
import { placeDropdown } from './floating.js';
import { edge, move, typeAhead } from './select-core.js';

const TYPE_MS = 700;
const PAGE = 10;
let uid = 0;

/** A label's own text, without the select (and its options) it wraps. */
function labelText(label) {
    const c = label.cloneNode(true);
    c.querySelectorAll('select, .mp-select-field').forEach((e) => e.remove());
    return c.textContent.replace(/\s+/g, ' ').trim();
}

export function upgradeSelect(sel) {
    if (sel._mpSelect) return sel._mpSelect;
    if (sel.multiple || sel.size > 1) return null;
    const id = 'mp-select-' + (++uid);
    const proto = HTMLSelectElement.prototype;
    const native = {
        value: Object.getOwnPropertyDescriptor(proto, 'value'),
        selectedIndex: Object.getOwnPropertyDescriptor(proto, 'selectedIndex'),
    };
    const getIndex = () => native.selectedIndex.get.call(sel);

    const wrap = document.createElement('span');
    wrap.className = 'mp-select-field';
    sel.before(wrap);
    sel.classList.add('mp-select-native');
    const hadTabIndex = sel.getAttribute('tabindex');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mp-select-btn';
    button.id = id;
    button.setAttribute('role', 'combobox');
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', id + '-list');
    const face = document.createElement('span');
    face.className = 'mp-select-value';
    const shown = document.createElement('span');
    shown.className = 'mp-select-shown';
    shown.id = id + '-shown';
    const sizer = document.createElement('span');
    sizer.className = 'mp-select-sizer';
    sizer.setAttribute('aria-hidden', 'true');
    face.append(sizer, shown);
    button.append(face);

    const list = document.createElement('div');
    list.className = 'mp-select-list';
    list.id = id + '-list';
    list.setAttribute('role', 'listbox');
    list.hidden = true;
    wrap.append(sel, button, list);

    let items = [], labels = [], disabled = [], active = -1, isOpen = false, typed = '', typedAt = 0;

    function name() {
        const own = sel.getAttribute('aria-label');
        if (own) return own;
        const ref = sel.getAttribute('aria-labelledby');
        if (ref) return ref.split(/\s+/).map((r) => document.getElementById(r)?.textContent.trim() || '').join(' ').trim();
        return [...(sel.labels || [])].map(labelText).join(' ').trim();
    }

    /** The options as the list shows them; optgroup labels become headings. */
    function build() {
        list.textContent = '';
        sizer.textContent = '';
        items = []; labels = []; disabled = [];
        let group = null;
        [...sel.options].forEach((o, i) => {
            const g = o.parentElement && o.parentElement.tagName === 'OPTGROUP' ? o.parentElement : null;
            if (g && g !== group) {
                const h = document.createElement('div');
                h.className = 'mp-select-group';
                h.setAttribute('role', 'presentation');
                h.textContent = g.label;
                list.append(h);
            }
            group = g;
            const text = o.label || o.text;
            const it = document.createElement('div');
            it.className = 'mp-select-option';
            it.id = `${id}-o${i}`;
            it.setAttribute('role', 'option');
            it.textContent = text;
            const off = o.disabled || !!(g && g.disabled);
            if (off) it.setAttribute('aria-disabled', 'true');
            list.append(it);
            items.push(it); labels.push(text); disabled.push(off);
            // drawn by CSS from data-label, so the button's text stays the chosen value only
            const s = document.createElement('span');
            s.dataset.label = text;
            sizer.append(s);
        });
        const n = name();
        if (n) {
            button.setAttribute('aria-label', n);
            button.setAttribute('aria-describedby', shown.id);
        } else {
            button.removeAttribute('aria-label');
            button.removeAttribute('aria-describedby');
        }
    }

    function paint() {
        const i = getIndex();
        const opt = i >= 0 ? sel.options[i] : null;
        shown.textContent = opt ? (opt.label || opt.text || '') : (i >= 0 ? (labels[i] ?? '') : '');
        items.forEach((it, k) => {
            it.setAttribute('aria-selected', String(k === i));
            it.classList.toggle('is-active', isOpen && k === active);
        });
        button.disabled = sel.disabled;
        if (isOpen && active >= 0 && items[active]) button.setAttribute('aria-activedescendant', items[active].id);
        else button.removeAttribute('aria-activedescendant');
    }

    function setActive(i, scroll = true) {
        if (i < 0 || i >= items.length || disabled[i]) return;
        active = i;
        paint();
        if (scroll) {
            const it = items[i], top = it.offsetTop, bottom = top + it.offsetHeight;
            if (top < list.scrollTop) list.scrollTop = top;
            else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
        }
    }

    const place = () => {
        if (!isOpen) return;
        const b = button.getBoundingClientRect();
        if (b.bottom < 0 || b.top > window.innerHeight) { close(false); return; }
        placeDropdown(list, button);
    };

    function open(at) {
        if (isOpen || sel.disabled || !items.length) return;
        isOpen = true;
        const i = getIndex();
        active = at != null && at >= 0 ? at : (i >= 0 && !disabled[i] ? i : edge(disabled));
        list.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        wrap.classList.add('is-open');
        placeDropdown(list, button);
        setActive(active);
        document.addEventListener('pointerdown', onOutside, true);
        addEventListener('scroll', onScroll, { capture: true, passive: true });
        addEventListener('resize', place);
    }

    function close(focus = true) {
        if (!isOpen) return;
        isOpen = false;
        active = -1;
        list.hidden = true;
        button.setAttribute('aria-expanded', 'false');
        wrap.classList.remove('is-open');
        typed = '';
        document.removeEventListener('pointerdown', onOutside, true);
        removeEventListener('scroll', onScroll, { capture: true });
        removeEventListener('resize', place);
        paint();
        if (focus) button.focus({ preventScroll: true });
    }

    /** Choose option i: the native select changes and fires input + change, as if picked there. */
    function choose(i, focus = true) {
        if (i < 0 || disabled[i]) return;
        const changed = i !== getIndex();
        if (changed) native.selectedIndex.set.call(sel, i);
        close(focus);
        if (changed) {
            sel.dispatchEvent(new Event('input', { bubbles: true }));
            sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
        paint();
    }

    function onOutside(e) { if (!wrap.contains(e.target)) close(false); }
    function onScroll(e) { if (e.target !== list) place(); }

    function typeKey(ch) {
        const now = Date.now();
        typed = (now - typedAt < TYPE_MS ? typed : '') + ch;
        typedAt = now;
        const from = isOpen ? active : getIndex();
        return typeAhead(labels, disabled, from, typed);
    }

    // --- keyboard (the focus never leaves the button) ---
    function onKey(e) {
        const k = e.key;
        if (!isOpen) {
            if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); open(); return; }
            if (k === 'Home') { e.preventDefault(); open(edge(disabled)); return; }
            if (k === 'End') { e.preventDefault(); open(edge(disabled, -1)); return; }
            if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                const j = typeKey(k);
                if (j >= 0) open(j);
                else typed = '';
            }
            return;
        }
        const typing = typed && Date.now() - typedAt < TYPE_MS;
        switch (k) {
            case 'ArrowDown': setActive(move(disabled, active, 1)); break;
            case 'ArrowUp':
                if (e.altKey) { choose(active); break; }
                setActive(move(disabled, active, -1)); break;
            case 'PageDown': setActive(move(disabled, active, PAGE)); break;
            case 'PageUp': setActive(move(disabled, active, -PAGE)); break;
            case 'Home': setActive(edge(disabled)); break;
            case 'End': setActive(edge(disabled, -1)); break;
            case 'Enter': choose(active); break;
            case 'Escape': close(); e.stopPropagation(); break;
            case 'Tab': choose(active, false); return; // choose and let the focus move on
            case ' ':
                if (!typing) { choose(active); break; }
            // falls through: a space inside a typed word
            default:
                if (k.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
                setActive(typeKey(k));
        }
        e.preventDefault();
    }
    button.addEventListener('keydown', onKey);
    // a button clicks itself on Space's keyup: the keydown already acted
    button.addEventListener('keyup', (e) => { if (e.key === ' ') e.preventDefault(); });
    button.addEventListener('click', () => (isOpen ? close() : open()));
    button.addEventListener('focusout', (e) => { if (isOpen && !wrap.contains(e.relatedTarget)) close(false); });

    // --- pointer: tap or click chooses; a finger that scrolls the list sends no click ---
    list.addEventListener('mousedown', (e) => e.preventDefault()); // keep the focus on the button
    list.addEventListener('click', (e) => {
        e.preventDefault(); // inside a <label>, a click must not reach the hidden select
        const it = e.target.closest('.mp-select-option');
        if (it) choose(items.indexOf(it));
    });
    list.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const it = e.target.closest('.mp-select-option');
        if (it && !it.hasAttribute('aria-disabled')) setActive(items.indexOf(it), false);
    });

    // A click on the label's own text focuses the button, as it would focus a native select.
    const onLabel = (e) => {
        if (wrap.contains(e.target)) return;
        e.preventDefault();
        button.focus();
    };
    const labelEls = [...(sel.labels || [])];
    labelEls.forEach((l) => l.addEventListener('click', onLabel));

    // --- the select changed from code ---
    for (const prop of ['value', 'selectedIndex']) {
        Object.defineProperty(sel, prop, {
            configurable: true,
            get() { return native[prop].get.call(this); },
            set(v) { native[prop].set.call(this, v); paint(); },
        });
    }
    const nearestEnabled = (idx) => {
        if (!items.length) return -1;
        const clamped = Math.max(0, Math.min(idx < 0 ? 0 : idx, items.length - 1));
        if (!disabled[clamped]) return clamped;
        const down = move(disabled, clamped, 1);
        if (down >= 0 && !disabled[down]) return down;
        const up = move(disabled, clamped, -1);
        if (up >= 0 && !disabled[up]) return up;
        return edge(disabled);
    };
    const refresh = () => {
        build();
        if (isOpen) {
            if (!items.length) {
                active = -1;
                close(false);
                return;
            }
            active = nearestEnabled(active);
            paint();
            place();
            if (active >= 0) setActive(active);
            return;
        }
        paint();
    };
    const mo = new MutationObserver(refresh);
    mo.observe(sel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'label', 'selected', 'aria-label', 'aria-labelledby'] });
    const onChange = () => paint();
    sel.addEventListener('change', onChange);
    const form = sel.form;
    const onReset = () => setTimeout(paint);
    if (form) form.addEventListener('reset', onReset);

    refresh();

    const api = {
        button, list, refresh, open, close,
        destroy() {
            close(false);
            mo.disconnect();
            delete sel.value; delete sel.selectedIndex;
            sel.removeEventListener('change', onChange);
            if (form) form.removeEventListener('reset', onReset);
            labelEls.forEach((l) => l.removeEventListener('click', onLabel));
            sel.classList.remove('mp-select-native');
            sel.removeAttribute('aria-hidden');
            if (hadTabIndex == null) sel.removeAttribute('tabindex'); else sel.setAttribute('tabindex', hadTabIndex);
            wrap.replaceWith(sel);
            delete sel._mpSelect;
        },
    };
    sel._mpSelect = api;
    return api;
}

/** Upgrade every <select class="mp-select"> inside root. */
export function upgradeSelects(root = document) {
    return [...root.querySelectorAll('select.mp-select')].map(upgradeSelect).filter(Boolean);
}
