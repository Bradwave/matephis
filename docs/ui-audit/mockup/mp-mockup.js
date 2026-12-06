/* ---- One icon registry: name → path data. Components never embed SVG. ---- */
const ICONS = {
  pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  highlighter: 'M8 14l7-9 4 3-7 9zM8 14l-2 5h4l2-2',
  eraser: 'M7 20h13M4 15L13 6l6 6-8 8H9z M9 10l6 6',
  move: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
  undo: 'M9 13L4 8l5-5M4 8h10a6 6 0 0 1 0 12h-3',
  redo: 'M15 13l5-5-5-5M20 8H10a6 6 0 0 0 0 12h3',
  play: 'M7 4l12 8-12 8z',
  grid: 'M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16',
  magnet: 'M6 4v7a6 6 0 0 0 12 0V4M6 8h4M14 8h4M10 4v7a2 2 0 0 0 4 0V4',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  chevron: 'M6 9l6 6 6-6', check: 'M5 12l5 5 9-10', x: 'M6 6l12 12M18 6L6 18',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v6M12 7v1.5',
  alert: 'M12 3l10 18H2zM12 10v5M12 17v1.5',
  text: 'M5 5h14M12 5v14',
};
const icon = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const INKS = ['Inchiostro','Rosso','Blu','Verde','Arancione','Lavanda','Rosso scuro','Grigio'];

// templates for side by side
for (const [cls, tpl] of [['sbs-d2','tpl-d2'],['sbs-mini','tpl-mini'],['sbs-d3','tpl-d3'],['sbs-d4','tpl-d4']])
  document.querySelectorAll('.' + cls).forEach(el => el.append(document.getElementById(tpl).content.cloneNode(true)));

function paintInks() {
  document.querySelectorAll('[data-dots]').forEach(g => {
    const n = +(g.dataset.n || INKS.length);
    if (!g.children.length) g.innerHTML = INKS.slice(0, n).map((c, i) => `<button class="mp-dot" aria-pressed="${i === 0}" aria-label="${c}" data-tip="${c}" style="--c: var(--pen-${i})"><i></i></button>`).join('');
  });
}
paintInks();
document.querySelectorAll('[data-ic]').forEach(el => {
  if (el.tagName === 'BUTTON') { el.insertAdjacentHTML('afterbegin', icon(el.dataset.ic)); if (!el.getAttribute('aria-label') && el.dataset.tip) el.setAttribute('aria-label', el.dataset.tip); }
  else el.outerHTML = icon(el.dataset.ic);
});

// toggles
document.addEventListener('click', e => {
  const t = e.target.closest('[aria-pressed]');
  if (t && !t.disabled && !t.closest('.states')) {
    const g = t.closest('[data-exclusive]');
    if (g) g.querySelectorAll(':scope > [aria-pressed]').forEach(b => b.setAttribute('aria-pressed', String(b === t)));
    else t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
  }
  const r = e.target.closest('[role="radio"]');
  if (r && !r.closest('.states')) selectRadio(r);
  const tab = e.target.closest('[role="tab"]');
  if (tab) tab.parentElement.querySelectorAll('[role="tab"]').forEach(b => b.setAttribute('aria-selected', String(b === tab)));
});
function selectRadio(r) {
  const g = r.closest('[role="radiogroup"]');
  g.querySelectorAll('[role="radio"]').forEach(b => { b.setAttribute('aria-checked', String(b === r)); b.tabIndex = b === r ? 0 : -1; });
  if (g.dataset.key) setOpt(g.dataset.key, r.dataset.v);
}
document.addEventListener('keydown', e => {
  const r = e.target.closest && e.target.closest('[role="radio"]');
  if (!r || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
  const all = [...r.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]')];
  const i = all.indexOf(r) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
  const n = all[(i + all.length) % all.length]; selectRadio(n); n.focus(); e.preventDefault();
});
document.querySelectorAll('[role="radiogroup"]').forEach(g => g.querySelectorAll('[role="radio"]').forEach(b => b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1));

// ranges
function paintRange(r) {
  const p = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty('--fill', p + '%');
  const o = r.parentElement.querySelector('output');
  if (o) o.textContent = (r.dataset.fixed ? (+r.value).toFixed(+r.dataset.fixed) : r.value) + (r.dataset.unit || '');
}
document.querySelectorAll('.mp-range').forEach(r => { paintRange(r); r.addEventListener('input', () => paintRange(r)); });

// steppers
document.querySelectorAll('.mp-stepper').forEach(s => {
  const vals = s.dataset.values.split(',').map(Number); let i = +s.dataset.i; const out = s.querySelector('output');
  const btns = s.querySelectorAll('button');
  const paint = () => { out.textContent = vals[i] + (s.dataset.suffix || ''); btns[0].disabled = i === 0; btns[1].disabled = i === vals.length - 1; };
  btns[0].onclick = () => { i = Math.max(0, i - 1); paint(); }; btns[1].onclick = () => { i = Math.min(vals.length - 1, i + 1); paint(); }; paint();
});

// custom select: upgrades <select> inside .mp-select
let selCount = 0;
document.querySelectorAll('.mp-select').forEach(wrap => {
  const sel = wrap.querySelector('select'); const id = 'mp-lb-' + (++selCount);
  sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mp-select-btn';
  btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
  const lb = document.createElement('ul'); lb.className = 'mp-listbox'; lb.id = id; lb.setAttribute('role', 'listbox'); lb.tabIndex = -1; lb.hidden = true;
  [...sel.options].forEach((o, i) => { const li = document.createElement('li'); li.setAttribute('role', 'option'); li.id = id + '-' + i; li.innerHTML = icon('check') + `<span>${o.text}</span>`; lb.append(li); });
  wrap.append(btn, lb);
  let active = sel.selectedIndex; let typed = '', typedT = 0;
  const paint = () => {
    btn.innerHTML = `<span>${sel.options[sel.selectedIndex].text}</span>` + icon('chevron');
    [...lb.children].forEach((li, i) => { li.setAttribute('aria-selected', String(i === sel.selectedIndex)); li.classList.toggle('is-active', i === active); });
    lb.setAttribute('aria-activedescendant', id + '-' + active);
    lb.children[active]?.scrollIntoView({ block: 'nearest' });
  };
  const open = () => { active = sel.selectedIndex; lb.hidden = false; btn.setAttribute('aria-expanded', 'true'); paint(); lb.focus(); };
  const close = (focus = true) => { lb.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus(); };
  const pick = i => { sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); paint(); close(); };
  btn.addEventListener('click', () => lb.hidden ? open() : close());
  btn.addEventListener('keydown', e => { if (['ArrowDown','ArrowUp','Enter',' '].includes(e.key)) { e.preventDefault(); open(); } });
  lb.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pick([...lb.children].indexOf(li)); });
  lb.addEventListener('mousemove', e => { const li = e.target.closest('li'); if (li) { active = [...lb.children].indexOf(li); paint(); } });
  lb.addEventListener('keydown', e => {
    const n = lb.children.length;
    if (e.key === 'ArrowDown') active = Math.min(n - 1, active + 1);
    else if (e.key === 'ArrowUp') active = Math.max(0, active - 1);
    else if (e.key === 'Home') active = 0; else if (e.key === 'End') active = n - 1;
    else if (e.key === 'Enter' || e.key === ' ') { pick(active); e.preventDefault(); return; }
    else if (e.key === 'Escape' || e.key === 'Tab') { close(e.key === 'Escape'); return; }
    else if (e.key.length === 1) { const now = Date.now(); typed = (now - typedT < 700 ? typed : '') + e.key.toLowerCase(); typedT = now; const j = [...sel.options].findIndex(o => o.text.toLowerCase().startsWith(typed)); if (j >= 0) active = j; }
    else return;
    e.preventDefault(); paint();
  });
  document.addEventListener('pointerdown', e => { if (!lb.hidden && !wrap.contains(e.target)) close(false); });
  paint();
});

// tooltip: hover (500 ms), keyboard focus (immediate), touch long-press (500 ms)
const tip = document.getElementById('mp-tip'); let tipT = 0, tipFor = null;
function showTip(el) {
  tipFor = el; tip.textContent = el.dataset.tip; tip.hidden = false;
  const b = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
  let x = b.left + b.width / 2 - t.width / 2, y = b.top - t.height - 8;
  if (y < 4) y = b.bottom + 8; x = Math.max(4, Math.min(innerWidth - t.width - 4, x));
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}
function hideTip() { clearTimeout(tipT); tip.hidden = true; tipFor = null; }
document.addEventListener('pointerover', e => { const el = e.target.closest('[data-tip]'); if (!el || e.pointerType === 'touch') return; clearTimeout(tipT); tipT = setTimeout(() => showTip(el), 500); });
document.addEventListener('pointerout', e => { if (e.target.closest('[data-tip]') && e.pointerType !== 'touch') hideTip(); });
document.addEventListener('pointerdown', e => { const el = e.target.closest('[data-tip]'); hideTip(); if (el && e.pointerType === 'touch') tipT = setTimeout(() => showTip(el), 500); });
document.addEventListener('pointerup', e => { if (e.pointerType === 'touch') { clearTimeout(tipT); if (tipFor) setTimeout(hideTip, 1200); } });
document.addEventListener('focusin', e => { const el = e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) showTip(el); });
document.addEventListener('focusout', hideTip);
addEventListener('scroll', hideTip, { passive: true });


// palette swatches (read back from the live CSS variables)
const GREYS = ['bg','bg2','surface','border','rule','aux','muted','soft','text','title'];
const HUES = ['red','lake','pine','sunrise','lavender'], STEPS = ['deep','','soft','tint','wash'];
function lum(hex) { const c = hex.replace('#',''); const v = [0,2,4].map(i => parseInt(c.substr(i,2),16)/255).map(x => x <= .03928 ? x/12.92 : ((x+.055)/1.055)**2.4); return .2126*v[0]+.7152*v[1]+.0722*v[2]; }
function swatch(name, varName) {
  const cs = getComputedStyle(document.documentElement); const hex = cs.getPropertyValue(varName).trim();
  const fg = lum(hex) > .3 ? '#05080A' : '#FFFFFF';
  return `<div class="sw" style="background:${hex};color:${fg}"><span>${name}</span><span>${hex}</span></div>`;
}
function paintSwatches() {
  const g = document.getElementById('sw-greys'), r = document.getElementById('sw-ramps'); if (!g) return;
  requestAnimationFrame(() => {
    g.innerHTML = GREYS.map(n => swatch(n, '--g-' + n)).join('');
    r.innerHTML = '<span></span>' + STEPS.map(st => `<span class="h" style="padding:0 0 4px">${st || 'base'}</span>`).join('') +
      HUES.map(h => `<span class="h">${h}</span>` + STEPS.map(st => swatch('', '--' + h + (st ? '-' + st : ''))).join('')).join('');
  });
}

// harness options, kept in the URL hash
const DEFAULTS = { palette: 'new', theme: 'light', scale: '1', shadow: 'float', sel: 'ink', round: 'square', switch: 'square' };
const opts = { ...DEFAULTS, ...Object.fromEntries(new URLSearchParams(location.hash.slice(1))) };
const stage = document.getElementById('stage');
function apply() {
  document.documentElement.dataset.theme = opts.theme; document.documentElement.dataset.palette = opts.palette;
  paintSwatches();
  stage.style.setProperty('--mp-scale', opts.scale);
  stage.dataset.shadow = opts.shadow; stage.dataset.sel = opts.sel; stage.dataset.round = opts.round; stage.dataset.switch = opts.switch;
  document.querySelectorAll('.harness [data-key]').forEach(g => g.querySelectorAll('[role="radio"]').forEach(b => { const on = b.dataset.v === opts[g.dataset.key]; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }));
  document.querySelectorAll('[data-theme-switch]').forEach(s => s.checked = opts.theme === 'dark');
  history.replaceState(null, '', '#' + new URLSearchParams(opts));
  document.querySelectorAll('a[data-nav]').forEach(l => l.href = l.dataset.nav + location.hash);
  if (window.onMockApply) window.onMockApply(opts);
  paintInks();
}
function setOpt(k, v) { opts[k] = v; apply(); }
document.querySelectorAll('[data-theme-switch]').forEach(s => s.addEventListener('change', () => setOpt('theme', s.checked ? 'dark' : 'light')));
apply();
