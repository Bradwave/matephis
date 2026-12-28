/**
 * Live values under a scene ("readouts"):
 *
 *   "readouts": [ "t", { "label": "v", "value": "A.speed", "unit": "m/s", "digits": 2 } ]
 *
 * A plain string is an expression, shown with itself as the label. Items
 * take "hidden" (revealed by a button, with an "id" or "type:readout" as the
 * target) and "show" like objects do. With "compare", each compared set's
 * value follows in brackets ("compare": false on an item leaves it out).
 */
import { unitFor, scientific } from './units.js';
import { typesetElements } from '../../matephis-plot-src/renderers/mathjax-bridge.js';

const QUANTITIES = {
    vx: 'velocity', vy: 'velocity', speed: 'velocity', ax: 'acceleration', ay: 'acceleration', acc: 'acceleration', work: 'energy', power: 'power',
};

/**
 * Unit guessed from an expression that is a single property: "A.speed" -> m/s, or the unit
 * the scene shows velocities in ("units"); the value is divided by the unit's size.
 */
function guessUnit(src, config) {
    const s = String(src).trim();
    const none = { label: '', value: 1 };
    if (s === 't') return unitFor(config, 'time');
    const m = /\.([A-Za-z]+)$/.exec(s);
    if (!m || !/^[A-Za-z_][A-Za-z0-9_.]*$/.test(s)) return none;
    if (QUANTITIES[m[1]]) return unitFor(config, QUANTITIES[m[1]]);
    if (m[1] === 'omega') return { label: 'rad/s', value: 1 };
    if (m[1] === 'alpha') return { label: 'rad/s²', value: 1 };
    return none;
}

export class Readouts {
    constructor(scene, defs) {
        this.scene = scene;
        this.el = document.createElement('div');
        this.el.className = 'matephis-physics-readouts';
        this.items = defs.map((d, i) => {
            const item = typeof d === 'string' || typeof d === 'number' ? { value: String(d) } : d;
            if (!item || typeof item !== 'object' || item.value === undefined) {
                scene._addWarning(`readouts[${i}]: a string expression or { "label": ..., "value": ... }`);
                return null;
            }
            const out = { ...item, type: 'readout' };
            const span = document.createElement('span');
            span.className = 'matephis-physics-readout';
            const label = document.createElement('span');
            label.className = 'matephis-physics-readout-label';
            label.textContent = `${item.label !== undefined ? item.label : item.value}`;
            const eq = document.createTextNode(' = ');
            const value = document.createElement('span');
            value.className = 'matephis-physics-readout-value';
            span.append(label, eq, value);
            this.el.appendChild(span);
            out.span = span;
            out.valueEl = value;
            const unit = item.unit !== undefined ? { label: String(item.unit), value: 1 } : guessUnit(item.value, scene.config);
            out.unit = unit.label;
            out.size = unit.value;
            out.digits = item.digits !== undefined ? Math.max(0, Math.min(8, Number(item.digits) || 0)) : 2;
            return out;
        }).filter(Boolean);
        // "$...$" labels are typeset once (with the other blocks' labels, after the page's typeset)
        if (this.items.some(i => /\$/.test(i.span.textContent))) typesetElements([this.el]);
    }

    /** Values of a "compare" set (the scene is resolved with its params). */
    collect(set) {
        const s = this.scene;
        this.items.forEach(item => {
            if (item.compare === false) return;
            if (!item.others) item.others = new Map();
            item.others.set(set, s._num(item.value, `readout ${item.label !== undefined ? item.label : item.value}`));
        });
    }

    /** New values, after the scene was resolved at the current time. */
    update() {
        const s = this.scene;
        this.items.forEach(item => {
            const shown = s._isShown(item);
            item.span.hidden = !shown;
            if (!shown) return;
            const v = s._num(item.value, `readout ${item.label !== undefined ? item.label : item.value}`);
            const fmt = (x) => {
                x /= item.size;
                if (item.sci === true || (isFinite(x) && Math.abs(x) >= 1e6)) return `${scientific(x, item.digits)}${item.unit ? ` ${item.unit}` : ''}`;
                if (Math.abs(x) < 0.5 * 10 ** -item.digits) x = 0; // no "-0.00"
                return isFinite(x) ? `${x.toFixed(item.digits)}${item.unit ? ` ${item.unit}` : ''}` : '–';
            };
            const others = item.others ? [...item.others.entries()].map(([set, x]) => `${set.text}: ${fmt(x)}`) : [];
            item.valueEl.textContent = fmt(v) + (others.length ? ` (${others.join('; ')})` : '');
        });
    }
}
