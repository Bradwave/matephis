/* The small map beside a page. It is already drawn in the page: here is only what answers to you.
   One button shows it as a list, and every page remembers the choice. */
{
const rel = document.querySelector('.rel'), key = 'v5-rel-list', swap = rel.querySelector('.rel-swap'), cap = rel.querySelector('.rel-cap'), rest = cap.innerHTML, wide = matchMedia('(min-width: 901px)');
const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const set = list => { rel.classList.toggle('as-list', list); swap.innerHTML = I(list ? '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>' : '<path d="M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2"/>'); swap.title = list ? 'Mostra sulla carta' : 'Mostra in elenco'; swap.setAttribute('aria-label', swap.title); };
let list = false; try { list = localStorage.getItem(key) === 'true'; } catch { /* private window */ }
set(list); swap.onclick = () => { list = !list; set(list); try { localStorage.setItem(key, list); } catch { /* private window */ } };

/* the ground of the small map does nothing: the whole map opens from its own button */
const all = rel.querySelector('.all'); all.className = 'ib rel-all'; all.innerHTML = I('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'); swap.before(all);
/* a narrow column cuts the drawing: the marks left out are not there for the mouse and the keys either */
const box = rel.querySelector('.rel-map'), marks = [...box.querySelectorAll('svg a')].map(a => [a, +a.getAttribute('transform').match(/-?\d+/)[0] / 2 - 180]);
new ResizeObserver(() => { const w = box.clientWidth / 2; if (w) for (const [a, x] of marks) a.style.display = Math.abs(x) > w - 4 ? 'none' : ''; }).observe(box);

/* on a phone it stands under the index, which opens from the bar. A page with no index keeps it at the end */
const place = () => { if (!wide.matches && document.querySelector('.drawer .toc')) document.querySelector('.drawer').append(rel); else document.querySelector('.col').append(rel); };
place(); wide.addEventListener('change', place);

/* the name of the mark you point at. A finger covers it: the first touch says the name, the second opens the page */
let hot = null;
const point = a => { if (a === hot) return; hot?.classList.remove('hot'); hot = a; a?.classList.add('hot'); if (!a) { cap.innerHTML = rest; return; } const l = document.createElement('a'), s = document.createElement('span'); l.href = a.getAttribute('href'); s.textContent = a.getAttribute('aria-label'); l.append(s); cap.replaceChildren(l); };
let touch = false; box.addEventListener('click', () => point(null));
for (const a of rel.querySelectorAll('svg a')) {
  a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') point(a); }); a.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') point(null); });
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) point(a); }); a.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
  a.addEventListener('click', e => { if (touch && hot !== a) { e.preventDefault(); point(a); } e.stopPropagation(); });
  const n = +a.dataset.n0, id = a.getAttribute('href').slice(0, -5); try { if (n && JSON.parse(localStorage.getItem('v5-done-' + id) || '[]').length >= n) a.classList.add('done'); } catch { /* nothing done */ }
}
}
