/**
 * The one lightbox (#132): a full-screen overlay that shows a node (a live plot, an image,
 * a circuit) over a blurred page, with a close button, Esc and a click on the backdrop to close.
 *
 * Used by the plot engine (ui/lightbox-bridge.js, bundled) and by the site's pages
 * (_includes/Lightbox.html, loaded as a module, which also sets window.MatephisLightbox for the
 * plain-script engines such as the circuit). Both copies share one overlay through the DOM:
 * the element and its open state live on `.matephis-lightbox`, not in this module. No imports,
 * so the page can load the file as it is; the caller passes the close icon's markup.
 * Styles: matephis-ui.css (mp lightbox).
 */

function overlay(closeIcon) {
    let root = document.querySelector('.matephis-lightbox');
    if (!root) {
        root = document.createElement('div');
        root.className = 'matephis-lightbox';
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-modal', 'true');
        root.setAttribute('aria-label', 'Visualizzazione ingrandita');
        root.hidden = true;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'matephis-lightbox-close';
        closeBtn.setAttribute('aria-label', 'Chiudi');
        closeBtn.title = 'Chiudi (Esc)';
        closeBtn.innerHTML = closeIcon || '&times;';

        const stage = document.createElement('div');
        stage.className = 'matephis-lightbox-stage';

        const caption = document.createElement('div');
        caption.className = 'matephis-lightbox-caption';
        caption.hidden = true;

        root.append(closeBtn, stage, caption);
        document.body.appendChild(root);
    } else if (!root.getAttribute('aria-label') && !root.getAttribute('aria-labelledby')) {
        root.setAttribute('aria-label', 'Visualizzazione ingrandita');
    }
    return {
        root,
        closeBtn: root.querySelector('.matephis-lightbox-close'),
        stage: root.querySelector('.matephis-lightbox-stage'),
        caption: root.querySelector('.matephis-lightbox-caption'),
    };
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Shows `node` in the lightbox, closing whatever it showed before.
 * opts.caption   text under the node
 * opts.closeIcon SVG markup for the close button (used when the overlay is first built)
 * opts.onClose   called once when it closes, before the stage is emptied: a caller that moved
 *                a live node in takes it back here
 * Returns close().
 */
export function openLightbox(node, opts = {}) {
    const ov = overlay(opts.closeIcon);
    if (ov.root._mpClose) ov.root._mpClose();

    const returnFocus = document.activeElement;
    ov.stage.appendChild(node);
    ov.caption.textContent = opts.caption || '';
    ov.caption.hidden = !opts.caption;
    ov.root.hidden = false;
    document.documentElement.classList.add('matephis-lightbox-open');

    // Keep Tab and screen readers inside the dialog without clobbering elements already inert
    // (for example .container when opened on top of the oral exam overlay).
    const madeInert = [];
    if (document.body && ov.root.parentNode === document.body) {
        for (const sib of [...document.body.children]) {
            if (sib === ov.root || sib.classList?.contains('mp-tooltip') || sib.inert) continue;
            sib.inert = true;
            madeInert.push(sib);
        }
    }

    let open = true;
    const onKey = (e) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopImmediatePropagation();
            close();
            return;
        }
        if (e.key === 'Tab' && typeof ov.root.querySelectorAll === 'function') {
            const list = [...ov.root.querySelectorAll(FOCUSABLE)].filter((el) => !el.hidden && el.offsetParent !== null);
            if (!list.length) {
                e.preventDefault();
                ov.closeBtn.focus();
                return;
            }
            const first = list[0], last = list[list.length - 1];
            const cur = document.activeElement;
            if (e.shiftKey && (cur === first || !ov.root.contains(cur))) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && (cur === last || !ov.root.contains(cur))) {
                e.preventDefault();
                first.focus();
            }
        }
    };
    const onBackdrop = (e) => { if (e.target === ov.root || e.target === ov.stage) close(); };
    const onCloseBtn = (e) => { e.stopPropagation(); close(); };

    function close() {
        if (!open) return;
        open = false;
        ov.root.removeEventListener('click', onBackdrop);
        ov.closeBtn.removeEventListener('click', onCloseBtn);
        document.removeEventListener('keydown', onKey);
        ov.root._mpClose = null;
        if (opts.onClose) opts.onClose();
        ov.stage.replaceChildren();
        ov.caption.textContent = '';
        ov.root.hidden = true;
        document.documentElement.classList.remove('matephis-lightbox-open');
        madeInert.forEach((sib) => { sib.inert = false; });
        if (returnFocus && returnFocus.focus) returnFocus.focus({ preventScroll: true });
    }

    ov.root.addEventListener('click', onBackdrop);
    ov.closeBtn.addEventListener('click', onCloseBtn);
    document.addEventListener('keydown', onKey);
    ov.root._mpClose = close;
    // Focus for Esc and Tab, without the focus line after a click (it shows from the first Tab)
    ov.closeBtn.focus({ preventScroll: true, focusVisible: false });
    return close;
}
