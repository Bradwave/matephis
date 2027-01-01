// node docs/carta/carta.mjs <folder of the prototype> : writes the map, and the small map of every page.
// All the work is done here, once: the pages only draw lines that are already computed.
import { readFileSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { read } from './sito.mjs';
import { build, thin } from './terreno.mjs';

const here = dirname(fileURLToPath(import.meta.url)), dir = process.argv[2]; if (!dir) throw new Error('Which folder?');
const site = read(dir, here + '/../../_notes/Public'), places = JSON.parse(readFileSync(here + '/luoghi.json', 'utf8')), map = build(site, places);
const page = new Map(map.pages.map(p => [p.id, p])), topic = new Map(map.topics.map(t => [t.id, t]));
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), r1 = v => Math.round(v * 10) / 10;

/* a line as a path of whole steps: the shortest way to write it */
const path = (pts, k = 2, closed) => { const q = pts.map(([x, y]) => [Math.round(x * k), Math.round(y * k)]); let d = `M${q[0]}`, last = q[0], rest = ''; for (const p of q.slice(1)) { const a = p[0] - last[0], b = p[1] - last[1]; if (!a && !b) continue; rest += (rest ? (a < 0 ? '' : ' ') : '') + a + (b < 0 ? '' : ' ') + b; last = p; } return rest ? d + 'l' + rest + (closed ? 'z' : '') : ''; };

/* ---- the first exercise of every grade, to open a sheet at the right place ---- */
const args = f => { const s = readFileSync(`${dir}/${f}`, 'utf8'); return JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')'))); };
const names = args('search-index.js').pages.map(p => p[0]), SCALE = ['T', 'E', 'EE', 'EE/F', 'F', 'PD', 'AD', 'D', 'TD', 'ED', 'ABO'], first = {};
for (const [i, label, g] of args('search-exercises.js')) { const l = SCALE.indexOf(g.replace(/[+-]$/, '')) + 1, o = first[names[i]] ||= {}; if (l && !label.startsWith('0.')) o[l] ??= label.replaceAll('.', 'p'); }

/* ---- the whole map ---- */
const KINDS = ['Teoria', 'Attività', 'Esercizi', 'Domande', 'Facsimile'];
/* a cableway: the same idea on the two sides of the border. They are few, written by hand with the reason */
const lifts = places.lifts.map(([a, b, why]) => { for (const q of [a, b]) if (!page.has(q)) throw new Error('luoghi.json: no page ' + q); return [a, b, why]; });
/* all that comes before a topic, in steps: each topic after everything it needs */
const level = t => Math.max(0, ...map.routes.filter(r => r[1] === t).map(r => level(r[0]) + 1));
const before = t => { const all = new Set([t]); for (const q of all) for (const r of map.routes) if (r[1] === q) all.add(r[0]); return [...all].sort((a, b) => level(a) - level(b)); };
const near = (t, k) => map.routes.filter(r => r[1 - k] === t).map(r => r[k]);
/* the ground of a grade: inside its line and outside the next, only around the sheets that have that grade */
const inside = ([x, y], c) => { let k = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if (c[i][1] > y !== c[j][1] > y && x < (c[j][0] - c[i][0]) * (y - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]) k = !k; return k; };
const bands = map.lines.map((l, i) => { const has = map.pages.filter(p => p.bars.some(([v]) => Math.round(v) === i + 1)), of = q => q.flatMap((c, k) => has.some(p => inside([p.x, p.y], c.pts)) ? [k] : []); return [of(l), of(map.lines[i + 1] || [])]; });
const data = {
  size: map.size, border: path(map.border), top: Math.round(map.border.reduce((a, b) => Math.abs(b[1] - 32) < Math.abs(a[1] - 32) ? b : a)[0]), marks: map.marks.map(([g, x, y, a, d]) => [g, Math.round(x), Math.round(y), +a.toFixed(2), +d.toFixed(1)]), lines: map.lines.map(l => l.map(c => path(c.pts, 2, c.closed))), bands,
  trails: map.trails.map(t => ({ k: t.kind === 'via' ? 0 : 1, a: t.a, b: t.b, d: t.parts.map(p => path(p)).join(''), w: path(t.pts) })), lifts,
  climbs: Object.fromEntries(map.pages.filter(p => p.climb).map(p => [p.id, [p.climb.lo, p.climb.hi].map(c => c.length > 1 ? path(c, 4) : '')])),
  topics: map.topics.map(t => ({ id: t.id, steps: t.steps.filter(id => page.get(id).climb), sub: t.sub, name: t.name, at: t.label.map(Math.round), box: t.box.map(Math.round), hub: t.hub.map(Math.round), bare: !t.gate, road: before(t.id) })),
  pages: map.pages.map(p => { const by = {}; for (const [v, n] of p.bars) by[Math.round(v)] = (by[Math.round(v)] || 0) + n; return { id: p.id, k: KINDS.indexOf(p.kind), name: p.name, title: p.title, x: Math.round(p.x), y: Math.round(p.y), t: p.topics, n: p.n, ...(p.bars.length ? { by, at: first[p.id] || {} } : {}) }; }),
};
writeFileSync(dir + '/carta-dati.js', `MPCarta(${JSON.stringify(data)});\n`);

/* ---- its page: the bar of the notes, and the lists of the home, one for each topic ---- */
const home = readFileSync(dir + '/index.html', 'utf8'), bar = readFileSync(dir + '/parabola.html', 'utf8').match(/<header class="bar">.*?<div class="page">/s)[0].replace('<div class="page">', '');
const icon = Object.fromEntries([...home.matchAll(/<dt>(<svg.*?<\/svg>)(.*?)<\/dt>/gs)].map(m => [m[2], m[1]]));
const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MAP = '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>', LIST = '<path d="M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2"/>', CLOSE = '<path d="M5 5l14 14M19 5L5 19"/>';
const swap = (href, label, d) => `<a class="ib" id="b-swap" href="${href}" aria-label="${label}" title="${label}">${I(d)}</a>\n`;
const lists = Object.fromEntries([...home.matchAll(/id="t-([^"]+)">.*?(<dl class="kinds">.*?<\/dl>)/gs)].map(m => [m[1], m[2]]));
const to = id => `<a href="#t-${id}">${esc(topic.get(id).name)}</a>`, GO = '<svg class="ic go" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
/* the road to a topic, as on a signpost: what comes before it, in order, and where one can go from there */
const road = t => { const l = before(t.id).slice(0, -1), steps = Object.values(Object.groupBy(l, level)), next = near(t.id, 1);
  return (steps.length ? `<div class="road"><p>${steps.map(g => `<span>${g.map(to).join(', ')} ${GO}</span>`).join(' ')} <b>${esc(t.name)}</b></p></div>` : '') + (next.length ? `<div class="road"><h3>Da qui si va a</h3><p>${next.map(to).join(', ')}</p></div>` : ''); };
/* a cableway, from the side of this topic */
const CABLE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l18-5M12 5.5V10M6 10h12v9H6zM6 14.500h12"/></svg>';
const rides = t => map.pages.filter(p => p.topics.includes(t.id)).flatMap(p => lifts.filter(l => l[0] === p.id || l[1] === p.id).map(l => `<p class="ride">${CABLE}<span><a href="${l[0] === p.id ? l[1] : l[0]}.html">${esc(page.get(l[0] === p.id ? l[1] : l[0]).title)}</a> ${esc(l[2])}</span></p>`)).join('');
/* the place of the altimetry: carta.js draws it, with the bars of the home. The button draws the road on the map, from where the study starts */
const PATH = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21c0-6 13-3 13-9 0-5-9-2-9-6"/><path d="M9 2.5v7M9 3l6 1.8L9 6.6"/></svg>';
const profile = t => near(t.id, 0).length || t.steps.some(id => page.get(id).climb) ? `<div class="alt"><div class="alt-bars" aria-hidden="true"></div><p class="alt-says"><span></span>${near(t.id, 0).length ? `<button class="tx" type="button" aria-pressed="false">${PATH}Percorso</button>` : ''}</p></div>` : '';
const carta = `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Matephis, la carta</title>
<meta name="claude:search" content="A trail map of a maths and physics notes site in Italian. Every exercise sheet is a summit whose contour lines are difficulty grades, topics are massifs, and trails show the order of study. Drag and zoom, press a topic for its pages, press a grade to see where its exercises are. Black, white and one red.">
${home.match(/<script>try\{.*?<\/script>.*?(?=\n\n?<\/head>)/s)[0]}
<link rel="stylesheet" href="carta.css">
</head>
<body class="map">
${bar.replace('<button class="ib" id="b-search"', swap('index.html', 'Tutti gli argomenti, in elenco', LIST) + '<button class="ib" id="b-search"')}
<main class="carta" aria-label="Carta degli argomenti">
<h1 class="vh">La carta</h1>
<canvas aria-hidden="true"></canvas>
<nav class="names" aria-label="Argomenti e pagine"></nav>
<div class="grades" role="group" aria-label="Dove sono gli esercizi di un grado"><p></p><div>${SCALE.slice(0, 10).map((g, i) => `<button type="button" aria-pressed="false" data-g="${i + 1}"><span class="difficulty-tag diff-${g.toLowerCase().replace('/', '-')}">${g}</span></button>`).join('')}</div></div>
<aside class="panel" aria-label="Argomento"><button class="ib" type="button" aria-label="Chiudi">${I(CLOSE)}</button>
${map.topics.map(t => `<section id="t-${t.id}"><h2 tabindex="-1">${esc(t.name)}</h2>${profile(t)}${road(t)}${rides(t)}${lists[t.id]}</section>`).join('\n')}
</aside>
</main>
<script src="v5.js"></script>
<script src="carta.js"></script>
<script src="carta-dati.js"></script>
</body></html>
`;
writeFileSync(dir + '/carta.html', carta);

/* ---- the small map of a page: what is around it, 360 × 200. A narrow column shows the middle ---- */
const VW = 360, VH = 240, MID = 176;
const clip = (pts, x0, y0, x1, y1) => { const out = []; let run = null; const IN = p => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1; for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (IN(p)) { if (!run) out.push(run = i ? [pts[i - 1]] : []); run.push(p); } else if (run) { run.push(p); run = null; } } return out; };
/** What a page is, in a word, under its name */
const sub = p => p.kind === 'Esercizi' ? p.n ? p.n + ' esercizi' : 'Esercizi' : p.kind === 'Domande' || p.kind === 'Facsimile' ? p.kind : '';
function small(id, rel) {
  const me = page.get(id), t = topic.get(me.topics[0]), close = p => p && Math.hypot(p.x - me.x, p.y - me.y) < 300;
  const next = after(id), set = [me, ...rel.map(r => page.get(r)), page.get(next?.id)].filter(close), hill = set.filter(p => p.peak && !p.flat);
  const X = set.flatMap(p => [p.x - (hill.includes(p) ? p.R * .5 : 0), p.x + (hill.includes(p) ? p.R * .5 : 0)]), Y = set.flatMap(p => [p.y - (hill.includes(p) ? p.R * .5 : 0), p.y + (hill.includes(p) ? p.R * .5 : 0)]);
  const w = Math.max(...X) - Math.min(...X), h = Math.max(...Y) - Math.min(...Y), s = Math.max(.46, Math.min(.95, (MID - 34) / w, (VH - 34) / h));
  let cx = (Math.max(...X) + Math.min(...X)) / 2, cy = (Math.max(...Y) + Math.min(...Y)) / 2; const mx = (MID / 2 - 16) / s, my = (VH / 2 - 16) / s; cx = Math.min(me.x + mx, Math.max(me.x - mx, cx)); cy = Math.min(me.y + my, Math.max(me.y - my, cy));
  const x0 = cx - VW / 2 / s, y0 = cy - VH / 2 / s, x1 = cx + VW / 2 / s, y1 = cy + VH / 2 / s, to = p => [(p[0] - x0) * s, (p[1] - y0) * s];
  const cut = list => list.flatMap(c => clip(c.closed ? [...c.pts, c.pts[0]] : c.pts, x0, y0, x1, y1).filter(l => l.length > 1).map(l => path(thin(l.map(to), .2), 2))).join('');
  const every = s < .7 ? 2 : 1, some = (a, b) => cut(map.lines.slice(a, b).filter((_, i) => !(i % every)).flat()), lo = some(0, 4), hi = some(4), trail = k => cut(map.trails.filter(q => q.kind === k).flatMap(q => q.parts.map(pts => ({ pts })))), climb = k => cut(map.pages.filter(p => p.climb?.[k].length > 1).map(p => ({ pts: p.climb[k] })));
  const marks = map.pages.filter(p => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1).sort((a, b) => (a === me) - (b === me) || rel.includes(a.id) - rel.includes(b.id)).map(p => {
    const [x, y] = to([p.x, p.y]).map(v => Math.round(v * 2)), cls = p === me ? 'me' : rel.includes(p.id) ? 'on' : '', shape = p.peak ? 'M0-14l12 22h-24z' : 'M-8 0a8 8 0 1 1 16 0a8 8 0 1 1-16 0z';
    const g = `<path d="${shape}"/>`; return p === me ? `<g class="me" transform="translate(${x} ${y})"><circle r="21"/>${g}</g>` : `<a href="${p.id}.html"${cls ? ` class="${cls}"` : ''} transform="translate(${x} ${y})" data-k="${KINDS.indexOf(p.kind)}" data-t="${esc(p.name)}" data-s="${sub(p)}" aria-label="${esc(p.title)}"${p.n ? ` data-n0="${p.n}"` : ''}><circle r="26"/>${g}</a>`; }).join('');
  return `<div class="rel-map"><a class="all" href="carta.html#${id}" aria-label="Apri la carta" title="Apri la carta"></a><svg viewBox="0 0 ${VW * 2} ${VH * 2}" width="${VW}" height="${VH}"><path class="lo" d="${lo}"/><path class="hi" d="${hi}"/><path class="sp" d="${trail('sale')}"/><path class="via" d="${trail('via')}"/><path class="up" d="${climb('lo')}"/><path class="up hi" d="${climb('hi')}"/>${marks}</svg></div>`
    + `<p class="rel-cap">${next ? `<a href="${next.id}.html"><i>Continua con</i> <span>${esc(next.title)}</span></a>` : ''}</p>`;
}
/** The next stage: in the topic, or the first one of the topic that follows */
function after(id) { const t = topic.get(page.get(id).topics.at(-1)), i = t.steps.indexOf(id); if (t.steps[i + 1]) return page.get(t.steps[i + 1]); const n = near(t.id, 1)[0]; return n ? page.get(topic.get(n).steps[0]) : null; }

let big = 0;
for (const p of map.pages) {
  const f = `${dir}/${p.id}.html`; let html = readFileSync(f, 'utf8'); if (html.includes('rel-map')) throw new Error(f + ' has the map already: start from a clean copy');
  const old = html.match(/<aside class="side">(.*?)<\/aside>/s), list = [...old[1].matchAll(/href="([^"#]+)\.html"/g)].map(m => m[1]).filter(x => page.has(x));
  /* a page that nobody linked by hand: the pages of its topic and the next stage */
  const rel = list.length ? list : [...new Set([...p.topics.flatMap(t => topic.get(t).steps), after(p.id)?.id])].filter(x => x && x !== p.id).slice(0, 4);
  const items = list.length ? old[1].match(/<ul>.*<\/ul>/s)[0] : `<ul>${rel.map(x => `<li><a href="${x}.html">${esc(page.get(x).title)}</a></li>`).join('')}</ul>`, view = small(p.id, rel); big = Math.max(big, view.length);
  html = html.replace(old[0], () => `<aside class="side"><div class="rel"><h2>Correlati</h2><button class="ib rel-swap" type="button"></button>${view}${items}</div></aside>`)
    .replace('<link rel="stylesheet" href="v5.css">', '$&\n<link rel="stylesheet" href="carta.css">').replace('<script src="v5.js"></script>', '$&\n<script src="carta-vista.js"></script>');
  writeFileSync(f, html);
}
/* the home and the map are the same thing, as a list and as a picture: one button in the same place swaps them */
writeFileSync(dir + '/index.html', home.replace(/(<meta name="claude:search" content=".*?)(?=">)/, '$1 The button with a folded map shows the same topics as a trail map: sheets are summits, grades are contour lines, trails are the order of study.').replace('<link rel="stylesheet" href="v5.css">', '$&\n<link rel="stylesheet" href="carta.css">').replace('<button class="ib" id="b-menu"', swap('carta.html', 'Tutti gli argomenti, sulla carta', MAP) + '<button class="ib" id="b-menu"'));
/* from anywhere: in the menu, after the two subjects */
for (const f of readdirSync(dir).filter(f => f.endsWith('.html'))) { const t = readFileSync(`${dir}/${f}`, 'utf8'); writeFileSync(`${dir}/${f}`, t.replace(/(<nav class="menu" hidden>.*?)(<hr>)/s, (_, a, b) => `${a}<a href="carta.html"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${MAP}</svg>Carta</a>${b}`)); }
for (const f of ['carta.css', 'carta.js', 'carta-vista.js']) copyFileSync(`${here}/${f}`, `${dir}/${f}`);
let v = readFileSync(dir + '/v5.js', 'utf8'); if (!v.includes("if (!note && $('.hero'))")) { v = v.replace('/* ---- Home ---- */\nif (!note) {', "/* ---- Home ---- */\nif (!note && $('.hero')) {"); writeFileSync(dir + '/v5.js', v); }
console.log(`${map.pages.length} pages, ${lifts.length} cableways, map ${Math.round(JSON.stringify(data).length / 1024)} KB, largest small map ${r1(big / 1024)} KB`);
