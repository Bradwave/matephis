/**
 * Fullscreen Lightbox for plots.
 *
 * The live plot wrapper (SVG + toolbar + sliders) is moved into the shared lightbox
 * (matephis-ui/lightbox.js, #132) and moved back on close, so interactive plots stay
 * interactive and nothing has to be cloned or re-rendered by the page.
 * Being self-contained, it works the same on the site and in Obsidian.
 */
import { icon } from '../../matephis-ui/icons.js';
import { openLightbox } from '../../matephis-ui/lightbox.js';

export class LightboxBridge {
    constructor(plot) {
        this.plot = plot;
        this.isOpen = false;
        this.placeholder = null;
        this._close = null;
        this._onResize = () => this._fit();
    }

    open() {
        if (this.isOpen) return;
        const wrapper = this.plot.wrapper;
        this.isOpen = true;
        this._saved = { width: wrapper.style.width, maxWidth: wrapper.style.maxWidth, margin: wrapper.style.margin };

        this.placeholder = document.createComment('matephis-plot-placeholder');
        wrapper.parentNode.insertBefore(this.placeholder, wrapper);
        wrapper.classList.add('matephis-in-lightbox');
        wrapper.style.margin = '0';
        wrapper.style.maxWidth = 'none';

        this._close = openLightbox(wrapper, { closeIcon: icon('close'), onClose: () => this._restore() });
        window.addEventListener('resize', this._onResize);
        this._fit();
        this.plot._onLightboxChange(true);
    }

    /** Sizes the plot to the largest box that fits the viewport. */
    _fit() {
        if (!this.isOpen) return;
        const wrapper = this.plot.wrapper;
        const stageH = this.plot.plotStage.offsetHeight || 1;
        const extra = Math.max(0, wrapper.offsetHeight - stageH); // toolbar + sliders
        const aspect = this.plot.width / this.plot.height;
        const availW = window.innerWidth * 0.94;
        const availH = window.innerHeight * 0.92 - extra - 24;
        const w = Math.max(200, Math.min(availW, availH * aspect, 1600));
        wrapper.style.width = `${Math.round(w)}px`;
    }

    close() {
        if (this._close) this._close();
    }

    /** Runs once on every way of closing (button, Esc, backdrop, another lightbox opening). */
    _restore() {
        const wrapper = this.plot.wrapper;
        if (this.placeholder && this.placeholder.parentNode) {
            this.placeholder.parentNode.insertBefore(wrapper, this.placeholder);
            this.placeholder.remove();
        }
        this.placeholder = null;

        wrapper.classList.remove('matephis-in-lightbox');
        wrapper.style.width = this._saved.width;
        wrapper.style.maxWidth = this._saved.maxWidth;
        wrapper.style.margin = this._saved.margin;
        window.removeEventListener('resize', this._onResize);

        this._close = null;
        this.isOpen = false;
        this.plot._onLightboxChange(false);
    }
}
