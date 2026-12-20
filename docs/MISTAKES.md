# Mistakes, and what stops each one now

Read this before starting work (P4INZ_RULES.md, rule 16). Newest first.

| Date | What happened | Why | What stops it now |
|---|---|---|---|
| 2026-12-20 | The new Status page dropped to 55 fps on desktop while scrolling | The strip reveal animated `clip-path`, which repaints | Test against clip-path transitions; speed matrix on every changed page before release |
| 2026-12-20 | I told the owner the dark mode glow was on the cursor; it was on the product icon and the gold buttons | I assumed instead of searching the styles | Search the code for the thing before describing it in a question |
| 2026-12-20 | Site versions fell behind GitHub (BeamDrop v4.2.0, Kanvaz v9.9.15) | Versions were set by hand | Run `node tools/gen-release-history.mjs` and compare versions with GitHub before every release |
| 2026-12-20 | A helper that did not exist was called in the main page loop, so the 3D page drew nothing (caught before release) | The edit was never run in a browser before I looked at the result | `npm run audit` reports script errors on the main page; take frames of the real page after any change to the camera code |
| 2026-12-17 | The Work page "stuck" on a mouse wheel; my test showed nothing wrong | On a display scaled to 150% the page is told a notch is 66.7 px, so it read the mouse as a trackpad. My test browser reported 100 | Wheel notches are counted in device pixels (test); `flick` test at a scaled display: 1, 2 and 3 notches move 1, 2 and 3 screens |
| 2026-12-17 | The drifting pieces on Support ran behind the text on tablets | I faded them for phones only; the contrast check cannot see through a canvas | Look at phone, tablet and desktop screenshots of any page with a moving backdrop |
| 2026-12-17 | The resume called BeamDrop an "iOS and Android app" on the live site and in every download | A claim written without checking the release files | Test on resume platforms; check claims against the release assets |
| 2026-12-17 | Raw links and a browser button showed in the middle of the Kanvaz page, and its phone menu did not open | The page had a section with the menu's id | `tests/site-rules.test.ts` (ids), `npm run audit` (looks) |
| 2026-12-17 | I reported the buttons as audited while that raw button was on screen | The check clicked buttons and never looked at them | The looks audit reads how every visible control is drawn |
| 2026-12-17 | The Work page stuttered and moved too fast after a "sharper on 4K" change | Bigger card pictures and a denser screen were shipped without measuring at the owner's window | Test "the Work page stays light"; measure with `/work/?debug` before and after |
| 2026-12-17 | One frame froze on the Work page at the Nexus card | Its icon was an SVG with gradients, built by the graphics process on first paint | Test on Work icons |
| 2026-12-17 | I said the site drew its own scroll bars while boxes inside pages still had the browser's | Chrome drops the custom rules where `scrollbar-width` is set | Test on scroll bar styles |
| 2026-12-16 | An error window from the test browser appeared on the owner's screen | A browser profile path was relative | The audit makes its profile with a full path in the temp folder |
| 2026-12-16 | A disc animation was changed the opposite way to what was asked, and the wrong particles were removed | I guessed which thing was meant | Confirm the element from the owner's screenshot or recording before changing it |
| 2026-12-16 | Early notes with a private address and computer paths sat in the public repository | Notes were committed without reading them as a stranger would | Test on private strings; scan the release diff before every push |
