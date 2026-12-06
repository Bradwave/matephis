(async () => {
    for (const f of ['matephis-plot','matephis-physics','matephis-sets','matephis-circuit','matephis-draw','matephis-playground','matephis-board','matephis-exam']) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/css/' + f + '.css'; document.head.appendChild(l);
  }
  const st = document.createElement('style'); st.textContent = `
    .spec-wrap{position:relative;z-index:5;background:var(--bg);padding:16px;margin:16px;border:1px dashed var(--border);font-family:var(--font);color:var(--text)}
    .spec-row{display:flex;align-items:flex-end;gap:18px;flex-wrap:wrap;margin:10px 0 18px}
    .spec-cell{display:flex;flex-direction:column;align-items:center;gap:6px}
    .spec-cap{font:11px/1.2 'Space Mono',monospace;color:var(--secondary-text);text-align:center;max-width:120px}
    .spec-wrap .board-root{position:static!important;inset:auto;width:auto;height:auto;overflow:visible;display:block;background:none}
    .spec-h{font:600 13px var(--font-title);color:var(--title);margin:4px 0}`;
  document.head.appendChild(st);
  await new Promise(r => setTimeout(r, 800));
  const ICON = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Z"/></svg>';
  const cell = (html, cap, id) => `<div class="spec-cell"><div class="spec-item" data-spec="${id}">${html}</div><div class="spec-cap">${cap}</div></div>`;
  const w = document.createElement('div'); w.className = 'spec-wrap'; w.id = 'spec';
  w.innerHTML = `
  <div class="spec-h">Icon buttons (same glyph)</div>
  <div class="spec-row" id="row-icon">
    ${cell(`<div class="matephis-plot-toolbar" style="margin:0;width:auto"><button class="matephis-plot-btn">${ICON}</button></div>`, 'plot toolbar<br>32px, grey fill', 'plot-btn')}
    ${cell(`<div class="matephis-plot-toolbar" style="margin:0;width:auto"><button class="matephis-plot-btn active">${ICON}</button></div>`, 'plot active<br>accent fill', 'plot-btn-active')}
    ${cell(`<button class="matephis-plot-play-btn">${ICON}</button>`, 'plot play<br>24px, no bg', 'play-btn')}
    ${cell(`<div class="matephis-physics-speed"><button class="matephis-physics-speed-btn">${ICON}</button></div>`, 'physics speed<br>24px', 'speed-btn')}
    ${cell(`<button class="draw-btn">${ICON}</button>`, 'draw<br>34px, border', 'draw-btn')}
    ${cell(`<button class="draw-btn active">${ICON}</button>`, 'draw active<br>inverted', 'draw-btn-active')}
    ${cell(`<button class="theme-toggle">${ICON}</button>`, 'site theme toggle<br>18px icon', 'theme-toggle')}
    ${cell(`<div class="board-root"><button class="board-tool-btn">${ICON}</button></div>`, 'board tool<br>--bu', 'board-btn')}
    ${cell(`<div class="board-root"><button class="board-tool-btn active">${ICON}</button></div>`, 'board active<br>inverted', 'board-btn-active')}
  </div>
  <div class="spec-h">Text buttons, tabs, toggles</div>
  <div class="spec-row" id="row-text">
    ${cell(`<a class="btn" href="#">Leggi</a>`, 'site .btn<br>title fill', 'site-btn')}
    ${cell(`<button class="matephis-physics-button">Avvia</button>`, 'physics/sets<br>button', 'phys-btn')}
    ${cell(`<button class="matephis-physics-button" aria-pressed="true">Forze</button>`, 'physics pressed<br>accent outline', 'phys-btn-pressed')}
    ${cell(`<div class="matephis-physics-tablist" role="tablist"><button class="matephis-physics-tab" role="tab" aria-selected="true">s(t)</button><button class="matephis-physics-tab" role="tab" aria-selected="false">v(t)</button></div>`, 'physics graph tabs', 'phys-tab')}
    ${cell(`<div class="playground-bar"><button type="button">Copia blocco</button></div>`, 'playground<br>UA default', 'pg-btn')}
    ${cell(`<div class="board-root"><button class="board-dock-mono-btn">100%</button></div>`, 'board mono btn', 'board-mono')}
  </div>
  <div class="spec-h">Inputs</div>
  <div class="spec-row" id="row-input">
    ${cell(`<input class="search-input" style="width:180px" placeholder="Cerca…">`, 'site search<br>2px border', 'search')}
    ${cell(`<div class="playground-bar"><label>Motore <select><option>physics</option></select></label></div>`, 'playground select', 'pg-select')}
    ${cell(`<div class="board-root"><div class="board-field"><input style="width:160px" value="1.5"></div></div>`, 'board field', 'board-field')}
    ${cell(`<div class="matephis-plot-controls" style="width:260px;margin:0;grid-template-columns:[label] auto [val] auto [min] auto [track] minmax(4rem,1fr) [max] auto"><div class="matephis-slider-row"><span class="matephis-slider-label">a</span><span class="matephis-slider-val">= 1</span><span class="matephis-slider-min">0</span><input type="range" min="0" max="5" value="1" step="0.1"><span class="matephis-slider-max">5</span></div></div>`, 'engine slider row', 'slider')}
  </div>
  <div class="spec-h">Chips, tags, badges</div>
  <div class="spec-row" id="row-chips">
    ${['t','e','ee','ee-f','f','pd','ad','d','td','ed'].map(k => cell(`<span class="difficulty-tag diff-${k}" data-tooltip="x">${k.toUpperCase()}</span>`, 'diff-' + k, 'diff-' + k)).join('')}
    ${cell(`<span class="matephis-sets-chip is-yes">iniettiva</span>`, 'sets chip yes', 'chip-yes')}
    ${cell(`<span class="matephis-sets-chip is-no">suriettiva</span>`, 'sets chip no', 'chip-no')}
    ${cell(`<span class="matephis-sets-chip is-unknown">?</span>`, 'sets chip unknown', 'chip-unk')}
  </div>
  <div class="spec-h">New since the first audit: board panels, exam, aids</div>
  <div class="spec-row" id="row-new">
    ${cell(`<div class="board-root"><button class="board-action-btn">Annulla</button></div>`, 'board action', 'b-action')}
    ${cell(`<div class="board-root"><button class="board-action-btn board-action-primary">Inserisci</button></div>`, 'board primary', 'b-primary')}
    ${cell(`<div class="board-root"><button class="board-action-btn is-danger">Cancella</button></div>`, 'board danger', 'b-danger')}
    ${cell(`<div class="board-root"><div class="board-seg-row"><button class="board-seg-btn active">±5</button><button class="board-seg-btn">±10</button></div></div>`, 'board segmented', 'b-seg')}
    ${cell(`<div class="board-root"><div class="board-stepper"><button class="board-stepper-btn">−</button><span class="board-stepper-value">-5</span><button class="board-stepper-btn">+</button></div></div>`, 'board stepper', 'b-stepper')}
    ${cell(`<div class="board-root"><button class="board-keypad-key">sin</button></div>`, 'board keypad key', 'b-key')}
    ${cell(`<div class="board-root"><button class="board-chip">Retta</button></div>`, 'board chip', 'b-chip')}
    ${cell(`<div class="board-root"><button class="board-tray-text-btn">Lazo</button></div>`, 'board tray text', 'b-traytext')}
    ${cell(`<div class="board-root"><button class="board-quick-item">${ICON}<span>Penna</span></button></div>`, 'board quick menu', 'b-quick')}
    ${cell(`<div class="exam-actions"><button class="btn">Estrai</button></div>`, 'exam .btn', 'exam-btn')}
    ${cell(`<button class="exam-icon">${ICON}</button>`, 'exam icon btn', 'exam-icon')}
    ${cell(`<input class="exam-name" value="Rossi">`, 'exam name input', 'exam-name')}
  </div>`;
  const host = document.querySelector('main') || document.body;
  host.prepend(w);
  w.scrollIntoView({ block: 'start' });
  await new Promise(r => setTimeout(r, 800));
  return document.querySelectorAll('.spec-item').length;
})()
