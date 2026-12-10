/**
 * Buttons under a scene ("controls"):
 *   { "type": "reveal", "label": "Mostra forze", "targets": ["A.*", "type:decompose"] }
 *       shows the objects with "hidden": true that match (id patterns with *,
 *       or "type:<type>"); pressed again, hides them. A label starting with
 *       "Mostra" turns into "Nascondi" while pressed.
 *   { "type": "toggle", "label": "Attrito", "param": "mu", "on": 0.3, "off": 0 }
 *       switches a param between two values (slider units).
 *   { "type": "frame-toggle", "label": "Riferimento" }
 *       switches the frame the scene is seen in, through "frames" in turn.
 * Objects can also bring their own reveal button (a free-body diagram with
 * "button"): those come after the ones in "controls". State resets on reload.
 */
import { paramScale } from '../../matephis-plot-src/ui/slider-manager.js';

/** "A.*" -> /^A\..*$/ */
export function globToRegExp(glob) {
    return new RegExp(`^${String(glob).split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`);
}

/** Does an object match a reveal target ("A.*", "N", "type:decompose")? */
export function matchesTarget(obj, target) {
    if (typeof target !== 'string') return false;
    if (target.startsWith('type:')) return obj.type === target.slice(5);
    return typeof obj.id === 'string' && globToRegExp(target).test(obj.id);
}

const pressedLabel = (label) => (/^Mostra\b/.test(label) ? label.replace(/^Mostra/, 'Nascondi') : label);

/** A label as plain text for a button: "$m_1$" -> "m1", "\\vec F" -> "F". */
export function plainLabel(label) {
    return String(label).replace(/\$/g, '').replace(/\\[A-Za-z]+\s*/g, '').replace(/[{}_^]/g, '').trim();
}

export class Controls {
    /**
     * @param {object} scene - the MatephisPhysics instance
     * @param {object[]} defs - the "controls" config array; reveal entries may
     *   carry `objects` (configs revealed by identity) instead of `targets`
     */
    constructor(scene, defs) {
        this.scene = scene;
        this.active = new Set();
        this.reveals = [];
        this.syncs = [];
        this.el = document.createElement('div');
        this.el.className = 'matephis-physics-buttons';
        defs.forEach((def, i) => this._button(def, i));
    }

    _button(def, i) {
        const scene = this.scene;
        if (!def || !['reveal', 'toggle', 'frame-toggle'].includes(def.type)) {
            scene._addWarning(`controls[${i}]: type must be "reveal", "toggle" or "frame-toggle"`);
            return;
        }
        if (def.type === 'frame-toggle') {
            this._frameButton(def, i);
            return;
        }
        const label = def.label || (def.type === 'reveal' ? 'Mostra' : def.param);
        const btn = document.createElement('button');
        btn.type = 'button';
        // An on/off text button: mp-btn that turns ink while on (mp-toggle, #128)
        btn.className = 'mp-btn mp-toggle matephis-physics-button';
        btn.textContent = label;
        btn.setAttribute('aria-pressed', 'false');
        this.el.appendChild(btn);

        if (def.type === 'reveal') {
            const objects = Array.isArray(def.objects) ? def.objects : [];
            const targets = Array.isArray(def.targets) ? def.targets : def.targets !== undefined ? [def.targets] : objects.length ? [] : ['*'];
            this.reveals.push({ i, targets, objects });
            btn.addEventListener('click', () => {
                const on = !this.active.has(i);
                if (on) this.active.add(i); else this.active.delete(i);
                btn.setAttribute('aria-pressed', String(on));
                btn.textContent = on ? pressedLabel(label) : label;
                scene.requestDraw();
            });
            return;
        }

        const key = def.param;
        const pdef = scene.config.params && scene.config.params[key];
        if (!pdef) {
            scene._addWarning(`controls[${i}]: no param '${key}'`);
            return;
        }
        const k = paramScale(pdef);
        const onV = Number(def.on !== undefined ? def.on : 1), offV = Number(def.off !== undefined ? def.off : 0);
        const sync = () => btn.setAttribute('aria-pressed', String(Math.abs(scene.params[key] / k - onV) < 1e-9));
        sync();
        this.syncs.push(sync);
        btn.addEventListener('click', () => {
            const on = btn.getAttribute('aria-pressed') !== 'true';
            scene.setParam(key, on ? onV : offV);
            sync();
        });
    }

    /** Switches the frame the scene is seen in, through the names in "frames". */
    _frameButton(def, i) {
        const scene = this.scene;
        const frames = scene.frameDefs ? Object.values(scene.frameDefs) : [];
        if (frames.length < 2) {
            scene._addWarning(`controls[${i}]: "frame-toggle" needs at least two frames in "frames"`);
            return;
        }
        if (scene.viewDefs) scene._addWarning(`controls[${i}]: with "views" each view has its own frame; the button is not needed`);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mp-btn matephis-physics-button';
        const text = () => `${def.label || 'Riferimento'}: ${frames[scene.frameIndex].label}`;
        btn.textContent = text();
        btn.addEventListener('click', () => {
            scene.frameIndex = (scene.frameIndex + 1) % frames.length;
            btn.textContent = text();
            scene.requestDraw();
        });
        this.el.appendChild(btn);
    }

    /** Toggle buttons show their param as it is now (a slider or a drag may have moved it). */
    update() {
        this.syncs.forEach(f => f());
    }

    /** Is a hidden object revealed by a pressed button? */
    isRevealed(obj) {
        return this.reveals.some(r => this.active.has(r.i) && (r.objects.includes(obj) || r.targets.some(t => matchesTarget(obj, t))));
    }
}
