/* One check for each mistake that has already reached the live site or the owner's screen, plus the parts of
   P4INZ_RULES.md that can be read from the source. A new mistake gets a new check here (rule 16). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECTS } from "../portfolio-v5/src/data/projects.ts";

const root = fileURLToPath(new URL("../portfolio-v5/", import.meta.url));
const walk = (dir: string, ext: RegExp): string[] =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? walk(`${dir}/${e.name}`, ext)
      : ext.test(e.name)
        ? [`${dir}/${e.name}`]
        : [],
  );
const read = (file: string) => readFileSync(join(root, file), "utf8");
// comments are for us, not for visitors
const bare = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|^\s*\/\/.*$/gm, "");
const ids = (text: string) =>
  [...bare(text).matchAll(/\sid="([A-Za-z][\w-]*)"/g)].map((m) => m[1]);

const pages = walk("src/pages", /\.astro$/).filter(
  (f) => !f.includes("mission-os/demo"),
);
const scripts = walk("src/scripts/site", /\.js$/);
const styles = walk("src/styles/site", /\.css$/);
const shipped = [...pages, ...scripts, "src/layouts/SiteLayout.astro"];

// 2026-12-17: the Kanvaz page had a section with the phone menu's id, so the menu's links landed mid page as raw text.
test("no page uses an id the shared layout already has, or uses one twice", () => {
  const layout = read("src/layouts/SiteLayout.astro");
  for (const page of pages) {
    const own = ids(read(page));
    // the layout leaves some parts off the home page ({!home && ...}), so the home page may use those ids itself
    const shared = ids(
      page.endsWith("/index.astro")
        ? layout.replace(/^.*\{!home &&.*$/gm, "")
        : layout,
    );
    assert.deepEqual(
      own.filter((id) => shared.includes(id)),
      [],
      `${page} takes a layout id`,
    );
    assert.deepEqual(
      own.filter((id, i) => own.indexOf(id) !== i),
      [],
      `${page} repeats an id`,
    );
  }
});

// rule 1: nothing drawn by the operating system
test("no browser hover hints, message boxes, drop downs or players", () => {
  for (const file of shipped) {
    const text = bare(read(file));
    assert.doesNotMatch(
      text,
      /<(?!link|iframe)[a-z][^<>]*\stitle=["{]/,
      `${file}: a title attribute shows the browser's hint`,
    );
    assert.doesNotMatch(
      text,
      /setAttribute\(\s*['"]title['"]|(?<!document)\.title\s*=(?!=)/,
      `${file}: sets a browser hint`,
    );
    assert.doesNotMatch(
      text,
      /(?<![\w.])(alert|confirm|prompt)\(/,
      `${file}: a browser message box`,
    );
    assert.doesNotMatch(
      text,
      /<select|<details|<(video|audio)\b[^>]*\scontrols/,
      `${file}: a browser control`,
    );
    assert.doesNotMatch(
      text,
      /type=["'](range|color|date|number|file)["']/,
      `${file}: a browser field`,
    );
  }
});

// 2026-12-17: Chrome ignored our scroll bar styles and drew its own wherever scrollbar-width was set.
test("scroll bars are ours: the standard properties only hide one, or sit in the Firefox-only block", () => {
  for (const file of styles) {
    const text = bare(read(file)).replace(
      /@supports not selector\(::-webkit-scrollbar\)\s*\{[\s\S]*?\n\}/g,
      "",
    );
    assert.doesNotMatch(
      text,
      /scrollbar-width:\s*(thin|auto)|scrollbar-color:/,
      file,
    );
  }
});

// rule 2: none of the looks a template would give
test("no frosted glass, pill corners, soft gradients or hover lift", () => {
  for (const file of styles) {
    const text = bare(read(file));
    assert.doesNotMatch(
      text,
      /backdrop-filter|border-radius:\s*(999|9999)px/,
      file,
    );
    // 2026-12-20: a clip-path transition repainted a table on every scroll and dropped Status to 55 fps
    // the one exception: the Kanvaz picture viewer opens from its thumbnail on a click, a single image, measured at a worst
    // frame of 17 ms on laptop, 4K and phone
    const scrolled = text.replace(/\.kz \.kz-viewer\.open[^{]*\{[^}]*\}/g, "");
    assert.doesNotMatch(
      scrolled,
      /transition:[^;]*clip-path/,
      `${file}: animate transform and opacity, not clip-path`,
    );
    assert.doesNotMatch(
      text,
      /(drop-shadow\(|box-shadow:[^;]*?)(?<!\d )0 0 [1-9]\d*px/,
      `${file}: a glow, use a hard offset shadow`,
    );
    assert.doesNotMatch(
      text,
      /linear-gradient\(\s*\d+deg,\s*(var\([\w-]+\)|#\w+)\s*,\s*(var\([\w-]+\)|#\w+)\s*\)/,
      `${file}: a soft gradient`,
    );
    for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g))
      if (selector.includes(":hover"))
        assert.doesNotMatch(
          body,
          /translateY\(-|translate:\s*0 -/,
          `${file}: ${selector.trim()} lifts on hover`,
        );
  }
});

// rule 6
test("no long dashes in anything a visitor reads", () => {
  for (const file of shipped)
    assert.ok(!bare(read(file)).includes("\u2014"), file);
});

// rule 10
test("no private address or paths from the owner's computer are published", () => {
  const files = [
    ...walk("src", /\.(astro|ts|js|json|css)$/),
    ...walk("public", /\.(txt|json|html|xml|svg|md)$/),
  ];
  for (const file of files) {
    const text = read(file);
    // the one address meant to be public; any other personal mail box is a leak
    const boxes = (text.match(/[\w.+-]+@gmail\.com/g) ?? []).filter(
      (a) => a !== "atharva.patil.cg@gmail.com" && !a.startsWith("your"),
    );
    assert.deepEqual(boxes, [], `${file}: a private address`);
    assert.doesNotMatch(
      text,
      /[A-Z]:\\+Users\\+|C:\/Users\//,
      `${file}: a path from the owner's computer`,
    );
  }
});

// 2026-12-17: "worse than before". Bigger card pictures and a denser screen made the Work page stutter, and a spinning
// wheel moved a screen every 0.3 s. These numbers were measured; change them only with a new measurement.
test("the Work page stays light and slow enough to follow", () => {
  const lib = read("src/scripts/site/library.js");
  const number = (name: string) =>
    Number(lib.match(new RegExp(`${name} = ([\\d.]+)`))?.[1]);
  assert.ok(
    number("let sharp") <= 1.5,
    "screen density above 1.5 drops frames",
  );
  // 2026-12-22: the wheel now moves the goal as it is pushed (like the reference) instead of one screen per notch. Measured with
  // work-steps.mjs at TAU 0.24 and OMEGA 3.8 (owner: slower and smoother): one screen peaks at 0.98 screens/s, no overshoot, jerk 12.
  assert.ok(
    number("const TAU") >= 0.14 && number("const OMEGA") <= 6,
    "screens start or move too abruptly",
  );
  assert.ok(
    number("const NOTCH_SCREENS") <= 0.5,
    "a wheel notch moves part of a screen, the rest is a settle",
  );
  assert.ok(
    number("const LEAD") <= 1.5,
    "the goal must not run far ahead of the picture",
  );
  assert.match(
    lib,
    /settle\(notch \? 3\d\d/,
    "a spinning wheel must keep moving between notches",
  );
  assert.doesNotMatch(lib, /const NOTCH = /, "one screen per notch is gone");
  assert.match(
    lib,
    /px = size \* \(devicePixelRatio \|\| 1\)/,
    "a wheel notch must be counted in device pixels, or a scaled display reads it as a trackpad",
  );
  assert.match(
    lib,
    /const k = Math\.min\(1\.25,/,
    "card pictures above 1.25 times are slow to send to the graphics card",
  );
  // 2026-12-21: idle wake-up gaps were counted as slow frames, so the picture dropped to a lower density in the middle of a move
  assert.match(
    lib,
    /badRuns >= 3/,
    "it takes three slow windows in a row to lower the density",
  );
  assert.doesNotMatch(
    lib,
    /mean > 18\.5/,
    "one mean over a window with idle gaps is not a verdict",
  );
  assert.match(
    read("tools/frame-tests/work-governor.mjs"),
    /canvas resizes during smooth moves/,
    "the governor check exists",
  );
  assert.match(
    lib,
    /texImage2D\(gl\.TEXTURE_2D, 0, gl\.RGBA, gl\.RGBA, gl\.UNSIGNED_BYTE, src\)/,
    "RGB uploads are converted first",
  );
});

// 2026-12-17: an SVG icon with gradients froze one frame the first time it was painted on the Work page.
test("icons on the Work screens are not gradient drawings", () => {
  for (const p of PROJECTS as {
    slug: string;
    icon?: string;
    shot?: string;
  }[]) {
    if (!p.icon?.endsWith(".svg") || !p.shot || /banner/.test(p.shot)) continue;
    assert.doesNotMatch(
      read(`public${p.icon}`),
      /Gradient|<filter/,
      `${p.slug}: use a PNG of ${p.icon}`,
    );
  }
});

// 2026-12-17: the resume called BeamDrop an "iOS and Android app"; it ships for Windows, macOS and Linux.
test("the resume claims no platform a project does not ship for", () => {
  const resume = JSON.parse(read("src/data/resume.json"));
  const entries: { slug: string; line?: string; points?: string[] }[] = [];
  const find = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(find);
    else if (v && typeof v === "object") {
      if ("slug" in v && "points" in v)
        entries.push(v as (typeof entries)[number]);
      Object.values(v).forEach(find);
    }
  };
  find(resume);
  for (const entry of entries) {
    const project = (PROJECTS as { slug: string; platforms?: string[] }[]).find(
      (p) => p.slug === entry.slug,
    );
    if (!project?.platforms?.length) continue;
    const text = `${entry.line ?? ""} ${(entry.points ?? []).join(" ")}`;
    for (const os of ["Windows", "macOS", "Linux", "iOS", "Android"])
      if (
        new RegExp(
          `\\b${os}\\b[^.]*\\bapps?\\b|\\bapps? for [^.]*\\b${os}\\b`,
        ).test(text)
      )
        assert.ok(
          project.platforms.some((p) => p.includes(os)),
          `${entry.slug}: ${os} is not a platform it ships for`,
        );
  }
});

test("rule 18: alignment is written down, checked by the audit, and the header switches fit a 320 screen", () => {
  const rules = readFileSync(
    fileURLToPath(new URL("../P4INZ_RULES.md", import.meta.url)),
    "utf8",
  );
  assert.match(rules, /## 18\. Alignment/);
  const doc = readFileSync(
    fileURLToPath(new URL("../docs/ALIGNMENT.md", import.meta.url)),
    "utf8",
  );
  for (let n = 1; n <= 9; n++)
    assert.match(
      doc,
      new RegExp(`## ${n}\\. `),
      `docs/ALIGNMENT.md is missing skill ${n}`,
    );
  const audit = read("tools/audit-site.mjs");
  assert.match(audit, /past the screen edge/);
  assert.match(audit, /stretched/);
  const css = read("src/styles/site/site.css");
  assert.match(
    css,
    /@media \(max-width: 520px\)[^}]*\{[^}]*\.top\s*\{[^}]*gap: 10px/s,
  );
  assert.match(css, /@media \(max-width: 340px\)[\s\S]*?\.motionsw span/);
});

test("the portfolio standards state the line this site is built on, and the shared rules do not carry it", () => {
  const std = readFileSync(
    fileURLToPath(new URL("../docs/STANDARDS.md", import.meta.url)),
    "utf8",
  );
  assert.match(
    std,
    /Cinematic, animated, creative, interactive and unique is the main thing in this site's UX/,
  );
  for (let n = 1; n <= 5; n++) assert.match(std, new RegExp(`## S${n}\\. `));
  const rules = readFileSync(
    fileURLToPath(new URL("../P4INZ_RULES.md", import.meta.url)),
    "utf8",
  );
  assert.doesNotMatch(
    rules,
    /## 18\. Cinematic|## 19\. Interactive: everything answers|## 20\. Creative and unique|## 21\. Effects have a reason/,
  );
});

test("the main page after the word (P2) keeps its holds, its stills and its flat look", () => {
  const home = read("src/scripts/site/home.js"),
    p2 = read("src/scripts/site/p2.js"),
    css = read("src/styles/site/p2.css");
  assert.match(
    home,
    /STOP = (2[4-9]\d|3\d\d)/,
    "each project needs a long stretch of scroll",
  );
  assert.match(
    home,
    /f < 0\.22 \? 0 : f > 0\.78 \? 1/,
    "the plateau around each stop",
  );
  assert.match(
    p2,
    /dwell = 0\.(6|7|8|9)\d*/,
    "the card stays about a second once it arrives",
  );
  assert.doesNotMatch(
    p2 + home.slice(home.indexOf("const CH = [")),
    /\.(mp4|webm|gif)\b/,
    "stills only",
  );
  assert.doesNotMatch(
    css,
    /blur\(|gradient|box-shadow:[^;]*\b[1-9]\d*px [1-9]\d*px [1-9]\d*px/,
    "no blur, gradients or soft shadows",
  );
  assert.doesNotMatch(
    p2,
    /\bspin|\bring\b/i,
    "no spinning rings: the solid parts are real objects",
  );
  assert.match(
    read("src/scripts/site/mini3d.js"),
    /MESH = \{/,
    "wire and solid objects are built from real meshes",
  );
});

test("the other pages use the motion graphics kit, and it stays straight edged", () => {
  const mg = read("src/scripts/site/mg.js"),
    css = read("src/styles/site/site.css");
  assert.doesNotMatch(
    mg,
    /arc\(|clip-path|border-radius/,
    "the circle and the turning card belong to the main page only",
  );
  assert.match(css, /\.mg-shutter i \{[^}]*scaleY/s);
  assert.match(read("src/layouts/SiteLayout.astro"), /scripts\/site\/mg\.js/);
});

test("rules 19 to 21: interactive things stay readable on hover, presentation has a method, the audit points at controls", () => {
  const rules = readFileSync(
    fileURLToPath(new URL("../P4INZ_RULES.md", import.meta.url)),
    "utf8",
  );
  for (const n of [19, 20, 21]) assert.match(rules, new RegExp(`## ${n}\\. `));
  const doc = readFileSync(
    fileURLToPath(new URL("../docs/PRESENTATION.md", import.meta.url)),
    "utf8",
  );
  for (let n = 1; n <= 8; n++)
    assert.match(
      doc,
      new RegExp(`^${n}\\. \\*\\*`, "m"),
      `presentation skill ${n}`,
    );
  assert.match(read("tools/audit-site.mjs"), /text vanishes on hover/);
  // a background shorthand on the header buttons would wipe the fill that shows on hover
  const home = read("src/styles/site/home.css");
  const walk = home.slice(
    home.indexOf("body[data-walk] .top > * {"),
    home.indexOf("body[data-walk] .top > * {") + 220,
  );
  assert.doesNotMatch(walk, /\n\s*background:/);
});

test("pages get a small room of objects, the leave notice is our own window, and tablets keep the side rail", () => {
  const room = read("src/scripts/site/room.js"),
    leave = read("src/scripts/site/leave.js"),
    css = read("src/styles/site/site.css");
  for (const page of ["'3d'", "about", "services", "status", "contact"])
    assert.ok(room.includes(page), "a room for " + page);
  assert.doesNotMatch(
    leave,
    /\b(confirm|alert|prompt)\(/,
    "no browser message boxes",
  );
  assert.match(leave, /role', 'dialog'/);
  assert.doesNotMatch(
    css,
    /max-width: 900px\) and \(orientation: portrait\)/,
    "upright tablets are no longer a phone",
  );
});

test("the project rooms on the Work page get feature objects only for products with something to show", () => {
  const f = read("src/scripts/site/feature-objects.js");
  for (const slug of [
    "kanvaz",
    "beamdrop",
    "mink",
    "ascent",
    "'painz-browser'",
  ])
    assert.ok(f.includes(slug), slug);
  assert.match(
    read("src/scripts/site/library.js"),
    /startObjects\(oc, x\.slug\)/,
  );
});

test("rule 22: colour has a light and a dark version, and the Support pieces are not dark on dark", () => {
  const rules = readFileSync(
    fileURLToPath(new URL("../P4INZ_RULES.md", import.meta.url)),
    "utf8",
  );
  assert.match(rules, /## 22\. Colour works in light and in dark/);
  assert.doesNotMatch(read("src/scripts/site/shards.js"), /dark \? '#4b22a0'/);
});

test("the release gate exists, covers code and the built site, and is written down", () => {
  const gate = read("tools/gate.mjs");
  for (const step of [
    "format:check",
    "'test'",
    "'build'",
    "built pages",
    "'audit'",
  ])
    assert.ok(gate.includes(step), step);
  assert.match(read("package.json"), /"gate": "node tools\/gate\.mjs"/);
  assert.match(
    readFileSync(
      fileURLToPath(new URL("../docs/STANDARDS.md", import.meta.url)),
      "utf8",
    ),
    /## The gate/,
  );
});

test("a class made for one page does not restyle another: the Contact stamp is its own name", () => {
  assert.doesNotMatch(
    read("src/styles/site/site.css"),
    /(^|[\s,>+~])\.stamp\b/m,
    "a bare .stamp in the shared styles hits the Kanvaz footer line",
  );
  assert.match(read("src/scripts/site/contact.js"), /sent-stamp/);
});

test("hand copying is limited: no menu or drag on media, no text selection except contact details and fields; headers are strict", () => {
  const css = read("src/styles/site/site.css"),
    guard = read("src/scripts/site/guard.js"),
    headers = read("public/_headers"),
    contact = read("src/pages/contact.astro");
  assert.match(
    css,
    /body \{\s*-webkit-user-select: none;\s*user-select: none;/,
  );
  assert.match(css, /\[data-select\]/);
  assert.match(guard, /contextmenu/);
  assert.match(contact, /<span data-select>\{CONTACT\.email\}/);
  for (const h of [
    "Content-Security-Policy",
    "X-Content-Type-Options: nosniff",
    "Strict-Transport-Security",
    "Cross-Origin-Resource-Policy: same-origin",
    "frame-ancestors",
    "object-src 'none'",
  ])
    assert.ok(headers.includes(h), h);
});

// 2026-12-20: the feedback form is run by Google, so the site must say so, name it in the leave notice, and keep the link in one place.
test("the feedback form is linked from Contact, named in the leave notice and declared on the Privacy page", () => {
  const site = read("src/data/site.ts"),
    contact = read("src/pages/contact.astro"),
    privacy = read("src/pages/privacy.astro"),
    leave = read("src/scripts/site/leave.js");
  assert.match(
    site,
    /feedbackForm: 'https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/viewform'/,
  );
  assert.match(contact, /href=\{CONTACT\.feedbackForm\}/);
  assert.match(privacy, /Google Forms/);
  assert.match(leave, /docs\\\.google\\\.com\$\/, 'Google Forms'/);
});

// 2026-12-21: a recruiter's first look goes to name, title, company, dates and education, so the Resume page shows them on
// the first screen, in one column, and prints as a plain sheet without the menu.
test("the Resume page leads with the facts a recruiter reads first, keeps one column and prints plain", () => {
  const page = read("src/pages/resume.astro"),
    css = read("src/styles/site/resume.css");
  assert.match(
    page,
    /class="cv-glance"[\s\S]*R\.experience\[0\][\s\S]*R\.education/,
    "now and studying under the name",
  );
  assert.match(
    css,
    /\.cv-two \{\s*display: grid;\s*grid-template-columns: minmax\(0, 1fr\);/,
    "one column",
  );
  const print = css.slice(css.lastIndexOf("@media print"));
  assert.match(
    print,
    /\.top,[\s\S]*\.foot,[\s\S]*display: none !important/,
    "no site chrome on paper",
  );
});

// 2026-12-21, from the first feedback round and the owner's theme check: the phone swipe is a step, the board says how to
// write, the first screen links onward, the 3D page offers a way to ask, and nothing sits dark on dark.
test("the main page steps on a swipe, links onward, and the board and the Resume room follow the theme", () => {
  const home = read("src/scripts/site/home.js"),
    p2 = read("src/scripts/site/p2.js"),
    index = read("src/pages/index.astro"),
    room = read("src/scripts/site/room.js"),
    d3 = read("src/pages/3d.astro");
  assert.match(home, /addEventListener\(\s*'touchend'/, "a swipe is a step");
  assert.match(
    home,
    /toNdc\(e\)/,
    "the pointer is read against the picture box",
  );
  assert.match(
    home,
    /P\[0\]\[state\.theme\]/,
    "the closing board ground follows the theme",
  );
  assert.doesNotMatch(
    home,
    /closing board is paper in both themes/,
    "no light ground at night",
  );
  assert.match(
    p2,
    /class="write" href="\/contact\/"/,
    "the board says how to write",
  );
  assert.match(
    index,
    /class="go"[\s\S]*\/work\/[\s\S]*\/resume\/[\s\S]*\/contact\//,
    "links under the first line",
  );
  assert.match(
    room,
    /ON_BAND[\s\S]*#f9f2d8/,
    "the Resume room takes the band colours",
  );
  assert.match(d3, /Send me a shot to make/, "the 3D page offers a way to ask");
  assert.match(
    read("tools/frame-tests/touch-steps.mjs"),
    /0 1 2 3 4 5 4 3/,
    "the flick test exists",
  );
});

// 2026-12-21 security audit: data written into a page as JSON must not be able to close the script tag around it.
test("JSON placed in a page with set:html has its < escaped", () => {
  const files = [...pages, "src/components/Seo.astro"];
  for (const f of files) {
    const src = read(f);
    for (const m of src.matchAll(/set:html=\{JSON\.stringify\([^}]*\)\}/g))
      assert.match(m[0], /u003c/, `${f}: ${m[0].slice(0, 60)}`);
  }
});

// 2026-12-21 browser sweep: clicking the Mission OS demo's theme switch quickly aborted a view transition and the rejected
// promise was never caught, so the browser logged an unhandled error.
test("the view transition of the old theme toggle never leaves a rejected promise unhandled", () => {
  const src = read("src/components/ThemeToggle.astro");
  assert.match(
    src,
    /transition\.finished\s*\.catch\(\(\) => \{\}\)\s*\.finally/,
  );
  assert.match(src, /updateCallbackDone\?\.catch/);
});

// 2026-12-21 audit: built files are named by their content so they can be kept for a year; a favicon exists; no unused heavy pictures.
test("built scripts are cached for a year, a favicon.ico exists and the unused heavy pictures are gone", () => {
  const headers = read("public/_headers");
  assert.match(
    headers,
    /\/_astro\/\*\s+Cache-Control: public, max-age=31536000, immutable/,
  );
  assert.match(headers, /\/fonts\/\*\s+Cache-Control: public, max-age=2592000/);
  assert.ok(
    readFileSync(join(root, "public/favicon.ico")).length > 1000,
    "favicon.ico",
  );
  assert.match(read("src/components/Seo.astro"), /href="\/favicon\.ico"/);
  for (const gone of [
    "public/og-light.png",
    "public/assets/about/atharva-portrait.png",
  ])
    assert.throws(
      () => readFileSync(join(root, gone)),
      /ENOENT/,
      `${gone} was unused and is removed`,
    );
});

// 2026-12-22: screens used to fly behind an opaque plate over the project names and were cut off in straight edges (the owner
// circled it), and a grain dissolve across the names was rejected. The reference moves its sections vertically, so now the next
// screen rises from below, the last one leaves upward, nothing travels left, and the caption plate steps aside while one moves.
test("Work screens move vertically and never pass under the names or the caption plate", () => {
  const css = read("src/styles/site/library.css");
  const block = css.match(/\.lib-index \{[^}]*\}/)?.[0] ?? "";
  assert.doesNotMatch(
    block,
    /background/,
    "a plate behind the list cuts the screens in straight edges",
  );
  assert.match(
    css,
    /\.lib-stage\.moving \.lib-cap \{\s*opacity: 0/,
    "the caption steps aside while a screen travels",
  );
  const lib = read("src/scripts/site/library.js");
  assert.doesNotMatch(lib, /u_fade/, "the grain dissolve is gone");
  assert.match(
    lib,
    /y: view\.cy - d \* travel \* view\.halfH \* 1\.7/,
    "the flow is vertical",
  );
  assert.doesNotMatch(
    lib,
    /x: view\.cx - /,
    "no screen travels left of the middle",
  );
  assert.match(
    lib,
    /stage\.classList\.toggle\("moving"|stage\.classList\.toggle\('moving'/,
  );
});

// 2026-12-22: an idle main page used 18 to 22 percent of the graphics card and an idle 3D page 10, because ambient loops drew
// 2026-12-22: every project has a page, with a title and description that fit a results page.
test("every project has a page, each with a title of up to 62 and a description of 110 to 160 characters", async () => {
  const { generated, seoFor } =
    await import("../portfolio-v5/src/lib/project-pages.ts");
  const list = generated();
  assert.ok(
    list.length >= 20,
    "twenty or more projects have no case study of their own",
  );
  for (const p of list) {
    const seo = seoFor(p.slug);
    assert.ok(seo, `${p.slug} has no written title and description`);
    const [title, desc] = seo;
    assert.ok(
      `${title} | Atharva Patil`.length <= 62,
      `${p.slug}: title ${title.length}`,
    );
    assert.ok(
      desc.length >= 110 && desc.length <= 160,
      `${p.slug}: description ${desc.length}`,
    );
    assert.doesNotMatch(
      title + desc,
      /[\u2013\u2014]/,
      `${p.slug}: a long dash`,
    );
  }
});

// 2026-12-22: an idle main page used 18 to 22 percent of the graphics card and an idle 3D page 10, because ambient loops drew
// every frame for nobody. They share one calm mode now (measured with tools/frame-tests/load-test.mjs).
test("ambient loops go calm when nobody is touching the page", () => {
  const calm = read("src/scripts/site/calm.js");
  assert.match(calm, /export function stride/);
  assert.match(calm, /export function skipper/);
  for (const f of ["home", "library", "room", "parts", "shards", "depth"])
    assert.match(
      read(`src/scripts/site/${f}.js`),
      /from ['"]\.\/calm\.js['"]/,
      `${f}.js uses the calm mode`,
    );
  // input must bring every frame back at once
  assert.match(calm, /quiet < 1500\) return 1/);
  assert.ok(
    readFileSync(join(root, "tools/frame-tests/load-test.mjs")).length > 1000,
    "the load test exists",
  );
});

// 2026-12-22: on some page heights the first swipe on the main page was thrown away: standing on the first project, the reading
// position came out a hair below 0 because the scroll position is a whole pixel. Found when a footer row changed the height.
test("a swipe on the first project of the main page is never thrown away by rounding", () => {
  const home = read("src/scripts/site/home.js");
  assert.match(
    home,
    /state\.reduce \|\| s\.a < -0\.02\) return;/,
    "a small tolerance below the first project",
  );
  assert.match(
    read("tools/frame-tests/touch-steps.mjs"),
    /for \(const pad of \[0, 70, 102, 134, 167\]\)/,
    "the touch test runs at several page heights",
  );
  assert.match(
    read("src/layouts/SiteLayout.astro"),
    /\{!home && <nav aria-label="Apps">/,
    "the main page keeps its own height: no footer app row there",
  );
});

// 2026-12-22: script-src carried 'unsafe-inline' with nothing stronger, so an injected script would have run. Every inline script
// is now hashed after the build, and the browser audit fails on any policy violation (it used to miss them).
test("inline scripts are hashed into the policy after every build, and a blocked script fails the audit", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.match(
    pkg.scripts.build,
    /^astro build && .*node tools\/csp-hash\.mjs$/,
    "hashing runs last, after anything that rewrites the pages",
  );
  const tool = read("tools/csp-hash.mjs");
  assert.match(
    tool,
    /Content-Security-Policy:/,
    "only the real header line is changed, never a comment",
  );
  assert.match(
    tool,
    /csp\.length > 1900/,
    "a policy too long for Cloudflare stops the build",
  );
  const audit = read("tools/audit-site.mjs");
  assert.match(audit, /Log\.entryAdded/);
  assert.match(audit, /securitypolicyviolation/);
});

// 2026-12-23: the phone audit (390x844, 4 cores, CPU 6x slower) found the main page blocking for 553 ms while it built the disc,
// phones decoding 2,560 pixel screenshots shown 1,074 wide, and links and buttons too small for a finger.
test("phones: the main page builds in short steps, wide pictures have a phone sized copy, and touch targets reach 44 px", () => {
  const home = read("src/scripts/site/home.js");
  assert.match(
    home,
    /async function buildHero/,
    "the disc build yields between its phases",
  );
  assert.ok(
    (home.match(/await breath\(\)/g) ?? []).length >= 5,
    "breaks between the load steps",
  );
  assert.doesNotMatch(
    home,
    /const px4 = /,
    "no object per pixel in the disc build",
  );
  const pkg = JSON.parse(read("package.json"));
  assert.match(
    pkg.scripts.build,
    /astro build && node tools\/img-sizes\.mjs && node tools\/csp-hash\.mjs/,
  );
  const img = read("tools/img-sizes.mjs");
  assert.match(
    img,
    /sizes="100vw"/,
    "100vw never asks for less than the picture is shown at, so desktops stay sharp",
  );
  assert.match(
    img,
    /sharp is not available/,
    "a missing sharp skips the step instead of breaking the build",
  );
  assert.match(
    read("src/styles/site/site.css"),
    /@media \(pointer: coarse\) \{[^}]*min-height: 44px/,
  );
  assert.match(
    read("src/styles/site/painz.css"),
    /pointer: coarse[\s\S]*min-height: 44px/,
  );
  assert.match(
    read("src/styles/site/ascent.css"),
    /pointer: coarse[\s\S]*min-height: 44px/,
  );
});
