/**
 * Anchored placement for trays and popovers (mp-popover, mp-sheet; shared UI, #98).
 * Bundled by the board; placeDropdown() places the mp-select list (#100).
 *
 * Every tray / popover opens next to the control that opened it (never at a
 * fixed screen position), is clamped inside the viewport and gets a max size
 * so long menus scroll instead of running off-screen.
 *
 * side:
 *   'top'   — above `edgeEl`, horizontally centred on `anchorEl` (bottom bar, nav pill)
 *   'left'  — left of `edgeEl`, vertically centred on `anchorEl` (rail on the right)
 *   'right' — right of `edgeEl`, vertically centred on `anchorEl` (rail on the left)
 */

const MARGIN = 8;
const GAP = 10;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const viewport = () => ({
    vw: (typeof document !== 'undefined' && document.documentElement && document.documentElement.clientWidth) || window.innerWidth,
    vh: (typeof document !== 'undefined' && document.documentElement && document.documentElement.clientHeight) || window.innerHeight,
});

export function clearFloating(el) {
    for (const prop of ['left', 'top', 'minWidth', 'maxWidth', 'maxHeight']) el.style[prop] = '';
    delete el.dataset.side;
}

export function placeFloating(el, anchorEl, side = 'top', edgeEl = anchorEl) {
    if (!el || el.hidden || !anchorEl) return;
    const { vw, vh } = viewport();
    const a = anchorEl.getBoundingClientRect();
    const edge = (edgeEl || anchorEl).getBoundingClientRect();

    // Reset to a neutral spot so measuring is not affected by the previous placement.
    el.style.left = '0px';
    el.style.top = '0px';

    if (side === 'left' || side === 'right') {
        // Flip to the other side of the rail when the preferred side is too narrow
        // (e.g. rail swapped next to a pinned-left strip on a portrait tablet).
        el.style.maxWidth = `${vw - MARGIN * 2}px`;
        const natural = el.getBoundingClientRect().width;
        const roomLeft = edge.left - GAP - MARGIN;
        const roomRight = vw - edge.right - GAP - MARGIN;
        const preferred = side === 'left' ? roomLeft : roomRight;
        const other = side === 'left' ? roomRight : roomLeft;
        if (preferred < natural && other > preferred) side = side === 'left' ? 'right' : 'left';
        const room = side === 'left' ? roomLeft : roomRight;
        el.style.maxWidth = `${Math.max(160, room)}px`;
        el.style.maxHeight = `${vh - MARGIN * 2}px`;
        const r = el.getBoundingClientRect();
        const x = side === 'left'
            ? Math.max(MARGIN, edge.left - GAP - r.width)
            : Math.max(MARGIN, Math.min(vw - r.width - MARGIN, edge.right + GAP));
        const y = clamp(a.top + a.height / 2 - r.height / 2, MARGIN, Math.max(MARGIN, vh - r.height - MARGIN));
        el.style.left = `${Math.round(x)}px`;
        el.style.top = `${Math.round(y)}px`;
        return;
    }

    el.style.maxWidth = `${vw - MARGIN * 2}px`;
    el.style.maxHeight = `${Math.max(140, edge.top - GAP - MARGIN)}px`;
    const r = el.getBoundingClientRect();
    const x = clamp(a.left + a.width / 2 - r.width / 2, MARGIN, Math.max(MARGIN, vw - r.width - MARGIN));
    const y = Math.max(MARGIN, edge.top - GAP - r.height);
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
}

/**
 * A dropdown list under its control (mp-select, #100): left-aligned with it and at least as
 * wide. It opens downwards, and flips above the control when the list does not fit below
 * and there is more room above (a control near the bottom edge). It is clamped inside the
 * viewport and gets a max height, so a long list scrolls. Returns 'below' or 'above'.
 */
const DROP_GAP = 4;
export function placeDropdown(el, anchorEl) {
    if (!el || el.hidden || !anchorEl) return null;
    const { vw, vh } = viewport();
    const a = anchorEl.getBoundingClientRect();
    el.style.left = '0px';
    el.style.top = '0px';
    el.style.maxHeight = '';
    el.style.minWidth = `${Math.round(a.width)}px`;
    el.style.maxWidth = `${vw - MARGIN * 2}px`;
    const r = el.getBoundingClientRect();
    const below = vh - a.bottom - DROP_GAP - MARGIN;
    const above = a.top - DROP_GAP - MARGIN;
    const side = r.height <= below || below >= above ? 'below' : 'above';
    const room = Math.max(0, side === 'below' ? below : above);
    el.style.maxHeight = `${Math.floor(room)}px`;
    // Re-measure after maxHeight so a newly added vertical scrollbar is included in width/height.
    const r2 = el.getBoundingClientRect();
    const h = Math.min(r2.height || r.height, room);
    const w = Math.max(r2.width || 0, r.width);
    const x = clamp(a.left, MARGIN, Math.max(MARGIN, vw - w - MARGIN));
    const y = side === 'below' ? a.bottom + DROP_GAP : a.top - DROP_GAP - h;
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    el.dataset.side = side;
    return side;
}
