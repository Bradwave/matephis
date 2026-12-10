/**
 * Matephis Playground
 *
 * JSON editor with a live preview for ```physics, ```sets and ```matephis blocks.
 * Re-renders shortly after each edit, shows JSON errors with their line, and
 * copies the finished block (with its fence) for a note. Drafts are kept per
 * engine in localStorage when the browser allows it.
 */
(function () {
    var EXAMPLES = {
        physics: {
            'Griglia e assi': {
                xlim: [-1, 9], ylim: [-1, 4], grid: true, axes: { labels: ['x (m)', 'y (m)'], numbers: true },
                objects: [
                    { id: 'A', type: 'particle', at: [2, 1], label: 'A' },
                    { id: 'B', type: 'particle', at: ['A.x + 4', 'A.y + 1.5'], label: 'B', color: 'blue' },
                    { type: 'label', at: { from: 'B', offset: [0, 0.7] }, text: 'B = A + (4 m, 1.5 m)' }
                ]
            },
            'Angolo in gradi (slider)': {
                xlim: [-3, 3], ylim: [-3, 3], aspectRatio: '1:1', grid: true, axes: true,
                params: { alpha: { min: 0, max: 360, step: 5, val: 30, unit: 'deg' }, R: { min: 0.5, max: 2.5, step: 0.1, val: 2, unit: 'm' } },
                objects: [
                    { id: 'P', type: 'particle', at: ['R*cos(alpha)', 'R*sin(alpha)'], label: 'P' },
                    { type: 'label', at: [0, -2.6], text: '$x = R\\cos\\alpha$, $y = R\\sin\\alpha$' }
                ]
            },
            'Moto (animate)': {
                xlim: [0, 10], ylim: [0, 5], grid: true, axes: true, animate: ['t'],
                params: { t: { min: 0, max: 1.4, step: 0.01, val: 0, unit: 's', loop: 'bounce' }, v0: { min: 5, max: 12, val: 9, unit: 'm/s' }, a: { min: 10, max: 80, val: 45, unit: 'deg' } },
                objects: [
                    { id: 'B', type: 'particle', at: ['v0*cos(a)*t', 'v0*sin(a)*t - g*t^2/2'], radius: 7, show: 'v0*sin(a)*t - g*t^2/2 >= 0' }
                ]
            },
            'Piano inclinato': {
                xlim: [0, 9], ylim: [0, 5], forceScale: 0.11,
                objects: [
                    { type: 'ground', y: 0.3 },
                    { id: 's', type: 'slope', at: [0.4, 0.3], angle: 30, length: 8.6 },
                    { id: 'A', type: 'block', on: 's', pos: 0.5, size: [1.6, 0.9] },
                    { id: 'P', type: 'force', on: 'A', dir: 'down', mag: 20, label: '\\vec P' },
                    { type: 'force', on: 'A', dir: 'normal', mag: '20*cos(30°)', label: '\\vec N' },
                    { type: 'decompose', vector: 'P', frame: 's', showAngle: 'y', angleLabel: '\\alpha' },
                    { type: 'angle', of: 's', label: '\\alpha' }
                ]
            },
            'Tavolo e carrucola': {
                xlim: [0, 7], ylim: [0, 4],
                objects: [
                    { type: 'ground', y: 0.2 },
                    { id: 't', type: 'table', at: [0.5, 2.5], width: 4.5, height: 2.3 },
                    { id: 'A', type: 'block', on: 't', pos: 0.45, size: [1, 0.6], label: '$m_1$' },
                    { id: 'p', type: 'pulley', at: { from: 't.edge', offset: [0.3, 0] }, radius: 0.3, hangFrom: 't.edge' },
                    { id: 'B', type: 'block', at: [5.6, 1.5], size: [0.6, 0.6], label: '$m_2$' },
                    { id: 'rope', type: 'rope', from: 'A.right', to: 'B.top', over: ['p'] },
                    { type: 'force', on: 'A', at: 'A.right', dir: 'along:rope', mag: 8, label: '\\vec T' },
                    { type: 'force', on: 'B', at: 'B.top', dir: 'along:rope', mag: 8, label: '\\vec T' }
                ]
            },
            'Forze automatiche e pulsanti': {
                xlim: [0, 9], ylim: [0, 5], forceScale: 0.09,
                params: { u: { min: 0.25, max: 0.85, step: 0.01, val: 0.5, label: 'posizione' }, alpha: { min: 10, max: 40, val: 25, unit: 'deg', label: 'α' } },
                controls: [
                    { type: 'reveal', label: 'Mostra forze', targets: ['A.*'] },
                    { type: 'reveal', label: 'Mostra risultante', targets: ['R'] }
                ],
                objects: [
                    { type: 'ground', y: 0.3 },
                    { id: 's', type: 'slope', at: [0.4, 0.3], angle: 'alpha', length: 7.2 },
                    { id: 'A', type: 'block', on: 's', pos: 'u', size: [1.4, 0.8], mass: 2, mu: 0.6, forces: 'auto', override: { '*': { hidden: true } }, drag: 'u' },
                    { id: 'R', type: 'resultant', on: 'A', hidden: true },
                    { type: 'fbd', of: 'A', label: 'Corpo libero' }
                ]
            },
            'Rimbalzi (tempo ed eventi)': {
                xlim: [0, 8], ylim: [0, 4], grid: true,
                time: { max: 6, loop: true },
                params: { e: { min: 0.5, max: 0.95, step: 0.05, val: 0.8, label: 'restituzione' } },
                state: { x: 0.5, y: 3.5, vx: 1.2, vy: 0 },
                ode: { x: 'vx', y: 'vy', vx: '0', vy: '-g' },
                events: [{ when: 'y < 0.2', set: { vy: '-e*vy' } }],
                objects: [
                    { type: 'ground', y: 0 },
                    { id: 'B', type: 'ball', at: ['x', 'y'], radius: 0.2 },
                    { type: 'trace', of: 'B' },
                    { type: 'velocity', on: 'B', label: '\\vec v' }
                ]
            },
            'Grafici ed energia': {
                xlim: [0, 7], ylim: [0, 1.8],
                params: { k: { min: 5, max: 30, val: 12, unit: 'N/m' }, m: { min: 0.5, max: 3, val: 1, unit: 'kg' } },
                state: { x: 1, v: 0 },
                ode: { x: 'v', v: '-k/m*x' },
                time: { max: 8, loop: true },
                objects: [
                    { id: 'g', type: 'ground', from: [0.5, 0.4], to: [7, 0.4] },
                    { type: 'wall', at: [0.5, 0.4], height: 1.2 },
                    { id: 'A', type: 'block', on: 'g', pos: '3 + x', posUnit: 'm', size: [0.8, 0.6], mass: 'm' },
                    { type: 'spring', from: [0.5, 0.7], to: 'A.left', coils: 9, k: 'k', rest: 2.6 },
                    { type: 'energy', of: 'A', bars: ['K', 'Uel'], total: true }
                ],
                readouts: ['t', { label: 'v', value: 'A.speed' }],
                graphs: [{ y: 'x', label: 'Posizione', axisLabels: ['t (s)', 'x (m)'] }]
            },
            'Auto in curva (dall\'alto)': {
                plane: 'horizontal', xlim: [-18, 18], ylim: [-18, 18], aspectRatio: '1:1',
                params: { v: { min: 5, max: 20, step: 0.5, val: 10, unit: 'm/s' }, mu: { min: 0.2, max: 1, step: 0.05, val: 0.8, label: 'μ' } },
                time: { max: 12, loop: true },
                objects: [
                    { id: 'r', type: 'road', width: 7, lanes: 2, mu: 'mu', path: { arc: { center: [0, 0], radius: 12 } } },
                    { id: 'C', type: 'car', follow: 'r', s: 'v*t', orient: 'tangent', offset: -1.75, mass: 1200, forces: 'auto' },
                    { type: 'velocity', on: 'C', label: '\\vec v' }
                ],
                readouts: [{ label: 'f', value: 'C.f.mag', unit: 'N', digits: 0 }, { label: 'μmg', value: 'mu*1200*g', unit: 'N', digits: 0 }]
            },
            'Macchina di Atwood (risolta)': {
                xlim: [0, 6], ylim: [0, 5], magnitudes: 'solve', forceScale: 0.035,
                params: { m1: { min: 0.5, max: 5, step: 0.1, val: 3, unit: 'kg' }, m2: { min: 0.5, max: 5, step: 0.1, val: 2, unit: 'kg' } },
                time: { max: 3 },
                objects: [
                    { type: 'ground', y: 0.3 },
                    { id: 'p', type: 'pulley', at: [3, 4.3], radius: 0.4, hangFrom: [3, 4.9] },
                    { id: 'A', type: 'block', at: [2.6, 2.4], size: [0.6, 0.6], mass: 'm1', label: '$m_1$', forces: 'auto' },
                    { id: 'B', type: 'block', at: [3.4, 2.4], size: [0.6, 0.6], mass: 'm2', label: '$m_2$', forces: 'auto' },
                    { type: 'rope', from: 'A.top', to: 'B.top', over: ['p'] }
                ],
                readouts: [{ label: 'a', value: 'abs(A.ay)', unit: 'm/s²' }, { label: 'T', value: 'A.T.mag', unit: 'N', digits: 1 }]
            },
            'Preset modificato': {
                preset: { name: 'table-pulley', with: { mu: 0.3, m2: 1.5 } },
                objects: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }]
            },
            'Avvisi': {
                xlin: [0, 10], styles: {},
                objects: [{ type: 'partcle', at: [1, 1] }, { type: 'moment', of: 'A' }, { id: 'A', type: 'block', at: [3, 1] }, { type: 'label', at: 'A.tpo', text: '?' }, { type: 'particle', at: [5, 2], raduis: 4 }]
            }
        },
        matephis: {
            'Seno in gradi': {
                xlim: [0, 360], ylim: [-1.5, 1.5], aspectRatio: '2:1', xStep: 30,
                params: { phi: { min: 0, max: 360, step: 5, val: 0, unit: 'deg' } },
                data: [{ fn: 'sin(x° + phi)', label: 'sin(x° + φ)' }]
            }
        },
        sets: {
            'Funzione non iniettiva': {
                sets: [
                    { id: 'A', elements: ['a_1', 'a_2', 'a_3'] },
                    { id: 'B', elements: ['b_1', 'b_2', 'b_3'] }
                ],
                maps: [{ id: 'f', from: 'A', to: 'B', pairs: { a_1: 'b_1', a_2: 'b_3', a_3: 'b_1' } }],
                show: ['collisions(f)', 'properties(f)'],
                controls: [{ type: 'reveal', label: 'Mostra immagine', targets: ['image(f)'] }]
            },
            'Immagine e controimmagine': {
                sets: [
                    { id: 'A', elements: ['a', 'c', 'e', 'o'] },
                    { id: 'B', elements: ['b', 'd', 'g'] }
                ],
                maps: [{ id: 'f', from: 'A', to: 'B', pairs: { a: 'b', c: 'b', e: 'd', o: 'd' } }],
                show: ['image(f)'],
                highlights: [{ of: 'preimage(f, b)', label: 'f^{-1}(b)', hidden: true }],
                controls: [{ type: 'reveal', label: 'Mostra controimmagine di b', targets: ['preimage(f, b)'] }]
            },
            'Composizione': {
                sets: [
                    { id: 'A', elements: ['1', '2', '3'] },
                    { id: 'B', elements: ['x', 'y', 'z'] },
                    { id: 'C', elements: ['p', 'q'] }
                ],
                maps: [
                    { id: 'f', from: 'A', to: 'B', pairs: { 1: 'x', 2: 'y', 3: 'z' } },
                    { id: 'g', from: 'B', to: 'C', pairs: { x: 'p', y: 'q', z: 'q' } },
                    { id: 'gf', compose: ['f', 'g'] }
                ],
                show: ['properties(f)', 'properties(g)', 'properties(gf)']
            },
            '[0,1] → (0,1)': {
                sets: [{ id: 'I', interval: '[0,1]' }, { id: 'J', interval: '(0,1)' }],
                maps: [{ id: 'h', from: 'I', to: 'J', expr: 'x/2 + 1/4', samples: 5 }],
                params: { p: { min: 0, max: 1, step: 0.01, val: 0.3, label: 'x' } },
                probe: { map: 'h', at: 'p' },
                show: ['image(h)', 'properties(h)']
            },
            'Contrazione del quadrato': {
                sets: [{ id: 'Q', label: '[0,1]^2', rect: ['[0,1]', '[0,1]'] }, { id: 'R', label: '[0,1]^2', rect: ['[0,1]', '[0,1]'] }],
                maps: [{ id: 'c', from: 'Q', to: 'R', expr: ['x/2 + 1/4', 'y/2 + 1/4'], samples: 4 }],
                show: ['image(c)']
            }
        }
    };

    var root = document.getElementById('playground');
    if (!root) return;
    var engineSel = document.getElementById('pg-engine');
    var exampleSel = document.getElementById('pg-example');
    var source = document.getElementById('pg-source');
    var preview = document.getElementById('pg-preview');
    var status = document.getElementById('pg-status');
    var copyBtn = document.getElementById('pg-copy');
    var instance = null;
    var timer = null;

    function store(key, value) {
        try {
            if (value === undefined) return window.localStorage.getItem(key);
            window.localStorage.setItem(key, value);
        } catch (e) { /* private mode, blocked storage */ }
        return null;
    }

    function setStatus(text, isError) {
        status.textContent = text;
        status.classList.toggle('error', !!isError);
    }

    /** "Unexpected token } in JSON at position 42" -> "riga 3, colonna 7". */
    function jsonErrorPlace(text, err) {
        var m = /position (\d+)/.exec(err.message);
        if (!m || /line \d+/.test(err.message)) return '';
        var pos = Math.min(+m[1], text.length);
        var before = text.slice(0, pos).split('\n');
        return ' (riga ' + before.length + ', colonna ' + (before[before.length - 1].length + 1) + ')';
    }

    /** The example whose JSON is exactly this text, or '' once it was edited by hand. */
    function matchingExample(text) {
        var examples = EXAMPLES[engineSel.value], t = text.trim();
        var names = Object.keys(examples);
        for (var i = 0; i < names.length; i++) {
            if (pretty(examples[names[i]]) === t) return names[i];
        }
        return '';
    }

    function render() {
        var text = source.value;
        var engine = engineSel.value;
        store('matephis-playground-' + engine, text);
        // Esempio shows the example on screen, and "—" when the JSON is not one (#121)
        exampleSel.value = matchingExample(text);
        var cfg;
        try {
            cfg = JSON.parse(text);
        } catch (e) {
            setStatus('JSON non valido' + jsonErrorPlace(text, e) + ': ' + e.message, true);
            return;
        }
        if (instance && instance.destroy) instance.destroy();
        instance = null;
        preview.innerHTML = '';
        var host = document.createElement('div');
        preview.appendChild(host);
        try {
            if (engine === 'physics') instance = window.MatephisPhysics.render(host, cfg, { noLightbox: true });
            else if (engine === 'sets') instance = window.MatephisSets.render(host, cfg, { noLightbox: true });
            else instance = window.MatephisPlot.render(host, cfg, { noLightbox: true });
            var n = instance && instance.warnings ? instance.warnings.length : 0;
            setStatus(n ? n + (n === 1 ? ' avviso' : ' avvisi') + ' (sotto il diagramma)' : 'OK', false);
        } catch (e) {
            setStatus('Errore: ' + e.message, true);
        }
    }

    function scheduleRender() {
        clearTimeout(timer);
        timer = setTimeout(render, 300);
    }

    function fillExamples() {
        exampleSel.innerHTML = '<option value="">—</option>';
        Object.keys(EXAMPLES[engineSel.value]).forEach(function (name) {
            var o = document.createElement('option');
            o.value = name;
            o.textContent = name;
            exampleSel.appendChild(o);
        });
    }

    /** JSON with two-space indent, but arrays of plain values on one line: [0, 10]. */
    function pretty(value) {
        return JSON.stringify(value, null, 2).replace(/\[\s*([^\[\]{}]*?)\s*\]/g, function (m, inner) {
            return '[' + inner.split(/,\s*/).join(', ') + ']';
        });
    }

    function loadExample(name) {
        var ex = EXAMPLES[engineSel.value][name];
        if (!ex) return;
        source.value = pretty(ex);
        render();
    }

    function loadEngine() {
        fillExamples();
        var saved = store('matephis-playground-' + engineSel.value);
        if (saved) {
            source.value = saved;
            render();
        } else {
            loadExample(Object.keys(EXAMPLES[engineSel.value])[0]);
        }
    }

    engineSel.addEventListener('change', function () {
        store('matephis-playground-engine', engineSel.value);
        loadEngine();
    });
    exampleSel.addEventListener('change', function () {
        loadExample(exampleSel.value);
    });
    source.addEventListener('input', scheduleRender);
    source.addEventListener('keydown', function (e) {
        // Tab inserts two spaces instead of leaving the editor
        if (e.key !== 'Tab' || e.shiftKey) return;
        e.preventDefault();
        var s = source.selectionStart, end = source.selectionEnd;
        source.value = source.value.slice(0, s) + '  ' + source.value.slice(end);
        source.selectionStart = source.selectionEnd = s + 2;
        scheduleRender();
    });
    copyBtn.addEventListener('click', function () {
        var block = '```' + engineSel.value + '\n' + source.value.trim() + '\n```\n';
        var done = function () { setStatus('Blocco copiato', false); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(block).then(done, function () { setStatus('Copia non riuscita', true); });
        } else {
            source.select();
            document.execCommand('copy');
            done();
        }
    });

    var start = function () {
        var savedEngine = store('matephis-playground-engine');
        if (savedEngine && EXAMPLES[savedEngine]) engineSel.value = savedEngine;
        loadEngine();
    };
    // Like the libraries: render once MathJax is ready, so "$...$" labels are typeset
    var whenReady = function () {
        var started = Date.now();
        var check = function () {
            var mj = window.MathJax;
            if (!document.getElementById('MathJax-script') || (mj && mj.tex2svg) || Date.now() - started > 8000) { start(); return; }
            if (mj && mj.startup && mj.startup.promise) { mj.startup.promise.then(start, start); return; }
            setTimeout(check, 50);
        };
        check();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', whenReady);
    else whenReady();
})();
