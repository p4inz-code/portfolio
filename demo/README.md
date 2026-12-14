# demo/

Design prototypes for the redesign. **Never deployed.** This folder sits outside `portfolio-v5/`, so the site build
does not see it, and it lives only on the local `redesign-plan` branch until the owner passes a design.

## Prototype 01: palette and curtain

Open `index.html` through a local server from the **repository root** (the page reads the About portrait from
`portfolio-v5/public/assets/about/`):

```powershell
python -m http.server 4340 --bind 127.0.0.1
```

Then open http://127.0.0.1:4340/demo/ in Chrome.

What to check:

1. **Palettes.** Click through the five winners, light and dark. The numbers under "This palette, measured" are from the study.
2. **Curtain.** It plays on load and on Replay, about 1.5 s. Use "Slow, 3 s" to study it.
3. **Hands.** Four renderings of one hand drawing. Pick the direction you like. Three of them are stand-ins.
4. **Take over.** While it plays, move the mouse or drag a finger and you wipe the curtain yourself.
5. **Skip.** Click, tap or press Esc.
6. **Reduce motion.** The "Pretend reduce motion" switch, or your system setting, removes the curtain.
7. **Keyboard.** Tab works behind the curtain from the first frame.

Real and placeholder items are listed at the bottom of the page itself.

## Prototype 02: point cloud hero, curtain and a scroll walkthrough

Open http://127.0.0.1:4340/demo/02/ with the same server. Raw WebGL, no libraries.

- The curtain hand sweeps, and the portrait assembles in its wake. Move the mouse and the points are pushed away.
- Scroll: the camera flies through the portrait into a corridor, and stops at five monitor frames (Kanvaz, Pursue OS,
  Project Ascent, Painz Browser, MINK). The frames are procedural placeholders.
- "Still (no 3D)" turns the canvas off. The page text is always in the HTML.
- The photo is `me.png`, made from the owner's own cut-out photo (`me white bg.png` on their desktop). It is a
  different picture from the About page portrait that was chosen earlier, so the choice is open.

## Prototype 03: more detail

Open http://127.0.0.1:4340/demo/03/ with the same server. Raw WebGL, no libraries.

- Portrait: 240,000 points from the full resolution photo, drawn in light (more points where the picture is bright).
- Five curved screens with the real captures from the site (Kanvaz, Ascent), a repository card (Pursue OS), the
  Painz prototype capture and the MINK banner. A pixel block dissolve reveals each screen as the camera arrives.
- Each chapter has its own palette (the five study winners, as stand-ins). The page mood changes as you scroll.
- A project index on the right, clickable, for keyboard and mouse. The page text is always in the HTML.
- A frame governor lowers the point count when frames run slow. The readout at the bottom right shows fps and detail.

## Yellow and purple palettes (2026-12-08)

`palettes-v2.html` shows five new palettes around yellow and purple, built in OKLCH from a colour theory scheme and
measured for contrast and colour blind separation. `palettes2.py` is the script that makes `palettes2.js`. Prototype 03
now uses them. The earlier five (`palettes.js`) are only used by prototypes 01 and 02.

Prototype 03 particles: the portrait is now a halftone grid of square cells in six tones (with a few plus marks and
hollow cells), with a fine round grain that fades in as the camera comes close. They twinkle, drift, tear in rows now
and then, swirl and light up around the cursor, and a click sends a ring through the portrait.

## Metal and a little sci-fi (2026-12-08)

Prototype 03 now draws a brushed, blurred metal sheet behind everything with a shader (`#metal`, half resolution so it
is cheap): broad soft shapes for the blur, fine streaks for the brushing, a slow specular sweep that follows scroll
and the cursor, and fine grain. Violet and Saffron is the default palette. The sci-fi is deliberately light: corner
brackets, a tick ruler on the left, and a thin scan line that crosses the portrait every eight seconds. No glow, no
`backdrop-filter`, no status text.

## Update 2026-12-08, later

The hero is now the studio logo, the broken violet disc (`03/disc.png`, from the GitHub profile picture of `p4inz-code`),
and the owner's photo is gone from the demos. Prototype 02 was removed, 03 replaces it. The frame readout shows only
with `?debug` in the address. Plans for more depth and parallax parts are in `docs/PARALLAX_3D_COMPONENTS.md`.
