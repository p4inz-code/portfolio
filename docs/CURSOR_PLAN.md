# Custom cursor: design and plan

Asked for by the owner on 2026-12-14. **Waiting for the owner's pick.** Do not build before it.

Try page: http://127.0.0.1:4340/demo/cursor/try.html (start the preview server first). It gives a text to copy, headed `MY CURSOR`.

## What went wrong last time
The site had a custom cursor before: a dot with a ring and a word that changed. It was removed (see `changelog.ts`, "Removed: custom cursor") because it looked like a generated site, was hard to use and cost speed. This design keeps none of that: no ring following the mouse, no lag, no labels.

## The design
The browser draws our own images as the pointer, so it sits exactly where the mouse is. Shapes: point, link, text, drag and held. Colours follow the theme, each with an outline so it stays visible on any background.

| Choice | What it is |
|---|---|
| Shard (suggested) | One thin sliver, no inner lines, 2 px outline. A small saffron chip over links. Redrawn lighter on 15 December |
| Needle | A needle that matches the rail's thread. Pulls a thread over links |
| Paw | Kany's paw. Cutest, least exact |
| Normal | The system pointer stays |

Separate choice: four small chips fly out on a mouse click.

## Build steps, after the pick
1. Move `demo/cursor/cursor.js` into the site as one script, keeping only the chosen set.
2. Call `apply()` on load and on every theme change.
3. Mouse only: touch screens get nothing. Forced colours mode keeps the system pointer.
4. Add a pointer switch to the side rail, beside sound, so a visitor can turn it off. Remember the choice and list the new stored key in the Privacy page.
5. Spark stays off when Motion is off or the system asks for reduced motion.
6. Every element that sets its own `cursor` in CSS must use the matching shape. Search the built CSS for `cursor:`.
7. The content security policy already allows `data:` images (`public/_headers`). Check the console after the build.
8. Update the Accessibility page: the site changes the pointer, and how to turn that off.

## Cost and risk
A few hundred bytes of drawings, no library, nothing running while the mouse is still. The cost is real though: a custom pointer replaces a visitor's own large or coloured system pointer. The switch in step 4 is the answer to that.

## Checked
All drawings load in both themes. Links, buttons, text boxes and the drag strip each get their own shape. Looked at in a hidden browser, light and dark.

Not checked: how the pointer itself feels with a real mouse (a screenshot cannot show it), sharpness on a high resolution screen, Firefox and Safari. If the drawings look soft, export PNGs at twice the size and use `image-set()`.
