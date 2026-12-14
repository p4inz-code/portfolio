# Custom cursor: design and plan

Asked for by the owner on 2026-12-14. **Waiting for the owner's OK on the refined Shard.** Do not build before it.

Try page: http://127.0.0.1:4340/demo/cursor/try.html (start the preview server first). It gives a text to copy, headed `MY SHARD`.

## What went wrong last time
The site had a custom cursor before: a dot with a ring and a word that changed. It was removed (see `changelog.ts`, "Removed: custom cursor") because it looked like a generated site, was hard to use and cost speed. This design keeps none of that: no ring following the mouse, no lag, no labels.

## The design
**Picked on 15 December: the Shard, no click spark.** The owner then asked for it to be refined from real references: clean, sharp, bevelled, with a drop shadow. That version is waiting for their OK.

- Proportions follow Windows' own pointers, extracted from this PC and compared (`aero_arrow`, `arrow_r`, `larrow`): straight left edge, 45 degree right edge, hot spot exactly at the tip.
- The bevel is four flat shades cut around a face, lit from the top left. No gradients.
- A soft drop shadow, down and to the right: one blurred copy of the outline.
- A double size drawing is used on sharp screens (`image-set`), with the plain one as fallback.
- Over links a small cut chip appears. Text, drag and held use the same cut.
- Violet in the light theme, saffron in the dark theme. The browser draws the images, so there is no lag.

Needle, Paw and the spark were dropped.

## Build steps, after the OK
1. Move `demo/cursor/cursor.js` into the site as one script.
2. Call `apply(theme)` on load and on every theme change.
3. Mouse only: touch screens get nothing. Forced colours mode keeps the system pointer.
4. Add a pointer switch to the side rail, beside sound, so a visitor can turn it off. Remember the choice and list the new stored key in the Privacy page.
5. No click spark: the owner declined it.
6. Every element that sets its own `cursor` in CSS must use the matching shape. Search the built CSS for `cursor:`.
7. The content security policy already allows `data:` images (`public/_headers`). Check the console after the build.
8. Update the Accessibility page: the site changes the pointer, and how to turn that off.

## Cost and risk
About 2 KB per drawing, built in the browser from a few points, no library, nothing running while the mouse is still. The cost is real though: a custom pointer replaces a visitor's own large or coloured system pointer. The switch in step 4 is the answer to that.

## Checked
All drawings load in both themes. Links, buttons, text boxes and the drag strip each get their own shape. Looked at in a hidden browser, light and dark.

Not checked: how the pointer itself feels with a real mouse (a screenshot cannot show it), sharpness on a high resolution screen, Firefox and Safari. If the drawings look soft, export PNGs at twice the size and use `image-set()`.
