// What the map needs to know about the site, read from the home of the prototype.
// In the real site the same comes from the front matter of the notes, where the home takes it too.
import { readFileSync, readdirSync } from 'node:fs';
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').trim();
export function read(dir, notes) {
  const home = readFileSync(dir + '/index.html', 'utf8'), topics = [], pages = new Map();
  for (const [, sub, body] of home.matchAll(/<section id="(\w+)" class="subject">(.*?)<\/section>/gs))
    for (const [, id, d] of body.matchAll(/<details class="topic" id="t-([^"]+)">(.*?)<\/details>/gs)) {
      const t = { id, sub, name: plain(d.match(/<b>(.*?)<\/b>/)[1]), pages: [] };
      for (const [, kind, dd] of d.split('<dl class="kinds">')[1].matchAll(/<dt>.*?<\/svg>(.*?)<\/dt><dd>(.*?)<\/dd>/gs))
        for (const [, href, title, a] of dd.matchAll(/<a href="([^"]+)\.html" title="([^"]*)">(.*?)<\/a>/gs)) {
          t.pages.push(href); if (pages.has(href)) continue;
          pages.set(href, { id: href, kind, name: plain(a.match(/class="ti">(.*?)<\/span>/)[1]), title: plain(title), n: +(a.match(/data-n="[^"]*">(\d+)</)?.[1] || 0), bars: (a.match(/data-b="([^"]+)"/)?.[1] || '').split(' ').filter(Boolean).map(b => b.split('x').map(Number)) });
        }
      topics.push(t);
    }
  /* the links people wrote in the text, [[note]] */
  const links = [];
  const byTitle = new Map(), text = new Map();
  for (const f of readdirSync(notes).filter(f => f.endsWith('.md'))) { const md = readFileSync(notes + '/' + f, 'utf8'), id = f.slice(0, -3).normalize('NFC'); text.set(id, md); byTitle.set(id, id); const t = md.match(/^title:\s*"?(.*?)"?\s*$/m); if (t) byTitle.set(t[1].trim(), id); }
  for (const p of pages.values()) for (const [, to] of (text.get(p.id) || '').matchAll(/\[\[([^\]|#]+)/g)) { const q = byTitle.get(to.trim()); if (q && q !== p.id && pages.has(q) && !links.some(l => l[0] === p.id && l[1] === q)) links.push([p.id, q]); }
  return { topics, pages: [...pages.values()], links };
}
