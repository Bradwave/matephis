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
    let synthEl = null, synthAt = 0;

    /** The element's tip text; a title is moved to data-tip so the browser's own stays away. */
    function take(el) {
        const t = el.getAttribute('title');
        if (t != null) {
            el.removeAttribute('title');
            if (t.trim()) {
                el.dataset.tip = t;
                if ((!el.hasAttribute('aria-label') || el.dataset.tipAria === '1') && !el.hasAttribute('aria-labelledby') && !el.textContent.trim()) {
                    el.setAttribute('aria-label', t);
                    el.dataset.tipAria = '1';
                }
            } else {
                delete el.dataset.tip;
                if (el.dataset.tipAria === '1') { el.removeAttribute('aria-label'); delete el.dataset.tipAria; }
            }
        }
        return el.dataset.tip || '';
    }
    const find = (target) => {
        const el = target && target.closest ? target.closest(SEL) : null;
        return el && root.contains(el) && el !== root ? el : null;
    };

    function addDescribedBy(el, id) {
        const cur = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
        if (!cur.includes(id)) cur.push(id);
        el.setAttribute('aria-describedby', cur.join(' '));
    }
    function removeDescribedBy(el, id) {
        const cur = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && x !== id);
        if (cur.length) el.setAttribute('aria-describedby', cur.join(' '));
        else el.removeAttribute('aria-describedby');
    }

    function show(el) {
        const text = take(el);
        if (!text || !el.isConnected) return;
        owner = el;
        tip.textContent = text;
        tip.style.left = '0px';
        tip.style.top = '0px';
        tip.hidden = false;
        const own = el.getAttribute('aria-label') || el.textContent.trim();
        if (own !== text) addDescribedBy(el, tip.id);
        const b = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
        const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
        let y = b.top - t.height - GAP;
        if (y < EDGE) y = Math.max(EDGE, Math.min(b.bottom + GAP, H - t.height - EDGE));
        const x = Math.max(EDGE, Math.min(W - t.width - EDGE, b.left + b.width / 2 - t.width / 2));
        tip.style.left = Math.round(x) + 'px';
        tip.style.top = Math.round(y) + 'px';
    }
    function hide() {
        clearTimeout(timer); timer = 0; pending = null; press = null; longPressed = null;
        clearTimeout(owed); owed = 0;
        if (owner) removeDescribedBy(owner, tip.id);
        owner = null;
        tip.hidden = true;
    }
    const later = (el, touch = false) => {
        clearTimeout(timer); pending = el;
        timer = setTimeout(() => { timer = 0; pending = null; show(el); if (touch && owner === el) longPressed = el; }, DELAY_MS);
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
            if (!press || e.pointerId !== press.id) return;
            if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > SLOP_PX) hide();
        },
        pointerup(e) {
            if (e.pointerType !== 'touch') return;
            clearTimeout(timer); timer = 0; pending = null; press = null;
            const el = longPressed;
            longPressed = null;
            if (owner) timer = setTimeout(hide, TOUCH_HIDE_MS);
            // the long-press must still be a tap only if released inside the control's bounds
            if (el && !el.disabled && el.isConnected) {
                const r = el.getBoundingClientRect();
                const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
                if (inside) {
                    clearTimeout(owed);
                    owed = setTimeout(() => {
                        owed = 0;
                        synthEl = el; synthAt = Date.now();
                        el.click();
                    }, CLICK_WAIT_MS);
                }
            }
        },
        click(e) {
            clearTimeout(owed); owed = 0;
            if (synthEl && e.isTrusted && Date.now() - synthAt < 300 && synthEl.contains(e.target)) {
                synthEl = null;
                e.preventDefault();
                e.stopImmediatePropagation();
            }
        },
        contextmenu(e) { if (longPressed && longPressed.contains(e.target)) e.preventDefault(); },
        pointercancel: () => hide(),
        focusin(e) {
            const el = find(e.target);
            if (el && el.matches(':focus-visible')) { clearTimeout(timer); timer = 0; show(el); }
        },
        focusout(e) { if (owner && owner.contains(e.target)) hide(); },
        keydown(e) { if (e.key === 'Escape' && owner) { e.stopPropagation(); hide(); } },
    };
    for (const [type, fn] of Object.entries(on)) root.addEventListener(type, fn, true);
    const onScroll = () => { if (owner || pending) hide(); };
    addEventListener('scroll', onScroll, { capture: true, passive: true });

    const remove = () => {
        hide();
        synthEl = null;
        for (const [type, fn] of Object.entries(on)) root.removeEventListener(type, fn, true);
        removeEventListener('scroll', onScroll, { capture: true });
        tip.remove();
        delete root._mpTooltips;
    };
    root._mpTooltips = remove;
    return remove;
}
