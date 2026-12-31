// Run: node --test tests/   The 3D pieces on /3d and the ArtStation link, checked from the files (2026-12-31).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { WORKS_3D, picSrc } from "../portfolio-v5/src/data/works-3d.ts";
import { CONTACT } from "../portfolio-v5/src/data/site.ts";

const root = fileURLToPath(new URL("../portfolio-v5/", import.meta.url));
const read = (file: string) => readFileSync(join(root, file), "utf8");

test("every file a 3D piece names exists, in every width", () => {
  for (const w of WORKS_3D) {
    assert.match(w.slug, /^[a-z0-9-]+$/, `${w.slug}: a plain slug`);
    for (const p of [w.poster, ...w.pictures]) {
      assert.ok(p.alt.length > 20, `${w.slug}/${p.base}: a real alt text`);
      assert.ok(p.caption.length > 3, `${w.slug}/${p.base}: a caption`);
      for (const size of p.sizes) {
        const f = join(root, "public", picSrc(w.slug, p, size));
        assert.ok(existsSync(f), `${f} is missing`);
      }
    }
    if (w.share) assert.ok(existsSync(join(root, "public", w.share)), `${w.share} is missing`);
  }
});

test("each picture of a piece sits in exactly one part of its page, and every part name is real", () => {
  for (const w of WORKS_3D) {
    if (!w.groups) continue;
    const bases = new Set(w.pictures.map((p) => p.base));
    const seen = new Map<string, number>();
    for (const g of w.groups)
      for (const b of g.bases) {
        assert.ok(bases.has(b), `${w.slug}: part "${g.title}" names ${b}, which is not a picture`);
        seen.set(b, (seen.get(b) || 0) + 1);
      }
    for (const b of bases) {
      if (b === w.poster.base) continue;
      assert.equal(seen.get(b), 1, `${w.slug}: ${b} should be in exactly one part`);
    }
  }
});

test("the 3D page shows the pieces and drops the not made plates once there are any", () => {
  const d3 = read("src/pages/3d.astro");
  assert.match(d3, /WORKS_3D\.length > 0 \?/, "the plates only show while the list is empty");
  assert.match(d3, /CONTACT\.artstation/, "the 3D page links ArtStation");
  assert.doesNotMatch(d3, /every week|each week|weekly/i, "no promise of a piece every week");
});

test("ArtStation is listed everywhere the contact and portfolio links are", () => {
  assert.equal(CONTACT.artstation, "https://www.artstation.com/atharva_patil_cg");
  const where: [string, RegExp][] = [
    ["src/components/SideRail.astro", /artstation/i],
    ["src/scripts/site/parts.js", /CONTACT\.artstation/],
    ["src/pages/contact.astro", /artstation/i],
    ["src/scripts/site/leave.js", /artstation/],
    ["src/components/Seo.astro", /CONTACT\.artstation/],
    ["src/lib/machine-docs.ts", /artstation/],
    ["src/data/llms-tail.txt", /artstation\.com\/atharva_patil_cg/],
    ["public/ai.txt", /artstation\.com\/atharva_patil_cg/],
    ["public/humans.txt", /artstation\.com\/atharva_patil_cg/],
    ["src/data/resume.json", /artstation\.com\/atharva_patil_cg/],
    ["public/resume/Atharva_Patil_Resume.md", /artstation\.com\/atharva_patil_cg/],
    ["public/resume/Atharva_Patil_Resume.txt", /artstation\.com\/atharva_patil_cg/],
    ["src/scripts/site/p2.js", /DATA\.artstation/],
  ];
  for (const [f, re] of where) assert.match(read(f), re, `${f} lists ArtStation`);
});

// 2026-12-31, the owner's screenshot: on /3d a cube and a ball reached past the edge of the small canvas over the page and were
// cut flat. Every room of objects now tries its scene first and draws it smaller when anything would leave the canvas.
test("rooms of objects never reach past the edge of their canvas", () => {
  const mini = read("src/scripts/site/mini3d.js");
  assert.match(mini, /export const collectPoints/, "a way to find where a scene lands without drawing it");
  assert.match(mini, /export const fitScale/, "a way to find the size that fits");
  for (const f of ["src/scripts/site/room.js", "src/scripts/site/feature-objects.js"]) {
    const src = read(f);
    assert.match(src, /collectPoints\(/, `${f} measures its scene`);
    assert.match(src, /fitScale\(/, `${f} fits its scene to the canvas`);
  }
});
