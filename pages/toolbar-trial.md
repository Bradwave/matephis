---
title: Plot toolbar, four looks
layout: Post
permalink: /ui/barra/
content-type: static
toc: false
sitemap: false
noindex: true
ui: true
plot: true
---

{%- comment -%}
TRIAL (#124 review, remove before merge, with the switch in toolbar.js and the
[data-plot-toolbar] rules in matephis-plot.css). Every example is drawn four times, live,
one per toolbar look: each cell sets data-plot-toolbar, so the four sit side by side.
{%- endcomment -%}

{%- capture deriv -%}
{
  "aspectRatio": "3:2",
  "interactive": true,
  "slopeSelection": true,
  "tangentSelection": true,
  "addDerivativePlot": true,
  "showDerivative": false,
  "showDerivativeFunction": false,
  "traceDerivative": true,
  "derivativeToggle": true,
  "showDerivativePoint": false,
  "legend": true,
  "data": [
    { "fn": "3x", "label": "$y = 3x$", "derivativeColor": "summer3" },
    { "points": [[-3,-9],[-1,-3],[0,0],[1,3],[3,9]], "color": "red1", "radius": 3, "strokeColor": "#fff", "strokeWidth": 2 }
  ]
}
{%- endcapture -%}

{%- capture every -%}
{
  "aspectRatio": "3:2",
  "xlim": [-3, 3],
  "ylim": [-3, 3],
  "interactive": true,
  "download": true,
  "derivativeToggle": true,
  "pointSelection": true,
  "slopeSelection": true,
  "tangentSelection": true,
  "traceDerivative": true,
  "data": [{ "fn": "x^3/3 - x", "label": "$f$" }]
}
{%- endcapture -%}

{%- capture framed -%}
{
  "aspectRatio": "2:1",
  "xlim": [-10, 10],
  "ylim": [-2, 2],
  "interactive": true,
  "border": true,
  "sliderBorder": true,
  "params": {
    "k": { "min": 0.1, "max": 5, "step": 0.1, "val": 1 },
    "w": { "min": 0, "max": 10, "step": 0.1, "val": 0 }
  },
  "data": [{ "fn": "sin(k*x + w)", "label": "Onda Variabile" }]
}
{%- endcapture -%}

{%- capture small -%}
{
  "aspectRatio": "2:1",
  "xlim": [-10, 10],
  "ylim": [-3, 3],
  "interactive": true,
  "sliderBorder": true,
  "params": {
    "A": { "label": "Ampiezza dell'oscillazione $A$", "min": 0, "max": 2.5, "step": 0.05, "val": 1 },
    "omega": { "label": "Pulsazione $\\omega$", "min": 0.1, "max": 5, "step": 0.1, "val": 1, "unit": "rad/s" }
  },
  "data": [{ "fn": "A*sin(omega*x)" }]
}
{%- endcapture -%}

<style>
  /* this page only: no sidebar, the column as wide as the window allows, so four plots fit a row */
  div:has(> .page-layout .tbshow) { max-width: min(1400px, 100%); }
  .page-layout:has(.tbshow) { grid-template-columns: minmax(0, 1fr); }
  .page-layout:has(.tbshow) > .sidebar { display: none; }
  main:has(.tbshow) { max-width: none; }
  .tbshow { font-family: var(--font); color: var(--text); }
  .tbshow .lead { color: var(--text-soft); max-width: 52rem; }
  .tbshow h2 { font: 600 1.15rem/1.3 var(--font-title); color: var(--title); margin: 2.4rem 0 .3rem; }
  .tbshow .why { color: var(--text-soft); font-size: .92rem; margin: 0 0 1rem; max-width: 52rem; }
  .tbshow .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 480px), 1fr)); gap: 26px 28px; }
  .tbshow .cell { border-top: 1px solid var(--border); padding-top: 8px; min-width: 0; }
  .tbshow .cap { font: 600 13px/1.3 var(--font-plot); color: var(--title); margin-bottom: 2px; }
  .tbshow .cap small { display: block; font-weight: 400; color: var(--secondary-text); }
  .tbshow .looks { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px 22px; margin: 1rem 0 0; font-size: .92rem; }
  .tbshow .looks b { font-family: var(--font-plot); }
</style>

<div class="tbshow" data-toolbar-showcase>

<p class="lead">The plot toolbar in its four candidate looks, side by side and live: every plot below is the real engine, so hover, click, zoom and fullscreen all work. Switch the site theme to compare light and dark. In the first two examples two toggles start selected side by side; in the second the tangent tool is on, so its trace group shows too.</p>

<div class="looks">
  <div><b>Ora</b> · one framed strip; groups split by a gap inside it.</div>
  <div><b>D</b> · a frame per group.</div>
  <div><b>F</b> · a tinted tile per group, no lines.</div>
  <div><b>G</b> · corner marks per group, 3 px from the buttons, drawn like the collapsible panels’ brackets.</div>
</div>

{%- assign looks = "strip|Ora,d|D,f|F,g|G" | split: "," -%}
{%- assign examples = "deriv,every,framed,small" | split: "," -%}

{%- for ex in examples -%}
{%- case ex -%}
{%- when "deriv" -%}{%- assign src = deriv -%}{%- assign title = "Derivative activity (scoperta-derivata-breve)" -%}{%- assign why = "Three groups: the derivative toggle, the view, the point tools; “Aggancia ai punti” and “Pendenza” on." -%}
{%- when "every" -%}{%- assign src = every -%}{%- assign title = "Every group" -%}{%- assign why = "Derivative toggle, view with download, point tools with the tangent on, and the trace tools it reveals: the longest toolbar a note can have." -%}
{%- when "framed" -%}{%- assign src = framed -%}{%- assign title = "Inside a framed plot (border + sliderBorder)" -%}{%- assign why = "The view group alone, inside the plot’s own frame: where a frame around the group doubles up." -%}
{%- when "small" -%}{%- assign src = small -%}{%- assign title = "Stacked sliders, no toolbar tools but the view" -%}{%- assign why = "The toolbar next to the slider panel it sits above." -%}
{%- endcase %}

<h2>{{ title }}</h2>
<p class="why">{{ why }}</p>
<div class="grid">
{%- for l in looks -%}{%- assign kv = l | split: "|" %}
  <div class="cell" data-plot-toolbar="{{ kv[0] }}" data-example="{{ ex }}">
    <div class="cap">{{ kv[1] }}</div>
    <pre><code class="language-matephis">{{ src }}</code></pre>
  </div>
{%- endfor %}
</div>
{%- endfor %}

</div>

<script>
  // Start the demos with toggles on: two selected side by side (and the tangent, so the
  // trace group shows). Plots are built when they near the screen, so keep checking.
  (() => {
    const want = { deriv: ['Aggancia ai punti', 'Pendenza tra due punti'], every: ['Aggancia ai punti', 'Retta tangente'] };
    const tick = () => {
      for (const cell of document.querySelectorAll('.tbshow .cell[data-example]')) {
        if (cell.dataset.ready) continue;
        const names = want[cell.dataset.example];
        if (!names) { cell.dataset.ready = '1'; continue; }
        const btns = [...cell.querySelectorAll('.matephis-plot-btn')];
        if (!btns.length) continue;
        for (const n of names) {
          const b = btns.find((x) => x.getAttribute('aria-label') === n);
          if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
        }
        cell.dataset.ready = '1';
      }
    };
    let n = 0;
    const id = setInterval(() => { tick(); if (++n > 240) clearInterval(id); }, 500);
  })();
</script>
