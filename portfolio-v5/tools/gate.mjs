/* The release gate: `npm run gate`. Nothing is pushed unless every step passes. Two kinds of check:
   code checks (formatting, the test suite, the build) and checks of the built site as a visitor meets it (links, titles,
   headings, then the browser audit: looks, contrast, keyboard, reduced motion, hover, the edge of the screen). */
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url)),
  dist = join(root, 'dist');
const steps = [];
const run = (name, cmd, args) => {
  console.log(`\n=== ${name}`);
  const r = spawnSync(cmd, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  steps.push([name, r.status === 0]);
  if (r.status !== 0) finish();
};
function finish() {
  console.log('\n=== gate');
  for (const [n, ok] of steps) console.log(ok ? '  pass ' : '  FAIL ', n);
  const bad = steps.some(([, ok]) => !ok);
  console.log(bad ? '\nThe gate is closed. Nothing may be pushed.' : '\nThe gate is open.');
  process.exit(bad ? 1 : 0);
}

run('formatting', 'npm', ['run', 'format:check', '--silent']);
run('tests', 'npm', ['test', '--silent']);
run('the shared rules are the same in every repository', 'node', ['tools/sync-rules.mjs']);
run('build', 'npm', ['run', 'build', '--silent']);

/* the built site, read as text: every page has one title, one description, one h1; every local link and picture exists */
console.log('\n=== built pages');
const pages = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    statSync(p).isDirectory() ? walk(p) : extname(p) === '.html' && pages.push(p);
  }
};
walk(dist);
const problems = [];
const exists = (href) => {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean) return true;
  const base = join(dist, clean);
  return existsSync(base) && (statSync(base).isFile() || existsSync(join(base, 'index.html'))) || existsSync(base + '.html');
};
for (const f of pages) {
  const html = readFileSync(f, 'utf8'),
    name = f.replace(dist, '').replace(/\\/g, '/');
  if (name === '/404.html') continue;
  if (!/<title>[^<]{3,}<\/title>/.test(html)) problems.push(`${name}: no title`);
  if (!/<meta name="description" content="[^"]{20,}"/.test(html)) problems.push(`${name}: no description`);
  if (!/<html[^>]* lang="/.test(html)) problems.push(`${name}: no language`);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${name}: ${h1} h1 headings`);
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?][^"]*)"/g)) if (!exists(m[1])) problems.push(`${name}: ${m[1]} does not exist`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(m[0])) problems.push(`${name}: a picture with no alt`);
  if (/\b(lorem ipsum|TODO|FIXME)\b/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) problems.push(`${name}: placeholder text`);
}
console.log(`  ${pages.length} pages read, ${problems.length} problems`);
problems.slice(0, 40).forEach((p) => console.log('  ' + p));
steps.push(['built pages', problems.length === 0]);
if (problems.length) finish();

run('browser audit (all pages, every section)', 'npm', ['run', 'audit', '--silent']);
finish();
