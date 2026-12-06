// Minimal CDP driver (Node global WebSocket). Usage: node cdp.mjs plan.json outdir
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [,, planFile, outDir] = process.argv;
const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
const port = 9333;
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', `--remote-debugging-port=${port}`, '--user-data-dir=' + outDir + '/.prof', '--hide-scrollbars', '--window-size=1280,900', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map();
for (let i = 0; i < 50; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/list`); const j = await r.json(); const p = j.find(t => t.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
await new Promise(r => ws.onopen = r);
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) console.error('JS err', expr.slice(0,80), r.result.exceptionDetails.exception?.description?.slice(0,200)); return r.result?.result?.value; };
await send('Page.enable'); await send('Runtime.enable');
const report = [];
for (const page of plan) {
  for (const theme of page.themes || ['light', 'dark']) {
    const w = page.width || 1280, h = page.height || 900;
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: page.dpr || 2, mobile: false });
    await send('Emulation.setTouchEmulationEnabled', { enabled: !!page.touch, maxTouchPoints: page.touch ? 10 : 1 });
    await send('Emulation.setEmitTouchEventsForMouse', { enabled: false });
    await send('Page.navigate', { url: 'http://localhost:4120/' });
    await sleep(800);
    await ev(`localStorage.setItem('matephis_theme', '${theme}')`);
    await send('Page.navigate', { url: page.url }); await sleep(page.wait || 3500);
    if (page.setupFile) page.setup = fs.readFileSync(page.setupFile, 'utf8');
    if (page.setup) { await ev(page.setup); await sleep(page.setupWait || 1500); }
    for (const s of page.shots) {
      if (s.each) {
        const q = JSON.stringify(s.each);
        const n = await ev(`document.querySelectorAll(${q}).length`);
        for (let k = 0; k < n; k++) {
          const info = await ev(`(()=>{const it=document.querySelectorAll(${q})[${k}];const t=it.querySelector('button,a,input,select,span');const b=it.getBoundingClientRect();const tb=t.getBoundingClientRect();return {spec:it.dataset.spec,x:b.left+scrollX,y:b.top+scrollY,w:b.width,h:b.height,cx:tb.left+tb.width/2,cy:tb.top+tb.height/2}})()`);
          if (s.state === 'focus') { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab' }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab' }); await ev(`(()=>{const it=document.querySelectorAll(${q})[${k}];const t=it.querySelector('button,a,input,select');if(t)t.focus();})()`); }
          if (s.state === 'hover') await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: info.cx, y: info.cy });
          await sleep(250);
          const pad = 8;
          const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: info.x - pad, y: info.y - pad, width: info.w + 2 * pad, height: info.h + 2 * pad, scale: 1 }, captureBeyondViewport: true });
          fs.writeFileSync(`${outDir}/${s.name}-${info.spec}--${theme}.png`, Buffer.from(r.result.data, 'base64'));
          if (s.state === 'hover') await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
          if (s.state === 'focus') await ev('document.activeElement && document.activeElement.blur()');
        }
        console.log('each', s.name, theme, n); continue;
      }
      if (s.action) { await ev(s.action); await sleep(s.wait || 800); }
      const rect = await ev(`(async()=>{const els=[...document.querySelectorAll(${JSON.stringify(s.sel)})];const el=els[${s.index||0}];if(!el)return null;el.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,${s.settle||900}));const b=el.getBoundingClientRect();return {x:b.left+scrollX,y:b.top+scrollY,w:b.width,h:b.height,n:els.length}})()`);
      if (!rect || rect.w === 0) { console.log('MISS', page.url, theme, s.name, s.sel); report.push({ name: s.name, theme, miss: true }); continue; }
      const pad = s.pad ?? 8;
      const clip = { x: Math.max(0, rect.x - pad), y: Math.max(0, rect.y - pad), width: Math.min(rect.w + 2 * pad, s.maxw || 1200), height: Math.min(rect.h + 2 * pad, s.maxh || 900), scale: 1 };
      const r = await send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true });
      const f = `${outDir}/${s.name}--${theme}.png`; fs.writeFileSync(f, Buffer.from(r.result.data, 'base64'));
      if (s.probe) { const v = await ev(s.probe); report.push({ name: s.name, theme, probe: v }); }
      console.log('ok', s.name, theme, Math.round(rect.w) + 'x' + Math.round(rect.h), 'count=' + rect.n);
    }
  }
}
fs.writeFileSync(outDir + '/report.json', JSON.stringify(report, null, 1));
ws.close(); chrome.kill();
