# 3D, parallax and matrix style components: what exists, what we build

*Written 2026-12-08 from web searches. Licences and sizes come from search result snippets and are **not verified
against each project's repository**. Verify before adopting any of them, and log them in `docs/LICENCE_LIST.md`.
Rule 1 and rule 2 apply: parts are ours, nothing looks like a template. So the default answer is "study the
technique, build our own".*

## What the searches found

| Component | What it does | Licence (as seen) | Verdict |
|---|---|---|---|
| [parallax.js (wagerfield)](https://github.com/wagerfield/parallax) | Layered parallax that follows the mouse or the phone's tilt | MIT | Study. Only a layer shifter, no depth |
| [Atropos](https://docsearch.algolia.com/mcp/docs/repo/nolimits4web/atropos) | A hover tilt with depth offsets, also a web component | Not stated in the result | Skip. A tilt on hover is close to "hover lift", which rule 2 bans |
| [3dify](https://www.npmjs.com/package/3dify) | Depth map parallax for an image, mouse and touch | MIT per npm, but version 0.0.7 and marked work in progress | Study the idea. Too young to depend on |
| [react-depth-parallax](https://www.pkgstats.com/pkg:react-depth-parallax) | WebGL depth map parallax, React only | Not shown | Skip. Needs React |
| [3d-image (sondro)](https://github.com/sondro/3d-image) | A shader that reads an image and a depth image | Not shown | Study. Closest to what we would write |
| [SuperParallax](https://www.cssscript.com/2d-3d-parallax-super/) | Game style 2D and 3D parallax | Not shown | Skip |
| [Rezmason/matrix](https://github.com/Rezmason/matrix) | The digital rain, in WebGL with REGL, with a WebGPU path and a 3D mode | MIT | Study how it draws a grid of glyph cells. The green rain itself is the most common matrix look, so we do not copy it |
| [OGL](https://github.com/oframe/ogl) | A minimal WebGL library (Geometry, Program, Renderer, Camera, Mesh) | Not confirmed in the result | Candidate if we want a small library for the desk models instead of three.js. Check size, licence and glTF loading |
| [regl](https://github.com/mafintosh/regl) | A functional wrapper over WebGL | Not confirmed | Skip. We already write raw WebGL for the particles |
| [curtains.js](https://docsearch.algolia.com/mcp/docs/repo/martinlaxenaire/curtainsjs) | Turns page images and videos into textured WebGL planes | Not confirmed | Study. Same idea as our curved screens, which we already have |
| [TWGL](https://github.com/greggman/twgl.js) | A thin helper over raw WebGL | Not confirmed | Maybe, to shorten our own WebGL code |
| [Codrops, DOM to WebGL parallax gallery (Feb 2026)](https://tympanus.net/codrops/2026/02/19/creating-a-smooth-horizontal-parallax-gallery-from-dom-to-webgl/) | A technique write up | Article | Read for the method of keeping DOM text and a WebGL scene in step |

The searches did not find a ready made "matrix of cells" component for portraits or logos. That part we already built
ourselves (the halftone cells and the grain), so it is the most specific thing on the site.

## What we build ourselves (all inside the existing raw WebGL, no new dependency)

| # | Component | What it is | Why it is ours | Effort | Order |
|---|---|---|---|---|---|
| P1 | **Shard parallax (BUILT 2026-12-08 in `demo/03`)** | The broken disc is cut along its real cracks into shards. Each shard sits at its own depth and drifts a little with the cursor, and the camera lean shows the gaps between them | It only makes sense for this logo. Nothing in a library does it | Medium: find the cracks in the image (a flood fill on the dark lines), give each shard an id, add a per shard offset in the shader | First |
| P2 | **Layered screens** | The project captures on the curved screens get a depth map so the UI layers move against each other when the camera lean changes | Parallax inside a capture, not a tilt on a card | Medium: a depth map per capture, drawn by hand or estimated, and a shader step | Second |
| P3 | **Cell field floor** | The floor becomes a field of the same square cells as the hero, rippling outward from the cursor and the camera | Same material as the hero, so the walkthrough looks like one world | Small | Third |
| P4 | **Cell type** | A word (a project name) made of cells that assemble when a chapter arrives, instead of a fade | Typographic, uses our own cells and Commune's shapes | Small to medium | Fourth |
| P5 | **Phone tilt** | On phones with a motion sensor, the still image of the disc shifts a few pixels with the tilt | The only motion phones get, and it respects reduce motion | Small | Last |

What we refuse: hover tilt cards, a green digital rain, floating shapes, orbs and lens flares. They are template
signs (rule 2).

## Checks per component

Every component gets: a reduce motion version (static), a WebGL off version (the still), a frame budget measured on the
owner's machine, keyboard and screen reader untouched (these are decoration), and a row in the licence list when a
library is used.

## What was removed on 2026-12-08 as unnecessary

- The frame rate and "detail" readout in the corner. It only shows with `?debug` now.
- The two switch labels in the title bar that did nothing. They come back when the real switches are built.
- The owner's photo in the prototypes. The hero is now the studio logo (see below).
- The shaded hand (broke rule 2) and the superseded prototype 02.

## The hero is now the studio logo

The broken violet disc is the GitHub profile picture of `p4inz-code` (read through the GitHub API). The file is 460
by 460 pixels, so the particles carry about the detail of that size. A larger original of the logo would give a
sharper disc and finer shards. If one exists, send it.

## P1 built: how the shard parallax works

- The page reads the disc picture and treats dark pixels as cracks. It widens the cracks by two pixels so thin ones close, then
  labels each connected solid area. The seven biggest areas become shards, and the cracks and tiny pieces join the nearest shard.
- Each shard gets a centre, a depth (the hub ring around the hole comes forward, the others alternate in and out) and a seed.
- In the shader every particle looks up its shard. The shard sits at its depth, shifts with the cursor lean in proportion to that
  depth, drifts slowly on its own, and the whole disc tilts toward the cursor so the gaps show.
- A click sends the shards outward from the centre for about a second and they settle back.
- Checked in the built-in browser: the lean to both sides and the click burst render, with no console errors. Not checked: the
  frame rate on the owner's machine, a phone, and reduced motion (the shard drift and the tilt stop only when the page is paused
  or motion is reduced, which still needs wiring to the real switch).
