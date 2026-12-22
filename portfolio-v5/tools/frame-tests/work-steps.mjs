// Serves dist/ with the site's real headers, drives headless Edge over CDP, takes shots, reports errors and overflow.
import http from 'node:http';
import { readFileSync, existsSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, extname } from 'node:path';
const [dist, plan, out] = process.argv.slice(2);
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
const csp = existsSync(join(dist, '_headers'))
  ? /Content-Security-Policy: (.*)/.exec(readFileSync(join(dist, '_headers'), 'utf8'))[1].trim()
  : "default-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:";
const server = http.createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (path === '/api/chat') {
    r.writeHead(200, { 'content-type': 'application/json' });
    return r.end(
      JSON.stringify({
        ok: true,
        answer: 'Test answer\n- a point with https://github.com/p4inz-code/kanvaz\n- see /contact',
        followups: ['And its license?'],
        topic: 'kanvaz',
        id: 'kanvaz:overview',
      }),
    );
  }
  if (path === '/api/contact') {
    r.writeHead(200, { 'content-type': 'application/json' });
    return r.end('{"ok":true}');
  }
  let f = join(dist, path);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  let code = 200;
  if (!existsSync(f)) {
    console.log('  MISSING', path);
    r.writeHead(404, { 'content-type': 'text/plain' });
    return r.end('not found');
  }
  r.writeHead(code, {
    'content-type': types[extname(f)] || 'application/octet-stream',
    'content-security-policy': csp,
  });
  r.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const profile = join(process.cwd(), out, '.edge');
rmSync(profile, { recursive: true, force: true });
const edge = spawn(
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--hide-scrollbars',
    '--use-angle=d3d11',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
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
const wait = new Map();
let errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) {
    wait.get(d.id)?.(d);
    wait.delete(d.id);
    return;
  }
  if (d.method === 'Runtime.exceptionThrown')
    errors.push(
      'EXC ' +
        (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text)
          .split('\n')
          .slice(0, 3)
          .join(' | '),
    );
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type))
    errors.push(
      d.params.type +
        ' ' +
        d.params.args
          .map((a) => a.value || a.description)
          .join(' ')
          .slice(0, 200),
    );
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error')
    errors.push('LOG ' + d.params.entry.text.slice(0, 200) + ' ' + (d.params.entry.url || ''));
};
const send = (method, params = {}) =>
  new Promise((ok) => {
    const i = ++id;
    wait.set(i, ok);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const run = async (expr) =>
  (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');

await send('Emulation.setDeviceMetricsOverride', { width: 1493, height: 1312, deviceScaleFactor: 1.5, mobile: false });
await send('Page.navigate', { url: 'about:blank' });
await sleep(300);
await send('Page.navigate', { url: base + '/work/?debug' });
await sleep(5000);
const notch = (dy = 100) =>
  send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 800, y: 600, deltaX: 0, deltaY: dy });
// scenarios: a single step, a flick of three, a slow spin, a reversal
await notch();
await sleep(3500); // cloud to the first screen
await run('window.__mark=[];1');
await sleep(200);
const mark = (name) => run(`__mark.push(['${name}', performance.now()]);1`);
await mark('single');
await notch();
await sleep(3500);
await mark('flick3');
for (let i = 0; i < 3; i++) {
  notch();
  await sleep(70);
}
await sleep(5000);
await mark('spin');
for (let i = 0; i < 14; i++) {
  notch();
  await sleep(260);
}
await sleep(4000);
await mark('reverse');
notch();
await sleep(500);
notch(-100);
await sleep(4000);
// a trackpad swipe: small pushes every 16 ms that swell and die away over about 1.3 s, like a finger and its inertia
await mark('trackpad');
for (let i = 0; i < 80; i++) {
  const dy = Math.round(60 * Math.sin((Math.PI * Math.min(i, 30)) / 30) * Math.exp(-Math.max(0, i - 30) / 18)) + 3;
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 800, y: 600, deltaX: 0, deltaY: dy });
  await sleep(16);
}
await sleep(4000);
await mark('end');
const res = await run(`(()=>{const tr=__trace.slice(), mk=__mark; const out={};
  for(let m=0;m<mk.length-1;m++){ const [name,t0]=mk[m], t1=mk[m+1][1]; const f=tr.filter(x=>x[0]>=t0-30&&x[0]<=t1);
    let maxV=0, maxA=0, maxJ=0, over=0, prevV=null, prevA=null, startV=null, steps=0; const start=f[0]?f[0][1]:0, end=f[f.length-1]?f[f.length-1][1]:0;
    const lo=Math.min(start,end), hi=Math.max(start,end), dir=Math.sign(end-start)||1;
    const vs=[]; for(let i=1;i<f.length;i++){ const dt=(f[i][0]-f[i-1][0])/1000; if(dt<=0||dt>0.1) continue; const v=(f[i][1]-f[i-1][1])/dt; vs.push([f[i][0],v,dt]); }
    const as=[]; for(let i=1;i<vs.length;i++){ const dt=(vs[i][0]-vs[i-1][0])/1000; if(dt<=0) continue; as.push([vs[i][0],(vs[i][1]-vs[i-1][1])/dt]); }
    const js=[]; for(let i=1;i<as.length;i++){ const dt=(as[i][0]-as[i-1][0])/1000; if(dt<=0) continue; js.push(Math.abs(as[i][1]-as[i-1][1])/dt); }
    maxV=Math.max(0,...vs.map(x=>Math.abs(x[1]))); maxA=Math.max(0,...as.map(x=>Math.abs(x[1]))); 
    // smoothed jerk: the 98th percentile, so one frame of timing noise does not decide it
    js.sort((a,b)=>a-b); const j98=js.length?js[Math.floor(js.length*0.98)]:0;
    const past = dir>0 ? Math.max(0,...f.map(x=>x[1]-end)) : Math.max(0,...f.map(x=>end-x[1]));
    // first moving frame: how fast does it leave
    const first=vs.find(x=>Math.abs(x[1])>0.002); 
    out[name]={from:+start.toFixed(2),to:+end.toFixed(2),peakV:+maxV.toFixed(2),firstV:first?+Math.abs(first[1]).toFixed(3):0,overshoot:+past.toFixed(4),maxAccel:+maxA.toFixed(1),jerk98:+j98.toFixed(0),frames:f.length};
  } return out})()`);
for (const [k, v] of Object.entries(res)) console.log(k.padEnd(8), JSON.stringify(v));
ws.close();
edge.kill();
server.close();
process.exit(0);
