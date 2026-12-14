# Sprint 01: one go, 2026-12-08

*Written after the owner's notes on prototype 03. Plain list of what was asked, what was done and what was checked.*

## What the owner asked

1. Remove the decorative leftovers: the progress ruler on the left, the yellow frame marks, and everything like them.
2. Make the broken disc look like the official profile picture, with more quality.
3. A cursor effect like the reference site, not the ring holes.
4. More 3D, and less repetition.
5. Plan it as one fast sprint.

## What was done

| # | Change | Result |
|---|---|---|
| 1 | Removed the ruler, the four yellow corner marks, the scan line, the cursor trail cells, the corner captions, the "Scroll" word and the yellow frames around the screens | The page now has only the nav, the sentence, the rail and the chapter label on top of the scene |
| 2 | The hero is rebuilt from every pixel of the profile picture, in the picture's own colour (about 130,000 cells plus 70,000 grain points). The old tone mapping, which turned it cream and grey, is gone | The disc is violet with the scratches, the hub ring and the dark cracks, as in the picture |
| 3 | More 3D: shard depths doubled, the hub ring pulled forward, a lean and tilt that follow the cursor and a slow idle drift, a dim copy of the disc behind it for thickness, a raised rim | Tilting shows depth gaps between the shards. A click still bursts them apart |
| 4 | Cursor, after studying the reference site live: the whole scene is drawn to an off screen picture, then drawn again with rows near the pointer pushed sideways by different amounts, a rainbow split, and a few short bright streaks. It follows the pointer speed and settles when you stop | Matches the reference's row tear. Applies to the disc and to the project screens |
| 5 | Each project screen is cut into 24 by 14 tiles and arrives its own way: Kanvaz cards drop from above and tumble, Pursue OS cards slide in from both sides, Ascent blocks climb up in steps, Painz shards burst outward and fall in, MINK is written in row by row | Five different 3D entrances instead of one repeated fade |

## What was checked and what was not

Checked in the built-in browser (the pane is hidden, so it runs slowly): no console errors, the disc against the profile
picture, the row tear while moving the pointer, and the Kanvaz and Pursue OS screens at rest. The Kanvaz tile drop was seen
mid arrival.

Not checked: the other four arrivals while they are moving (the hidden pane runs too slowly to catch them), the frame rate
on the owner's machine, a phone, reduced motion for the new effects (the tear and the tilt do not stop yet because the
real motion switch does not exist), and a keyboard pass of the new rail.

## Sprint 02 candidates (not started)

- Wire reduce motion and the pause switch to everything that moves.
- Layered depth inside the project captures.
- The cell field floor, and project names made of cells.
- A larger official file for the logo.
- The real custom parts from `docs/PROTOTYPE_04_PLAN.md`.

## Addendum: the cursor tear was too strong (owner note, later the same day)

The first version moved rows by up to 16 percent of the screen width and also fired a random row glitch by itself. The
reference site, read off the owner's screenshot, shifts rows by roughly 1 to 3 percent of the width, with a few streak
rows reaching about 6 percent and a thin colour split. The tear now uses 2.4 percent, streak rows 2.4 times that, a colour
split of 0.35 percent, and rarer, fainter bright dashes. The random row glitch is removed. The disc tilt and the thickness
echo were also halved, because they made the lower shard look smeared.

How it was tested, and the limits: scripted pointer moves in the built-in browser, then screenshots compared by eye with
the owner's screenshot of the reference. The browser pane is hidden and runs slowly, so this checks the size of the effect
and not how it feels in motion. Judging the feel needs the owner's own machine.

New in this round: a custom motion switch in the title bar (a real switch with the words On and Off). With motion off
nothing moves except what you scroll: no tear, no tilt, no drift, no curtain, no shatter, a still metal sheet, and the
screens appear at once. Checked in the built-in browser: it turns motion off and on and the disc stays frontal and crisp
when off. Not checked: a keyboard pass of the switch, and the stored choice across pages.

## Addendum 2: the disc was too messy, and the word behind it (owner note, later)

The owner's screenshot showed the disc pulled apart by too much depth and tilt, with large gaps. The depth was cut from
about half a unit to about 0.05, the tilt to about a third, the idle drift to about half, the thickness echo was removed,
and the click burst is shorter. The disc now reads as the profile picture at all times.

The word P4INZ was compared with the Noomo reference (`references/images/ref-04`). What the reference does: huge, solid,
very high contrast type across the whole width, and the 3D subject passes in front of it and behind parts of it. The
earlier word was a faint translucent block, which is the opposite. Now:

- The word is drawn as solid cream cells from the real Commune letters, in a plane behind the disc. The row tear reaches it, and the camera flies through it when you scroll.
- Some shards are drawn behind the word and the rest in front, so the disc weaves through the letters.
- The sentence sits on a flat plate with one cut corner, because cream letters made it unreadable.
- The brushed metal behind it is calmer, so it no longer fights the letters.

Skills used in this round: `no-slop-ui`, `better-typography`, `better-motion`. Not run yet: `better-accessibility`,
`better-colors` and a design critique pass. Checked by screenshot in the built-in browser only. Not checked: how it moves
(the hidden pane runs slowly), the other chapters after this change, a phone.

## Addendum 3: the whole disc goes in front of the word (owner note)

The owner asked why the disc sat half in front of and half behind the letters, and said everything else was good. The
weave was my reading of the Noomo reference, and it was wrong for this logo: it cut the disc into pieces. Now the word is
drawn first and the whole disc, every shard, is drawn on top of it. Two follow ups from the same screenshot: the word was
lowered and made smaller so the navigation links no longer sit on the cream letters, and the disc was reduced to about 78
percent of its size so all five letters stay readable. Checked by screenshot in the built-in browser only.

## Addendum 4: the hover tear lessened again (owner note), and where work stopped

The tear while hovering was still too much. Row shift is now 1 percent of the width (it was 2.4), the long streak rows
1.8 times that, the colour split 0.15 percent, the bright dashes are rarer and fainter, the band around the pointer is
narrower, and it eases more at rest. In the built-in browser the tear is now only a faint shift and colour edge on the
letters near the pointer.

**Stopped here on the owner's word.** An accessibility pass was started with the `better-accessibility` skill and nothing
from it was applied. What it should cover next, so it is not lost:

- Move the visible h1 and the chapter label inside `<main>`, and drop the hidden project list whose links all point at `#content`.
- The project rail is invisible at the top of the page but still focusable, so show it on keyboard focus (2.4.7).
- Announce the current project in the live region when the chapter changes, because the chapter label is hidden from screen readers.
- Check text contrast against the real metal, the screens and the rail, not only against the palette colours.
- Remove the stray closing `div` left in `index.html` after the removed corner marks.

## Addendum 5: the accessibility pass (2026-12-13, owner said go ahead)

Applied to prototype 03:

- The headline, the project index and the chapter label are inside `main`. The hidden list of links that all pointed at `#content` is gone, and so is the stray closing `div`.
- The project index shows itself when the keyboard reaches it, also at the top of the page and on narrow screens.
- The live region says the project name and number once the scroll settles.
- The header no longer hides under the prototype controls when they wrap to two rows.
- Contrast was measured in the page against the pixels behind each text item, at the top and at all five projects, dark and light, with motion off. The header and the project index failed over light project screens (the worst was 1.03 to 1). They now have flat plates once you scroll past the hero, and the light theme chapter number uses the text colour. On narrow screens the header plates are always on.

Checked in the built-in browser: dark passed all 17 items at every position; light had one miss (the chapter number, 4.24), which was changed and its colour confirmed but not re-measured. Skip link, then Return, then Tab lands on the first project and the index is visible. No console errors.

Not checked: contrast with motion on (the metal highlight moves), a screen reader, Firefox and Safari, a real phone. The phone layout is still not designed: the word P4INZ is heavily cropped on a narrow screen.
