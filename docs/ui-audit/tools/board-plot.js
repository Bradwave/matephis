(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const q = s => document.querySelector(s);
  try { localStorage.removeItem('matephis-board'); } catch (e) {}
  q('[aria-label^="Inserisci"]').click(); await w(400);
  [...document.querySelectorAll('.board-insert-item')].find(b => b.textContent.includes('Assi')).click(); await w(1500);
  const t = [...document.querySelectorAll('.board-fn-template')].find(b => /Seno/.test(b.textContent)); if (t) { t.click(); await w(600); }
  const ok = [...document.querySelectorAll('.board-plot-popover .board-action-primary')].find(b => /Conferma/.test(b.textContent)); if (ok) { ok.click(); await w(600); }
  const ins = [...document.querySelectorAll('.board-plot-popover .board-action-primary')].find(b => /Inserisci/.test(b.textContent)); ins.click(); await w(3000);
  document.querySelector('.board-widget')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  return document.querySelectorAll('.board-widget').length;
})()
