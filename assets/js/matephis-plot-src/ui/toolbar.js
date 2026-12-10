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

/**
 * Shows a separator only between two groups that both have a visible button: never first,
 * last or next to another separator (the trace group is hidden until "tangent" is on).
 */
export function tidySeparators(bar) {
    if (!bar) return;
    const shown = (el) => !el.classList.contains('matephis-hidden');
    let before = false, pending = null;
    for (const el of bar.children) {
        if (el.classList.contains('matephis-plot-separator')) {
            el.classList.add('is-idle');
            if (before && !pending && shown(el)) pending = el;
        } else if (shown(el)) {
            if (pending) { pending.classList.remove('is-idle'); pending = null; }
            before = true;
        }
    }
}

export function createSeparator() {
    const sep = document.createElement("div");
    sep.className = "matephis-plot-separator";
    sep.setAttribute("role", "separator");
    return sep;
}
