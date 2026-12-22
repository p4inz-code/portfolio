// Measures how hard a page works the machine: main thread busy %, scripts %, frames drawn and GL draw calls per second,
// idle and while scrolling. Usage: node load.mjs <baseUrl> <profileDir> [pages,comma]
import { spawn, execSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
const [base, profileArg, pagesArg] = process.argv.slice(2);
const pages = (pagesArg || '/,/work/,/3d/,/about/').split(',');
const profile = join(process.cwd(), profileArg);
rmSync(profile, { recursive: true, force: true });
const edge = spawn(
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--window-size=1493,1312',
    '--disable-background-timer-throttling',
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
try {
  execSync(
    `powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'msedge.exe' -and $_.CommandLine -match '${profileArg}' } | ForEach-Object { (Get-Process -Id $_.ProcessId).PriorityClass = 'BelowNormal' }"`,
  );
} catch {}
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((ok) => (ws.onopen = ok));
let id = 0;
const wait = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) {
    wait.get(d.id)?.(d);
    wait.delete(d.id);
  }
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
await send('Performance.enable');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1493, height: 1312, deviceScaleFactor: 1.5, mobile: false });
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `(() => { window.__c = { raf: 0, draws: 0, clears: 0 }; const oc = CanvasRenderingContext2D.prototype.clearRect; CanvasRenderingContext2D.prototype.clearRect = function (...a) { window.__c.clears++; return oc.apply(this, a); };
  const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => r((t) => { window.__c.raf++; f(t); });
  for (const K of [WebGLRenderingContext, window.WebGL2RenderingContext].filter(Boolean)) for (const n of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const o = K.prototype[n]; if (o) K.prototype[n] = function (...a) { window.__c.draws++; return o.apply(this, a); }; } })();`,
});
const metrics = async () =>
  Object.fromEntries((await send('Performance.getMetrics')).result.metrics.map((m) => [m.name, m.value]));
const wheel = (dy) => send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 800, y: 600, deltaX: 0, deltaY: dy });
function gpuPct(seconds, profileArg) {
  // sums the 3D engine use of every Edge process that belongs to this run's profile, averaged over the window
  const ps = `$pids = (Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'msedge.exe' -and $_.CommandLine -match '${profileArg}' }).ProcessId; $s = Get-Counter '\\GPU Engine(*)\\Utilization Percentage' -SampleInterval 1 -MaxSamples ${seconds}; $tot = 0; foreach ($x in $s) { foreach ($c in $x.CounterSamples) { if ($c.InstanceName -match 'pid_(\\d+)_' -and $pids -contains [int]$Matches[1] -and $c.InstanceName -match 'engtype_3D') { $tot += $c.CookedValue } } }; [math]::Round($tot / ${seconds}, 1)`;
  return new Promise((ok) => {
    const p = spawn('powershell', ['-NoProfile', '-Command', ps], { stdio: ['ignore', 'pipe', 'ignore'] });
    let o = '';
    p.stdout.on('data', (d) => (o += d));
    p.on('close', () => ok(o.trim()));
  });
}
async function sample(label, seconds, act) {
  const gpuP = gpuPct(seconds, profileArg);
  const m0 = await metrics(),
    c0 = await run('({...__c})'),
    t0 = Date.now();
  if (act) await act(seconds);
  else await sleep(seconds * 1000);
  const m1 = await metrics(),
    c1 = await run('({...__c})'),
    dt = (Date.now() - t0) / 1000;
  const cpu = ((m1.TaskDuration - m0.TaskDuration) / (m1.Timestamp - m0.Timestamp)) * 100,
    js = ((m1.ScriptDuration - m0.ScriptDuration) / (m1.Timestamp - m0.Timestamp)) * 100;
  const gpu = await gpuP;
  return `${label.padEnd(8)} GPU ${String(gpu).padStart(5)}%  main thread ${cpu.toFixed(1).padStart(5)}%  scripts ${js.toFixed(1).padStart(5)}%  frames/s ${((c1.raf - c0.raf) / dt).toFixed(0).padStart(3)}  GL draws/s ${((c1.draws - c0.draws) / dt).toFixed(0).padStart(5)}  2D clears/s ${((c1.clears - c0.clears) / dt).toFixed(0).padStart(4)}`;
}
for (const p of pages) {
  await send('Page.navigate', { url: 'about:blank' });
  await sleep(300);
  await send('Page.navigate', { url: base + p });
  await sleep(7000);
  console.log(p);
  console.log('  ' + (await sample('idle', 6)));
  console.log(
    '  ' +
      (await sample('scroll', 6, async (s) => {
        const end = Date.now() + s * 1000;
        while (Date.now() < end) {
          await wheel(100);
          await sleep(220);
        }
      })),
  );
  console.log('  ' + (await sample('rest', 4)));
}
ws.close();
edge.kill();
