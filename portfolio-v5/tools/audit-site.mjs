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

const only = process.argv
  .find((a) => a.startsWith('--pages='))
  ?.slice(8)
  .split(','); // --pages=/work/,/beamdrop/
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const pages = walk(dist)
  .filter((f) => f.endsWith('.html'))
  .map(
    (f) =>
      '/' +
      relative(dist, f)
        .replace(/\\/g, '/')
        .replace(/index\.html$/, ''),
  )
  .filter((p) => !/BingSite|google/i.test(p))
  .filter((p) => !only || only.includes(p))
  .sort();

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
};
const headers = existsSync(join(dist, '_headers')) ? readFileSync(join(dist, '_headers'), 'utf8') : '';
const csp = /Content-Security-Policy: (.*)/.exec(headers)?.[1].trim();
const server = http.createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (path.startsWith('/api/'))
    return r
      .writeHead(200, { 'content-type': 'application/json' })
      .end('{"ok":true,"answer":"Test answer","followups":[]}');
  let file = join(dist, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return r.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  r.writeHead(200, {
    'content-type': types[extname(file)] || 'application/octet-stream',
    ...(csp ? { 'content-security-policy': csp } : {}),
  });
  r.end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

// always a full path under the system's temp folder: a relative one once put an error window on the owner's screen
const profile = mkdtempSync(join(tmpdir(), 'site-audit-'));
const edge = spawn(
  browser,
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--hide-scrollbars',
    '--use-angle=d3d11',
    '--ignore-gpu-blocklist',
    'about:blank',
  ],
  { stdio: 'ignore' },
);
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
  if (d.method === 'Runtime.exceptionThrown')
    errors.push((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n')[0]);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error')
    errors.push(
      d.params.args
        .map((a) => a.value || a.description)
        .join(' ')
        .slice(0, 160),
    );
  // a script or style the security policy blocks is reported here, not as an exception; it has to fail the audit too
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text.slice(0, 160));
};
const send = (method, params = {}) =>
  new Promise((ok) => (waiting.set(++id, ok), ws.send(JSON.stringify({ id, method, params }))));
const run = async (expression) =>
  (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
// every policy violation is named in the console, so it is caught above whatever kind of report Chrome gives
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `document.addEventListener('securitypolicyviolation', (e) => console.error('CSP blocked', e.violatedDirective, e.blockedURI || 'inline', (e.sample || '').slice(0, 40)))`,
});

const found = new Map(); // problem -> where
const report = (problem, where) => (found.get(problem) ?? found.set(problem, new Set()).get(problem)).add(where);
const size = async (width, height, mobile = false) => {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
};
/* While a page loads it must never be wider than the screen, even for a moment: a recorder that starts at the first painted frame
   (not before: until then the page is not on screen) samples the width every 40 ms for two seconds and keeps the widest moment and what caused it. */
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `(()=>{window.__wide={w:0,who:''};let t0=performance.now();const tick=()=>{const d=document.documentElement;if(d&&document.body){const over=d.scrollWidth-d.clientWidth; if(over>window.__wide.w){let who='';document.querySelectorAll('body *').forEach(e=>{if(who)return;const r=e.getBoundingClientRect();if(r.width>0&&r.right>d.clientWidth+over/2&&!e.closest('.win,.sheet'))who=e.tagName+'.'+(typeof e.className==='string'?e.className:'').slice(0,24)});window.__wide={w:over,who,at:Math.round(performance.now()-t0)}}}if(performance.now()-t0<2200)setTimeout(tick,40)};requestAnimationFrame(()=>{t0=performance.now();tick()})})()`,
});
const open = async (url, wait = url === '/' ? 4000 : Number(process.env.AUDIT_WAIT) || 900) => {
  errors = [];
  await send('Page.navigate', { url: base + url });
  await sleep(wait);
};
const press = async (key, code, keyCode) => {
  for (const type of ['keyDown', 'keyUp'])
    await send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: keyCode });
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
  // rule 18, alignment: nothing the visitor reads or presses leaves the screen, and no picture is stretched
  const vw=document.documentElement.clientWidth;
  document.querySelectorAll('a,button,input,textarea,select,label,h1,h2,h3,p,li,dt,dd').forEach(e=>{ if(!seen(e)||e.closest('[aria-hidden="true"],svg,canvas,[inert]')) return;
    for(let n=e.parentElement;n&&n!==document.body;n=n.parentElement){ if(/(auto|scroll|hidden|clip)/.test(getComputedStyle(n).overflowX)&&n.scrollWidth>n.clientWidth+1) return; } // a scroller or a deliberate crop
    const r=e.getBoundingClientRect(); if(r.right>vw+1||r.left<-1) out.add('past the screen edge: '+name(e)+' ('+Math.round(r.left)+' to '+Math.round(r.right)+' of '+vw+')');
  });
  document.querySelectorAll('img,video').forEach(e=>{ if(!seen(e)) return; const c=getComputedStyle(e), nw=e.naturalWidth||e.videoWidth, nh=e.naturalHeight||e.videoHeight; if(!nw||!nh) return;
    const r=e.getBoundingClientRect(); if(c.objectFit==='fill'||c.objectFit==='') { if(Math.abs((r.width/r.height)/(nw/nh)-1)>0.03) out.add('stretched '+e.tagName.toLowerCase()+' '+(e.getAttribute('src')||'').slice(-30)); } });
  return [...out]})()`;

async function looks() {
  const sizes = [
    [320, 640, true],
    [390, 844, true],
    [844, 390, true],
    [768, 1024, true],
    [1024, 768],
    [1366, 768],
    [1920, 1080],
    [2560, 1440],
  ];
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
        if (!state) {
          const wide = await run('window.__wide');
          if (wide && wide.w > 1)
            report(
              `page is ${wide.w}px wider than the screen while loading (${wide.who} at ${wide.at} ms)`,
              `${w}x${h} ${url}`,
            );
        }
        if (state === 'menu') {
          const ok = await run(
            `(()=>{const s=document.querySelector('.sheet#sheet'); return !!s && !s.hidden && s.querySelectorAll('.elsewhere a').length>=5})()`,
          );
          if (ok === false) report('the phone menu does not open with its links', `${w}x${h} ${url}`);
        }
        if (state) {
          await press('Escape', 'Escape', 27);
          await sleep(250);
        }
      }
      for (const e of errors)
        if (!/404|Failed to load resource/.test(e)) report('script error: ' + e.slice(0, 100), `${w}x${h} ${url}`);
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

/* Rule 19: what the visitor points at must stay readable and must give itself back. The pointer is moved onto each visible
   link and button, the colours are read once the fill has finished, and text that disappears into its own fill is reported. */
const HOVERABLE = `(()=>{${SEEN}
  const list=[...document.querySelectorAll('a[href],button,[role="switch"]')].filter(e=>seen(e)&&!e.closest('[inert],[aria-hidden="true"]')&&!e.disabled);
  const r=[]; for(const e of list){const b=e.getBoundingClientRect(); if(b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth) r.push([Math.round(b.left+b.width/2),Math.round(b.top+b.height/2),name(e)])}
  return r.slice(0,24)})()`;
const HOVERED = `(()=>{
  const rgb=s=>{const m=(s||'').match(/rgba?\\(([^)]+)\\)/); if(!m) return null; const p=m[1].split(',').map(parseFloat); return [p[0],p[1],p[2],p[3]===undefined?1:p[3]]};
  const lum=([r,g,b])=>[r,g,b].map(v=>{v/=255; return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[0.2126,0.7152,0.0722][i],0);
  const e=document.querySelector(':hover:not(html):not(body):not(main)'); const all=[...document.querySelectorAll(':hover')].reverse().find(x=>/^(A|BUTTON)$/.test(x.tagName)||x.getAttribute('role')==='switch'); if(!all) return null;
  const c=getComputedStyle(all); let bg=null;
  if(c.backgroundImage.startsWith('linear-gradient')&&parseFloat(c.backgroundSize)>=99){ bg=rgb(c.backgroundImage.match(/rgba?\\([^)]+\\)/)[0]); }
  for(let n=all;n&&!bg;n=n.parentElement){const b=rgb(getComputedStyle(n).backgroundColor); if(b&&b[3]>0.9) bg=b}
  const fg=rgb(c.color); if(!fg||!bg) return null; const [a,b2]=[lum(fg),lum(bg)].sort((x,y)=>y-x);
  return {ratio:(a+0.05)/(b2+0.05), text:(all.textContent||all.getAttribute('aria-label')||'').trim().slice(0,24)}})()`;
async function hover() {
  await size(1366, 768);
  for (const url of pages) {
    await open(url);
    if (url === '/') {
      await run(`scrollTo(0,((600+160+280)/2320)*(document.documentElement.scrollHeight-innerHeight));1`);
      await sleep(3200);
    }
    for (const theme of ['light', 'dark']) {
      await run(`document.documentElement.dataset.theme='${theme}';1`);
      await sleep(300);
      const spots = (await run(HOVERABLE)) || [];
      for (const [x, y, label] of spots) {
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
        await sleep(480);
        const r = await run(HOVERED);
        if (r && r.ratio < 3)
          report(`text vanishes on hover (${r.ratio.toFixed(1)}:1) "${r.text || label}"`, `${theme} ${url}`);
      }
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
    }
  }
  console.log('  hover done');
}

/* The page shutter is measured as it runs: frame times while it closes and while it opens. A normal device must hold 60 frames a
   second (95 percent of frames under 20 ms, none over 34 ms). With the processor slowed four times it must still hold 30
   (95 percent under 40 ms). */
async function shutter() {
  await size(1366, 768);
  for (const slow of [1, 4]) {
    await send('Emulation.setCPUThrottlingRate', { rate: slow });
    for (const url of ['/work/', '/about/', '/services/', '/kanvaz/']) {
      await open(url, 2500);
      const r =
        await run(`(async()=>{const w=document.createElement('div');w.className='mg-shutter';w.dataset.lite=String(${slow}>1&&navigator.hardwareConcurrency<=4);
        w.style.setProperty('--n','6');for(let i=0;i<7;i++)w.append(Object.assign(document.createElement('i'),{style:'--i:'+i}));document.body.append(w);
        const d=[];let last=performance.now(),go=true;const f=n=>{d.push(n-last);last=n;if(go)requestAnimationFrame(f)};requestAnimationFrame(f);
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));w.dataset.state='covered';await new Promise(r=>setTimeout(r,1100));
        w.dataset.state='open';await new Promise(r=>setTimeout(r,1500));go=false;w.remove();
        const s=d.slice(3).sort((a,b)=>a-b);return {p95:s[Math.floor(s.length*.95)],max:s[s.length-1],n:s.length}})()`);
      const limitP95 = slow > 1 ? 40 : 20,
        limitMax = slow > 1 ? 80 : 34;
      if (r && (r.p95 > limitP95 || r.max > limitMax))
        report(
          `page shutter drops frames (p95 ${r.p95.toFixed(1)} ms, worst ${r.max.toFixed(1)} ms${slow > 1 ? ', processor slowed 4 times' : ''})`,
          url,
        );
    }
  }
  await send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log('  shutter done');
}

const sections = { looks, contrast, keyboard, motion, hover, shutter };
const asked = process.argv.slice(2).filter((a) => sections[a]);
for (const name of asked.length ? asked : ['looks', 'contrast', 'keyboard', 'motion', 'hover', 'shutter'])
  await sections[name]();

for (const [problem, where] of found)
  console.log(problem.slice(0, 90).padEnd(92), where.size, [...where].slice(0, 3).join(' | '));
console.log(found.size ? `${found.size} kinds of problem` : 'nothing found', `across ${pages.length} pages`);
ws.close();
edge.kill();
server.close();
await sleep(600);
try {
  rmSync(profile, { recursive: true, force: true });
} catch {} // the browser can hold a file for a moment; it sits in the system temp folder
process.exit(found.size ? 1 : 0);
