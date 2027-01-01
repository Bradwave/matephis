/* The small map beside a page. It is already drawn in the page: here is only what answers to you.
   One button shows it as a list, and every page remembers the choice. */
{
const rel = document.querySelector('.rel'), key = 'v5-rel-list', swap = rel.querySelector('.rel-swap'), cap = rel.querySelector('.rel-cap'), rest = cap.innerHTML;
const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const set = list => { rel.classList.toggle('as-list', list); swap.innerHTML = I(list ? '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>' : '<path d="M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2"/>'); swap.title = list ? 'Mostra sulla carta' : 'Mostra in elenco'; swap.setAttribute('aria-label', swap.title); };
let list = false; try { list = localStorage.getItem(key) === 'true'; } catch { /* private window */ }
set(list); swap.onclick = () => { list = !list; set(list); try { localStorage.setItem(key, list); } catch { /* private window */ } };

/* the ground of the small map does nothing: the whole map opens from its own button */
const all = rel.querySelector('.all'); all.className = 'ib rel-all'; all.innerHTML = I('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'); swap.before(all);
/* a narrow column cuts the drawing: the marks left out are not there for the mouse and the keys either */
const box = rel.querySelector('.rel-map'), marks = [...box.querySelectorAll('svg :is(a, .me)')].map(a => { const [x, y] = a.getAttribute('transform').match(/-?\d+/g).map(Number); return { a, x: x / 2, y: y / 2, me: a.matches('.me'), on: a.matches('.on') }; });
/* the names: where you are, the pages of the list, then the others. Each on the first side where it stays inside and covers nothing. No room, no name: pointing at the mark says it below */
for (const m of marks) { const t = m.tip = document.createElement(m.me ? 'span' : 'a'); t.className = m.me ? 'tip you' : 'tip'; if (m.me) t.innerHTML = '<em>Sei qui</em>'; else { t.href = m.a.getAttribute('href'); t.tabIndex = -1; t.setAttribute('aria-hidden', 'true'); t.textContent = m.a.dataset.t; if (m.a.dataset.s) { const s = document.createElement('small'); s.textContent = m.a.dataset.s; t.append(s); } } box.append(t); }
const walked = [], lines = box.querySelectorAll('.via, .sp, .up'); for (const l of lines) for (let d = 0, n = l.getTotalLength(); d < n; d += 7) { const p = l.getPointAtLength(d); walked.push([p.x / 2, p.y / 2, l.matches('.via') ? 5 : 3]); }
const text = document.createRange(), names = () => {
  const W = box.clientWidth, H = box.clientHeight; if (!W) return; const at = m => m.x - 180 + W / 2, seen = marks.filter(m => { const ok = at(m) > 4 && at(m) < W - 4; m.a.style.display = ok ? '' : 'none'; m.tip.style.display = 'none'; return ok; }), spot = m => { const r = m.me ? 12 : 7; return [at(m) - r, m.y - r, at(m) + r, m.y + r]; }, put = seen.filter(m => m.me || m.on).map(spot), hit = (r, q) => r[2] >= q[0] && r[0] <= q[2] && r[3] >= q[1] && r[1] <= q[3];
  for (const m of [...seen].sort((a, b) => b.me - a.me || b.on - a.on)) {
    if (!m.me && !m.on) { if (put.some(q => hit(spot(m), q))) { m.a.style.display = 'none'; continue; } put.push(spot(m)); }   // a page that is not of the list leaves its place to a name
    const t = m.tip, x = at(m), y = m.y, g = m.me ? 15 : 10; t.style.display = t.style.width = ''; let best = null;
    for (const most of m.me ? [W] : [W * .7, W * .58, W * .46, W * .38]) { t.style.maxWidth = most + 'px'; text.selectNodeContents(t); const w = m.me ? t.offsetWidth : Math.ceil(text.getBoundingClientRect().width), h = t.offsetHeight,   // a wrapped name is as wide as its longest line
      side = (n, o) => { const c = Math.cos(n * Math.PI / 8), z = Math.sin(n * Math.PI / 8); return [x + c * (w / 2 + g + o) - w / 2, y + z * (h / 2 + g + o) - h / 2, Math.abs(c) < .4, o, n]; };
      [0, 8, 4, 12, 2, 14, 6, 10, 1, 15, 7, 9, 3, 13, 5, 11].flatMap(n => [side(n, 0), side(n, 7), side(n, 14)]).forEach(([a, b, mid, far], i) => {
        if (a < 6 || b < 4 || a + w > W - 6 || b + h > H - 4 || !put.every(r => a + w < r[0] || a > r[2] || b + h < r[1] || b > r[3])) return;
        const k = i * .5 + far + Math.max(0, h - 50) * .5 + walked.reduce((n, [u, v, c]) => n + (u - 180 + W / 2 > a - 1 && u - 180 + W / 2 < a + w + 1 && v > b + 2 && v < b + h - 2 ? c : 0), 0); if (!best || k < best[0]) best = [k, a, b, most, w, h, mid]; }); }
    if (!best || !m.me && !m.on && best[0] > 24) { t.style.display = 'none'; continue; } const [, a, b, most, w, h, mid] = best; t.style.maxWidth = most + 'px'; t.style.width = m.me ? '' : w + 'px'; t.style.textAlign = mid ? 'center' : a < x - w / 2 ? 'right' : ''; t.style.transform = `translate(${Math.round(a)}px, ${Math.round(b)}px)`; put.push([a - 3, b, a + w + 3, b + h]);
  }
};
new ResizeObserver(names).observe(box); document.fonts?.ready.then(names);

/* it stands at the end of the page, after the pages of the same topic */
document.querySelector('.next').append(rel);

/* the name of the mark you point at. A finger covers it: the first touch says the name, the second opens the page */
let hot = null;
const point = a => { if (a === hot) return; const tip = (q, k) => { q?.classList.toggle('hot', k); marks.find(m => m.a === q)?.tip.classList.toggle('hot', k); }; tip(hot, false); hot = a; tip(a, true); if (!a) { cap.innerHTML = rest; return; } const l = document.createElement('a'), s = document.createElement('span'); l.href = a.getAttribute('href'); s.textContent = a.getAttribute('aria-label'); l.append(s); cap.replaceChildren(l); };
let touch = false; box.addEventListener('click', () => point(null));
for (const a of rel.querySelectorAll('svg a')) {
  a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') point(a); }); a.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') point(null); });
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) point(a); }); a.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
  a.addEventListener('click', e => { if (touch && hot !== a && marks.find(m => m.a === a).tip.style.display === 'none') { e.preventDefault(); point(a); } e.stopPropagation(); });
  const tip = marks.find(m => m.a === a).tip; tip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') point(a); }); tip.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') point(null); });
  const n = +a.dataset.n0, id = a.getAttribute('href').slice(0, -5); try { if (n && JSON.parse(localStorage.getItem('v5-done-' + id) || '[]').length >= n) a.classList.add('done'); } catch { /* nothing done */ }
}
}
