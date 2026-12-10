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

// --- TRIAL (#124 review, remove before merge): try the toolbar looks on real pages ---------
// ?toolbar=strip|d|f|g turns the trial on (kept in localStorage, so the board follows);
// ?toolbar=off or the picker's × turns it off.
const TRIAL_KEY = 'matephis_plot_toolbar_trial';
const TRIAL_STYLES = [['strip', 'Ora'], ['d', 'D'], ['f', 'F'], ['g', 'G']];
let trialDone = false;

export function applyToolbarTrial() {
    if (trialDone || typeof document === 'undefined') return;
    trialDone = true;
    // the showcase page (/ui/barra/) sets a look per column: no page-wide switch there
    if (document.querySelector('[data-toolbar-showcase]')) return;
    let v = null;
    try {
        const q = new URLSearchParams(location.search).get('toolbar');
        if (q === 'off') localStorage.removeItem(TRIAL_KEY);
        else if (q && TRIAL_STYLES.some(([k]) => k === q)) localStorage.setItem(TRIAL_KEY, q);
        v = localStorage.getItem(TRIAL_KEY);
    } catch (_) { return; }
    if (!v || !TRIAL_STYLES.some(([k]) => k === v)) return;
    const root = document.documentElement;
    const pick = (k) => {
        root.dataset.plotToolbar = k;
        try { localStorage.setItem(TRIAL_KEY, k); } catch (_) { /* private mode: this page only */ }
        for (const b of panel.querySelectorAll('[data-k]')) b.setAttribute('aria-pressed', String(b.dataset.k === k));
    };
    const panel = document.createElement('div');
    panel.className = 'matephis-toolbar-trial';
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', 'Prova della barra dei grafici');
    panel.innerHTML = '<span>Barra</span>';
    for (const [k, label] of TRIAL_STYLES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mp-icon-btn mp-toggle';
        b.dataset.k = k;
        b.textContent = label;
        b.addEventListener('click', () => pick(k));
        panel.append(b);
    }
    const off = document.createElement('button');
    off.type = 'button';
    off.className = 'mp-icon-btn';
    off.setAttribute('aria-label', 'Chiudi la prova');
    off.textContent = '×';
    off.addEventListener('click', () => {
        try { localStorage.removeItem(TRIAL_KEY); } catch (_) { /* nothing kept */ }
        delete root.dataset.plotToolbar;
        panel.remove();
    });
    panel.append(off);
    const mount = () => { document.body.append(panel); pick(v); };
    if (document.body) mount(); else addEventListener('DOMContentLoaded', mount, { once: true });
}
