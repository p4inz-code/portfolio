# Portfolio standards

These belong to this site only. `P4INZ_RULES.md` holds the rules every p4inz-code repo shares. These standards sit on
top of them, and where the two seem to disagree the shared rules win.

## The line this site is built on

**Cinematic, animated, creative, interactive and unique is the main thing in this site's UX.**

Every page, every section and every change is judged against that line first. A page that is correct but does not feel
like that is not finished. The standards below say what the line means in practice.

## S1. Cinematic

A screen has a camera, a lead and a pace:

- Something leads and everything else follows it. Scenes are framed and cut, not just laid out.
- Anything tied to scroll or pointer movement stops when the visitor stops. Nothing plays on by itself after the move.
- Every important card is held still and whole for about a second before the next move starts, and is readable.
- Pace is chosen per moment: slow where the visitor should look, quick where they act.

## S2. Interactive

Everything the visitor can touch, point at, drag or press answers, at once and in its own way:

- Hover, press, focus and drag have states that belong to the site, never the browser's.
- The pointer is part of the scene: objects turn to it, lines join to it, shapes answer it. On a touch screen the scene
  keeps its own idle life instead.
- Every page has one interaction only that page has. Each works with a pointer, a touch and a keyboard, and has a calm
  version for reduced motion.

## S3. Creative and unique: one idea per page

- Each page names its one signature idea before it is built, and it comes from that page's own content.
- If the idea could sit on another portfolio or a template unchanged, it is thrown away and found again.
- References are studied for how they work and rebuilt in the site's own language. Nothing is copied.
- Objects in a scene mean something. A cube floating for no reason is not allowed: each object is something from the
  project it belongs to (a board of cards, a computer and a phone, source sheets compiling into one block, a tower of
  platforms, a quiet sphere). They are built as wireframe and flat solids with real depth, light and edges.

## S4. Effects have a reason and a budget

- Each effect says what it is for. A screen has one hero effect and the rest stays quiet.
- Effects come from real depth, light and physics before they come from overlays. No glow, soft gradients or blur.
- The budget is 60 frames a second from a phone to 4K. An effect that cannot keep it lowers its own quality, in steps.
- An effect never hides text, never lowers contrast below the rule, and never breaks rules 1 and 2.
- Pictures of a product are the highest quality real stills, at full size. No video loops, no upscaled or blurred
  captures, and a prototype is labelled as one.

## S5. Motion graphics language

The projects on the main page and the other pages speak two different motion languages, so the site never feels like
one effect repeated:

- **Main page, after the word (P2), being tested and not released yet:** a circle of the next world's colour grows out of the card, the card turns edge on
  and takes the next picture while it is a line, outline words slide on a rail with an echo, solid wire objects drift.
- **Every other page:** shape layers that draw themselves on, type that is set and cut in lines, counters, rules and
  ticks that measure, and cuts that are straight edges. Nothing on those pages uses the circle or the card turn.

## How a change is scored before a push

Each page is scored against S1 to S4 and rule 17 (animation is craft) with real frames at phone, tablet and desktop
sizes. The bar is 8 of 10 on each. The scores and the evidence are written in `docs/QUALITY.md`, and a page below the bar
is fixed before anything ships.

---

*Written 2026-12-20 on the owner's word. These replace the rules 18 to 21 that were added to `P4INZ_RULES.md` earlier the
same day, which belong here and not in the shared file.*

## The gate

`npm run gate` in `portfolio-v5` is the release gate. It runs the formatting check, the whole test suite, the build, a read of
every built page (title, description, language, one h1, every local link and picture present, no placeholder text), and then
the browser audit: looks at eight sizes with every window open, contrast in light and dark, keyboard focus, reduced motion,
the pointer on every control, and nothing past the edge of the screen. It stops at the first failure. Nothing is pushed
unless the gate is open.
