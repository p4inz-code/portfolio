// The Work page must not lower its own picture density while it is running smoothly (rule 16: a check for the 2026-12-21
// fault, where idle wake-up gaps were counted as slow frames and the canvas was resized in the middle of a move).
// node tools/frame-tests/work-governor.mjs <dist> <empty.json> <out folder>
// Serves dist/ with the site's real headers, drives headless Edge over CDP, takes shots, reports errors and overflow.
import http from 'node:http';
import { readFileSync, existsSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, extname } from 'node:path';
const [dist, plan, out] = process.argv.slice(2);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf' };
const csp = existsSync(join(dist, '_headers')) ? /Content-Security-Policy: (.*)/.exec(readFileSync(join(dist, '_headers'), 'utf8'))[1].trim() : "default-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:";
const server = http.createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (path === '/api/chat') { r.writeHead(200, { 'content-type': 'application/json' }); return r.end(JSON.stringify({ ok: true, answer: 'Test answer\n- a point with https://github.com/p4inz-code/kanvaz\n- see /contact', followups: ['And its license?'], topic: 'kanvaz', id: 'kanvaz:overview' })); }
  if (path === '/api/contact') { r.writeHead(200, { 'content-type': 'application/json' }); return r.end('{"ok":true}'); }
  let f = join(dist, path);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  let code = 200;
  if (!existsSync(f)) { console.log('  MISSING', path); r.writeHead(404, { 'content-type': 'text/plain' }); return r.end('not found'); }
  r.writeHead(code, { 'content-type': types[extname(f)] || 'application/octet-stream', 'content-security-policy': csp });
  r.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const profile = join(process.cwd(), out, '.edge');
rmSync(profile, { recursive: true, force: true });
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--use-angle=d3d11', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
let port;
for (let i = 0; i < 100 && !port; i++) { await sleep(200); try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((ok) => (ws.onopen = ok));
let id = 0; const wait = new Map(); let errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) { wait.get(d.id)?.(d); wait.delete(d.id); return; }
  if (d.method === 'Runtime.exceptionThrown') errors.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n').slice(0, 3).join(' | '));
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) errors.push(d.params.type + ' ' + d.params.args.map((a) => a.value || a.description).join(' ').slice(0, 200));
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push('LOG ' + d.params.entry.text.slice(0, 200) + ' ' + (d.params.entry.url || ''));
};
const send = (method, params = {}) => new Promise((ok) => { const i = ++id; wait.set(i, ok); ws.send(JSON.stringify({ id: i, method, params })); });
const run = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');

await send('Emulation.setDeviceMetricsOverride', { width: 2525, height: 1380, deviceScaleFactor: 1.25, mobile: false });
await send('Page.navigate', { url: 'about:blank' }); await sleep(300);
await send('Page.navigate', { url: base + '/work/?debug' }); await sleep(5000);
await run(`(()=>{window.__cw=[];const cv=document.getElementById('lib-gl');let w=cv.width;setInterval(()=>{if(cv.width!==w){window.__cw.push(w+'->'+cv.width);w=cv.width;}},16);return 1})()`);
const notch = (dy = 100) => send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 1260, y: 690, deltaX: 0, deltaY: dy });
await notch(); await sleep(4000);
for (let i = 0; i < 4; i++) { await notch(); await sleep(2600); }
for (let i = 0; i < 12; i++) { await notch(); await sleep(260); } await sleep(4000);
const resizes = await run('window.__cw');
console.log('canvas resizes during smooth moves:', JSON.stringify(resizes));
const ok = resizes.length === 0;
console.log(ok ? 'PASS' : 'FAIL');
ws.close(); edge.kill(); server.close(); process.exit(ok ? 0 : 1);
