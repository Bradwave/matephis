/**
 * mp-slider ("Righello", #99, docs/ui-guidelines.md §4.1): a bar thumb on a 2 px track, the
 * value in a fixed box that turns into a field in place, and "Nel valore" step buttons that
 * float under it. The native <input type="range"> stays underneath for keyboard and screen
 * readers. Numbers come from slider-core.js; styles are .mp-slider in matephis-ui.css.
 * The ‹ › ⌨ glyphs come from the icon registry (#115), whose SVG files need the bundler's text
 * loader: pages take the slider from the plot bundle (MatephisPlotModules['ui/slider-manager.js']).
 *
 *   const s = createSlider({ label: 'Soglia del palmo', min: 26, max: 80, step: 2, value: 44, unit: 'px' },
 *                          { onInput: v => …, onChange: v => … });
 *   host.append(s.el);  s.set(50);  s.value;  s.destroy();
 *
 * onInput runs on every change (drag, keys, ‹ ›, typing preview); onChange once a change
 * is final (drag released, a key, ‹ › released, Enter or a click outside the field).
 * touch: true gives the taller bar, thicker track and the value bubble; by default it
 * follows a coarse pointer. The board passes touch: true.
 *
 * For the engines' slider panels (plot, physics, sets: slider-manager.js, #123):
 *   spec.decimals          digits the value shows (the plot's "round"); the grid stays the step's
 *   spec.minText/maxText   the bounds as written ("2π", "0°")
 *   opts.short             a one-row name with "=" (default: three characters or fewer)
 *   opts.ariaLabel         the name for screen readers when the label holds TeX
 *   opts.lead              an element before the label (the play button)
 *   opts.layout: 'manual'  no own measurement: the panel sets data-layout on every slider
 *   opts.dynamic           bounds that move (setBounds): widths keep a spare character and only grow
 *   opts.eq                "=" before the value whatever the name's length (the engines' panels)
 *   opts.unitSlot          a unit box even without a unit, so a panel can line units up
 *   s.boxChars             width of the value box in ch; a panel sets one --mp-slider-nw for all
 *   s.show(v)              shows a value set from code as it is, off the grid (animation, π)
 *   s.setBounds(min, max, { minText, maxText })
 */
import { snap, clamp, format, clean, maxChars, boxCh, origin, tickCount, isShort, layout, preview, stepOf } from './slider-core.js';
import { icon } from './icons.js';
const HOLD_MS = 400, REPEAT_MS = 70;
let uid = 0;

const el = (tag, cls, attrs = {}) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
};

export function createSlider(spec0, opts = {}) {
    const spec = { min: +spec0.min, max: +spec0.max, step: spec0.step === 'any' ? 'any' : (+spec0.step > 0 ? +spec0.step : 1) };
    if (typeof spec0.decimals === 'number') spec.decimals = spec0.decimals;
    const label = String(spec0.label ?? '');
    const name = String(opts.ariaLabel ?? label);
    const unit = spec0.unit ? String(spec0.unit) : '';
    const short = opts.short ?? isShort(label);
    const id = 'mp-slider-' + (++uid);
    let value = snap(spec0.value ?? spec.min, spec);

    const manual = opts.layout === 'manual';
    const root = el('div', 'mp-slider', { 'data-layout': manual ? 'row' : 'stacked', 'data-bounds': manual ? 'ends' : 'under' });
    const lab = el('span', 'mp-slider-label' + (short ? ' is-math' : ''), { id: id + '-label' });
    lab.textContent = label;

    const val = el('span', 'mp-slider-val');
    const num = el('button', 'mp-slider-num', { type: 'button', 'aria-label': `Scrivi il valore di ${name}`, 'aria-haspopup': 'true', 'aria-expanded': 'false', 'data-tip': 'Clic per scrivere · tocca per regolare' });
    if (short || opts.eq) { const eq = el('span', 'mp-slider-eq'); eq.textContent = '='; val.append(eq); }
    val.append(num);
    if (unit || opts.unitSlot) { const u = el('span', 'mp-slider-unit' + (unit === '°' ? ' is-tight' : '')); u.textContent = unit; val.append(u); }

    const minEl = el('span', 'mp-slider-min');
    const maxEl = el('span', 'mp-slider-max');

    const track = el('div', 'mp-slider-track');
    track.innerHTML = '<div class="mp-slider-rail"></div><div class="mp-slider-fill"></div>';
    const ticks = el('div', 'mp-slider-ticks', { 'aria-hidden': 'true' });
    const input = el('input', 'mp-slider-input', { type: 'range', id, step: spec.step });
    if (opts.ariaLabel != null) input.setAttribute('aria-label', name);
    else input.setAttribute('aria-labelledby', id + '-label');
    if (spec0.name) input.name = spec0.name;
    const bubble = el('output', 'mp-slider-bubble', { for: id, 'aria-hidden': 'true' });
    const under = el('div', 'mp-slider-under', { 'aria-hidden': 'true' });
    track.append(ticks, input, bubble, under);
    if (opts.lead) { opts.lead.classList.add('mp-slider-lead'); root.append(opts.lead); }
    root.append(lab, val, minEl, track, maxEl);

    // --- bounds: texts, ticks, zero mark; widths that only grow when they move ----------
    // A width that shrank and grew back while another slider moves would shift every track
    // of the panel under the pointer, so dynamic bounds keep a spare character.
    // The spare character is added once, at the first measurement: later bounds only grow the widths
    let spare = opts.dynamic ? 1 : 0;
    let nw = 0;
    const reserve = (e, chars) => { if (chars > (parseFloat(e.style.width) || 0)) e.style.width = `${chars}ch`; };
    function drawBounds(minText, maxText) {
        input.min = spec.min; input.max = spec.max;
        minEl.textContent = minText ?? format(spec.min, spec);
        maxEl.textContent = maxText ?? format(spec.max, spec);
        const o = origin(spec);
        track.style.setProperty('--o', o);
        ticks.textContent = '';
        const n = tickCount(spec);
        for (let i = 0; n && i <= n; i++) { const t = el('i'); t.style.setProperty('--t', i / n); ticks.append(t); }
        if (o > 0) { const z = el('i', 'is-zero'); z.style.setProperty('--t', o); ticks.append(z); }
        under.innerHTML = '';
        const lo = el('span'), hi = el('span');
        lo.textContent = minEl.textContent; hi.textContent = maxEl.textContent;
        under.append(lo, hi);
        if (o > 0) { const z = el('b'); z.style.setProperty('--t', o); z.textContent = '0'; under.append(z); }
        const w = boxCh(spec) + spare;
        if (w > nw) { nw = w; root.style.setProperty('--mp-slider-nw', `calc(${nw}ch + 8px)`); }
        if (opts.dynamic) {
            reserve(minEl, [...minEl.textContent].length + spare);
            reserve(maxEl, [...maxEl.textContent].length + spare);
        }
        spare = 0;
    }
    drawBounds(spec0.minText, spec0.maxText);

    // --- one way in: set() -------------------------------------------------------------
    let editing = null, typing = false, lastCommitted = value;
    const unitText = unit ? (unit === '°' ? '°' : ' ' + unit) : '';
    const emitChange = (v) => {
        lastCommitted = v;
        if (opts.onChange) opts.onChange(v);
    };
    function paint(exact = false) {
        const p = spec.max > spec.min ? (value - spec.min) / (spec.max - spec.min) : 0;
        track.style.setProperty('--p', p);
        const text = format(value, spec);
        num.textContent = text;
        if (editing && !typing) editing.value = clean(text, spec);
        bubble.textContent = (short ? name + ' = ' : '') + text + unitText;
        input.step = exact ? 'any' : spec.step;
        input.value = value;
        input.setAttribute('aria-valuetext', text + unitText);
    }
    function set(v, { emit = true, commit = false, exact = false } = {}) {
        const next = exact ? clamp(v, spec) : snap(v, spec);
        const changed = next !== value;
        value = next;
        paint(exact);
        if (emit && changed && opts.onInput) opts.onInput(value);
        if (emit && commit) emitChange(value);
        return value;
    }
    const step = (dir, commit) => set(value + dir * stepOf(spec), { commit });

    input.addEventListener('input', () => set(input.value));
    input.addEventListener('change', () => set(input.value, { commit: true }));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); step((e.key === 'PageUp' ? 1 : -1) * 10, true); }
    });
    // is-drag shows the bubble (touch) while a pointer holds the track. A mouse or pen drag
    // keeps the grabbing hand over the whole page (html.mp-grabbing) until the pointer is
    // released anywhere. No setPointerCapture on the input: in WebKit it stops the range's
    // own drag, and the browsers already keep a range drag going outside the thumb.
    const root0 = typeof document !== 'undefined' ? document.documentElement : null;
    const endDrag = () => {
        track.classList.remove('is-drag');
        if (root0) root0.classList.remove('mp-grabbing');
        removeEventListener('pointerup', endDrag);
        removeEventListener('pointercancel', endDrag);
        removeEventListener('blur', endDrag);
    };
    track.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button != null && e.button !== 0) return;
        track.classList.add('is-drag');
        if (e.pointerType !== 'touch' && root0) root0.classList.add('mp-grabbing');
        addEventListener('pointerup', endDrag);
        addEventListener('pointercancel', endDrag);
        addEventListener('blur', endDrag);
    });

    // --- ‹ › : one step per press, repeating while held -----------------------------------
    const stopStepBtns = [];
    function stepBtn(dir) {
        const b = el('button', 'mp-icon-btn', { type: 'button', 'aria-label': dir < 0 ? 'Un passo indietro' : 'Un passo avanti', 'data-tip': dir < 0 ? 'Un passo indietro' : 'Un passo avanti' });
        b.innerHTML = icon(dir < 0 ? 'step-down-line' : 'step-up-line');
        let t1 = 0, t2 = 0, held = false;
        const stop = (emit = true) => {
            clearTimeout(t1); clearInterval(t2); t1 = 0; t2 = 0;
            if (held) { held = false; if (emit) emitChange(value); }
        };
        stopStepBtns.push(stop);
        b.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button != null && e.button !== 0) return;
            e.preventDefault();
            stop(false);
            held = true; step(dir, false);
            t1 = setTimeout(() => { t2 = setInterval(() => step(dir, false), REPEAT_MS); }, HOLD_MS);
        });
        b.addEventListener('pointerup', () => stop(true));
        b.addEventListener('pointerleave', () => stop(true));
        b.addEventListener('pointercancel', () => stop(true));
        b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(dir, true); } });
        return b;
    }

    // --- typing in place: the value box becomes the field, same size ---------------------
    let afterEdit = null, cancelEdit = null;
    function startEdit(first) {
        if (editing) return;
        const v0 = value;
        const f = el('input', 'mp-slider-num is-field', { inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false',
            'aria-label': `Valore di ${name} (da ${format(spec.min, spec)} a ${format(spec.max, spec)})` });
        f.maxLength = maxChars(spec);
        const show = () => {
            const r = preview(f.value, spec);
            f.classList.toggle('is-out', !!(r && r.out));
            if (r) { typing = true; set(r.value); typing = false; } // keep what was typed; the thumb shows where it lands
        };
        f.value = first != null ? clean(first, spec) : clean(num.textContent, spec);
        num.replaceWith(f); editing = f; val.classList.add('is-editing');
        f.focus();
        if (first == null) f.select(); else show();
        f.addEventListener('input', () => {
            const c = clean(f.value, spec);
            if (c !== f.value) {
                const rawPos = f.selectionStart ?? f.value.length;
                const at = clean(f.value.slice(0, rawPos), spec).length;
                f.value = c;
                f.setSelectionRange(Math.min(c.length, at), Math.min(c.length, at));
            }
            show();
        });
        let done = false;
        const end = (commit, refocus = true) => {
            if (done) return; done = true;
            editing = null; cancelEdit = null; val.classList.remove('is-editing');
            if (!commit || !preview(f.value, spec)) set(v0);
            f.replaceWith(num); paint();
            if (value !== lastCommitted) emitChange(value);
            if (refocus) num.focus();
        };
        cancelEdit = () => end(false, false);
        f.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); end(true); afterEdit && afterEdit(); }
            else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(false); afterEdit && afterEdit(); }
            else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault(); step(e.key === 'ArrowUp' ? 1 : -1, false);
                f.value = clean(format(value, spec), spec); f.classList.remove('is-out'); f.select();
            }
        });
        f.addEventListener('blur', (e) => {
            end(true, false);
            if (isOpen() && !val.contains(e.relatedTarget)) afterEdit && afterEdit();
        });
    }

    // --- "Nel valore": tap the value → ‹ › (and ⌨ for touch) under it --------------------
    // Decided per tap, not per device: mouse, pen or keyboard → the value is a field at once;
    // touch → only ‹ › ⌨, so the on-screen keyboard opens only on request.
    const tools = el('div', 'mp-slider-tools', { role: 'group', 'aria-label': `Passi di ${name}` });
    const kb = el('button', 'mp-icon-btn mp-slider-kb', { type: 'button', 'aria-label': 'Scrivi il valore', 'data-tip': 'Scrivi il valore' });
    kb.innerHTML = icon('keypad-line');
    kb.addEventListener('pointerdown', (e) => e.preventDefault());
    kb.addEventListener('click', () => startEdit());
    tools.append(stepBtn(-1), stepBtn(1), kb);
    const isOpen = () => val.classList.contains('is-open');
    const keyTarget = () => (typeof document !== 'undefined' && typeof document.addEventListener === 'function' ? document : globalThis);
    const placeTools = () => {
        if (!isOpen() || typeof val.getBoundingClientRect !== 'function' || typeof tools.getBoundingClientRect !== 'function') return;
        const b = val.getBoundingClientRect();
        const t = tools.getBoundingClientRect();
        const W = (typeof document !== 'undefined' && document.documentElement && document.documentElement.clientWidth) || (typeof window !== 'undefined' ? window.innerWidth : 0);
        const H = (typeof document !== 'undefined' && document.documentElement && document.documentElement.clientHeight) || (typeof window !== 'undefined' ? window.innerHeight : 0);
        if (!W || !H) return;
        const GAP = 4, EDGE = 4;
        const yBelow = b.bottom + GAP;
        const yAbove = b.top - GAP - t.height;
        const y = (yBelow + t.height + EDGE <= H || yAbove < EDGE) ? Math.max(EDGE, Math.min(H - t.height - EDGE, yBelow)) : yAbove;
        const x = Math.max(EDGE, Math.min(W - t.width - EDGE, b.right - t.width));
        tools.style.left = Math.round(x) + 'px';
        tools.style.top = Math.round(y) + 'px';
    };
    const keys = (e) => {
        const active = typeof document !== 'undefined' ? document.activeElement : null;
        const inVal = (e.target && val.contains(e.target)) || (active && val.contains(active));
        if (e.key === 'Escape' && !editing) { e.preventDefault(); e.stopPropagation(); close(); }
        else if (!editing && inVal && /^[0-9.,-]$/.test(e.key) && !(e.key === '-' && spec.min >= 0) && !e.metaKey && !e.ctrlKey && !e.altKey) {
            e.preventDefault(); startEdit(e.key);
        }
    };
    const outside = (e) => { if (!val.contains(e.target)) close(); };
    function open() {
        val.classList.add('is-open'); val.append(tools); num.setAttribute('aria-expanded', 'true');
        placeTools();
        addEventListener('pointerdown', outside, true);
        addEventListener('scroll', placeTools, { capture: true, passive: true });
        addEventListener('resize', placeTools);
        const kt = keyTarget();
        if (kt && typeof kt.addEventListener === 'function') kt.addEventListener('keydown', keys, true);
    }
    function close() {
        if (!isOpen()) return;
        stopStepBtns.forEach((fn) => fn(false));
        val.classList.remove('is-open');
        if (typeof tools.remove === 'function') tools.remove();
        else if (tools.parentNode) tools.parentNode.children.splice(tools.parentNode.children.indexOf(tools), 1);
        num.setAttribute('aria-expanded', 'false');
        removeEventListener('pointerdown', outside, true);
        removeEventListener('scroll', placeTools, { capture: true });
        removeEventListener('resize', placeTools);
        const kt = keyTarget();
        if (kt && typeof kt.removeEventListener === 'function') kt.removeEventListener('keydown', keys, true);
    }
    val.addEventListener('focusout', (e) => {
        if (isOpen() && !editing && e.relatedTarget && !val.contains(e.relatedTarget)) close();
    });
    let how = 'keyboard';
    num.addEventListener('pointerdown', (e) => { how = e.pointerType; });
    num.addEventListener('pointercancel', () => { how = 'keyboard'; });
    num.addEventListener('click', () => {
        if (isOpen()) { how = 'keyboard'; close(); return; }
        open();
        if (how !== 'touch') startEdit();
        how = 'keyboard';
    });
    afterEdit = close;

    // --- layout from one measurement, re-checked on resize -------------------------------
    const touch = opts.touch ?? (typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches);
    if (touch) root.dataset.touch = '';
    function relayout() {
        const w = root.clientWidth;
        if (!w) return;
        const sc = (track.offsetHeight || 40) / 40;           // the track is one control tall
        const l = layout(label, w / sc);
        root.dataset.layout = l.stacked ? 'stacked' : 'row';
        root.dataset.bounds = l.bounds;
    }
    const ro = !manual && typeof ResizeObserver === 'function' ? new ResizeObserver(relayout) : null;
    if (ro) ro.observe(root);

    paint();
    return {
        el: root,
        input,
        get value() { return value; },
        set: (v, emit = false) => set(v, { emit, commit: emit }),
        show: (v) => set(v, { emit: false, exact: true }),
        get boxChars() { return nw; },
        setBounds(min, max, texts = {}) {
            spec.min = +min; spec.max = +max;
            drawBounds(texts.minText, texts.maxText);
            if (editing) editing.maxLength = maxChars(spec);
            return set(value, { emit: false, exact: true });
        },
        label: lab,
        relayout,
        destroy() {
            if (cancelEdit) cancelEdit();
            close();
            stopStepBtns.forEach((fn) => fn(false));
            ro && ro.disconnect();
            if (track.classList.contains('is-drag')) endDrag();
        },
    };
}
