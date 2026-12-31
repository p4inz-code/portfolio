// Runs after `astro build`, before csp-hash. A phone decodes every picture at its full size, so a 2,560 pixel screenshot shown
// in a 390 pixel wide screen costs it four times the memory and decode time it needs, mid scroll. For every picture in
// dist/assets wider than 1,400 pixels this makes a 1,280 pixel copy, then gives each <img> that uses one a srcset with
// sizes="100vw". 100vw never asks for less than the picture is shown at, so a desktop keeps the full picture and a phone
// (about 1,170 device pixels wide) takes the copy. If sharp cannot be loaded the step is skipped and nothing changes.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.log('img-sizes: sharp is not available, pictures left as they are');
  process.exit(0);
}
const walk = (d) =>
  readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const variants = new Map(); // "/assets/x/y.webp" -> { copy: "/assets/x/y-1280.webp", width }
for (const f of walk(join(dist, 'assets'))) {
  // 3D pieces arrive in their own widths (<base>-640, -1280, -1920.webp) with a srcset already written
  if (!/\.(webp|png|jpe?g)$/i.test(f) || /-1280\.webp$/.test(f) || /[\\/]assets[\\/]3d[\\/]/.test(f)) continue;
  const { width } = await sharp(f).metadata();
  if (!width || width <= 1400) continue;
  const out = f.slice(0, -extname(f).length) + '-1280.webp';
  if (!existsSync(out)) await sharp(f).resize({ width: 1280 }).webp({ quality: 82 }).toFile(out);
  const url = '/' + relative(dist, f).replace(/\\/g, '/');
  variants.set(url, { copy: '/' + relative(dist, out).replace(/\\/g, '/'), width });
}
let tags = 0;
for (const f of walk(dist).filter((n) => n.endsWith('.html'))) {
  const html = readFileSync(f, 'utf8');
  const next = html.replace(/<img\b[^>]*>/g, (tag) => {
    if (/\ssrcset=/.test(tag)) return tag;
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
    const v = src && variants.get(src);
    if (!v) return tag;
    tags++;
    return tag.replace(/\ssrc="[^"]+"/, (m) => `${m} srcset="${v.copy} 1280w, ${src} ${v.width}w" sizes="100vw"`);
  });
  if (next !== html) writeFileSync(f, next);
}
console.log(`img-sizes: ${variants.size} wide pictures got a 1280 pixel copy, ${tags} picture tags got a srcset`);
