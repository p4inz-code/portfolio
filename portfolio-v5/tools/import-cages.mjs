/* Turns the live cages in models-src/ (one OBJ per object, from the 3D model brief) into src/scripts/site/cages/<name>.js,
   the data the rooms of objects draw. One file per object, so a page loads only its own. Run it after a cage changes: `node tools/import-cages.mjs`. It stops with an error when a
   part is open, not convex, too big or has a colour the site does not know, because the tiny engine draws those wrong.

   The engine looks down +z with y pointing down, so y and z are flipped (a half turn about x, which keeps the faces' winding).
   Every object is scaled so its farthest point is 1 from the centre; a room picks the size in pixels. */
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'models-src');
const OUT = join(ROOT, 'src/scripts/site/cages');
export const COLOURS = ['cream', 'sand', 'ink', 'violet', 'lilac', 'yellow'];

export function parseObj(text) {
  const V = [],
    parts = [];
  let cur = null;
  for (const line of text.split('\n')) {
    const t = line.trim().split(/\s+/);
    if (t[0] === 'v') V.push(t.slice(1, 4).map(Number));
    else if (t[0] === 'o' || t[0] === 'g') parts.push((cur = { name: t[1], faces: [] }));
    else if (t[0] === 'f') cur.faces.push(t.slice(1).map((x) => parseInt(x, 10) - 1));
  }
  return { V, parts };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* the problems with one part, as sentences; an empty list means the engine can draw it */
export function partProblems(V, part) {
  const out = [],
    col = part.name.split('_').pop();
  if (!COLOURS.includes(col)) out.push(`${part.name}: colour "${col}" is not one the site knows`);
  if (part.faces.length < 4 || part.faces.length > 80) out.push(`${part.name}: ${part.faces.length} faces`);
  const edges = new Map();
  for (const f of part.faces)
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length],
        key = a < b ? `${a},${b}` : `${b},${a}`;
      edges.set(key, (edges.get(key) || 0) + 1);
    });
  if ([...edges.values()].some((n) => n !== 2)) out.push(`${part.name}: not closed`);
  const idx = [...new Set(part.faces.flat())],
    c = [0, 1, 2].map((k) => idx.reduce((s, i) => s + V[i][k], 0) / idx.length);
  for (const f of part.faces) {
    let n = cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]]));
    const l = Math.hypot(...n) || 1;
    n = n.map((x) => x / l);
    if (dot(n, sub(c, V[f[0]])) > 1e-6) {
      out.push(`${part.name}: a face points inward`);
      break;
    }
    if (idx.some((i) => dot(n, sub(V[i], V[f[0]])) > 1e-4)) {
      out.push(`${part.name}: not convex`);
      break;
    }
  }
  return out;
}

/* one object: parts with their own vertex list, faces, edges and colour, centred and scaled to radius 1 */
export function cage(text) {
  const { V, parts } = parseObj(text);
  const problems = parts.flatMap((p) => partProblems(V, p));
  const used = [...new Set(parts.flatMap((p) => p.faces.flat()))];
  const r = Math.max(...used.map((i) => Math.hypot(...V[i]))) || 1;
  const round = (x) => Math.round(x * 1000) / 1000 || 0;
  const out = parts.map((p) => {
    const idx = [...new Set(p.faces.flat())],
      map = new Map(idx.map((i, k) => [i, k]));
    const v = idx.map((i) => [round(V[i][0] / r), round(-V[i][1] / r), round(-V[i][2] / r)]);
    const f = p.faces.map((face) => face.map((i) => map.get(i)));
    const e = new Set();
    f.forEach((face) => face.forEach((a, i) => e.add([a, face[(i + 1) % face.length]].sort((x, y) => x - y).join(','))));
    const name = p.name.split('_').slice(0, -1).join('_');
    return { n: name, c: p.name.split('_').pop(), v, f, e: [...e].map((s) => s.split(',').map(Number)) };
  });
  return { parts: out, problems };
}

export function loadAll() {
  const all = {};
  for (const file of readdirSync(SRC).filter((f) => f.endsWith('.obj')).sort()) {
    const key = file.replace(/^[A-Z]\d-/, '').replace(/\.obj$/, '');
    all[key] = { file, ...cage(readFileSync(join(SRC, file), 'utf8')) };
  }
  return all;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const all = loadAll();
  const bad = Object.values(all).flatMap((c) => c.problems.map((p) => `${c.file}: ${p}`));
  if (bad.length) {
    console.error(bad.join('\n'));
    process.exit(1);
  }
  mkdirSync(OUT, { recursive: true });
  let bytes = 0;
  for (const [k, c] of Object.entries(all)) {
    const text = `/* Made by tools/import-cages.mjs from models-src/${c.file}. Do not edit by hand: change the OBJ and run the tool
   again. Convex parts: n name, c colour, v vertices, f faces, e edges. */
export default ${JSON.stringify(c.parts)};
`;
    bytes += Buffer.byteLength(text);
    writeFileSync(join(OUT, `${k}.js`), text);
  }
  console.log(`cages: ${Object.keys(all).length} objects, ${Math.round(bytes / 1024)} KB in all`);
}
