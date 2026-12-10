---
title: UI
layout: Post
permalink: /ui/
content-type: static
toc: false
sitemap: false
noindex: true
no_auto_assets: true
---

{%- comment -%}
Unlisted reference page for the UI guidelines (docs/ui-guidelines.md, #53).
It renders the shared mp-* components and board aliases in both themes (site toggle),
as the visual reference for captures (docs/ui-audit/tools/cdp.mjs).
no_auto_assets keeps _plugins/asset_injector.rb from double-loading engine CSS/JS;
the one plot bundle + module at the end mount the mp-slider and mp-select demos.
{%- endcomment -%}

{%- capture pen -%}{% icon pen %}{%- endcapture -%}

<link href="{{ site.baseurl }}/assets/css/matephis-plot.css?v={{ site.data.engines.plot.css }}" rel="stylesheet" />
<link href="{{ site.baseurl }}/assets/css/matephis-physics.css?v={{ site.data.engines.physics.css }}" rel="stylesheet" />
<link href="{{ site.baseurl }}/assets/css/matephis-sets.css?v={{ site.data.engines.sets.css }}" rel="stylesheet" />
<link href="{{ site.baseurl }}/assets/css/matephis-draw.css?v={{ site.data.engines.draw.css }}" rel="stylesheet" />
<link href="{{ site.baseurl }}/assets/css/matephis-exam.css?v={{ site.data.engines.exam.css }}" rel="stylesheet" />
<link href="{{ site.baseurl }}/assets/css/matephis-playground.css?v=0.4" rel="stylesheet" />
<link href="{{ site.baseurl }}/assets/css/matephis-board.css?v=0.30" rel="stylesheet" />

<style>
  .uispec { font-family: var(--font); color: var(--text); }
  .uispec > p.lead { color: var(--text-soft); max-width: 46rem; }
  .uispec h2 { font: 600 1.15rem/1.3 var(--font-title); color: var(--title); margin: 2.2rem 0 .5rem; }
  .uispec h2 small { font: 400 .78rem var(--font-plot); color: var(--secondary-text); margin-left: .5em; }
  .uispec .why { color: var(--text-soft); font-size: .9rem; margin: 0 0 .8rem; max-width: 46rem; }
  .uispec .row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 18px 22px; margin: 0 0 1rem; }
  .uispec .cell { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 64px; }
  .uispec .cap { font: 11px/1.25 var(--font-plot); color: var(--secondary-text); text-align: center; max-width: 140px; }
  .uispec .swatch { width: 64px; height: 40px; border: 1px solid var(--border); }
  .uispec .type-row { display: grid; grid-template-columns: 9rem 1fr; gap: 6px 16px; align-items: baseline; margin-bottom: 1rem; }
  .uispec .type-row code { font-size: .78rem; color: var(--secondary-text); }
  /* the board's root is a full-screen layer on /board/; here it is only a scope for its classes */
  .uispec .board-root { position: static; inset: auto; width: auto; height: auto; overflow: visible; display: block; background: none; }
  .uispec .board-root.is-xl { --bu-n: 88; --bu-k: 1.05; }
  .uispec .board-popover { position: static; display: block; max-width: 340px; }
  .uispec .uispec-inline { display: inline-flex; align-items: center; gap: .45em; font-size: .933rem; }
</style>

<div class="uispec">

<p class="lead">Reference for the <a href="https://github.com/Bradwave/matephis/blob/main/docs/ui-guidelines.md">UI guidelines</a>. Every control below uses its live <code>mp-*</code> class (or board alias) and stylesheet. Use the theme toggle for dark mode; hover, press and focus are live.</p>

<h2>Colours <small>--mp-* roles &amp; style.css aliases</small></h2>
<p class="why">UI roles in <code>matephis-tokens.css</code> map onto layer 1 (<code>_data/palette.json</code>). Data colours never style controls.</p>
<div class="row">
  <div class="cell"><div class="swatch" style="background:var(--bg)"></div><div class="cap">--bg</div></div>
  <div class="cell"><div class="swatch" style="background:var(--bg2)"></div><div class="cap">--bg2</div></div>
  <div class="cell"><div class="swatch" style="background:var(--border)"></div><div class="cap">--border</div></div>
  <div class="cell"><div class="swatch" style="background:var(--rule)"></div><div class="cap">--rule</div></div>
  <div class="cell"><div class="swatch" style="background:var(--secondary-text)"></div><div class="cap">--secondary-text</div></div>
  <div class="cell"><div class="swatch" style="background:var(--text-soft)"></div><div class="cap">--text-soft</div></div>
  <div class="cell"><div class="swatch" style="background:var(--text)"></div><div class="cap">--text</div></div>
  <div class="cell"><div class="swatch" style="background:var(--title)"></div><div class="cap">--title</div></div>
  <div class="cell"><div class="swatch" style="background:var(--accent)"></div><div class="cap">--accent</div></div>
</div>

<h2>Type <small>four roles</small></h2>
<div class="type-row">
  <code>--font-title</code><span style="font:600 1.2rem var(--font-title);color:var(--title)">Opzioni lavagna</span>
  <code>--font</code><span style="font-family:var(--font)">Cancella col palmo, solo penna, tema scuro</span>
  <code>--font-plot</code><span style="font-family:var(--font-plot)">a = 1.50 · θ = 45° · t = 1.20 s</span>
  <code>--font-code</code><span style="font-family:var(--font-code)">plot: y = sin(x)</span>
</div>

<h2>Buttons <small>mp-btn, mp-btn--primary</small></h2>
<div class="row">
  <div class="cell"><button type="button" class="mp-btn">Annulla</button><div class="cap">mp-btn</div></div>
  <div class="cell"><button type="button" class="mp-btn mp-btn--primary">Estrai</button><div class="cap">mp-btn--primary (exam draw; the site .btn, #132)</div></div>
  <div class="cell"><button type="button" class="mp-btn matephis-physics-button">Avvia</button><div class="cap">physics / sets button</div></div>
  <div class="cell"><div class="playground-bar" style="margin:0"><button type="button" class="mp-btn">Copia blocco</button></div><div class="cap">playground (mp-btn)</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-action-btn">Annulla</button></div><div class="cap">board action</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-action-btn board-action-primary">Inserisci</button></div><div class="cap">board primary</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-action-btn is-danger">Cancella</button></div><div class="cap">board danger</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-action-btn" disabled>Annulla</button></div><div class="cap">board disabled</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-dock-mono-btn">100%</button></div><div class="cap">board mono</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-tool-btn board-tray-text-btn">Lazo</button></div><div class="cap">board tray text</div></div>
</div>

<h2>Icon buttons and toggles <small>mp-icon-btn, mp-toggle</small></h2>
<p class="why">The same glyph in every variant. Selected becomes inverted ink (D2).</p>
<div class="row">
  <div class="cell"><div class="matephis-plot-container" style="margin:0;width:auto"><div class="matephis-plot-toolbar" style="margin:0;width:auto"><button type="button" class="mp-icon-btn matephis-plot-btn" aria-label="Penna">{{ pen }}</button></div></div><div class="cap">plot toolbar</div></div>
  <div class="cell"><div class="matephis-plot-container" style="margin:0;width:auto"><div class="matephis-plot-toolbar" style="margin:0;width:auto"><button type="button" class="mp-icon-btn mp-toggle matephis-plot-btn active" aria-pressed="true" aria-label="Penna">{{ pen }}</button></div></div><div class="cap">plot active</div></div>
  <div class="cell"><div class="matephis-plot-container" style="margin:0;width:auto"><button type="button" class="mp-icon-btn mp-toggle matephis-plot-play-btn" aria-pressed="false" aria-label="Penna">{{ pen }}</button></div><div class="cap">plot play</div></div>
  <div class="cell"><div class="mp-stepper matephis-physics-speed"><button type="button" class="mp-stepper-btn" aria-label="Più lento">{% icon slower %}</button><span class="mp-stepper-value">1×</span><button type="button" class="mp-stepper-btn" aria-label="Più veloce">{% icon faster %}</button></div><div class="cap">physics speed (mp-stepper)</div></div>
  <div class="cell"><button type="button" class="draw-btn" aria-label="Penna">{{ pen }}</button><div class="cap">draw</div></div>
  <div class="cell"><button type="button" class="draw-btn active" aria-label="Penna">{{ pen }}</button><div class="cap">draw active</div></div>
  <div class="cell"><button type="button" class="mp-icon-btn exam-icon" aria-label="Penna">{{ pen }}</button><div class="cap">exam icon</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-tool-btn" aria-label="Penna">{{ pen }}</button></div><div class="cap">board tool</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-tool-btn active" aria-label="Penna">{{ pen }}</button></div><div class="cap">board tool active</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-quick-item" aria-label="Penna">{{ pen }}</button></div><div class="cap">board quick menu</div></div>
  <div class="cell"><button type="button" class="mp-btn mp-toggle matephis-physics-button" aria-pressed="true">Forze</button><div class="cap">physics pressed</div></div>
</div>

<h2>On/off <small>mp-switch, mp-checkbox</small></h2>
<p class="why">A setting that applies at once is a switch: square track and knob, on = inverted ink (D2, D4). Items picked in a form are checkboxes. Both are the native input with <code>appearance: none</code>, so keyboard, labels and forms work as before.</p>
<div class="row">
  <div class="cell"><div class="board-root"><div class="board-popover" role="group" aria-label="Opzioni (copia statica)">
    <div class="board-popover-title">Opzioni lavagna</div>
    <div class="board-options-list">
      <label class="board-opt-row"><span>Tema scuro</span><input type="checkbox" /></label>
      <label class="board-opt-row"><span>Palmo come gomma</span><input type="checkbox" checked /></label>
      <div class="board-opt-slider" data-demo-slider="palm"></div>
    </div>
    <div class="board-popover-footer"><label class="board-inline-check"><input type="checkbox" checked /><span>Nascondi soluzione</span></label></div>
  </div></div><div class="cap">board options, exercise menu footer</div></div>
  <div class="cell"><input type="checkbox" class="mp-switch" aria-label="Spento" /><div class="cap">mp-switch</div></div>
  <div class="cell"><input type="checkbox" class="mp-switch" checked aria-label="Acceso" /><div class="cap">mp-switch on</div></div>
  <div class="cell"><input type="checkbox" class="mp-switch" disabled aria-label="Disattivato" /><div class="cap">disabled</div></div>
  <div class="cell"><input type="checkbox" class="mp-checkbox" aria-label="Non scelto" /><div class="cap">mp-checkbox</div></div>
  <div class="cell"><input type="checkbox" class="mp-checkbox" checked aria-label="Scelto" /><div class="cap">mp-checkbox on</div></div>
</div>

<h2>One of many <small>mp-seg, mp-tabs, mp-select</small></h2>
<p class="why">Segments for 2–4 options; mp-select for 5 or more, or long labels. mp-select replaces the system popup: a square list that floats (D1), the chosen option in inverted ink (D2), the focus kept on the control (one red line). Keys: ↓ ↑ Home End PageUp PageDown, type a letter, Enter or Space to choose, Esc to close. A tap chooses, a finger scrolls the list, a tap outside closes it. Near the bottom edge the list opens upwards. The native select stays underneath for forms and for code that reads <code>.value</code>.</p>
<div class="row">
  <div class="cell"><div class="board-root"><div class="board-seg-row"><button type="button" class="board-seg-btn active">±5</button><button type="button" class="board-seg-btn">±10</button></div></div><div class="cap">board tabs (underline)</div></div>
  <div class="cell"><div class="board-root"><div class="board-bg-seg" style="width:300px"><button type="button" class="board-bg-btn active">Vuoto</button><button type="button" class="board-bg-btn">Quadretti</button><button type="button" class="board-bg-btn">Puntini</button></div></div><div class="cap">board page background</div></div>
  <div class="cell"><div class="board-root"><div class="board-tab-row"><button type="button" class="board-tab-btn active">Funzioni</button><button type="button" class="board-tab-btn">Fisica</button></div></div><div class="cap">board segmented</div></div>
  <div class="cell"><div class="mp-tabs matephis-physics-tablist" role="tablist"><button type="button" class="mp-tab" role="tab" aria-selected="true">s(t)</button><button type="button" class="mp-tab" role="tab" aria-selected="false">v(t)</button></div><div class="cap">physics graph tabs (mp-tabs)</div></div>
  <div class="cell"><span class="uispec-inline"><label for="uispec-engine">Motore</label> <select id="uispec-engine" class="mp-select"><option value="physics">physics</option><option value="sets">sets (insiemi)</option><option value="matephis" selected>matephis (grafici)</option></select></span><div class="cap">playground select</div></div>
  <div class="cell"><select class="mp-select" aria-label="Esempio"><option value="">—</option><option>Parabola con parametro</option><option>Funzione a tratti</option><option>Asintoti obliqui</option><option disabled>Derivata come pendenza (presto)</option><option>Integrale come area</option><option>Seno e coseno</option><option>Esponenziale e logaritmo</option><option>Retta tangente in un punto</option></select><div class="cap">long labels, one disabled</div></div>
  <div class="cell"><select class="mp-select" aria-label="Disattivato" disabled><option>physics</option></select><div class="cap">disabled</div></div>
</div>

<h2>Numbers <small>mp-slider, mp-stepper, mp-field</small></h2>
<p class="why">The "Righello" slider (guidelines §4.1): a bar thumb, never past min or max, always the step's decimals. Click the value to type it in place (the box never resizes) with ‹ › under it; on touch, tap it for ‹ › ⌨. Short names sit on one row, long names stack. Used across the board and the plot, physics and sets engines (#123).</p>
<div class="row" style="align-items:flex-start">
  <div class="cell" style="width:340px;align-items:stretch"><div data-demo-slider="a"></div><div class="cap">short name, range crosses zero</div></div>
  <div class="cell" style="width:420px;align-items:stretch"><div data-demo-slider="k"></div><div class="cap">step 0.05: ticks, two decimals</div></div>
  <div class="cell" style="width:340px;align-items:stretch"><div data-demo-slider="ang"></div><div class="cap">long name: stacked</div></div>
  <div class="cell" style="width:340px;align-items:stretch"><div class="board-root"><div data-demo-slider="touch"></div></div><div class="cap">touch: taller bar, bubble while dragging</div></div>
</div>
<div class="row">
  <div class="cell" style="width:320px;align-items:stretch"><div class="matephis-plot-container" style="margin:0;max-width:none"><div class="matephis-plot-controls" style="margin:0;width:100%" data-demo-slider="engine"></div></div><div class="cap">engine slider panel (mp-slider)</div></div>
  <div class="cell"><div class="board-root"><div class="board-stepper"><button type="button" class="board-stepper-btn">−</button><span class="board-stepper-value">-5</span><button type="button" class="board-stepper-btn">+</button></div></div><div class="cap">board stepper</div></div>
  <div class="cell"><input class="search-input" style="width:180px" placeholder="Cerca…" aria-label="Cerca" /><div class="cap">site search</div></div>
  <div class="cell"><div class="board-root"><div class="board-field"><input style="width:160px" value="1.5" aria-label="Valore" /></div></div><div class="cap">board field</div></div>
  <div class="cell"><input class="exam-name" value="Rossi" aria-label="Nome" /><div class="cap">exam name</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-keypad-key">sin</button></div><div class="cap">board keypad key</div></div>
</div>

<h2>Chips and tags <small>→ mp-chip</small></h2>
<div class="row">
  <div class="cell"><div class="board-root"><button type="button" class="board-chip">Retta</button></div><div class="cap">board chip</div></div>
  <div class="cell"><div class="board-root"><button type="button" class="board-chip active">Parabola</button></div><div class="cap">board chip active</div></div>
  <div class="cell"><span class="matephis-sets-chip is-yes">iniettiva</span><div class="cap">sets yes</div></div>
  <div class="cell"><span class="matephis-sets-chip is-no">suriettiva</span><div class="cap">sets no</div></div>
  <div class="cell"><span class="matephis-sets-chip is-unknown">?</span><div class="cap">sets unknown</div></div>
</div>
<div class="row">
  {%- assign diffs = "t,e,ee,ee-f,f,pd,ad,d,td,ed" | split: "," -%}
  {%- for k in diffs %}
  <div class="cell"><span class="difficulty-tag diff-{{ k }}">{{ k | upcase }}</span><div class="cap">diff-{{ k }}</div></div>
  {%- endfor %}
</div>

<h2>Colour swatches <small>mp-swatch</small></h2>
<p class="why">Square (D3). The current colour has one 2 px ink frame; focus turns that frame red (no double borders).</p>
<div class="row">
  <div class="cell"><div class="board-root"><div class="board-quick-colors" style="display:flex">
    <button type="button" class="board-quick-dot active" aria-label="Inchiostro"><span class="board-quick-dot-fill"></span></button>
    <button type="button" class="board-quick-dot" aria-label="Rosso" style="--swatch-color:var(--red)"><span class="board-quick-dot-fill"></span></button>
    <button type="button" class="board-quick-dot" aria-label="Blu" style="--swatch-color:var(--lake)"><span class="board-quick-dot-fill"></span></button>
    <button type="button" class="board-quick-dot" aria-label="Verde" style="--swatch-color:var(--pine)"><span class="board-quick-dot-fill"></span></button>
  </div></div><div class="cap">board quick colours</div></div>
</div>

<h2>Tooltips <small>mp-tooltip</small></h2>
<p class="why">Names a control after ~500 ms of hover, at once on keyboard focus (Tab), and after a ~500 ms long-press. Existing <code>title=</code> attributes are taken over, so markup needs no change.</p>
<div class="row">
  <div class="cell"><div class="board-root"><button type="button" class="board-tool-btn" title="Penna (P)">{{ pen }}</button></div><div class="cap">from title=</div></div>
  <div class="cell"><button type="button" class="mp-btn" data-tip="Inserisce il grafico nella lavagna">Inserisci</button><div class="cap">data-tip</div></div>
</div>

<h2>Messages <small>mp-message</small></h2>
<div class="row" style="align-items:stretch">
  <div class="cell" style="width:240px;align-items:stretch"><div class="mp-message mp-message--info"><div class="mp-message-title">Nota</div>Dominio calcolato su [−5, 5].</div><div class="cap">mp-message--info</div></div>
  <div class="cell" style="width:240px;align-items:stretch"><div class="mp-message mp-message--success"><div class="mp-message-title">Salvato</div>Lavagna aggiornata in locale.</div><div class="cap">mp-message--success</div></div>
  <div class="cell" style="width:240px;align-items:stretch"><div class="mp-message mp-message--warning"><div class="mp-message-title">Attenzione</div>Dominio troncato a [−10, 10].</div><div class="cap">mp-message--warning</div></div>
  <div class="cell" style="width:240px;align-items:stretch"><div class="mp-message mp-message--error"><div class="mp-message-title">✕ Errore</div>Funzione non valida alla riga 2.</div><div class="cap">mp-message--error</div></div>
</div>
<div class="row">
  <div class="cell"><div class="matephis-plot-error">Errore: funzione non valida alla riga 2</div><div class="cap">plot error</div></div>
  <div class="cell"><div class="matephis-plot-warnings" style="width:320px">Attenzione: dominio troncato a [−10, 10]</div><div class="cap">plot warning</div></div>
</div>

<h2>Board at the largest size <small>--bu 88 px</small></h2>
<p class="why">Components hold at every scale; engines inside the board follow it through <code>--mp-scale</code>.</p>
<div class="row">
  <div class="cell"><div class="board-root is-xl"><button type="button" class="board-tool-btn active" aria-label="Penna">{{ pen }}</button></div><div class="cap">tool active</div></div>
  <div class="cell"><div class="board-root is-xl"><button type="button" class="board-action-btn board-action-primary">Inserisci</button></div><div class="cap">primary</div></div>
  <div class="cell"><div class="board-root is-xl"><div class="board-seg-row"><button type="button" class="board-seg-btn active">Fine</button><button type="button" class="board-seg-btn">Medio</button></div></div><div class="cap">segmented</div></div>
  <div class="cell"><div class="board-root is-xl"><div class="board-stepper"><button type="button" class="board-stepper-btn">−</button><span class="board-stepper-value">1×</span><button type="button" class="board-stepper-btn">+</button></div></div><div class="cap">stepper</div></div>
  <div class="cell"><div class="board-root is-xl"><label class="board-opt-row"><input type="checkbox" checked aria-label="Acceso" /></label></div><div class="cap">switch</div></div>
  <div class="cell"><div class="board-root is-xl"><div class="board-quick-colors" style="display:flex"><button type="button" class="board-quick-dot active" aria-label="Inchiostro"><span class="board-quick-dot-fill"></span></button><button type="button" class="board-quick-dot" aria-label="Rosso" style="--swatch-color:var(--red)"><span class="board-quick-dot-fill"></span></button></div></div><div class="cap">swatches</div></div>
  <div class="cell" style="width:420px;align-items:stretch"><div class="board-root is-xl"><div data-demo-slider="xl"></div></div><div class="cap">slider</div></div>
</div>

</div>

{%- comment -%} The slider's glyphs come from the icon registry (#115), so it is taken from the plot bundle {%- endcomment -%}
<script src="{{ site.baseurl }}/assets/js/matephis-plot.js?v={{ site.data.engines.plot.js }}"></script>
<script type="module">
  const { createSlider } = window.MatephisPlotModules['ui/slider-manager.js'];
  import { upgradeSelects } from '{{ site.baseurl }}/assets/js/matephis-select.js?v={{ site.data.engines.ui.js }}';
  const demos = {
    palm: [{ label: 'Soglia del palmo', min: 26, max: 80, step: 2, value: 42, unit: 'px' }, { touch: true }],
    a: [{ label: 'a', min: -2, max: 2, step: 0.1, value: 1.2 }],
    k: [{ label: 'k', min: 0, max: 1, step: 0.05, value: 0.3 }],
    ang: [{ label: 'Inclinazione del piano', min: 0, max: 60, step: 5, value: 30, unit: '°' }],
    touch: [{ label: 'Soglia del palmo', min: 26, max: 80, step: 2, value: 44, unit: 'px' }, { touch: true }],
    engine: [{ label: 'a', min: 0, max: 5, step: 0.1, value: 1 }, { layout: 'manual', eq: true }],
    xl: [{ label: 'Soglia del palmo', min: 26, max: 80, step: 2, value: 44, unit: 'px' }, { touch: true }],
  };
  for (const host of document.querySelectorAll('[data-demo-slider]')) {
    const [spec, opts] = demos[host.dataset.demoSlider];
    host.append(createSlider(spec, opts).el);
  }
  upgradeSelects(document.querySelector('.uispec'));
</script>
