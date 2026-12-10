/**
 * Toolbar buttons for Matephis Plot: the shared mp-icon-btn, and mp-toggle for on/off
 * buttons (selected = ink, D2). matephis-plot-btn stays as the engines' and board's hook.
 */
import { icon, hasIcon } from '../../matephis-ui/icons.js';

/**
 * Creates a toolbar button.
 * @param {string} iconName - icon registry name (matephis-ui/icons.js), or raw "<svg ...>" markup
 * @param {string} title - tooltip and accessible label
 * @param {(e: MouseEvent) => void} onClick
 * @param {object} [opts]
 * @param {boolean} [opts.toggle] - exposes aria-pressed for on/off buttons
 */
export function createButton(iconName, title, onClick, opts = {}) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = opts.toggle ? "mp-icon-btn mp-toggle matephis-plot-btn" : "mp-icon-btn matephis-plot-btn";
    b.title = title;
    b.setAttribute("aria-label", title);
    if (opts.toggle) b.setAttribute("aria-pressed", "false");

    const markup = hasIcon(iconName) ? icon(iconName) : (typeof iconName === 'string' && iconName.trim().startsWith('<svg') ? iconName : null);
    if (markup) {
        b.innerHTML = markup;
        const svg = b.querySelector("svg");
        if (svg) svg.setAttribute("aria-hidden", "true");
    } else {
        b.textContent = title.charAt(0);
    }

    b.addEventListener("click", (e) => {
        e.stopPropagation();
        onClick(e);
    });
    return b;
}

/** Sets the visual and accessible "pressed" state of a toggle button. */
export function setActive(button, active) {
    if (!button) return;
    button.classList.toggle('active', !!active);
    if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', active ? 'true' : 'false');
}

/** Starts a group of buttons in the toolbar; groups are split by a gap, not a line. */
export function createGroup(bar) {
    const g = document.createElement("div");
    g.className = "matephis-plot-toolgroup";
    bar.appendChild(g);
    return g;
}

/** Hides a group with no visible button (the trace group is hidden until "tangent" is on). */
export function tidyGroups(bar) {
    if (!bar) return;
    for (const g of bar.querySelectorAll('.matephis-plot-toolgroup')) {
        g.classList.toggle('matephis-hidden', ![...g.children].some((el) => !el.classList.contains('matephis-hidden')));
    }
}
