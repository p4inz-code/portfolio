/* One check for each mistake that has already reached the live site or the owner's screen, plus the parts of
   P4INZ_RULES.md that can be read from the source. A new mistake gets a new check here (rule 16). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS } from '../portfolio-v5/src/data/projects.ts';

const root = fileURLToPath(new URL('../portfolio-v5/', import.meta.url));
const walk = (dir: string, ext: RegExp): string[] =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`, ext) : ext.test(e.name) ? [`${dir}/${e.name}`] : [],
  );
const read = (file: string) => readFileSync(join(root, file), 'utf8');
// comments are for us, not for visitors
const bare = (text: string) => text.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|^\s*\/\/.*$/gm, '');
const ids = (text: string) => [...bare(text).matchAll(/\sid="([A-Za-z][\w-]*)"/g)].map((m) => m[1]);

const pages = walk('src/pages', /\.astro$/).filter((f) => !f.includes('mission-os/demo'));
const scripts = walk('src/scripts/site', /\.js$/);
const styles = walk('src/styles/site', /\.css$/);
const shipped = [...pages, ...scripts, 'src/layouts/SiteLayout.astro'];

// 2026-12-17: the Kanvaz page had a section with the phone menu's id, so the menu's links landed mid page as raw text.
test('no page uses an id the shared layout already has, or uses one twice', () => {
  const layout = read('src/layouts/SiteLayout.astro');
  for (const page of pages) {
    const own = ids(read(page));
    // the layout leaves some parts off the home page ({!home && ...}), so the home page may use those ids itself
    const shared = ids(page.endsWith('/index.astro') ? layout.replace(/^.*\{!home &&.*$/gm, '') : layout);
    assert.deepEqual(own.filter((id) => shared.includes(id)), [], `${page} takes a layout id`);
    assert.deepEqual(own.filter((id, i) => own.indexOf(id) !== i), [], `${page} repeats an id`);
  }
});

// rule 1: nothing drawn by the operating system
test('no browser hover hints, message boxes, drop downs or players', () => {
  for (const file of shipped) {
    const text = bare(read(file));
    assert.doesNotMatch(text, /<(?!link|iframe)[a-z][^<>]*\stitle=["{]/, `${file}: a title attribute shows the browser's hint`);
    assert.doesNotMatch(text, /setAttribute\(\s*['"]title['"]|(?<!document)\.title\s*=(?!=)/, `${file}: sets a browser hint`);
    assert.doesNotMatch(text, /(?<![\w.])(alert|confirm|prompt)\(/, `${file}: a browser message box`);
    assert.doesNotMatch(text, /<select|<details|<(video|audio)\b[^>]*\scontrols/, `${file}: a browser control`);
    assert.doesNotMatch(text, /type=["'](range|color|date|number|file)["']/, `${file}: a browser field`);
  }
});

// 2026-12-17: Chrome ignored our scroll bar styles and drew its own wherever scrollbar-width was set.
test('scroll bars are ours: the standard properties only hide one, or sit in the Firefox-only block', () => {
  for (const file of styles) {
    const text = bare(read(file)).replace(/@supports not selector\(::-webkit-scrollbar\)\s*\{[\s\S]*?\n\}/g, '');
    assert.doesNotMatch(text, /scrollbar-width:\s*(thin|auto)|scrollbar-color:/, file);
  }
});

// rule 2: none of the looks a template would give
test('no frosted glass, pill corners, soft gradients or hover lift', () => {
  for (const file of styles) {
    const text = bare(read(file));
    assert.doesNotMatch(text, /backdrop-filter|border-radius:\s*(999|9999)px/, file);
    // 2026-12-20: a clip-path transition repainted a table on every scroll and dropped Status to 55 fps
    // the one exception: the Kanvaz picture viewer opens from its thumbnail on a click, a single image, measured at a worst
    // frame of 17 ms on laptop, 4K and phone
    const scrolled = text.replace(/\.kz \.kz-viewer\.open[^{]*\{[^}]*\}/g, '');
    assert.doesNotMatch(scrolled, /transition:[^;]*clip-path/, `${file}: animate transform and opacity, not clip-path`);
    assert.doesNotMatch(text, /(drop-shadow\(|box-shadow:[^;]*?)(?<!\d )0 0 [1-9]\d*px/, `${file}: a glow, use a hard offset shadow`);
    assert.doesNotMatch(text, /linear-gradient\(\s*\d+deg,\s*(var\([\w-]+\)|#\w+)\s*,\s*(var\([\w-]+\)|#\w+)\s*\)/, `${file}: a soft gradient`);
    for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g))
      if (selector.includes(':hover')) assert.doesNotMatch(body, /translateY\(-|translate:\s*0 -/, `${file}: ${selector.trim()} lifts on hover`);
  }
});

// rule 6
test('no long dashes in anything a visitor reads', () => {
  for (const file of shipped) assert.ok(!bare(read(file)).includes('\u2014'), file);
});

// rule 10
test('no private address or paths from the owner\'s computer are published', () => {
  const files = [...walk('src', /\.(astro|ts|js|json|css)$/), ...walk('public', /\.(txt|json|html|xml|svg|md)$/)];
  for (const file of files) {
    const text = read(file);
    // the one address meant to be public; any other personal mail box is a leak
    const boxes = (text.match(/[\w.+-]+@gmail\.com/g) ?? []).filter((a) => a !== 'atharva.patil.cg@gmail.com' && !a.startsWith('your'));
    assert.deepEqual(boxes, [], `${file}: a private address`);
    assert.doesNotMatch(text, /[A-Z]:\\+Users\\+|C:\/Users\//, `${file}: a path from the owner's computer`);
  }
});

// 2026-12-17: "worse than before". Bigger card pictures and a denser screen made the Work page stutter, and a spinning
// wheel moved a screen every 0.3 s. These numbers were measured; change them only with a new measurement.
test('the Work page stays light and slow enough to follow', () => {
  const lib = read('src/scripts/site/library.js');
  const number = (name: string) => Number(lib.match(new RegExp(`${name} = ([\\d.]+)`))?.[1]);
  assert.ok(number('let sharp') <= 1.5, 'screen density above 1.5 drops frames');
  assert.ok(number('const TAU') >= 0.2 && number('const OMEGA') <= 5, 'screens start or move too abruptly');
  assert.ok(number('const NOTCH') >= 500, 'a spinning wheel runs through the projects');
  assert.match(lib, /px = size \* \(devicePixelRatio \|\| 1\)/, 'a wheel notch must be counted in device pixels, or a scaled display reads it as a trackpad');
  assert.match(lib, /const k = Math\.min\(1\.25,/, 'card pictures above 1.25 times are slow to send to the graphics card');
  assert.match(lib, /texImage2D\(gl\.TEXTURE_2D, 0, gl\.RGBA, gl\.RGBA, gl\.UNSIGNED_BYTE, src\)/, 'RGB uploads are converted first');
});

// 2026-12-17: an SVG icon with gradients froze one frame the first time it was painted on the Work page.
test('icons on the Work screens are not gradient drawings', () => {
  for (const p of PROJECTS as { slug: string; icon?: string; shot?: string }[]) {
    if (!p.icon?.endsWith('.svg') || !p.shot || /banner/.test(p.shot)) continue;
    assert.doesNotMatch(read(`public${p.icon}`), /Gradient|<filter/, `${p.slug}: use a PNG of ${p.icon}`);
  }
});

// 2026-12-17: the resume called BeamDrop an "iOS and Android app"; it ships for Windows, macOS and Linux.
test('the resume claims no platform a project does not ship for', () => {
  const resume = JSON.parse(read('src/data/resume.json'));
  const entries: { slug: string; line?: string; points?: string[] }[] = [];
  const find = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(find);
    else if (v && typeof v === 'object') {
      if ('slug' in v && 'points' in v) entries.push(v as (typeof entries)[number]);
      Object.values(v).forEach(find);
    }
  };
  find(resume);
  for (const entry of entries) {
    const project = (PROJECTS as { slug: string; platforms?: string[] }[]).find((p) => p.slug === entry.slug);
    if (!project?.platforms?.length) continue;
    const text = `${entry.line ?? ''} ${(entry.points ?? []).join(' ')}`;
    for (const os of ['Windows', 'macOS', 'Linux', 'iOS', 'Android'])
      if (new RegExp(`\\b${os}\\b[^.]*\\bapps?\\b|\\bapps? for [^.]*\\b${os}\\b`).test(text))
        assert.ok(project.platforms.some((p) => p.includes(os)), `${entry.slug}: ${os} is not a platform it ships for`);
  }
});
