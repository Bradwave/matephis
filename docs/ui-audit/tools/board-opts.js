(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  document.querySelector('[aria-label="Opzioni lavagna"]').click(); await w(800);
  const tabs = [...document.querySelectorAll('.board-options-popover .board-tab-btn, .board-options-popover [role=tab]')];
  const t = tabs.find(b => /Input|Penna|Tocco|Avanz|Prestaz/i.test(b.textContent)) || tabs[1]; if (t) { t.click(); await w(500); }
  return tabs.map(b => b.textContent.trim()).join('|');
})()
