# Redesign plan: one theme per case study, built from references

*Written 2026-12-08 and updated the same day as the owner answered questions. Status: **planning stage. Nothing in
this plan is built and nothing in it is deployed.** The two live bug fixes (header chip, scroll judder) shipped as
v5.65.0 and are the only change to the live site. The owner's decisions are in section 12. What is still open is in
section 15. A one page summary is in section 0.*

This follows `P4INZ_RULES.md` (rules 2, 3, 4, 5, 6, 8, 9, 11, 12) and the owner's own method in
[`p4inz-code/reference-engineering`](https://github.com/p4inz-code/reference-engineering).

## 0. Where we are (end of 2026-12-08)

**Decided** (full wording and dates in section 12):

- The site is **a workspace of P4inz**: an app style shell around the page, with a 3D desk as the large live panel on Home. Phones get fixed panels and a still image of the desk.
- Home: left aligned hero with the owner's photo as a point cloud and the giant word **P4INZ** behind it, the hero sentence kept without italics, then a project index with the live 3D panel. No scroll choreography.
- Five featured projects: Kanvaz, Pursue OS, Project Ascent, Painz Browser and MINK. **Seven themes**, one per case study (Nexus and Mission OS keep theirs).
- Moments: the **curtain swipe with a drawn hand** on Home (full, every visit, about 1.5 s, skippable), a different lighter entrance on each case study, **Kany** the rail cat (animated SVG, follows the cursor, reacts to rail clicks, walks the rail and a ledge), small quiet sounds on by default with an off switch.
- Shell: title bar with the menu (Work, 3D and VFX, About and Resume, Status, Contact) and the theme and sound switches; a taskbar for minimised windows and the chat and command palette buttons; draggable windows on desktop (chat, command palette, project preview, contact).
- Rules: one sharp corner on cards and square elsewhere, no italic accents, light first with a dark theme for every theme, WCAG 2.2 AA, no analytics, every URL kept, Astro stays, frozen after launch: type, palettes, layout. No deadline.
- The owner makes the 3D assets from `docs/3D_ASSET_BRIEF.md`.

**First prototype** (not started, waiting for the owner's word): one demo page in a `demo/` folder, never deployed, with the five palette winners switchable and the four hand styles for the curtain. Reviewed live in the owner's Chrome with a checklist.

**Still open:** the palette pick, the hand style, Kany's sketches and reference, the window details, the MINK palette and capture, the sound approvals, the desk look, the content plans for About, Work and 3D and VFX, and about 30 of the 44 original questions (section 11.1 lists each).

**Process rules in force:** no push of design until the owner passes it; no assumptions, every important question is asked; when planning is done and the build is ready I remind the owner to **open a new chat for the build**.

## 1. What this is

Every case study gets its own palette and its own custom theme (seven, since MINK joined on 2026-12-08). A theme here is more than colour. It is
the colours (dark and light), the type, the shape of corners and edges, the motion, the live background,
one signature element that belongs to that product, and its own custom controls.

Before anything is designed, the references come first. The owner sent a first batch on 2026-12-08, filed and audited
in section 13. More can come. I file them, audit them, extract written rules from them, and only then draw anything.

**What it is not:** a restyle by eye, and not a second round of "add some glow". The site fails the rules
file today (see section 3), and the plan fixes that by working from evidence.

## 2. Where things stand (checked 2026-12-08)

| Thing | State |
|---|---|
| Live site | v5.65.0 on `main`, `design-lab` and `v5-astro`: the header chip fix and the scroll judder fix only, with the look unchanged. Everything else in this plan is unbuilt |
| Parked work | Local branch `redesign-plan`, commit `7be88fb`: the same two fixes plus removal of frosted glass, glow, pill buttons and evenly rounded corners. Only the fixes and three stock-word rewordings were taken to live. The design removals are not pushed and not approved. Its copy of the fixes overlaps the live ones, so this branch needs rebasing on `main` before any reuse |
| This plan and the references | Also on `redesign-plan`, not pushed. The references folder is `references/` (recordings stay local, not in git) |
| Case study pages | Kanvaz, Nexus, Pursue OS, Mission OS, Project Ascent, Painz Browser. Kanvaz, Nexus and Ascent have live backdrops. Pursue OS and Mission OS have lighter ones. Painz Browser has none yet. **MINK has no case study page yet** and the owner wants one, so the plan has seven themes |
| Palette study | `portfolio-redesign` branch `redesign-lab`, page `/palettes/`. Five category winners with dark and light. Not chosen from yet |
| Reference libraries | `docs/REFERENCE_LIBRARIES.md`, ten verified libraries. A starting list, not a choice |

## 3. Audit: how the site looks today

The owner asked whether it looks vibe coded. My honest answer: **yes, in the details, even though the content is real.**
The words, the project data and several ideas (the scrambling numbers, words that light up with scroll, a
version rail that follows you) are specific to this site. The surface is not. These are the tells, measured
in the source on 2026-12-08:

| Tell (rule 2) | Found | Notes |
|---|---|---|
| Frosted glass | 16 `backdrop-filter` declarations, plus a theme layer that made every card 50% transparent glass with `!important` | Removed on the parked branch |
| Glow | 24 glow shadows (purple halos on stars, dots, rails, status lights) | Removed on the parked branch |
| Pill buttons and even rounding | Radius tokens of 6, 12, 16, 20 and 100px, and 68 uses | Set to one 2px corner on the parked branch |
| Gradients | 150 gradient declarations, including soft purple, blue and pink blobs behind the scenes | Blobs hidden on the parked branch. The rest need a decision |
| Three equal cards in a row | The home hero list ("Spot the gap, Build it, Ship it") and several grids | Not touched. Needs the redesign |
| Fade-up on everything | Text bodies and pictures slide and fade into place on most sections | Partly fixed (see below). Needs a motion language |
| Hover lift | 4 | Removed |
| Stock icon pack | The side rail icons are Feather-style paths and the brand glyphs | Not touched. Needs custom icons |
| Native hover hints | 24 `title` attributes. Rule 1 says hover hints must be ours | Not touched. Needs a custom hint |
| One purple accent, one card style, one section recipe | Every page repeats eyebrow label, big heading, intro, grid of cards | The deepest tell. Only the redesign fixes it |

What makes a site read as designed by the top 1% is not more effects. It is a point of view that shows in
a few unexpected, consistent decisions, restraint everywhere else, real product imagery as the hero, and craft
at pixel level. This plan builds those four things, in that order.

### Scroll jitter: cause found

The jitter is real and it has one cause. A scroll-linked animation is smooth only when it animates `opacity`
or `transform`, because the browser can run those on the GPU while it scrolls. These animations were
animating `clip-path`, `filter: brightness`, `background-position`, `left` and text `color`. Those run on
the main thread, one frame behind the scroll, so the picture shakes against the page. They sit in the home
showcase, the work deck and the hero. The parked branch swaps all of them for opacity and transform and
holds the width of the counting numbers so they stop reflowing. **Shipped in v5.65.0.** Two small main-thread animations are left on purpose and listed in section 14: the project name outline fill (`clip-path` on one line of text) and the SVG cable draw (`stroke-dashoffset`).

A headless measurement showed no dropped frames (16.7ms steady, no long tasks), so the shaking only shows on
a real screen with real wheel scrolling. The fix is therefore proven by cause, not yet by a frame trace on
the owner's machine. Open item for the owner: say which browser, device and page it happened on.

### Header chip overlap: cause found

The "01 | 04 Kanvaz v9.9.7" chip was placed at 72px from the top. The header is 85px tall at 1280px wide, so it
overlapped the lower 13px. It now starts at the header's measured bottom edge. **Shipped in v5.65.0.** Checked in the owner's Chrome with a 1096px frame: header bottom 84.6px, chip top 85px, no overlap.

## 4. The method: the owner's reference pyramid, applied here

| Layer | Question for this redesign | What I collect |
|---|---|---|
| 1 Function and context | What does each visitor need from each page? | Task analysis per audience (recruiter, client, user of the product, fellow developer) in the format from the UI/UX guide |
| 2 Scale and proportion | How dense is each page, and what is primary, secondary, tertiary? | Information hierarchy and density notes from the references |
| 3 Stage-appropriate | Which stage are we in? | Right now: direction and rules. Not final art |
| 4 Governing rules | What are the written rules? | At least 5 rules per case study, from at least 3 different references, plus what the theme never does |
| 5 Contextual conditions | Where is it read? | Phone in daylight, laptop at night, a recruiter's second monitor. Light and dark both tested |
| 6 Behaviour and construction | How do the best sites move and behave? | Motion references and how each effect is built (composited or not) |
| 7 Precision detail | What are the craft details? | Type setting, rule weights, corner cuts, icon drawing, number formatting |

The steps, from the case study format in the owner's repo:

1. **Project brief** (`01_project`): one page per case study. What it is, who it is for, what it must feel like.
2. **Reference audit** (`02_reference_audit`): every reference you send gets one row: what it is, which layer it serves, which question it answers, what we take, what we refuse.
3. **Analysis** (`03_analysis`): patterns across references, written as rules with numbers (sizes, ratios, durations, contrast), not adjectives.
4. **Counterfactual** (`04_counterfactual`): for each rule, what would the site look like without it, and what would the default template do instead. This is how we catch a rule that is really a habit.
5. **Gate:** the owner reads the rules and says go. No design before this.

## 5. Reference intake: what to send

Send references in any form. Links, screenshots, a folder, a Kanvaz board, a PureRef file. For each one, one line
if you can: what you like about it. I will do the rest. I will file them like this:

```
REF-001  name or link
LAYER:   1 to 7
SERVES:  home | kanvaz | nexus | pursue-os | mission-os | ascent | painz-browser | all
QUESTION IT ANSWERS: one sentence
TAKE:    what we take (a number or a behaviour, not a feeling)
REFUSE:  what we do not take
```

Good reference sets have a few of each: a whole site, a single component, a type specimen, a colour use,
a piece of motion, and a thing from outside web design (print, instruments, packaging, game UI, a film title
sequence). The best themes come from the last kind.

Reference libraries and tools I looked up are in `docs/REFERENCE_LIBRARIES.md`. They are tools to build
with, not references for how to look.

## 6. One theme per case study: what each must define

Every theme defines the same eleven things, so the pages are consistent in structure and different in character.

1. Palette, dark and light, built and tested with the palette study scripts (contrast 10:1 text, 7:1 secondary, 4.5:1 faint and accents, colour-blind gap)
2. Type pairing (display, text, mono) and the scale
3. Corner and edge language (for example, cut corners, square, one sharp corner)
4. Rule and line weights, and how a section starts
5. Motion language: what moves, how far, how long, and what never moves (compositor-only)
6. Live backdrop: one scene, strokes and flat fills only, pauses with the motion switch
7. One signature element that belongs to the product
8. Own custom controls (rule 1): hint, switch, any selector the page needs
9. Imagery rule: real captures only, how they are framed in light and dark
10. Icon set drawn for this theme, not taken from a pack as it comes
11. What it never does (written down, checked in the lint)

**Starting hypotheses, to be tested against your references, not decided:**

| Case study | Register | Hypothesis to test | Evidence to collect first |
|---|---|---|---|
| Kanvaz | Focused working tool | Take the product's own UI tokens. A neutral stage so the artists' pictures carry the colour. Signature: tick scales and crop marks from its design rules | `docs/DESIGN_RULES.md` and the app's themes in the Kanvaz repo, the README palette (amber, violet, teal, red) |
| Nexus | Calm, secure, private | A vault should feel like a vault: dense, matte, little colour, one warm signal. Signature: a lock state that animates once | The Nexus v11 design deck, its Windows app palette |
| Pursue OS | Investigation, evidence | A case file: paper and ink in light mode, a graphite board in dark. Signature: an evidence thread (a line that links items) | Its terminal and browser screens, the OSINT tools investigators actually use |
| Mission OS | Quiet, hardened Linux | Debian and KDE Plasma are the references. Avoid terminal green on black, it is the first cliché. Signature: a boot or install detail | Plasma and Debian branding rules, the installer screens |
| Project Ascent | Hard, fair, pixel | Use the game's own brand board and per-act palettes, drawn from the repo's `docs/brand`. From the palette study, Chestnut Sprite or Sepia 1-Bit fit the category. Signature: a level that rebuilds | The brand board, the eight act skies, real captures |
| Painz Browser | Quiet, private | Use the product's own eight palettes (Fracture, Bone, Mocha, Gruvbox, Nord, Tokyo, Terminal, High contrast). Signature idea: the page itself switches between them, with a custom switch, so the theme is a live demo of the product. The shard backdrop (called Fracture) is designed in a scratch script and not built | `design/` in its repo: brand sheet, WORDING, palettes |
| MINK | A language, exact and fast | A compiler is built on rules, so the theme should feel like a specification: ruled tables, a grammar diagram, one precise monospace. The logo is a line drawing of a mink, so thin line art is the signature. Avoid the dark editor look every language site uses. Signature idea: a line that is a program being compiled | The docs site and its design, the mink line logo, real compiler output, the benchmarks page. Facts (v1.0.5, 3,640 tests across 100 suites) re-checked against the repo when the page is written |

## 7. The shared system under the themes

- **One theme layer.** Each case study sets a `data-scene` value. A scene file defines the eleven items above as tokens and components. The base site defines almost nothing visual itself.
- **Home page.** Decided on 2026-12-08, see section 12: left aligned hero, no three card row, a project index with a live 3D panel, inside the app shell.
- **Components built once** and reused (rule 1): hint, switch, check box, number box, slider, menu, message box. The site needs few of these, so the set is small.
- **Motion rules.** Scroll-linked animation uses `opacity` and `transform` only. Anything else is allowed only on a time-based animation, never on scroll. One easing set. Reduce motion and the pause switch turn all of it off.
- **Type.** Self-hosted font files only. The live site's security policy allows its own files and Fontshare, so Google fonts would have to be downloaded and served from the site, as Jersey 10 already is.
- **Writing.** Humanizer rules on every line, checked by a script before each release.

## 8. Order of work and gates

| Stage | What | Gate |
|---|---|---|
| 0 | Owner sends references | Owner |
| 1 | Brief per case study, reference audit | Owner reads the audit |
| 2 | Analysis: written rules per theme | Owner says go |
| 3 | Counterfactual, then design previews in `demo/` (never deployed), first the combined palette and curtain page, then the hero point cloud, then Kany, then the shell and windows. Custom controls only, sample content labelled, reviewed live in the owner's Chrome | Owner passes each preview |
| 4 | Plan for the build in `docs/`: files, order, tests, what is excluded | Owner says go |
| 5 | Build in small steps, one theme at a time, each checked in a real browser, light and dark, phone and desktop | Each theme passes its checklist |
| 6 | Ship | Only on the owner's word (rule 9) |

## 9. Tests and checks

- **Contrast:** every theme, dark and light, run through the palette study scripts. All text tiers and accents at the listed ratios.
- **Rule 2 lint** (to be written): a script that fails if the source contains `backdrop-filter`, a glow shadow, a radius above 4px, a gradient fill, a hover transform, an emoji, or a `title` attribute used as a hover hint.
- **Scroll check** (to be written): a script that fails if a scroll-linked keyframe animates anything but `opacity` or `transform`, and a frame trace on a real device for the owner's pages.
- **Humanizer check:** dashes, stock words, "not just X but Y", bold mini-headings in bullets.
- **Accessibility:** keyboard use of every control, reduce motion, forced colours, an axe run per page and theme. A real screen reader pass is listed as not done until someone does it.
- **Truth check** (rule 5): every version, count and date on a case study comes from the data or the repo. Screenshots are real captures, or labelled prototype.
- **URL check:** every address that works today still answers with 200 or a redirect after any change. A script reads the sitemap and the old page list.
- **Sound check:** no sound before the visitor's first click or key, the off switch works and is remembered, no sound plays under reduced motion unless the visitor switched it on, every file has a licence entry.
- **Windows check:** every window can be opened, moved, resized, minimised and closed with the keyboard alone, focus returns where it was, and a screen reader is told the window's name and role.
- **3D check:** the scene hits 60 fps on a mid laptop, falls to the light tier or the still image when throttled, and the still shows when WebGL fails. Download sizes against the asset brief.
- **Privacy check:** the page makes no third party request and sets no cookie, and nothing is stored except the theme, the sound choice and a window position.
- **Licence list:** every sound, font, 3D file and library with source, licence and date checked, kept in the repo.

## 10. Not included

- A new logo or brand mark. A new name for anything.
- The smaller projects without their own page (Veris, Obscura, Glint, CrossPort and the rest). They keep a shared card until you say otherwise. MINK is no longer in this list: it gets a case study page.
- Rewriting the content. The facts stay. The words get the humanizer pass only.
- A light-mode photo shoot. The images are the real captures.
- Native app work. This is the website.

## 11. Open questions

Each has two to four options and one recommended, with the reason. Answers get written into section 12.
Anything unanswered stays open.

**A. Direction**

1. **What is the one idea the whole site is built around?** (a) *The workshop notebook*: dated entries, ledger rules, versions as the main thing, because the real asset is that things ship and are checked. **Recommended.** (b) *The instrument panel*: dense, readings and states, like a product dashboard. (c) *The gallery*: big pictures and almost no text. (d) Your own idea.
2. **Should the home page stay a scrolling showcase?** (a) No. An index of projects with their versions and one large live panel. **Recommended**, it is faster to read and cannot jitter. (b) Keep the showcase, rebuild it. (c) A single page with no scroll effects at all.
3. **Density.** (a) Medium: two clear levels of text, generous but not airy. **Recommended.** (b) Dense, like a technical journal. (c) Airy, like today.
4. **Centred hero?** (a) Left aligned, asymmetric. **Recommended**: centred blocks are rule 2's tell. (b) Keep centred. 
5. **The "Spot the gap, Build it, Ship it" row.** (a) Remove it and let the first project do the work. **Recommended.** (b) Turn it into one sentence. (c) Keep.
6. **How many featured projects on the home page?** (a) The four you chose. **Recommended.** (b) Three. (c) All six case studies.

**B. Palettes and themes per case study**

7. **Does every case study get its own palette, as you said?** (a) Yes, six palettes from six sets of references, with the home page neutral. **Recommended.** (b) Six, and the home takes one of them.
8. **Where do the palettes come from?** (a) The product's own colours first, then adjusted for contrast. **Recommended**, it is the truest reference. (b) From the palette study winners. (c) From your references only.
9. **Kanvaz palette.** (a) Neutral stage, product tokens for accents. **Recommended.** (b) Oxblood Orrery or Verdigris and Brass from the study. (c) Your references.
10. **Nexus palette.** (a) Matte and dark first, one warm signal. **Recommended.** (b) Light, paper-like, like a ledger. (c) Your references.
11. **Pursue OS palette.** (a) Case file: paper and ink by day, graphite by night. **Recommended.** (b) Dark only. (c) Your references.
12. **Mission OS palette.** (a) From Debian and Plasma branding. **Recommended.** (b) From the study. (c) Your references.
13. **Ascent palette.** (a) The game's own brand board and act palettes. **Recommended.** (b) Chestnut Sprite or Sepia 1-Bit from the study. (c) Your references.
14. **Painz Browser palette.** (a) Its own eight palettes, switchable on the page. **Recommended**, the page becomes a demo. (b) Fracture only. (c) Your references.
15. **Dark or light first?** (a) Light first, as now, with a full dark theme per case study. **Recommended**, it matches what you asked. (b) Dark first for product pages. (c) Follow the system.
16. **Should a case study's theme change the whole page chrome (header, footer), or only the content area?** (a) Content area plus a thin themed header edge. **Recommended**, so the site still feels like one place. (b) Everything. (c) Content only.

**C. Type**

17. **Type scale approach.** (a) Two families per theme plus a shared mono. **Recommended.** (b) One family per theme. (c) The same type everywhere, colour only.
18. **Display font.** (a) Chosen per theme from the references. **Recommended.** (b) Keep Clash Display everywhere. (c) A serif everywhere.
19. **Italics for emphasis in headings (current style).** (a) Drop them, use weight or a second colour. **Recommended**, the italic accent is a common template tell. (b) Keep.
20. **Numbers.** (a) Tabular figures and a numeric face with character for versions and counts. **Recommended.** (b) Same as body.
21. **Self-host every font?** (a) Yes, files in the site. **Recommended**, it keeps "fonts are the only third-party request" true and fits the security policy. (b) Keep Fontshare.

**D. Shape and surface**

22. **Corner language.** (a) One sharp corner on cards, others square, per Kanvaz's rule. **Recommended.** (b) Fully square. (c) A cut corner on every theme, size varies by theme.
23. **Borders versus fills.** (a) Hairlines and flat fills, no shadows. **Recommended.** (b) Soft shadows for depth. 
24. **Cards.** (a) Use ruled lists and tables where possible, cards only for pictures. **Recommended**, "everything in a card" is a tell. (b) Keep cards.
25. **Backgrounds.** (a) Flat paper or ink with one live scene per case study. **Recommended.** (b) Textured paper grain everywhere. (c) No scenes.

**E. Motion**

26. **How much motion?** (a) One motion idea per theme, nothing else moves on scroll. **Recommended.** (b) Keep the current scroll choreography, made smooth. (c) None.
27. **Reveal on scroll.** (a) None for text. Pictures may arrive by position only. **Recommended**, "fade-up on everything" is a tell and a jitter risk. (b) Keep.
28. **The live scene.** (a) Ambient and scroll-linked, composited only, off in still mode. **Recommended.** (b) Scroll only. (c) Ambient only.
29. **Counting and scrambling numbers.** (a) Keep, with a fixed width, because they are distinctive and honest. **Recommended.** (b) Remove.
30. **Page transitions.** (a) None. **Recommended.** (b) A short, composited slide between case studies.

**F. Imagery and media**

31. **Hero for each case study.** (a) A real capture of the product, large. **Recommended.** (b) A designed illustration. (c) Type only.
32. **Painz Browser pictures.** (a) Keep prototype captures with a clear label until a real build exists. **Recommended**, rule 5. (b) Wait for real captures before publishing the page.
33. **Video loops.** (a) Keep for Kanvaz and Ascent, small, off in still mode. **Recommended.** (b) Remove all.

**G. Icons and custom controls (rule 1)**

34. **Icons.** (a) Draw a small set per theme, on one grid. **Recommended.** (b) Use one open set as raw material and redraw it. (c) Text labels only.
35. **Hover hints.** (a) Build our own hint component and remove every `title` hint. **Recommended**, rule 1. (b) Keep the browser's.
36. **Scroll bar.** (a) Our own, thin and themed per case study. **Recommended**, rule 1. (b) The browser's.
37. **Contact form.** (a) Custom fields and message box. **Recommended**, rule 1. (b) Keep native fields styled.

**H. Writing and truth**

38. **Voice.** (a) Plain, first person, short. **Recommended**, what the humanizer rules ask for. (b) A little more playful on the home only.
39. **Version and date stamps on every page ("written for v9.9.7, checked 7 Dec")?** (a) Yes, from the data. **Recommended**, rule 12. (b) Only on case studies.

**I. Process**

40. **Preview home.** (a) A `demo/` folder in the site repo, never deployed, served locally. **Recommended.** (b) The `portfolio-redesign` branch and its dev server.
41. **Review rhythm.** (a) One theme at a time, you review each before the next starts. **Recommended.** (b) All six, then review.
42. **Which case study goes first?** (a) Painz Browser, it has no theme yet and its own palettes already exist. **Recommended.** (b) Kanvaz, the flagship. (c) Your choice.
43. **What do I do with the parked branch `redesign-plan`?** (a) Keep it as a reference of the template-tell removal, redo the work inside the new themes. **Recommended.** (b) Delete it. *(The fixes it held are live, so this is only about the design removals.)*
44. ~~Interim bug fixes.~~ Answered on 2026-12-08, see section 12.

The questions raised by the first references are numbered 45 to 53 and sit in section 13.6.

### 11.1 Status of the original questions (as of 2026-12-08)

| Q | Status | Q | Status |
|---|---|---|---|
| 1 | Answered: a workspace of P4inz | 23 | Open |
| 2 | Answered: project index with a live 3D panel | 24 | Open |
| 3 | Open | 25 | Open |
| 4 | Answered: left aligned | 26 | Open (one motion idea per theme is recommended) |
| 5 | Answered: remove the row | 27 | Open |
| 6 | Answered: four, then five with MINK | 28 | Open |
| 7 | Answered earlier: every case study gets its own palette | 29 | Open |
| 8 | Open | 30 | Open (entrances are decided, page transitions are not) |
| 9 to 14 | Open (each case study palette) | 31 | Open |
| 15 | Answered: light first | 32 | Open |
| 16 | Open | 33 | Open |
| 17 | Open | 34 | Decide after the first prototype |
| 18 | Partly: the giant word face is an open condensed face from a specimen sheet. Other display faces open | 35 | Open. Rule 1 already requires our own hint |
| 19 | Answered: drop italics | 36 | Open. Rule 1 already requires our own scroll bar |
| 20 | Open | 37 | Open. Rule 1 already requires our own fields |
| 21 | Open (the asset brief and plan already assume self hosted fonts) | 38 | Open |
| 22 | Answered: one sharp corner | 39 | Open |
| 40 | Answered: `demo/`, never deployed | 43 | Open |
| 41 | Answered: one at a time | 44 | Answered: only the two fixes, shipped |
| 42 | Open (Painz Browser was recommended, MINK and the curtain now change the order) | 45 to 53 | Answered, see section 12 |

## 12. Decisions log

| Date | Decision | By |
|---|---|---|
| 2026-12-08 | Every case study gets its own palette and custom theme | Owner |
| 2026-12-08 | Reference engineering first. No push until the owner passes the design | Owner |
| 2026-12-08 | Q44: ship only the two live bug fixes now. Done as v5.65.0 | Owner ("ship the fixes") |
| 2026-12-08 | Scope: not a redesign of the whole UI. A few moments that make the site worth seeing again and again | Owner |
| 2026-12-08 | The site should stay final for at least 2 years with no major change. A rewrite in another language or framework is acceptable if it serves that | Owner |
| 2026-12-08 | When planning is done and the build is ready to start, I remind the owner to open a new chat | Owner |
| 2026-12-08 | Browsing and checks use the owner's Chrome | Owner |
| 2026-12-08 | Q45: the small pictures inside ref-01 are separate references. ref-03 is a hand swiping a curtain to reveal a project (my first reading was wrong) | Owner |
| 2026-12-08 | Q46: the hero object is the P4inz mark made of points, taken from "the one I use for my LinkedIn profile". Which image that is, is still open | Owner, partly open |
| 2026-12-08 | Q47: yes to the rail cat, named Nora or Kany. Not flat: a proper animated SVG that follows the cursor and reacts to every rail icon click. Colours after the palette | Owner |
| 2026-12-08 | Q48: 3D is wanted, mostly 3D. How much and with what fallback is open | Owner, partly open |
| 2026-12-08 | Q49: stack left to me. My recommendation is Astro (see 13.4) | Owner delegated, I recommend |
| 2026-12-08 | Owner standing rule for this plan: no assumptions. Every important question gets asked | Owner |
| 2026-12-08 | Q46 corrected: the hero object is the owner's **photo** as a point cloud, taken from their existing site photo (`public/assets/about/atharva-portrait.webp`). Whether it is the same picture as their LinkedIn one is not confirmed. I tell them before using any other file | Owner |
| 2026-12-08 | Q48: 3D on desktop, a good still image on phones and for reduce motion | Owner |
| 2026-12-08 | Q47 detail: the cat is named **Kany**. It walks up and down the rail and steps onto a horizontal ledge beside the icon you click | Owner |
| 2026-12-08 | Curtain swipe: plays on opening a case study, once on the first visit to home, and each page gets a **different gesture**. Owner wants it to stand out for creativity | Owner |
| 2026-12-08 | The first moments are designed and reviewed one by one, all four (curtain, hero point cloud, rail cat, giant type), curtain first | Owner |
| 2026-12-08 | Q50: giant type is an open condensed face chosen from a specimen sheet | Owner |
| 2026-12-08 | Q52: frozen after launch: type, palettes, layout. Layout may be extended later ("till an extend"), not redone | Owner |
| 2026-12-08 | Q53: stay closest to fojcikdominik.com (principles only, nothing copied) | Owner |
| 2026-12-08 | Hero photo confirmed: the About page portrait (`atharva-portrait.webp`) | Owner |
| 2026-12-08 | Curtain: it plays by itself and the visitor can take over by moving the cursor or dragging a finger. A click or Esc skips it. Longest allowed before the page is usable: about 1.5 s | Owner |
| 2026-12-08 | Curtain hand style: not decided. Ink line art, a 3D hand, the owner's own hand and a silhouette are all prototyped after planning, and the owner picks from the prototypes | Owner |
| 2026-12-08 | Curtain pages: asked "which pages", the owner picked **Home** only. This sits against the earlier answers (every load, a different gesture per page, opening a case study), so it is asked again in section 15 | Owner, conflict open |
| 2026-12-08 | Home curtain: **full every visit**, about 1.5 s, skippable. (Note: this repeats for returning visitors. If it starts to annoy, the shorter repeat version is the fallback.) | Owner |
| 2026-12-08 | Access: the page content, links and text exist from the first frame and can be reached with Tab and a screen reader. The curtain is drawn on top. Reduce motion shows no curtain | Owner |
| 2026-12-08 | 3D budget: two tiers, under 250 KB and under 500 KB extra. The tier is chosen **at run time from connection quality and the phone or device setup**, not fixed. Poor connection or weak device gets the lighter tier or the still image | Owner |
| 2026-12-08 | Kany's look: the owner will send a reference later. No drawing starts before it arrives | Owner |
| 2026-12-08 | Curtain conflict settled: full curtain with the hand on Home only. Each case study gets its own lighter entrance, a different gesture per page, no hand, under 1 s, skippable | Owner |
| 2026-12-08 | Q1: the big idea is **a workspace of P4inz**, the owner's words ("how about we make it like a workspace of p4inz"). Not one of the three options I offered. What "workspace" means in practice is open, see section 15 | Owner |
| 2026-12-08 | Q2, Q4, Q5: home is a left-aligned hero, no "Spot the gap, Build it, Ship it" row, then a project index with one large live panel. The live panel is **fully 3D**, and phones get a static version. No scroll choreography | Owner |
| 2026-12-08 | Home palette: not chosen. The owner wants the five palette study winners on one page and will pick | Owner |
| 2026-12-08 | Q22: one sharp corner on cards, everything else square | Owner |
| 2026-12-08 | Q40: prototypes live in a `demo/` folder in the site repo, never deployed, opened in the owner's Chrome | Owner |
| 2026-12-08 | Q19: drop the italic accent words in headings | Owner |
| 2026-12-08 | Workspace form: **a mix.** An app-style shell around the page (title bar, panels, taskbar of projects) with a 3D desk as the big live panel inside it | Owner |
| 2026-12-08 | Menu entries: Work (projects), 3D and VFX, About and Resume, Status and changelog. Contact was not on the list offered, so where it lives is open | Owner |
| 2026-12-08 | Rail icons: decide after the first prototype | Owner |
| 2026-12-08 | Review: each prototype is a live page in the owner's Chrome plus a short checklist of what is real and what is a placeholder | Owner |
| 2026-12-08 | Contact: a menu entry (full page) and a persistent button in the title bar | Owner |
| 2026-12-08 | Chat assistant and command palette: both kept, restyled as shell panels. Same answers and tests | Owner |
| 2026-12-08 | Sound: small sounds on everything, **on by default**, with an off button in its own style. Browsers block sound until the visitor first clicks or presses a key, so "on" starts at the first interaction, and the first load is silent. Short sounds only, never a loop, and the off setting is remembered | Owner, with a browser limit I will state in the prototype |
| 2026-12-08 | Phone shell: a simple top bar and a bottom taskbar, the 3D desk is a still image | Owner |
| 2026-12-08 | 3D desk: monitors, one per featured project, with real captures; Kany sits on the desk; desk objects from the owner's world (I ask before using any). The photo point cloud is not on the desk list, it stays the hero | Owner |
| 2026-12-08 | Sound plays on: rail and menu clicks, Kany, the curtain swipe, opening and closing panels. Sounds are free files with a clear licence, each checked and listed. Very quiet, short, well under system volume | Owner |
| 2026-12-08 | Case study entrances: my defaults accepted (Painz shards settle, Ascent pixels rebuild, Nexus a lock closes once, Kanvaz a card is dropped on the board, Pursue OS an evidence thread draws, Mission OS a boot line runs). Prototyped, swappable | Owner |
| 2026-12-08 | Kany: owner sends a reference in chat **and** I draw three sketch directions first (answer "3 + 1") | Owner |
| 2026-12-08 | 3D tier rule: connection and device signals first, measured frame rate in the first second as the backup, phones always the still image | Owner |
| 2026-12-08 | Sounds: I shortlist with source and licence, the owner approves each. Nothing unlicensed ships | Owner |
| 2026-12-08 | Desk objects allowed: keyboard and drawing tablet, mug and lamp, a pixel figure from Ascent (the owner approves the sprite), a small 3D render of a project (the owner sends it) | Owner |
| 2026-12-08 | Portrait: use the current 1000 px About portrait for now, a better original comes later | Owner |
| 2026-12-08 | First prototype: one demo page with the five-palette switcher and the four-hand curtain together | Owner |
| 2026-12-08 | Planning is **not** done. The owner wants it very strong and every question asked, no assumptions | Owner |
| 2026-12-08 | Palette direction changed: the earlier five study winners are replaced by five **yellow and purple** palettes (Violet and Saffron, Plum and Mustard, Lilac and Butter, Indigo and Honey, Aubergine and Citron), built in OKLCH and measured. See `demo/palettes-v2.html` | Owner |
| 2026-12-08 | **Home palette chosen: Violet and Saffron** | Owner |
| 2026-12-08 | Look: a metallic, blurred texture on the whole site (a brushed metal material generated by a shader, with fine grain) plus a **subtle** sci-fi note: corner brackets, a tick ruler and a thin scan line, no status text, no neon | Owner |
| 2026-12-08 | Portrait particles: "different, more reactive, more unique, beautiful from far and small tech grain from near". Built as a halftone of square cells (far) and fine round grain (near), alive, reacting to the cursor and clicks | Owner |
| 2026-12-08 | **Rule 2 exception, to be confirmed in writing:** `P4INZ_RULES.md` rule 2 bans glass, glow and gradient looks. The metal texture is a deliberate material made in a shader, not CSS glass (`backdrop-filter`) and not a glow. It conflicts with the rule as worded, so the rules file needs one line saying what is allowed. The rules file is not changed by me | Open: owner and head developer |
| 2026-12-08 | The owner asked for the rule 2 exception to be drafted. Draft in `docs/RULE2_EXCEPTION_DRAFT.md`. The rules file is still unchanged until the owner and head developer approve | Owner |
| 2026-12-08 | **Type pair chosen:** Commune Nuit Debout for the giant word and chapter names, Fliege Mono for sentences, small text and numbers. Format 1452 is rejected for sentences. With only two faces, Fliege Mono also sets the reading text, which is an assumption that is easy to reverse if a third face is found | Owner (pair), me (reading text) |
| 2026-12-08 | **Hero object changed: the studio logo, the broken violet disc (the GitHub profile picture of p4inz-code), built from particles. The owner's photo is not used** and was removed from the prototypes. This replaces the earlier photo decisions in this log | Owner |
| 2026-12-08 | Remove unnecessary elements, such as the frame readout and switches that do nothing. The readout stays behind `?debug` | Owner |
| 2026-12-08 | Shard parallax on the studio logo disc is built (prototype 03). The hero uses the official GitHub profile picture of the studio, 460 by 460 pixels. A bigger official file is welcome if one exists | Owner |
| 2026-12-08 | Remove the progress ruler, the yellow frame marks and other decorative leftovers (done). The cursor effect follows the reference site: rows of the picture tear sideways around the pointer (done). Each project screen gets its own 3D entrance (done). See `docs/SPRINT_01.md` | Owner |
| 2026-12-08 | The disc must stay clean and recognisable: gentle depth and tilt only. The word P4INZ behind it follows the Noomo reference: huge, solid and high contrast, with the disc weaving in front of and behind the letters. See `docs/SPRINT_01.md`, addendum 2 | Owner |
| 2026-12-13 | Desktop main page approved as it stands in prototype 03 ("main page is fine now") | Owner |
| 2026-12-13 | Phone first screen: option C, the banner (`demo/phone.html`) | Owner |
| 2026-12-13 | More design work comes first, then it is implemented into the live site | Owner |
| 2026-12-13 | Next to design: the About, Work, 3D and VFX, and Contact pages | Owner |
| 2026-12-13 | First case study page, when case studies start: **BeamDrop** (`p4inz-code/beamdrop`, public, GPL-3.0, v4.0.1 released 2026-12-13). It is not on the site yet | Owner |
| 2026-12-13 | Phones do not play the curtain and hand | Owner |
| 2026-12-13 | The site opens in the **light** theme, with a dark theme to switch to | Owner |
| 2026-12-08 | Research 3D parallax and matrix style components and plan them: see `docs/PARALLAX_3D_COMPONENTS.md` (shard parallax first) | Owner |
| 2026-12-08 | Particles carry **violet** (lavender and deep violet), with saffron kept to a thin scan line and rare sparks | Owner |
| 2026-12-08 | No elements that look generated or templated. Everything is custom and unusual: diagonal cut corners taken from the logo, a progress ruler with real stops, a cell trail on the cursor, plain sentence case captions instead of spaced uppercase labels. Rare typefaces are looked up in `docs/RARE_TYPEFACE_CANDIDATES.md` and nothing is downloaded without the owner's yes | Owner |
| 2026-12-08 | 3D making: **the owner makes all 3D assets** from references I give, then hands them over to be wired up. I write the asset brief (`docs/3D_ASSET_BRIEF.md`) | Owner |
| 2026-12-08 | Browsers: current Chrome, Edge, Firefox and Safari, from the last two years | Owner |
| 2026-12-08 | URLs: every existing page address keeps working. New pages only add | Owner |
| 2026-12-08 | Time: no deadline, quality first | Owner |
| 2026-12-08 | The prototype passes when: it looks designed and not templated, it runs smoothly on the owner's machine, and the facts and words stay true and human. ("A stranger would remember it" was not ticked) | Owner |
| 2026-12-08 | Clicking a monitor on the desk: the camera moves in, then the case study opens with its lighter entrance. Skippable | Owner |
| 2026-12-08 | Accessibility: WCAG 2.2 AA everywhere, tested. A real screen reader pass stays listed as not done until someone does it | Owner |
| 2026-12-08 | Analytics: none. No cookies | Owner |
| 2026-12-08 | Giant word behind the hero photo: **P4INZ** | Owner |
| 2026-12-08 | Hero sentence stays ("I identify unmet needs in software and turn them into products."), with the italics dropped | Owner |
| 2026-12-08 | Desk look: prototype two variants, a clean stylised desk and a low poly desk with a pixel art accent, and choose from the two | Owner |
| 2026-12-08 | The 3D room follows the theme: daylight in light mode, the desk lamp lit at night in dark mode | Owner |
| 2026-12-08 | Title bar: the menu (Work, 3D and VFX, About and Resume, Status, Contact), the theme switch and the sound switch. Project buttons and a live status readout were **not** picked | Owner |
| 2026-12-08 | The shell panels are **draggable windows** on desktop. Every drag needs a keyboard and a click alternative (WCAG 2.2, 2.5.7), and phones get fixed panels | Owner, with the access rule added by me |
| 2026-12-08 | Featured projects: the same four plus **MINK as the fifth** | Owner |
| 2026-12-08 | MINK gets a **full case study page with its own theme**, so there are now seven themes | Owner |
| 2026-12-08 | The MINK monitor shows all three if possible: the docs site, a terminal running a MINK program, and the line drawing logo, cycling. Any terminal capture is recorded with the owner's OK | Owner |
| 2026-12-08 | Taskbar holds minimised windows and the chat and command palette buttons. Theme and sound switches stay in the title bar | Owner |
| 2026-12-08 | Draggable windows: chat assistant, command palette, project preview, contact. Contact also stays a full page and a menu entry | Owner |

## 13. Reference audit and the new scope (added 2026-12-08)

Source files and notes are in `references/REFERENCES.md`. The owner's brief with these: do not redesign the whole UI.
Make the site worth seeing again and again. So the plan below picks **moments**, not a new look for every pixel.
The six themes in section 6 stay, because the owner asked for them. The moments sit on top of the themes.

### 13.1 Reference audit

Filed in the format from section 5. Layers are the seven in section 4. "Refuse" lines matter as much as "take".

```
REF-001  Pinterest "editorial design" search. Ten separate posters, a to j in references/REFERENCES.md
         (owner: each small picture is a reference, not the board)
LAYER:   2 scale and proportion, 7 precision detail
SERVES:  home, case study headers, the 3D and VFX page
QUESTION IT ANSWERS: how does a subject sit in front of type so the page has depth without blur?
TAKE:    (a, b) bitmap halftone grain on photos, one accent colour per poster; (b, c, f) the subject overlaps the
         type, the type is the back layer; (b) a design tool selection box as decoration; (c, e) tiny mono metadata
         at the edges against giant type; (h) one letter replaced by a character; torn paper edges
REFUSE:  the collage density on pages with real facts (changelog, status); the stock orange and purple fills

REF-002  Dark particle-rocket 3D site (images/ref-02, pin 621989398580723128)
LAYER:   6 behaviour and construction
SERVES:  home
QUESTION IT ANSWERS: can one object carry a whole first screen?
TAKE:    one object built from points, not a model file; it reacts to the cursor; it is the only moving thing on screen
REFUSE:  the stock lines on the image ("boost your brand") and the blue-orange space look. The caption on the image
         ("3D websites aren't even cool") is a warning in itself: a 3D hero is cool only if it is specific

REF-003  Samsung Galaxy launch frame (images/ref-03). Corrected reading, owner: "one swiping the curtain and
         the hand showing the project"
LAYER:   6 behaviour and construction
SERVES:  home, every case study entrance
QUESTION IT ANSWERS: how does a hand uncover a piece of work so the reveal feels physical?
TAKE:    a dark curtain covers the work; a hand sweeps across; the curtain peels away in ink-like strokes and the
         project is under it. The reveal is a gesture, not a fade
REFUSE:  the franchise look and any real brand or character; the chibi sidekick; a reveal that blocks the content for
         more than about a second or cannot be skipped

REF-004  Noomo Labs jellyfish hero (images/ref-04)
LAYER:   2 scale and proportion
SERVES:  home
QUESTION IT ANSWERS: how big can type be before it stops being a heading and becomes a shape?
TAKE:    one word at about 20 to 25 vw high in a heavy condensed face, with the object overlapping the letters
REFUSE:  the same treatment on every page. Rule: once on the home page, once per case study at most

REF-005  Bespoke 3D controller card (images/ref-05)
LAYER:   7 precision detail
SERVES:  project cards, case study headers
QUESTION IT ANSWERS: how does a product object sit on a card so it feels lit and not stuck on?
TAKE:    one object, a shadow that agrees with one light direction, one accent
REFUSE:  the glassy blur and glow (rule 2). Depth comes from a flat shadow shape and light direction only

REF-006  fojcikdominik.com and recording 1 (sites/, videos/rec-01)
LAYER:   6 behaviour, 2 proportion, 1 function
SERVES:  home, all
QUESTION IT ANSWERS: how can a portfolio feel like one continuous place, with a different mood per project?
TAKE:    chapters with their own mood and palette; tiny mono captions against a huge image; a project index on the
         left with the current item marked; the cursor disturbing the picture; a loader that belongs to the design
REFUSE:  a full-page WebGL camera. It costs weight, fights the security policy, is hard to make accessible and will
         age within two years. Take the idea of chapters and the cursor, build them in flat canvas and CSS

REF-007  premotio.com (sites/premotio-hero)
LAYER:   2 proportion, 7 detail
SERVES:  home
QUESTION IT ANSWERS: how can a headline be split so the picture lives in the gap?
TAKE:    the two halves of the headline pinned to opposite corners with picture cards drifting between them;
         motion streaks on moving cards
REFUSE:  the floating pill header (rule 2) and the rounded card tiles

REF-008  Recording 2: the showreel (videos/rec-02)
LAYER:   6 behaviour
SERVES:  home, about, contact
QUESTION IT ANSWERS: what small toys make a visitor stay?
TAKE:    one toy per page, never more: an eye that follows the cursor, a paper shape you can drag, a "hold to join"
         press, letters that scatter and settle. Type that is eaten or torn by an effect on arrival
REFUSE:  stickers, a talking face, a game for a menu. Anything that blocks a link behind play

REF-009  Behance "Portfolio Design" (pin 150729918774783637)
LAYER:   2 proportion
SERVES:  home
TAKE:    a giant condensed word behind a cut out photo or object, so the object stands in front of the type
REFUSE:  the stock red gradient. Pairs with REF-004

REF-010  Behance "Artist Portfolio" 3D generalist (pin 328903579059883884)
LAYER:   7 detail
SERVES:  3D and VFX page
TAKE:    outlined type over a render; one accent pair
REFUSE:  the violet and pink glow. The site already uses outlined type on project names

REF-011  "Timeline Animation" (pin 514465957452201532)
LAYER:   6 behaviour
SERVES:  Project Ascent, Nexus, changelog
TAKE:    a timeline drawn as an instrument: rings, ticks, a numbered cursor
REFUSE:  gold lines on black as a mood. Fits as a changelog or version readout, not as decoration

REF-012  "Dark Theme Bg": the glowing black cat (pin 355643701854831278), with the owner's note
         "a cat playing on sidebar will be very good"
LAYER:   1 function, 6 behaviour
SERVES:  the side rail on every page
QUESTION IT ANSWERS: can the rail have a small life without getting in the way of reading?
TAKE:    a small creature that lives on the rail (see M3 below)
REFUSE:  the neon rim light and glow. The creature is drawn by us, flat, on our grid. Not traced from the pin
```

### 13.2 What the references have in common (draft rules, to be tested)

These are patterns, written so they can be checked. They become rules only after stage 2.

1. Each page has **one** thing that moves for attention and everything else is still. (REF-002, 006, 008)
2. At least one type element per page is **larger than the window's quarter height**, and the rest is small and
   mono or plain. The contrast in size is the design. (REF-001, 004, 006, 009)
3. The cursor changes the picture at least once on the home page. It never hides a link. (REF-002, 006, 008)
4. Every case study chapter has its own mood, set by palette and one picture, not by an effect. (REF-006)
5. Depth comes from a flat shadow shape and a light direction, never from blur. (REF-005)
6. Everything that moves has a still version: reduce motion, the pause switch and a phone must all show a good page.

### 13.3 The moments (candidates, not decisions)

| # | Moment | Where | From | Built with | Weight and risk |
|---|---|---|---|---|---|
| M1 | A point-built hero object that follows the cursor: the owner's photo (the About portrait) as a point cloud, with the giant word P4INZ behind it. The earlier idea of the P4inz mark was replaced on 2026-12-08 | Home, first screen | REF-002 | Points, a few thousand, 3D allowed (see 13.4) | Needs a still frame for reduce motion and phones |
| M2 | One giant condensed word with the hero object overlapping or standing in front of the letters | Home, first screen | REF-004, REF-001 b c f | CSS type plus the M1 canvas on top | None, if the font is self-hosted and licensed |
| M3 | **Nora or Kany**, the rail cat. Not flat: a properly drawn and animated SVG creature that lives on the side rail, follows the cursor, and reacts to every click on a rail icon. Colours after the palette is chosen | Side rail, all pages | REF-012 | SVG with several animated states, transform only | Must be drawn by us. Needs a pause switch and no sound. Must never cover the rail's links |
| M4 | **The curtain swipe.** A dark curtain covers the project, a drawn hand sweeps across, the curtain peels away in strokes, the project is underneath. Used when you open a project. Each case study could have its own curtain: Painz shards, Ascent pixels, Nexus a lock | Case study entrances, project cards | REF-003 | Time-based, transform and opacity, SVG or canvas strokes | Needs a skip, reduce motion shows the project at once, and the curtain must never hide content that a keyboard or screen reader user needs |
| M5 | The cursor disturbs the scene: Nexus grid cells scatter, Ascent stars turn | Case study backdrops | REF-006, 008 | The existing backdrops plus one pointer listener | Small. Off for touch and reduce motion |
| M6 | A project index on the left with the current project marked and a live panel for the picture | Home, replaces the scrolling showcase | REF-006 | CSS and a small script | Lower than today: no scroll choreography, so no judder |
| M7 | One toy per page: an eye that follows the cursor on About, a dragged paper shape on Contact | About, Contact | REF-008 | One SVG or canvas each | Small. Keep them out of the way of the form |
| M8 | The changelog as an instrument: a timeline with ticks and a version cursor | Status page | REF-011 | CSS and SVG | None |

What I would **not** build: a custom cursor on every page, a talking mascot, sound on load. Earlier I also ruled out a
full-page 3D camera flight and model-file 3D. The owner has since asked for mostly 3D, so those two are now open
questions (section 15) and not exclusions.

### 13.4 Built to last two years

The owner wants the site final for at least two years, and a rewrite in another language is acceptable if it helps.
Nobody can guarantee two years in web design. What a plan can do is remove the usual reasons for a redo:

1. **Content in data files.** Versions, copy, case study facts stay in `src/data`. Updating them never touches design. This already holds for most of the site.
2. **A small, frozen visual system:** type, palette, corner language, motion rules. After stage 3 these are frozen. New projects use them as they are. What may change later is settled in section 12: type, palettes and layout are frozen (the layout may be extended, not redone). Copy, versions, new case study pages and moments are free to change.
3. **Moments are leaf modules.** Each of M1 to M8 is one file that can be removed without touching a page. If one ages, it is deleted, not redesigned around.
4. **No effect that depends on a trend or a browser feature in flux.** Scroll-linked animation is limited to `opacity` and `transform`. View transitions and anything not in all current browsers is a bonus, never the main path.
5. **Few dependencies, pinned.** The default is none beyond Astro. A library is added only if section 3 of `docs/REFERENCE_LIBRARIES.md` passes, and is pinned.
6. **Self-hosted fonts and assets.** No third party at runtime. This also removes the Fontshare risk.
7. **Timeless base, memorable moments.** The base is type, grid and restraint. Only the moments are playful.
8. **Checks that keep it from drifting:** the rule 2 lint, the scroll lint, the contrast run and the humanizer check run on every release.

**Stack (owner left this to me: "you tell me what will be the best").** Stay on Astro 5. Reasons:

1. The moments are client-side modules. Astro serves static pages and loads a module only on the pages that use it,
   so the 3D code is not paid for on the others.
2. For the 3D, plain three.js in a module is enough. React Three Fiber would add React and its release cycle, which
   works against the two year goal.
3. The data files and the chat stay as they are, so no migration.
4. A rewrite in SvelteKit, Next or Nuxt would not make the 3D better. It would cost weeks and add a runtime that
   needs its own upgrades.

What would change my answer: a need for logins, a database or server-rendered pages. Nothing in the plan needs those.
This is my recommendation, and the owner can still overrule it.

### 13.5 Updated order of work

Stages 0 and 1 are in progress. The new part is the explicit hand off to a new chat.

| Stage | What | Gate |
|---|---|---|
| 0 | References received (this section) | Done for the first batch. More can come |
| 1 | Answers to 13.6, brief per case study, audit confirmed | Owner |
| 2 | Written rules per theme and per moment | Owner says go |
| 3 | Counterfactual, design previews in `demo/` with the moments M1 to M3 first | Owner passes the design |
| 4 | Build plan with files, order, tests | Owner says go |
| **Reminder** | **When stage 4 is closed I say: planning is done, please open a new chat for the build, and I leave a short brief file for it to start from** | |
| 5 | Build, one theme and one moment at a time | Checklist per item |
| 6 | Ship | Owner's word (rule 9) |

### 13.6 First round of questions (45 to 53, asked 2026-12-08)

45. **My reading of the five images.** (a) Correct as written in `references/REFERENCES.md`. (b) Wrong on some, tell me which and what you meant. **Recommended:** (b) only if any is off, because I guessed what you liked.
46. **The hero object (M1).** (a) The P4inz mark built from points. **Recommended**, it is yours and it works at any size. (b) A Kanvaz board made of nodes. (c) Something else you name.
47. **The rail cat (M3).** (a) Yes: a small flat black cat, on the rail only, with sleep, watch, walk and bat states, a pause switch, no sound. **Recommended.** (b) A different creature. (c) Skip it. If yes: should it carry the name or colours of anything specific, or stay plain?
48. **How much 3D?** (a) None. Flat canvas and CSS only. **Recommended**: lighter, works on any phone, nothing to maintain. (b) One small three.js scene on the home page only. (c) A full 3D site like REF-006.
49. **Stack.** (a) Stay on Astro and rebuild components and styles. **Recommended.** (b) Rewrite in another framework. Say which and why.
50. **The giant type face (M2).** (a) An open condensed face with a licence that allows self-hosting, chosen after a specimen sheet. **Recommended.** (b) A face you already own. (c) Draw our own letters for the one word.
51. **How many moments?** (a) M1 to M3 first, then see. **Recommended**: you review three, not eight. (b) All eight. (c) Pick your own list.
52. **What counts as a major change after launch?** (a) Frozen: type, palette per case study, corner language, motion rules, the home layout. Free to change: copy, versions, new case study pages, adding or removing a moment. **Recommended.** (b) Tell me your own line.
53. **Which of the references should I treat as "never copy the look of"?** Default: all of them. If one is closer to the target, say which, so I can keep a distance from it.

## 14. Known leftovers from v5.65.0

Found by listing every scroll-linked animation in the built home page in Chrome (28 of them). 26 animate only
`opacity` or `transform`. Two do not, and were left on purpose because they are small and the fix changes how they look:

- `name-fill` (project name outline fills in as you scroll): animates `clip-path` on one line of text. A composited
  version needs a mask layer that moves, which changes the effect. Revisit in the case study entrances (M4).
- `cable-draw` (an SVG line draws in): animates `stroke-dashoffset`. Same reasoning.

The frame trace on the owner's own machine is still open: a headless run showed no dropped frames, so the fix is
proven by cause, not yet by measurement on the screen where the judder was seen.

## 15. Round two questions: answered 2026-12-08

All of 45 to 53 and the curtain questions are answered, see section 12. Still open:

- ~~What a workspace means~~: answered, an app shell around the page with a 3D desk as the live panel. Open detail: what is on the desk and what each monitor shows.
- **The five palette winners on one page** (a prototype page, you pick). The palette study files were in a scratch folder that I could not reopen, so I rebuild the page from the study scripts or re-run them.

- The hand style, decided from prototypes after planning.
- How each case study's lighter entrance looks (Painz shards, Ascent pixels, Nexus a lock, and so on). A short brief per page in stage 1.
- The run time rule for the 3D tiers: which connection and device signals choose the tier (for example the browser's `connection.effectiveType` where it exists, device memory, core count, screen size, and a measured frame rate in the first second). Chrome supports some of these, Safari and Firefox do not, so the rule needs a measured fallback. Design in stage 1.
- The cut-out of the About portrait for the point cloud, and whether a larger original exists.
- Kany's reference, to come from the owner.
- ~~MINK as the fifth featured project~~: answered, a full case study page with its own theme, monitor cycles docs, terminal and logo. Still needed: the MINK case study page content plan (stage 1), a MINK palette and the terminal capture with the owner's OK.
- ~~Taskbar~~: answered, minimised windows and the chat and command palette buttons.
- **Draggable windows detail:** do windows remember their place between pages, can they overlap the 3D desk, and what is the keyboard way to move and resize one (arrow keys while a window has focus is the proposal).
- **Both desk variants** (clean stylised and low poly pixel) need assets from the owner, so the brief now asks for two simple desk sets, or one desk with swappable skins.
- **Sound files.** Choose the actual free sounds, check each licence (commercial use, attribution, redistribution), and list them in the repo. A sound with an unclear licence is not used. Decide the desk objects with the owner one by one.

## 16. Risks on the record

These are not objections. They are the places where the owner's choices work against each other, so the owner can
choose with the cost in view. Each has a mitigation that is already in the plan or is proposed.

| Risk | Why it matters | Mitigation |
|---|---|---|
| Curtain, entrances, hero, Kany, sounds, windows and a 3D desk all at once | The owner wants a site that is memorable, and also wants no major change for two years. A site where everything performs is the easiest kind to tire of, and every moment is another thing to keep working | Moments are separate modules that can be removed without touching a page. The first prototype tests whether they work together before anything is built |
| Sound on by default | Browsers will not play sound before a first click or key, so the first visit is silent however it is built. Many visitors find unasked sound unwelcome, and it can disturb in a quiet room or an office | Very quiet, short, never a loop, one visible off switch, remembered. The owner can still turn it to off by default after hearing the prototype |
| The curtain on every Home visit | It slows repeat visitors, and the owner will see it hundreds of times while testing | Skippable by click, key or touch, about 1.5 s, content reachable from the first frame. The shorter repeat version stays available as a fallback |
| Draggable windows | A real desktop feel costs the most to build, test and keep accessible. Dragging needs a keyboard alternative, and windows over a 3D desk can hide the work | Windows are limited to four panels, desktop only, with arrow key movement. Phones get fixed panels |
| Full 3D on the live panel | Weak laptops, throttled connections and Safari differ widely. 3D is the heaviest part of the plan | The tier rule, the still image fallback, budgets measured in the prototype, no 3D on phones |
| The owner models all 3D assets | The schedule depends on the assets, and the brief's numbers are untested targets | The brief says so, the prototype uses grey placeholders, assets are swapped in later |
| Seven themes, one per case study | Each theme multiplies palette, type, backdrop, entrance and test work, and MINK adds one more | One theme layer, the same eleven items for each, one theme at a time, review before the next starts |
| Public repository | The plan, the decisions and the asset brief are published with the repo. Third party reference images are not, because they are not the owner's to redistribute | `references/images`, `sheets`, `sites` and `videos` are kept local and ignored by git. Only the written index is public |
| A site that cannot be changed for two years | Copy and versions will keep changing, and a frozen layout can force awkward content | Content lives in data files. Layout may be extended, not redone. New projects use the shared system |
