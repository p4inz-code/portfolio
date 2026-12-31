// Run: node --test tests/   The website models (cages on the pages, renders on /3d), checked from the files (2026-12-31).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadAll } from "../portfolio-v5/tools/import-cages.mjs";
import { WORKS_3D } from "../portfolio-v5/src/data/works-3d.ts";

const root = fileURLToPath(new URL("../portfolio-v5/", import.meta.url));
const read = (file: string) => readFileSync(join(root, file), "utf8");

test("every cage is closed, convex and in the site's colours, and its data file is up to date", () => {
  const all = loadAll();
  assert.equal(Object.keys(all).length, 13, "thirteen objects");
  for (const [name, c] of Object.entries(all) as [string, any][]) {
    assert.deepEqual(c.problems, [], `${c.file}`);
    const made = read(`src/scripts/site/cages/${name}.js`);
    assert.ok(made.includes(JSON.stringify(c.parts)), `cages/${name}.js matches ${c.file}: run node tools/import-cages.mjs`);
  }
});

test("every room loads a cage that exists", () => {
  const have = new Set(readdirSync(join(root, "src/scripts/site/cages")));
  for (const f of ["src/scripts/site/room.js", "src/scripts/site/feature-objects.js"]) {
    const names = [...read(f).matchAll(/import\('\.\/cages\/([a-z]+\.js)'\)/g)].map((m) => m[1]);
    assert.ok(names.length >= 5, `${f} loads its models`);
    for (const n of names) assert.ok(have.has(n), `${f} loads cages/${n}, which is missing`);
  }
  const room = read("src/scripts/site/room.js");
  for (const page of ["'3d'", "about", "services", "status", "contact", "support", "resume"])
    assert.match(room, new RegExp(`\\n    ${page}: \\{`), `the ${page} page has a model`);
});

test("the Website objects project says how the models were made, and plays its turntables only on request", () => {
  const w = WORKS_3D.find((x) => x.slug === "website-objects");
  assert.ok(w, "the project is listed");
  const text = w.text.join(" ");
  assert.match(text, /Models and textures built by Claude, an AI assistant, with Python scripts in Blender/);
  assert.doesNotMatch(text + w.facts.join(" "), /by hand/i, "never says the models were made by hand");
  for (const p of w.pictures) {
    assert.ok(p.turn, `${p.base} has its turntable`);
    assert.ok(existsSync(join(root, "public", p.turn)), `${p.turn} is missing`);
  }
  const page = read("src/pages/3d/[slug].astro");
  assert.match(page, /preload="none"/, "a turntable loads only when someone presses play");
  assert.doesNotMatch(page, /autoplay/, "no turntable plays by itself");
});

// 2026-12-31, the owner's screenshot: the paper plane on Contact rested edge on and showed as loose lines. Every page scene
// now has its own resting angle.
test("every page scene sets its own resting angle", () => {
  const room = read("src/scripts/site/room.js");
  const scenes = room.slice(room.indexOf("const SCENES"), room.indexOf("const ON_BAND"));
  const count = (re: RegExp) => (scenes.match(re) || []).length;
  assert.equal(count(/cage: \(\) => import/g), 7, "seven page scenes");
  assert.equal(count(/tilt: -?[0-9.]+/g), 7, "each has a tilt");
  assert.equal(count(/yaw: -?[0-9.]+/g), 7, "each has a yaw");
});

// 2026-12-31, the owner: the models moved while the pointer was elsewhere on the page and when nothing happened. They now
// hold still and lean only while the pointer is over them.
test("the models hold still and lean only while the pointer is over them", () => {
  for (const f of ["src/scripts/site/room.js", "src/scripts/site/feature-objects.js"]) {
    const src = read(f);
    assert.match(src, /over \?/, `${f} leans only when the pointer is over the model`);
    assert.match(src, /pointerleave/, `${f} goes back to rest when the pointer leaves the page`);
    assert.doesNotMatch(src, /innerWidth\) \* 2 - 1/, `${f} does not follow the pointer across the whole window`);
    assert.doesNotMatch(src, /Math\.sin\(t \* 0\.3\) \* (scene\.turn|0\.12)/, `${f} has no idle sway`);
  }
});

// 2026-12-31, the owner: going from one page to another was slow and stopped for a second. The cover waited for the whole new
// page to load before opening. The change of page now takes about half a second.
test("a change of page is short", () => {
  const css = read("src/styles/site/site.css");
  const block = css.slice(css.indexOf(".mg-shutter i {"), css.indexOf("@media (prefers-reduced-motion: reduce)", css.indexOf(".mg-shutter i {")));
  for (const m of block.matchAll(/transition: transform (\d+)ms/g)) assert.ok(+m[1] <= 400, `a shutter move of ${m[1]} ms`);
  const mg = read("src/scripts/site/mg.js");
  const cap = mg.match(/const cap = setTimeout\(go, (\d+)\)/);
  assert.ok(cap && +cap[1] <= 400, "the cover waits at most 0.4 s for the new page");
  assert.doesNotMatch(mg, /addEventListener\('load'/, "the cover does not wait for the whole page to load");
  assert.match(mg, /rel: 'prefetch'/, "a page is fetched when the pointer rests on its link");
});

// 2026-12-31, the owner: the simple disc model beside the 404 looked gross next to the real disc in the 404 itself.
test("the 404 page has no room model; its own disc is the only one", () => {
  assert.doesNotMatch(read("src/scripts/site/room.js"), /cages\/disc\.js/);
});

// 2026-12-31, the owner: the disc you play in the 404 game looked rough and the game felt slow. It was a 406 pixel picture
// squeezed down every frame and squashed flat to duck, and the game counted whole 60 Hz frames.
test("the 404 game draws a crisp round disc and moves by real time", () => {
  const game = read("src/scripts/site/game.js");
  assert.match(game, /const bake = /, "the disc is drawn once at its final size");
  assert.doesNotMatch(game, /g\.scale\(1, p\.h \/ STAND\)/, "ducking never squashes the disc");
  assert.match(game, /function step\(k\)/, "a step moves by the time that passed");
});
