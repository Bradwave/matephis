---
title: Playground
layout: Post
permalink: /playground/
content-type: static
plot: true
physics: true
sets: true
ui: true
---

<link href="{{ site.baseurl }}/assets/css/matephis-playground.css?v=0.2" rel="stylesheet" />

<div class="playground" id="playground">
<div class="playground-bar">
<label>Motore <select id="pg-engine" class="mp-select"><option value="physics">physics</option><option value="sets">sets (insiemi)</option><option value="matephis">matephis (grafici)</option></select></label>
<label>Esempio <select id="pg-example" class="mp-select"></select></label>
<button type="button" id="pg-copy" class="mp-btn">Copia blocco</button>
<span class="playground-status" id="pg-status" role="status"></span>
</div>
<div class="playground-panes">
<div class="playground-preview" id="pg-preview"></div>
<textarea id="pg-source" spellcheck="false" autocomplete="off" aria-label="Configurazione JSON"></textarea>
</div>
</div>

<script type="module">
  import { upgradeSelects } from '{{ site.baseurl }}/assets/js/matephis-ui/select.js?v={{ site.data.engines.ui.js }}';
  upgradeSelects(document.getElementById('playground'));
</script>
<script src="{{ site.baseurl }}/assets/js/matephis-playground.js?v=0.12"></script>
