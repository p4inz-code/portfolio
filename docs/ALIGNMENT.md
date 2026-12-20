# Alignment skills

Rule 22 of `P4INZ_RULES.md` makes this file binding. Nine skills. Each one is a short method with a check you can run.
Pick the skills your situation needs from the table, name them before you build, and show the check when you finish.

## Which skills for which situation

| Situation | Skills |
| --- | --- |
| A new page or section | 1 Safe box, 2 One grid, 3 Anchors, 9 Touch |
| A fixed bar, header, dock or toggle | 1, 9, and the width ladder in 5 |
| A picture, screenshot or logo | 4 Fit |
| A video, GIF, film or teaser | 4, 8 Safe zones |
| The 3D scene or any canvas | 1, 3, 5, 7 Rest |
| A phone in landscape, a tablet, a 4K screen | 5 Format ladder |
| Type: headings, labels, numbers, stacked blocks | 2, 6 Optical |
| Anything animated | 7 Rest, and rule 17 |
| Share image, favicon, store art, exports | 8 |

## 1. Safe box

Every screen has a safe box: the viewport, minus the notch and system bars (`env(safe-area-inset-*)`), minus the height of
every fixed bar. Text and controls live inside it. The page pads itself by the measured bar heights, not by guesses.
Check: `npm run audit` reports "past the screen edge" for any control or text outside the width, and the 3D scenes
are checked by hand at the ladder sizes (skill 5).

## 2. One grid

Four columns on a phone, eight on a tablet, twelve on a desktop. One side margin and one gutter, both from tokens.
Text edges line up with column edges. Anything that does not (a full bleed picture, a huge word) does it on purpose and
says so in a comment. Check: put a ruler on the page at three widths. Every left edge in a stack of blocks is the same.

## 3. Anchors

Each element is anchored to one place (top left, top right, centre, bottom) with a named offset, and keeps that anchor
when the screen changes shape. Things do not float by percentages alone. A picture is anchored by its focal point.
Check: resize from 320 to 2560 in one drag. Nothing jumps to a different corner and nothing crosses another thing.

## 4. Fit

Every picture and video sits in a frame with a fixed aspect ratio. Screenshots with interface text use `contain`, never a
crop that cuts words. Photographs use `cover` with an `object-position` focal point. Nothing is stretched, ever.
A video that does not match its frame letterboxes with the page colour, and its poster has the same ratio.
Check: `npm run audit` reports "stretched" for a picture whose shape differs from its file.

## 5. Format ladder

The same page is looked at in a fixed set of sizes. Widths: 320, 360, 390, 430, 768, 1024, 1366, 1920, 2560, 3840.
Shapes: 9:16, 3:4, 1:1, 4:3, 16:9, 21:9, and a phone on its side (844 by 390). Each size is looked at with every window
open (chat, search, menu, contact). Check: the audit covers eight of these automatically. The rest are looked at in the
browser pane and noted in `docs/QUALITY.md`.

## 6. Optical alignment

Numbers, ruler ticks and labels use tabular figures. Icons are centred by their shape, not their box. Headings of
different sizes share a left edge by their letters, so a large letter gets a small negative margin. Baselines of
neighbouring text columns line up. Check: draw a vertical line down a stack and look.

## 7. Rest

Things that move start and end on aligned positions. At rest, transforms are whole device pixels, so text and picture
edges are crisp. An animation never stops on a half step between two states: a settle takes it to the nearest whole
one. Check: stop at ten random scroll points. Each looks like a designed frame.

## 8. Safe zones for rendered media

Films, GIFs and share images keep text and faces inside the title safe area: 90 percent of the width and height, 80
percent for captions. Per format: 16:9 film, 9:16 vertical, 1:1 square, 1.91:1 share image (1200 by 630). The
important part of a share image sits in the centre 630 by 630 so a square crop keeps it. Check: draw the safe box on a
contact sheet of frames and look at the worst frame.

## 9. Touch

Every control has a hit area of at least 44 by 44 pixels, with 8 pixels between neighbours. Controls at the screen
edge keep the safe margin. Check: the audit's keyboard and look passes, and a thumb test on a real phone when one is
available.

---

*Written 2026-12-20 on the owner's request. The rule is in `P4INZ_RULES.md` (rule 18). The audit checks skills 1 and 4
today; the other checks are by eye until they get an automatic test of their own.*
