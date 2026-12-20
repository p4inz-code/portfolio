// The whole-site audit, in a real browser: `npm run build` then `npm run audit` (or `npm run audit -- looks contrast`).
// It serves dist/ with the site's own headers, drives headless Edge over the DevTools protocol and needs no packages.
// Sections: looks (nothing browser-drawn, no overflow, no repeated ids, no broken pictures, no errors, at six sizes with
// every window open), contrast (WCAG AA, both themes), keyboard (every Tab stop shows where you are), motion (with
// reduced motion asked for, nothing moves). Rule 16: a new kind of mistake gets a new check here or in the tests.
import http from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, extname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(join(dist, 'index.html'))) throw new Error('no dist/: run npm run build first');
const browser = [
  process.env.AUDIT_BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!browser) throw new Error('no browser found: set AUDIT_BROWSER to its full path');

const only = process.argv.find((a) => a.startsWith('--pages='))?.slice(8).split(','); // --pages=/work/,/beamdrop/
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const pages = walk(dist)
  .filter((f) => f.endsWith('.html'))
  .map((f) => '/' + relative(dist, f).replace(/\\/g, '/').replace(/index\.html$/, ''))
  .filter((p) => !/BingSite|google/i.test(p))
  .filter((p) => !only || only.includes(p))
  .sort();

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf' };
const headers = existsSync(join(dist, '_headers')) ? readFileSync(join(dist, '_headers'), 'utf8') : '';
const csp = /Content-Security-Policy: (.*)/.exec(headers)?.[1].trim();
const server = http.createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (path.startsWith('/api/')) return r.writeHead(200, { 'content-type': 'application/json' }).end('{"ok":true,"answer":"Test answer","followups":[]}');
  let file = join(dist, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return r.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  r.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', ...(csp ? { 'content-security-policy': csp } : {}) });
  r.end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

// always a full path under the system's temp folder: a relative one once put an error window on the owner's screen
const profile = mkdtempSync(join(tmpdir(), 'site-audit-'));
const edge = spawn(browser, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--use-angle=d3d11', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
let port;
for (let i = 0; i < 100 && !port; i++) {
  await sleep(200);
  try {
    port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0];
  } catch {}
}
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((ok) => (ws.onopen = ok));
let id = 0;
const waiting = new Map();
let errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) return void (waiting.get(d.id)?.(d), waiting.delete(d.id));
  if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n')[0]);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value || a.description).join(' ').slice(0, 160));
};
const send = (method, params = {}) => new Promise((ok) => (waiting.set(++id, ok), ws.send(JSON.stringify({ id, method, params }))));
const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Page.enable');
await send('Runtime.enable');

const found = new Map(); // problem -> where
const report = (problem, where) => (found.get(problem) ?? found.set(problem, new Set()).get(problem)).add(where);
const size = async (width, height, mobile = false) => {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
};
const open = async (url, wait = url === '/' ? 4000 : 900) => {
  errors = [];
  await send('Page.navigate', { url: base + url });
  await sleep(wait);
};
const press = async (key, code, keyCode) => {
  for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: keyCode });
};

const SEEN = `const seen=e=>{const r=e.getBoundingClientRect(); if(!e.getClientRects().length||r.width<2||r.height<2) return false;
  if(r.right<=0||r.left>=document.documentElement.scrollWidth) return false; // parked off the page, like the spam trap on Contact
  for(let n=e;n;n=n.parentElement){const c=getComputedStyle(n); if(c.visibility==='hidden'||c.display==='none'||+c.opacity===0) return false;} return true};
  const name=e=>(e.getAttribute('aria-label')||e.textContent||e.className||e.tagName).toString().trim().replace(/\\s+/g,' ').slice(0,30);`;

const LOOKS = `(()=>{${SEEN} const out=new Set();
  const ids={}; document.querySelectorAll('[id]').forEach(e=>{if(!e.closest('svg'))ids[e.id]=(ids[e.id]||0)+1});
  Object.keys(ids).filter(k=>ids[k]>1).forEach(k=>out.add('repeated id '+k));
  document.querySelectorAll('body *').forEach(e=>{ if(!seen(e)) return; const c=getComputedStyle(e), t=e.tagName;
    if((t==='BUTTON'||t==='INPUT')&&(c.borderTopStyle==='outset'||c.borderTopStyle==='inset'||/^rgb\\((239|240), (239|240), (239|240)\\)$/.test(c.backgroundColor))) out.add('unstyled '+t+' '+name(e));
    if((t==='SELECT'||(t==='INPUT'&&/checkbox|radio|range|date|color|file|number/.test(e.type)))&&c.appearance!=='none') out.add('native field '+name(e));
    if(t==='TEXTAREA'&&c.resize!=='none') out.add('native resize corner '+name(e));
    if(t==='SUMMARY'&&c.listStyleType!=='none') out.add('native marker '+name(e));
    if((t==='VIDEO'||t==='AUDIO')&&e.controls) out.add('native player '+name(e));
    if(e.hasAttribute('title')&&t!=='IFRAME'&&!e.closest('svg')) out.add('browser hint on '+t+' '+e.getAttribute('title').slice(0,28));
    if(t==='A'&&c.color==='rgb(0, 0, 238)') out.add('unstyled link '+name(e));
  });
  document.querySelectorAll('img').forEach(i=>{ if(i.complete&&i.getAttribute('src')&&!i.naturalWidth) out.add('broken picture '+i.getAttribute('src')) });
  if(document.documentElement.scrollWidth-innerWidth>1) out.add('page scrolls sideways');
  return [...out]})()`;

async function looks() {
  const sizes = [[320, 640, true], [390, 844, true], [844, 390, true], [768, 1024, true], [1024, 768], [1366, 768], [1920, 1080], [2560, 1440]];
  for (const [w, h, mobile] of sizes) {
    await size(w, h, mobile);
    for (const url of pages) {
      await open(url);
      const states = ['', 'chat', 'search', 'contact', 'count', 'menu'];
      for (const state of states) {
        if (state) {
          const opened = await run(`(async()=>{const shown=b=>b&&b.getClientRects().length;
            const b='${state}'==='menu'?document.getElementById('menu'):[...document.querySelectorAll('[data-open="${state}"]')].find(shown);
            if(!shown(b)) return false; b.click(); await new Promise(r=>setTimeout(r,600)); return true})()`);
          if (!opened) continue;
        }
        for (const problem of (await run(LOOKS)) || []) report(problem, `${w}x${h} ${url} ${state}`);
        if (state === 'menu') {
          const ok = await run(`(()=>{const s=document.querySelector('.sheet#sheet'); return !!s && !s.hidden && s.querySelectorAll('.elsewhere a').length>=5})()`);
          if (ok === false) report('the phone menu does not open with its links', `${w}x${h} ${url}`);
        }
        if (state) {
          await press('Escape', 'Escape', 27);
          await sleep(250);
        }
      }
      for (const e of errors) if (!/404|Failed to load resource/.test(e)) report('script error: ' + e.slice(0, 100), `${w}x${h} ${url}`);
    }
    console.log(`  looks ${w}x${h} done`);
  }
}

const CONTRAST = `(()=>{${SEEN}
  const rgba=s=>{const m=s.match(/[\\d.]+/g); if(!m) return null; const k=s.startsWith('color(')?255:1; return [m[0]*k,m[1]*k,m[2]*k,m[3]===undefined?1:+m[3]]};
  const lum=([r,g,b])=>[r,g,b].map(v=>{v/=255; return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[0.2126,0.7152,0.0722][i],0);
  const out=new Set();
  document.querySelectorAll('body *').forEach(e=>{
    if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1)||!seen(e)||e.closest('[aria-hidden="true"],svg,canvas')) return;
    let bg=null, pictured=false;
    for(let n=e;n&&!bg;n=n.parentElement){const c=getComputedStyle(n); if(c.backgroundImage!=='none') pictured=true; const b=rgba(c.backgroundColor); if(b&&b[3]>0.9) bg=b;}
    if(pictured) return; bg ||= rgba(getComputedStyle(document.body).backgroundColor);
    const c=getComputedStyle(e), fg=rgba(c.color); if(!fg||fg[3]<0.1) return;
    const mix=fg.slice(0,3).map((v,i)=>v*fg[3]+bg[i]*(1-fg[3]));
    const [a,b]=[lum(mix),lum(bg)].sort((x,y)=>y-x), ratio=(a+0.05)/(b+0.05);
    const large=parseFloat(c.fontSize)>=24||(parseFloat(c.fontSize)>=18.66&&+c.fontWeight>=700);
    if(ratio<(large?3:4.5)) out.add(ratio.toFixed(2)+' '+(e.className||e.tagName).toString().slice(0,24)+' "'+name(e)+'"');
  });
  return [...out]})()`;

async function contrast() {
  await size(1366, 768);
  for (const theme of ['light', 'dark']) {
    for (const url of pages) {
      await open(url);
      await run(`document.documentElement.dataset.theme='${theme}';1`);
      await sleep(350);
      for (const problem of (await run(CONTRAST)) || []) report('low contrast ' + problem, `${theme} ${url}`);
    }
    console.log(`  contrast ${theme} done`);
  }
}

async function keyboard() {
  await size(1366, 768);
  for (const url of pages) {
    await open(url);
    const stops = new Set();
    for (let i = 0; i < 45; i++) {
      await press('Tab', 'Tab', 9);
      await sleep(60);
      const r = await run(`(()=>{${SEEN} const e=document.activeElement; if(!e||e===document.body) return null;
        const look=()=>{const c=getComputedStyle(e); return [c.outlineStyle,c.outlineWidth,c.boxShadow,c.backgroundColor,c.color,c.borderTopColor,c.textDecorationLine,c.opacity].join()};
        const on=look(), c=getComputedStyle(e); const ring=c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0;
        e.blur(); const off=look(); e.focus({preventScroll:true});
        return {key:e.tagName+' '+name(e), shown:seen(e), marked:ring||on!==off}})()`);
      if (!r || stops.has(r.key)) continue;
      stops.add(r.key);
      if (!r.shown) report('Tab stops on something unseen: ' + r.key, url);
      else if (!r.marked) report('no focus mark on ' + r.key, url);
    }
  }
  console.log('  keyboard done');
}

async function motion() {
  await size(1366, 768);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await run('localStorage.clear();1');
  for (const url of pages) {
    await open(url, 1800);
    const shot = async () => (await send('Page.captureScreenshot', { format: 'png' })).result.data;
    const first = await shot();
    await sleep(900);
    if (first !== (await shot())) report('something still moves with reduced motion', url);
  }
  await send('Emulation.setEmulatedMedia', { features: [] });
  console.log('  motion done');
}

const sections = { looks, contrast, keyboard, motion };
const asked = process.argv.slice(2).filter((a) => sections[a]);
for (const name of asked.length ? asked : Object.keys(sections)) await sections[name]();

for (const [problem, where] of found) console.log(problem.slice(0, 90).padEnd(92), where.size, [...where].slice(0, 3).join(' | '));
console.log(found.size ? `${found.size} kinds of problem` : 'nothing found', `across ${pages.length} pages`);
ws.close();
edge.kill();
server.close();
await sleep(600);
try {
  rmSync(profile, { recursive: true, force: true });
} catch {} // the browser can hold a file for a moment; it sits in the system temp folder
process.exit(found.size ? 1 : 0);
