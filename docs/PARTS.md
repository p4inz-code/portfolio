# The parts that are not pages

Built 2026-12-14 as previews, after the owner's go: minimal and alive, in the main page's square cells, with a side rail and a pixel cat. Code in `demo/parts/`. Waiting for the owner's review.

## What is there
- **Live cells** behind every preview page: a sparse field that drifts, a few falling columns, and cells that lean away from the cursor. The main page keeps its own.
- **Motion switch** in the header. Off stops the field, the cat's walking and the assembling windows.
- **Side rail**: chat, search, contact, then Email, GitHub, LinkedIn, Discord, Instagram and copy link, then sound and the privacy counter. On phones the bottom bar has Menu, Chat, Search and Contact, and the links are in Menu.
- **Kany**: a pixel cat drawn in code. Climbs the rail to the control you use, sits on a ledge, watches the cursor, blinks, flicks its tail, sleeps after a while, purrs (in words) when petted. Hidden on phones while a sheet is open.
- **Windows** for chat, search and contact: they assemble out of cells, can be dragged or moved with arrow keys, minimised and closed. Escape closes the top one and returns focus.
- **Chat**: the live site's own answer engine, bundled by `demo/parts/make-answers.sh`, taken from the branch with the old studio name removed. The live build would call `/api/chat` again, which also has the AI fallback.
- **Privacy counter**: measured in the visitor's browser (other sites, known trackers, cookies, load time, layout shift).
- **Page not found game**: Signal Runner with the same rules, drawn in cells, the broken disc as the runner.

## One change from the 8 December plan
The plan had a desktop taskbar. With the side rail back, the two said the same things, so the rail does both jobs. Minimised windows show as a small square on their rail button.

## Sound: waiting for your approval
The switch is built and remembered. No sound file has been downloaded or added. Candidates, licences as listed on those pages (not checked inside the downloads):

| For | Candidate | Licence listed |
|---|---|---|
| Clicks, open, close, minimise | [Kenney, Interface Sounds](https://kenney.nl/assets/interface-sounds), 100 files | CC0 |
| Kany's purr | [OpenGameArt, cat purr meow](https://opengameart.org/content/cat-purr-meow) by Kerzoven | CC0 |
| Kany's purr, second choice | [BigSoundBank, cat purr 0436](https://bigsoundbank.com/cat-purr-s0436.html) | CC0 |

To approve: name the source and I pick and trim the files for you to hear.

## Open
- Your blueprint for the cat, if you want it different.
- Deeper design of the main page, later, as you said. The curtain belongs to that.
- Policy pages still describe the current site (stored keys, command palette wording).

## Checked
13 pages at 375, 768 and 1280 wide: nothing wider than the screen, all parts present, the whole rail visible at 760 tall. Chat answered from the engine, search filtered, Escape returned focus, the counter read zero, the game ran and ended, phone sheets opened. No console errors.

Not checked: a real phone, a screen reader, very short screens (under 700 tall), sound.

## Added after the owner's 14 December notes
- Real icons: 18 apps use the icon from their own repository (`demo/pages/icons/`). The 11 without one show an empty square. DocFlow's only icon is the default one from its build tool, so it is left out. GitHub, LinkedIn, Discord and Instagram use their own marks from Simple Icons (CC0, `demo/parts/brands/`).
- Kany is drawn in the site's colours: ink violet or cream fur, saffron eyes and collar, the broken disc as the tag, three cracks on the forehead. A particle version is the second choice.
- On the main page, after the hero the camera waits while the disc fades and P4INZ gains depth and turns, drawn in steps like hand animation. A click on a project in the list still lands on it.
- To use your own animation instead: export it from Maya or Blender as a GLB file with the animation baked in, keeping the letters as separate meshes. A short PNG sequence with transparency also works.
- Phones: the background field stands still, windows appear without the flying cells, the cat updates half as often, and the main phone image went from 376 KB to 53 KB. The chat answers (317 KB) load only when the chat is first used.

Not checked: a real phone, a screen reader, the 3D word on a slow computer. The meow has not been listened to.
