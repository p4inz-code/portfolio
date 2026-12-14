# Prototype 04 plan: the workspace, made only from custom parts

*Written 2026-12-08 while the owner was offline. This is step 3 of rule 3 (the plan). Nothing here is built yet beyond
prototype 03. Nothing is pushed. Questions without an answer stay open in section 9.*

## 1. What it is

Prototype 04 is the Home page as a workspace: a title bar with the menu and two switches, the hero (the owner's photo
as particles with the giant word behind it), the project index with the 3D desk panel, windows you can drag (chat,
command palette, project preview, contact) and a taskbar for minimised windows. Prototype 03 already has the hero,
the curtain, the walkthrough past five screens, the Violet and Saffron palette, the metal material, and the particle
reactions. Prototype 04 adds the shell, the windows and the full set of custom parts.

## 2. Rules and skills used

Rules from `P4INZ_RULES.md`: 1 (nothing made by the system, previews included), 2 (no template look), 3 (this order),
4 (questions), 5 (nothing fake), 6 (writing), 8 (say what was checked), 11 (access), 13 (use skills).

Skills used so far: `no-slop-ui` (banned patterns) and `better-typography` (type rules). Planned for the build:
`better-accessibility`, `better-motion`, `better-colors`, `anti-slop` and a design critique pass before the owner reviews.

Where a skill and the owner's rules disagree, the owner's rules win. Examples: `no-slop-ui` suggests shadcn, Lucide and
Inter as starting parts, but rule 1 and rule 2 say parts are our own and icons are drawn, not taken from a pack.
`no-slop-ui` bans gradient backgrounds as decoration, and the metal material is exactly that by appearance, so it
stays flagged as an open exception (`docs/RULE2_EXCEPTION_DRAFT.md`).

## 3. Where prototype 03 stands against the rules

Checked with `node demo/lint.mjs` (it reads the demo files for native controls, `title` hints, gradients, shadows,
big rounding, emoji, em dashes and stock words):

| Result | Detail |
|---|---|
| Prototype 03 | 0 failures. The CSS gradients are gone (the grid is an SVG pattern, the corner marks are clipped shapes). The shaded hand, which used a gradient and a drop shadow, was removed |
| Prototypes 01 and 02 | 4 warnings from their shaded hand. They are older and superseded by 03, so they stay as a record |
| Not caught by the lint | The metal material (a shader), the cell trail, text contrast on top of the metal, and whether every control works with a keyboard. Those are checked by hand |

Typography, after `better-typography`: no faux bold (single weight faces are used at weight 400 only), unitless
line heights, `rem` sizes, tabular numbers on the live readouts, balanced headings, and sentence case captions.

## 4. The custom parts set (rule 1)

One small set, built once, reused by every screen. None of these uses a browser select, range, colour input, check
box, `alert` or `title`.

| Part | What it does | Built in 03? |
|---|---|---|
| Hover hint | Shows a short text on hover and on keyboard focus, in our look. Replaces every `title` | No |
| Switch | Two states, each with a word, for theme, sound and reduce motion | No (placeholder labels only) |
| Check box | A square with a cut corner, with a word for its state | No |
| Number box | A value with a draggable label, arrow keys and typing | No |
| Slider | A tick scale with a marker, for volume and detail | No |
| Drop-down | A list that opens in place, for the palette | No (palette buttons today) |
| Menu | The title bar menu and a context menu | Title bar links only |
| Message box | Our own confirm and notice, never `alert` | No |
| Scroll bar | Thin, themed, inside windows | No |
| Window frame | Title bar, drag, resize, minimise, close, focus ring, keyboard move | No |
| Text field and text area | For the contact window | No |
| Rail icons | Drawn by us on one grid | No |
| Cursor trail, cut corners, progress ruler | Signature marks | Yes |
| Curtain and hand | The opening | Yes (hand style still open) |
| Kany | The rail cat | No (needs the owner's reference) |

## 5. Build order (small steps, each tested in the real page)

1. **Parts page** in `demo/parts/`: every part in every state, dark and light, with the hint, switch, number box, slider, drop-down, menu, message box and scroll bar. Tested with keyboard only, contrast numbers, and a screen reader name check.
2. **Shell frame:** title bar, menu, two switches, taskbar. Tab order and focus ring tested.
3. **Windows:** frame behaviour with drag, resize, minimise, close, and keyboard movement with the arrow keys. Focus returns to where it was.
4. **Window contents:** the chat window uses the real chat answers read from the data, the palette window searches real pages, the project preview reads `projects.ts`, the contact window uses real contact choices only (email, Discord, GitHub issues).
5. **Hero and walkthrough** from prototype 03 inside the shell.
6. **Desk panel:** grey placeholder boxes until the owner's `.glb` files arrive, then swapped.
7. **Kany:** a grey placeholder shape that follows the cursor and reacts to rail clicks, until the reference is sent.
8. **Sound:** none until the free files are picked and licences are logged. The switch exists and works on silence.
9. **Phone layout:** top bar and bottom taskbar, fixed panels, a still image for the 3D.

Each step ends with a short list of what was checked and what was not, and a screenshot.

## 6. Tests and checks

- `node demo/lint.mjs` on every step. It will be extended to scan for `tabindex` above 0, missing labels on controls, and `setTimeout` used to fake loading.
- Contrast of every text colour against the lightest and darkest pixel of the metal, not only the base colour.
- Keyboard only: every control reachable, every window movable, no trap, the curtain skippable.
- Reduce motion and the system setting: no curtain, no walkthrough flight, a still frame of the metal, no cursor trail.
- WebGL off: the page shows the flat palette, the still image and the written content.
- Frame time: the readout stays above 50 fps on the owner's machine, and the governor lowers detail when it does not.
- Writing: the lint plus a read of every visible string. Nothing invented: no version, count or date that is not read from the data.
- An axe run per state, run with `npx @axe-core/cli`. Not run yet.
- Not verified until someone does it: a real screen reader pass, a real phone, a weak laptop.

## 7. Not included in prototype 04

- Real 3D desk models (owner is making them). Sounds. Kany's final drawing. The final hand.
- The case study pages and their lighter entrances (a later prototype).
- The reading typeface (open, see section 9).
- Deploying anything. Everything stays in `demo/` and on the local branch.

## 8. Typefaces tested (all SIL OFL 1.1, files in `demo/fonts-test/`; the two chosen faces are committed with their licences, see `docs/LICENCE_LIST.md`)

| Face | Use | Verdict from the specimen sheet (`demo/fonts.html`) |
|---|---|---|
| Commune Nuit Debout | Giant word and chapter names | Works very well. Tall poster letters that fill the height. **Chosen by the owner** |
| Fliege Mono | The hero sentence, small text, numbers | Works. A variable font, 34 KB. **Chosen by the owner** |
| Format 1452 | Reading text | **Rejected for sentences.** Its full stop is drawn as a ring, so "products." reads as "productso". Usable only for short names without full stops |

## 9. Open questions (rule 4: options, one recommended)

1. ~~Reading face~~ Settled in part on 2026-12-08: the owner kept Commune and Fliege Mono. Fliege Mono sets the sentences, which I chose and the owner can reverse. Still open: whether long text (a paragraph of several lines) is comfortable in a mono face. To be checked on the first long page, such as a case study.
2. **Hand style.** (a) Ink line art, redrawn by an illustrator or from a reference. **Recommended.** (b) Silhouette. (c) A modelled 3D hand later. The shaded hand is removed, it breaks rule 2.
3. **Kany.** (a) The owner sends a reference and I draw three directions. **Recommended.** (b) A simple shape first. (c) Skip.
4. **Rule 2 exception for the metal.** (a) Approve the draft line. **Recommended.** (b) Replace the metal with a flat colour and grain only. (c) Decline. Needs the owner and the head developer.
5. **Windows.** Do they remember their place between visits? (a) Yes, in the browser only, for the session. **Recommended.** (b) No. (c) Yes, forever. Arrow keys to move is proposed.
6. **MINK.** A palette and the terminal capture. (a) Pick from the five palettes. **Recommended.** (b) Draw a sixth. The capture needs the owner's OK to record.
7. **Sound.** (a) Stay silent until picks are approved. **Recommended.** (b) Start with a few synthesised ticks made in code, no files. (c) Wait for recorded files.
8. **Light theme.** It works but is the weaker look. (a) Keep and polish after dark is final. **Recommended.** (b) Dark only. (c) Light equal priority.
9. ~~Photo cut-out~~ Settled on 2026-12-08: the hero is the studio logo disc, no photo. Open: a larger original of the logo for a sharper disc (the GitHub picture is 460 pixels).
10. **3D tier numbers.** (a) Fix them after measuring on the owner's machine. **Recommended.** (b) Set 60 fps as a hard floor now.
11. **The remaining questions from the plan** (section 11.1 of `REDESIGN_PLAN_2026-12.md`): about 30 are still open, including density, corner and edge details, motion amounts and the per case study palettes.

## 10. What was done while the owner was offline (2026-12-08)

- Downloaded three open typefaces into a local test folder (22 KB, 15 KB and 34 KB web files, with their licence files) and built the specimen sheet.
- Wired Commune and Fliege Mono into prototype 03, removed the CSS gradients and the shaded hand, and added the lint.
- Wrote this plan, the rule 2 draft and the typeface notes. Pushed nothing. Changed no file outside `demo/` and `docs/`.
