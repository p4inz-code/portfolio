# What to make first (one week, written 2026-12-21)

The feedback round says the same thing five or six times: people open the 3D page and there is nothing to look at. A week is
enough for four to six finished pieces, not twenty. A recruiter or a teacher looks at three to five pieces and judges the
whole by the weakest one, so make fewer and finish them. Every piece should show how you worked, not only the result.

## The six pieces, in the order I would make them

1. **The P4INZ mark reveal, 6 seconds.** The solid word settles, the broken disc comes together or cracks apart, then it
   holds still for a second. It is the one object the whole site already revolves around, so it ties the 3D page to the main
   page. Also gives a 4K still of the finished frame. Loop or one shot, your choice.
2. **A lighting study: one object, three lightings.** The same asset lit three ways (a hard cinematic key, a soft product
   setup, and a dramatic cathedral style side light). Three 4K stills side by side. This is the page's own promise (plate R2)
   and the clearest proof of taste in lighting.
3. **A product render of something you really built.** A laptop and a phone for BeamDrop, or Kanvaz's board floating as
   cards. Two stills: a clean hero angle and a close detail. It connects the 3D work to the software, which is your
   difference from other students.
4. **One turntable with a breakdown.** A single hard surface or character asset turning 360 degrees in 8 to 10 seconds
   (loop), plus a breakdown sheet: wireframe, clay, UV layout, textures, final. The breakdown shows process, which is what
   teachers and studios look for first. Maya for the model, ZBrush for the detail, Substance for the textures, as listed on
   the 3D page.
5. **A short shot, if there is time.** Three to five seconds: a simulation or a simple composite into real footage, with
   the plate beside it. Optional, but it shows that you can do VFX, not only modelling.
6. **A poster still.** One 4K frame that you are proudest of. It becomes the 3D card on the main page's closing board,
   in place of the placeholder numeral.

If the week runs short, 1, 2 and 4 are the ones to finish. Those three cover motion, lighting and process.

## What each piece needs from you

- **Stills:** PNG, 4K on the long side (3840 px), sRGB, the finished frame without any overlay or logo.
- **Loops and shots:** MP4 (H.264) and WebM (VP9), 1920 by 1080, 30 or 60 frames a second, no sound, under 4 MB each if
  you can, and the longer 4K master kept for yourself.
- **Breakdown sheet:** one PNG with the five passes in a row, labelled.
- **A caption for each:** one plain line with the tools, the hours it took and what is real. Example: "Maya, ZBrush,
  Substance. About 14 hours. Modelled and textured by me." The page prints it under the piece.
- **Names:** `mark-reveal.mp4`, `lighting-1.png`, `lighting-2.png`, `lighting-3.png`, `product-hero.png`, `turntable.mp4`,
  `turntable-breakdown.png`, and so on. Drop them in one folder.

## Rules for the pieces

- Only your own work, made by you. No AI generated images, no stock models, no pictures from other artists. The page says
  what it is, and a visitor who asks about a piece should get a true answer.
- Matte, hard edged and calm, in the site's palette where it fits. No glow, no lens flare, no soft plastic look, which
  matches the site's rules and also dates least.
- Test every loop frame by frame for a pop at the seam, as rule 17 asks.

## Adding a new piece (since 2026-12-31)

The 3D page and every project page are built from one data file, `portfolio-v5/src/data/works-3d.ts`. A new piece is files
plus one entry, nothing else. Studio Suite is the first one and the worked example.

1. Put the pictures in `portfolio-v5/public/assets/3d/<slug>/` as WebP, one base name in three widths:
   `<base>-640.webp`, `<base>-1280.webp`, `<base>-1920.webp`. Add `share.jpg` at 1200 by 630 for links shared on social sites.
   A short loop, if there is one, goes in the same folder as MP4 (H.264) and WebM, with no sound.
2. Add one entry at the top of `WORKS_3D` (newest first): slug, title, year, one plain line, the owner's text, the facts, the
   tools, the poster, every picture with its caption and alt text, and `artstation` when the piece is up there.
3. Group the pictures into parts with `groups` (for example: the room, up close, from every side, low and high poly,
   textures). Each picture belongs to one part. The first picture of a part is shown full width, the rest in pairs.
4. Take the title, captions, facts, hours and tools only from the owner, with the files. Say whether pictures are renders or
   viewport captures, and say what an AI tool did if one was used. Never download or hotlink pictures from ArtStation.
5. Fan art of someone else's film or game is the owner's own work and may go up, with the original named in the text and no
   logos, posters or stills from the original.
6. Run `npm test`: `tests/works-3d.test.ts` fails if a file is missing, a picture has no caption or alt text, or a picture
   is in no part or in two. Then the gate, then the release.

The page never promises a new piece on a schedule.

## What I did with them

The 3D page replaces its "Not made yet" plates with the real pieces on the same layout, each with its caption. The board's 3D
card shows the poster still. The chat stops saying the renders are not made and links each piece. The Work page and the
Resume page get a line that points to the 3D work. I build and check all of it, then the gate, then the release.

---

# 3D models and renders the portfolio needs next

Written 2026-12-20, for when the redesign is out and the 3D work starts. The site already draws small wire and flat solid
objects in code (see `p2.js`). These are the real models and renders that replace or sit beside them. Nothing here is
random: each piece is an object from the project it belongs to, and each one moves for a reason.

## What to make, in order

1. **The P4INZ word and the broken disc.** The brand object. A matte solid word with a bevel, and the disc in three
   pieces. Needed as: a turntable still set (12 angles, 4K, transparent), one 6 second loop of the disc breaking and the
   word settling, and a depth pass for After Effects.
2. **Kanvaz, the connected board.** Six matte cards at different depths with real interface textures, joined by threads
   that draw themselves between them. Animated: the threads connect one after another, a card slides out of the group.
   Loop of 6 to 8 seconds.
3. **BeamDrop, the transfer.** A laptop and a phone as clean product models. Small packets leave the laptop one at a time
   and arrive on the phone, which lights its screen on the last packet. Loop of 6 seconds.
4. **MINK, the compile.** Five sheets of source stacked above one block. The sheets slide together and press into the
   block, which carries a small engraved mark. One shot of 5 seconds, plus a reversed version for the loop.
5. **Project Ascent, the tower.** A tower diorama of stacked platforms, a small climber, and the levels re-rolling
   (the platforms rebuild into a new layout). Loop of 8 seconds.
6. **Painz Browser, the quiet.** One calm form: a fine sphere or shell, almost nothing on the screen, one slow orbiting
   part. Loop of 10 seconds, very slow on purpose.

Later: one object for each of the other products, and one for each page of the site (Work, About, Services, Status,
Contact), so every page has a model that comes from its own content.

## Formats

- **Models for the web:** glTF binary (`.glb`), Draco compressed, under 1.5 MB each, 2,000 to 8,000 triangles, textures
  1024 to 2048 px as WebP or KTX2. One material per object where possible. Pivot at the object's centre, forward axis
  to the viewer, one unit equals one metre.
- **Wire versions:** each model also as an edge set (a clean low poly cage) so the canvas can draw it as a wireframe with
  depth. A simple `.obj` of the cage is enough.
- **Stills:** 4K PNG with alpha, sRGB, no baked background, no glow. Transparent shadows only as a separate layer.
- **Animated renders:** 1080p at 60 frames a second for the web (WebM VP9 and MP4 H.264, seamless loops, no audio) and a
  4K master for After Effects. A passes folder for compositing: depth, normals, ambient occlusion, object ids.
- **Colour:** the project's own palette from `home.js` (violet and saffron, plum and mustard, aubergine and citron,
  lilac and butter, indigo and honey), matte, flat shading with hard edges. No glossy plastic, no soft gradients, no
  glow, no lens flare.

## How they should move

Every animation has a lead and follows it with overlap. Moves ease in and out, nothing bounces, nothing spins for no
reason. Each loop shows the one thing the product does: connect, send, compile, climb, stay quiet. Test every loop frame
by frame, as rule 17 asks.

## What I need from the owner

The models and renders themselves, or the brief to commission them. Until they exist the site keeps drawing the wire
objects in code, which are light and always sharp.

## The models on the pages (since 2026-12-31)

The small turning objects at the top of the pages and in the Work rooms come from the thirteen website models (the brief is in
the redesign branch, `docs/3d-model-brief/`). Each object has a live cage: a few closed, convex parts, each named with its
colour (`body_violet`, `lid_cream`).

- The cages are in `portfolio-v5/models-src/`, one OBJ per object.
- `node tools/import-cages.mjs` turns them into `src/scripts/site/cages/<name>.js`. It stops if a part is open, not convex or
  has a colour the site does not know. A test checks the files are up to date.
- `room.js` (one model per page) and `feature-objects.js` (the Work rooms) load only the model they need. Each scene sets the
  model's resting angle (tilt and yaw); look at the model at that angle before you ship it, because straight on a flat part
  is only a line.
- The colours for light pages, dark pages and the Resume band are `PART_COLOURS` in `mini3d.js`.
- The textured models, stills and full turntables stay with the owner's files; the 3D page uses 640, 1280 and 1920 px
  pictures and 720p turntables in `public/assets/3d/website-objects/`.
