/**
 * Grain: a tone (0 paper … 1 full colour) made of marks of one solid colour, never of greys.
 *
 *   dither     square cells switched on by an ordered (Bayer) matrix
 *   stipple    the same cells in an even, random-looking order (blue noise)
 *   halftone   round dots, larger where it is darker
 *   engraving  parallel strokes, thicker where it is darker
 *   smooth     no marks: an even shade, for comparison
 *
 * A tone field is a function (x, y) → tone in CSS pixels, negative outside the shape. It is
 * turned into a small picture once per shape, size, angle and colour (`sprite`), kept in
 * the <defs> of the drawing, and only placed at every frame. Pictures are placed on whole
 * device pixels, so that the grain stays sharp while a body moves.
 */
export const GRAINS = ['dither', 'stipple', 'halftone', 'engraving', 'smooth'];

const KEPT = 160;
let made = 0;
const NOISE = (() => {
    const s = typeof atob === 'function' ? atob('EHlIl+dg+gBvTA2WQcAtGl4RlbkCn4VEu4vkddWKT+k7tNsGhL8+otIoxHjaqpHR6zlsSM1ZH9IGYzSiDLIum4RfLKNPFnbgWon0OFcEbEa1ntz3MrDnlnf0H95cb8XfCr34a83vlTEStmge5IjzJ4IHIot3Dmg8wk20kET8HFHrkBM6riViw+xElKa8FMZa1WbDUqbI+CmgEX7OAJh3qWZIyHrgikageQrUL0p5oTv+qi/tGUGPXNTlaS7tPNclNN2dIFgD8hzbV4X6ZeEfkRBHgJndcbsEhCNRo71asonBB3D3qdByuTmtJ8EBrFTaumrPCVYy76VC/saHG24O+X5duDNLlitgjupwmUHwczGI5iayfcscYbZwCz7p0ZxN6JIV6oEPxPkIThrRgxPFnwZCYPmhSYzXLZnarVN6Nh/KPtNVsOJFepzbtFYu32JL8r6OLg/jdQj0VRiQKPW7pQF0nB1sMaQVxjlp/aqSI690HNhrwjuev0B+6GTHDWhU/yu384fUXuZzJ4kFQ3Lo0DecUavqXRZlqMszsUaV34RK2WNEBbogjkfun9K4G1kQhf8BfyOQ+tIijQJy8SA5s6GMFsyaUfysEbxbIoD3x6NmxD/dTLc1e07tXdakfMkQKPB4NeN/LWjZfDfcTJMwR+wplL1xCaDfEpq+LxRY62zVT8GmWwzKPZcA9KluB7V9Da5UFvbJVm21QIL9SbiYPq0Gah31jbDtU8JkGcznX9vJa+WDN5Me8SvTCWeK0AyA+4veP7kpbhqGLKJFhziYGDqPIaph4kWrd1zhsSTlM18ivVWdetZNqOTPeP28JPFSpftJ2RG+gQPIkhmbQHOmy3g3F+kDYfsLPF8hDlmrf8NnDH3Hby+e+k0071K/9xRLm/Kyhs42v3aautiT4G0FMeKxJ5dD6VojuW/VfwBjiNwOWW1DIaWLGPBOgTJIyO6NTtRd9Qi0dc+OD6cq4686wOUs15P2U8ppKq8C9p0eP6AVhjinjNkTPetlQsdYliVwiKcIw2QS6EXecs5We7Npvv9xzh1lSoOuIJ7+hxvz0VBB/H06toIzq48ToSzYC+MrVwGw5zDyymDcUAm8O3sKtxjNXB7smwXGUP49umORR4LJlUZ8nbsENZR5z2esW+aaMHSi1kxu2mEmhm3mHfioF+4y3RRbJnap9hkw4pElxWez7gOKKrE88KPAB5hUNcR0XrVqwviP5FdAtoNPAvlJhd4/VcH1D5R1F+BD0LOJBOEkjQqkOErFC9Nq7Jm4NtMNkiaoZnzYUs00XoApcddLnz38UNaBG65zlxIozGJ7pFhr/8waNqwkjLfqp/sVYvF+r8t2Ku9k4S39U61CF/MhwA==') : '';
    return Float32Array.from(s, c => (c.charCodeAt(0) + 0.5) / 256);
})();
/** Bayer matrix 8 × 8, as thresholds. */
const BAYER = Float32Array.from({ length: 64 }, (_, i) => {
    let x = i % 8, y = i >> 3, v = 0;
    for (let bit = 0; bit < 3; bit++) { v = v * 4 + [[0, 2], [3, 1]][y & 1][x & 1]; x >>= 1; y >>= 1; }
    return (v + 0.5) / 64;
});

const ratio = () => Math.min(3, Math.max(1, typeof window !== 'undefined' && window.devicePixelRatio || 1));

/** A colour of the page ("var(--…)", color-mix…) as [r, g, b]. */
function rgb(css, host) {
    const doc = host.ownerDocument, probe = doc.createElementNS('http://www.w3.org/2000/svg', 'g');
    probe.style.color = css;
    host.appendChild(probe);
    const value = doc.defaultView.getComputedStyle(probe).color;
    probe.remove();
    const c = doc.createElement('canvas');
    c.width = c.height = 1;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = value;
    x.fillRect(0, 0, 1, 1);
    return x.getImageData(0, 0, 1, 1).data;
}

export class Grain {
    /** @param {number} size - side of a cell in CSS pixels (halftone and engraving: spacing in cells) */
    constructor(kind, size, scene) {
        this.kind = kind;
        this.scene = scene;
        this.dpr = ratio();
        this.cell = Math.max(1, Math.round(size * this.dpr)); // device pixels
        this.colors = new Map();
    }

    color(css) {
        const key = `${css}|${this.scene._isDark()}`;
        if (!this.colors.has(key)) this.colors.set(key, rgb(css, this.scene.svg));
        return this.colors.get(key);
    }

    /** Distance after which the marks repeat along a level line, in CSS pixels. */
    get period() {
        const cells = { dither: 8, stipple: 32, halftone: 3.4 * Math.SQRT2, engraving: 2.6 * Math.SQRT2, smooth: 1 }[this.kind];
        return this.cell * cells / this.dpr;
    }

    /** Coverage of the device pixel (i, j) for a tone. */
    mark(i, j, tone) {
        const c = this.cell;
        if (this.kind === 'smooth') return tone * 0.72;
        if (tone < 0.03) return 0;
        if (this.kind === 'halftone') {
            const p = c * 3.4, u = (i + j) * Math.SQRT1_2 / p * 2 * Math.PI, v = (i - j) * Math.SQRT1_2 / p * 2 * Math.PI;
            return Math.min(1, Math.max(0, (tone - (0.5 - 0.25 * (Math.cos(u) + Math.cos(v)))) * p * 0.42 + 0.5));
        }
        const p = c * 2.6, w = Math.abs((((i + j) * Math.SQRT1_2 / p) % 1 + 1) % 1 - 0.5) * 2; // engraving: 0 in the middle of a stroke
        return Math.min(1, Math.max(0, (tone - w) * p * 0.5 + 0.5));
    }

    /**
     * Places the picture of a tone field with its corner at (x, y).
     * @param {string} key - what the field depends on: same key, same picture
     * @param {{x, y}} [over] - corner of the picture under this one: the marks line up with its marks,
     *   so that the two add up in the same way wherever this one is
     */
    place(ctx, g, key, x, y, w, h, tone, css, over) {
        const s = this.dpr, snap = (v) => Math.round(v * s) / s;
        let phase = [0, 0];
        if (over && this.kind !== 'smooth') {
            const cells = this.kind === 'dither' || this.kind === 'stipple', step = cells ? this.cell : 1, P = this.period * s;
            const at = [[x, over.x], [y, over.y]].map(([v, o]) => {
                const d = Math.round((v - snap(o)) * s / step) * step, r = ((d % P) + P) % P;
                return [snap(o) + d / s, cells ? r : Math.round(r / P * 8) % 8 * P / 8];
            });
            [x, y] = at.map(a => a[0]);
            phase = at.map(a => a[1]);
            key += `|${phase.map(v => v.toFixed(1))}`;
        }
        const svg = this.scene.svg, k = `${key}|${w.toFixed(1)}|${h.toFixed(1)}|${css}|${this.scene._isDark()}`;
        const kept = svg.__grain = svg.__grain || new Map();
        let id = kept.get(k);
        if (!id) {
            id = this.picture(svg, w, h, tone, css, phase);
            if (!id) return null;
        } else kept.delete(k);
        kept.set(k, id); // most recent last
        if (kept.size > KEPT) { const [old, oldId] = kept.entries().next().value; kept.delete(old); const el = svg.getElementById(oldId); if (el) el.remove(); }
        return ctx.svg('use', { href: `#${id}`, x: snap(x), y: snap(y) }, g);
    }

    picture(svg, w, h, tone, css, [pi, pj]) {
        const W = Math.ceil(w * this.dpr), H = Math.ceil(h * this.dpr), doc = svg.ownerDocument;
        if (!(W > 0 && H > 0) || W * H > 6e6) return null;
        const canvas = doc.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const x = canvas.getContext && canvas.getContext('2d');
        if (!x) return null;
        const [r, gg, b] = this.color(css), img = x.createImageData(W, H), px = new Uint32Array(img.data.buffer);
        const solid = (255 << 24 | b << 16 | gg << 8 | r) >>> 0, low = solid & 0xffffff, c = this.cell, s = this.dpr;
        if (this.kind === 'dither' || this.kind === 'stipple') {
            const map = this.kind === 'dither' ? BAYER : NOISE, n = this.kind === 'dither' ? 8 : 32;
            for (let j = 0; j * c < H; j++) for (let i = 0; i * c < W; i++) {
                if (tone((i + 0.5) * c / s, (j + 0.5) * c / s) <= map[((j + pj / c) % n) * n + (i + pi / c) % n]) continue;
                for (let q = j * c; q < Math.min(H, (j + 1) * c); q++) px.fill(solid, q * W + i * c, q * W + Math.min(W, (i + 1) * c));
            }
        } else {
            // The tone changes slowly: one value for each CSS pixel, the marks at full resolution
            const q = Math.max(1, Math.floor(s));
            for (let j = 0; j < H; j += q) for (let i = 0; i < W; i += q) {
                const t = tone((i + q / 2) / s, (j + q / 2) / s);
                if (!(t > 0)) continue;
                for (let v = j; v < Math.min(H, j + q); v++) for (let u = i; u < Math.min(W, i + q); u++) px[v * W + u] = (Math.round(255 * this.mark(u + pi, v + pj, t)) << 24 | low) >>> 0;
            }
        }
        x.putImageData(img, 0, 0);
        const id = `mp-grain-${++made}`; // one count for the page: a scene can have several drawings
        const defs = svg.querySelector('defs.mp-grain') || this.scene._svg('defs', { class: 'mp-grain' }, svg);
        this.scene._svg('image', { id, width: W / s, height: H / s, href: canvas.toDataURL(), style: 'image-rendering: pixelated', decoding: 'sync' }, defs);
        return id;
    }
}
