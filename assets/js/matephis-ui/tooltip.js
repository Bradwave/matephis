/**
 * mp-tooltip (#99, docs/ui-guidelines.md §4): names a control after ~500 ms of hover, at once
 * on keyboard focus, and after a ~500 ms long-press. It replaces the browser's title tooltip,
 * which shows for the mouse only.
 *
 *   installTooltips(root)   // once; root defaults to document.body
 *
 * Any element inside root with data-tip, or with a title (taken over on first use, so
 * existing markup needs no change), gets the tooltip. A title that was the element's only
 * name becomes its aria-label; otherwise the tooltip is linked with aria-describedby while
 * shown. The tooltip lives inside root, so it takes root's theme and control size.
 * Returns a function that removes it.
 *
 * On a board it must never get in the way of ink or of a tool tap:
 * - hover (mouse, or a pen that hovers) counts only with no button pressed, so a pen or a
 *   finger drawing across a titled control shows nothing;
 * - a long-press is one still finger (the primary pointer, moving less than 10 px); a second
 *   finger or a palm, a drag, or a release before 500 ms cancels it;
 * - the tooltip takes no pointer events and never cancels the press, so the tap still lands.
 *   Where the system turns a long-press into a context-menu gesture (Android, some Windows
 *   touch screens) the menu is blocked on that control, and if no click follows the release
 *   within 80 ms the control is clicked, so a long-press never loses a tool tap.
 */
const DELAY_MS = 500, TOUCH_HIDE_MS = 1200, GAP = 8, EDGE = 4, SLOP_PX = 10, CLICK_WAIT_MS = 80;
const SEL = '[data-tip], [title]';
let uid = 0;

export function installTooltips(root = document.body) {
    if (root._mpTooltips) return root._mpTooltips;
    const tip = document.createElement('div');
    tip.className = 'mp-tooltip';
    tip.id = 'mp-tooltip-' + (++uid);
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    root.append(tip);

    let timer = 0, owner = null, pending = null, press = null, longPressed = null, owed = 0;

    /** The element's tip text; a title is moved to data-tip so the browser's own stays away. */
    function take(el) {
        const t = el.getAttribute('title');
        if (t != null) {
            el.removeAttribute('title');
            if (t.trim()) {
                el.dataset.tip = t;
                if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby') && !el.textContent.trim()) el.setAttribute('aria-label', t);
            }
        }
        return el.dataset.tip || '';
    }
    const find = (target) => {
        const el = target && target.closest ? target.closest(SEL) : null;
        return el && root.contains(el) && el !== root ? el : null;
    };

    function show(el) {
        const text = take(el);
        if (!text || !el.isConnected) return;
        owner = el;
        tip.textContent = text;
        tip.hidden = false;
        const own = el.getAttribute('aria-label') || el.textContent.trim();
        if (own !== text) el.setAttribute('aria-describedby', tip.id);
        const b = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
        const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
        let y = b.top - t.height - GAP;
        if (y < EDGE) y = Math.min(b.bottom + GAP, H - t.height - EDGE);
        const x = Math.max(EDGE, Math.min(W - t.width - EDGE, b.left + b.width / 2 - t.width / 2));
        tip.style.left = Math.round(x) + 'px';
        tip.style.top = Math.round(y) + 'px';
    }
    function hide() {
        clearTimeout(timer); timer = 0; pending = null; press = null; longPressed = null;
        if (owner && owner.getAttribute('aria-describedby') === tip.id) owner.removeAttribute('aria-describedby');
        owner = null;
        tip.hidden = true;
    }
    const later = (el, touch = false) => {
        clearTimeout(timer); pending = el;
        timer = setTimeout(() => { pending = null; show(el); if (touch && owner === el) longPressed = el; }, DELAY_MS);
    };

    const on = {
        pointerover(e) {
            const el = find(e.target);
            if (!el) return;
            take(el); // before the browser's own tooltip can show
            if (e.pointerType === 'touch' || e.buttons !== 0) return; // drawing or pressing: no hover tip
            if (el !== owner && el !== pending) { hide(); later(el); }
        },
        pointerout(e) {
            if (e.pointerType === 'touch') return;
            const el = find(e.target);
            if (el && !el.contains(e.relatedTarget)) hide();
        },
        pointerdown(e) {
            hide();
            const el = find(e.target);
            if (el && e.pointerType === 'touch' && e.isPrimary) {
                take(el); later(el, true);
                press = { id: e.pointerId, x: e.clientX, y: e.clientY };
            }
        },
        pointermove(e) {
            if (!press || e.pointerId !== press.id || !timer) return;
            if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > SLOP_PX) hide();
        },
        pointerup(e) {
            if (e.pointerType !== 'touch') return;
            clearTimeout(timer);
            const el = longPressed;
            longPressed = null;
            if (owner) timer = setTimeout(hide, TOUCH_HIDE_MS);
            // the long-press must still be a tap: click it if the browser does not
            if (el && el.contains(e.target) && !el.disabled) {
                clearTimeout(owed);
                owed = setTimeout(() => { owed = 0; el.click(); }, CLICK_WAIT_MS);
            }
        },
        click() { clearTimeout(owed); owed = 0; },
        contextmenu(e) { if (longPressed && longPressed.contains(e.target)) e.preventDefault(); },
        pointercancel: () => hide(),
        focusin(e) {
            const el = find(e.target);
            if (el && el.matches(':focus-visible')) { clearTimeout(timer); show(el); }
        },
        focusout(e) { if (owner && owner.contains(e.target)) hide(); },
        keydown(e) { if (e.key === 'Escape' && owner) hide(); },
    };
    for (const [type, fn] of Object.entries(on)) root.addEventListener(type, fn, true);
    const onScroll = () => { if (owner) hide(); };
    addEventListener('scroll', onScroll, { capture: true, passive: true });

    const remove = () => {
        hide();
        for (const [type, fn] of Object.entries(on)) root.removeEventListener(type, fn, true);
        removeEventListener('scroll', onScroll, { capture: true });
        tip.remove();
        delete root._mpTooltips;
    };
    root._mpTooltips = remove;
    return remove;
}
