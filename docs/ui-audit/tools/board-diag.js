(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const q = s => document.querySelector(s);
  q('[aria-label^="Inserisci"]').click(); await w(400);
  [...document.querySelectorAll('.board-insert-item')].find(b => b.textContent.includes('Diagrammi')).click(); await w(2500);
  return [...document.querySelectorAll('.board-diagrams-popover button')].slice(0, 30).map(b => b.textContent.trim().slice(0, 30)).join(' | ');
})()
