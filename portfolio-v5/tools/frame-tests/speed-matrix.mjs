// All pages x all device sizes. Real touch and wheel gestures, rAF frame gaps, optional presented-frame (screencast) gaps,
// overflow checks and a screenshot per page. Runs at below-normal priority.
// usage: node matrix.mjs <dist> <outDir> [--devices a,b] [--pages /x/,/y/] [--cpu 4] [--cast]
import http from 'node:http';
import os from 'node:os';
import { readFileSync, existsSync, statSync, rmSync, mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, extname, resolve } from 'node:path';

os.setPriority(process.pid, os.constants.priority.PRIORITY_BELOW_NORMAL);
const [dist, out, ...flags] = process.argv.slice(2);
const flag = (n) => { const i = flags.indexOf('--' + n); return i < 0 ? null : flags[i + 1] ?? true; };
const DEVICES = {
  'phone-s': { w: 360, h: 740, dpr: 3, touch: true },
  phone: { w: 390, h: 844, dpr: 3, touch: true },
  'phone-l': { w: 430, h: 932, dpr: 3, touch: true },
  'phone-land': { w: 844, h: 390, dpr: 3, touch: true },
  tablet: { w: 768, h: 1024, dpr: 2, touch: true },
  'tablet-land': { w: 1180, h: 820, dpr: 2, touch: true },
  laptop: { w: 1366, h: 768, dpr: 1 },
  desktop: { w: 1440, h: 900, dpr: 1 },
  fhd: { w: 1920, h: 1080, dpr: 1 },
  qhd: { w: 2560, h: 1440, dpr: 1 },
  ultrawide: { w: 3440, h: 1440, dpr: 1 },
  '4k': { w: 3840, h: 2160, dpr: 1 },
};
const PAGES = ['/', '/work/', '/about/', '/resume/', '/support/', '/status/', '/services/', '/contact/', '/3d/', '/privacy/', '/nope/', '/kanvaz/'];
const devices = (flag('devices') ? flag('devices').split(',') : Object.keys(DEVICES));
const pages = flag('pages') ? flag('pages').split(',') : PAGES;
const cpu = +flag('cpu') || 1, useCast = !!flag('cast');
mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
const csp = /Content-Security-Policy: (.*)/.exec(readFileSync(join(dist, '_headers'), 'utf8'))[1].trim();
const server = http.createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (path.startsWith('/api/')) { r.writeHead(200, { 'content-type': 'application/json' }); return r.end('{"ok":true}'); }
  let f = join(dist, path);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  let code = 200;
  if (!existsSync(f)) { f = join(dist, '404.html'); code = 404; }
  r.writeHead(code, { 'content-type': types[extname(f)] || 'application/octet-stream', 'content-security-policy': csp });
  r.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const profile = resolve(out, '.edge'); rmSync(profile, { recursive: true, force: true }); mkdirSync(profile, { recursive: true });
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--use-angle=d3d11', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
let port;
for (let i = 0; i < 100 && !port; i++) { await sleep(200); try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((ok) => (ws.onopen = ok));
let id = 0; const wait = new Map(); let errors = [], castTs = null;
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) { wait.get(d.id)?.(d); wait.delete(d.id); return; }
  if (d.method === 'Runtime.exceptionThrown') errors.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n').slice(0, 2).join(' | '));
  if (d.method === 'Page.screencastFrame') { ws.send(JSON.stringify({ id: ++id, method: 'Page.screencastFrameAck', params: { sessionId: d.params.sessionId } })); castTs?.push(d.params.metadata.timestamp * 1000); }
};
const send = (method, params = {}) => new Promise((ok) => { const i = ++id; wait.set(i, ok); ws.send(JSON.stringify({ id: i, method, params })); });
const run = async (expr) => { const r = (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result; return r?.exceptionDetails ? 'ERR ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text).split('\n')[0] : r?.result?.value; };
await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setCPUThrottlingRate', { rate: cpu });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.__z = (t) => new Promise((r) => setTimeout(r, t));
  window.__begin = () => { const s = { gaps: [], longs: [], on: true, last: performance.now() }; window.__s = s;
    try { s.po = new PerformanceObserver((l) => l.getEntries().forEach((e) => s.longs.push(e.duration))); s.po.observe({ entryTypes: ['longtask'] }); } catch (e) {}
    (function f(t) { if (!s.on) return; s.gaps.push(t - s.last); s.last = t; requestAnimationFrame(f); })(s.last); };
  window.__end = () => { const s = window.__s; s.on = false; try { s.po.disconnect(); } catch (e) {}
    const g = s.gaps.slice(2).sort((a, b) => a - b), n = g.length || 1, at = (p) => g[Math.min(n - 1, Math.floor(n * p))] || 0, total = g.reduce((a, b) => a + b, 0) || 1;
    return { fps: Math.round(g.length / (total / 1000)), p95: +at(.95).toFixed(1), p99: +at(.99).toFixed(1), worst: Math.round(g[n - 1] || 0), over33: g.filter((x) => x > 33.4).length, over50: g.filter((x) => x > 50).length, long: s.longs.length, longMs: Math.round(s.longs.reduce((a, b) => a + b, 0)) }; };
  window.__wheel = (dy, dx = 0) => (document.querySelector('#stage') || document.body).dispatchEvent(new WheelEvent('wheel', { deltaY: dy, deltaX: dx, bubbles: true, cancelable: true }));
` });

const gesture = (d, x, y, dist, speed) => send('Input.synthesizeScrollGesture', { x, y, yDistance: -dist, speed, gestureSourceType: d.touch ? 'touch' : 'mouse', preventFling: false });
const tail = (ts) => { if (!ts || ts.length < 4) return null; const g = []; for (let i = 1; i < ts.length; i++) g.push(ts[i] - ts[i - 1]); g.sort((a, b) => a - b); return { n: g.length, p99: +g[Math.floor(g.length * .99)].toFixed(1), worst: Math.round(g.at(-1)), over50: g.filter((x) => x > 50).length }; };
const results = [], log = join(out, 'matrix.jsonl'); rmSync(log, { force: true });
const record = (r) => { results.push(r); appendFileSync(log, JSON.stringify(r) + '\n'); const flagit = r.over50 > 0 || r.worst > 70 || r.overflow ? '  <== CHECK' : ''; console.log(`${r.device.padEnd(11)} ${r.page.padEnd(11)} ${r.scn.padEnd(8)} cpu${r.cpu} fps ${String(r.fps).padStart(3)} p99 ${String(r.p99).padStart(5)} worst ${String(r.worst).padStart(4)} >33 ${String(r.over33).padStart(2)} >50 ${String(r.over50).padStart(2)} long ${r.long}/${r.longMs}${r.cast ? ` | shown worst ${r.cast.worst} >50 ${r.cast.over50}` : ''}${r.overflow ? ' | OVERFLOW ' + r.overflow : ''}${flagit}`); };

// the intro flag is set by one visit to the main page, so the other pages are measured as a returning visitor
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: base + '/about/' }); await sleep(400); await run('localStorage.clear(); sessionStorage.clear()');
await send('Page.navigate', { url: base + '/' }); await sleep(5600);

for (const dn of devices) {
  const d = DEVICES[dn], mobile = !!d.touch && d.w < 900;
  await send('Emulation.setDeviceMetricsOverride', { width: d.w, height: d.h, deviceScaleFactor: d.dpr, mobile });
  await send('Emulation.setTouchEmulationEnabled', { enabled: !!d.touch, maxTouchPoints: d.touch ? 5 : 0 });
  for (const pg of pages) {
    errors = [];
    await send('Page.navigate', { url: base + pg }); await sleep(pg === '/' ? 2200 : 1300);
    const overflow = await run('(()=>{const W=innerWidth; const bad=[...document.querySelectorAll("body *")].filter((e)=>{const r=e.getBoundingClientRect(); if(!(r.width>0)) return false; if(r.right<=W+1) return false; let p=e.parentElement; while(p){const c=getComputedStyle(p); if(/(auto|scroll|hidden|clip)/.test(c.overflowX)) return false; p=p.parentElement} return true}); return document.documentElement.scrollWidth>W+1 ? "page "+document.documentElement.scrollWidth+">"+W : bad.length ? bad.length+" wide: "+bad.slice(0,3).map((e)=>e.tagName+"."+(e.className||"").toString().slice(0,18)).join(",") : ""})()');
    try { const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 55 }); writeFileSync(join(out, `${dn}${pg.replace(/\//g, '_') || '_'}.jpg`), Buffer.from(shot.result.data, 'base64')); } catch {}
    const castOn = useCast && ['desktop', 'phone', 'tablet'].includes(dn);
    if (castOn) { castTs = []; await send('Page.startScreencast', { format: 'jpeg', quality: 20, maxWidth: 240, maxHeight: 240, everyNthFrame: 1 }); }
    await run('__begin()');
    const x = d.w / 2, y = d.h * .6;
    // scroll the whole page the way a person does: a finger fling on touch devices, the mouse wheel on the others
    if (pg === '/work/' && !d.touch) { for (let i = 0; i < 4; i++) { await run('__wheel(100)'); await sleep(700); } await gesture(d, x, y, 900, 700); await sleep(500); }
    else { await gesture(d, x, y, Math.min(5200, d.h * 5), d.touch ? 1500 : 2200); await sleep(400); await gesture(d, x, y, 1400, d.touch ? 1800 : 2600); await sleep(500); }
    const r = await run('__end()');
    if (castOn) { await send('Page.stopScreencast'); r.cast = tail(castTs); castTs = null; }
    record({ device: dn, page: pg, scn: 'scroll', cpu, overflow, errs: errors.length, ...r });
  }
  // what only a few pages do on their own: the intro, the click wave, the phone menu, the 404 game
  if (d.w >= 900 && pages.includes('/')) {
    await send('Page.navigate', { url: base + '/' }); await sleep(1800); await run('__begin()');
    await run("document.body.dispatchEvent(new PointerEvent('pointerdown',{clientX:innerWidth*.6,clientY:innerHeight*.5,bubbles:true}))"); await sleep(5600);
    record({ device: dn, page: '/', scn: 'wave', cpu, ...(await run('__end()')) });
  }
  if (mobile && pages.includes('/about/')) {
    await send('Page.navigate', { url: base + '/about/' }); await sleep(1300); await run('__begin()');
    for (let i = 0; i < 3; i++) { await run("document.querySelector('#menu').click()"); await sleep(900); await run("document.querySelector('#menu').click()"); await sleep(700); }
    record({ device: dn, page: '/about/', scn: 'menu', cpu, ...(await run('__end()')) });
  }
}
const bad = results.filter((r) => r.over50 > 0 || r.worst > 70 || r.overflow);
console.log(`\n${results.length} runs, ${bad.length} to check, page errors in ${results.filter((r) => r.errs).length}`);
writeFileSync(join(out, 'summary.json'), JSON.stringify({ runs: results.length, bad }, null, 1));
ws.close(); edge.kill(); server.close(); process.exit(0);
