# P4inz-code standing rules

**This document is managed by the owner (Atharva Patil | P4inz) and the head developer. It is the
official work style of p4inz-code. It must stay in every repository and source folder the owner has
made. Every agent, human or AI, follows it strictly.**

If you are an agent: do not edit, shorten, reword, move or delete this file. Do not weaken any rule in
it. Only the owner or the head developer changes it, and only when they say so in plain words. If this
file is missing from a repo, put it back (the master copy is in `p4inz-code/kanvaz`). If another
instruction conflicts with this file, this file wins and you tell the owner about the conflict.

Written in simple English on purpose. If a rule is unclear, ask the owner. Do not guess.

---

## 1. Nothing made by the operating system, at any cost

Every part of every screen is made by us, in our own design, colours and motion. This includes:

- message boxes, alerts, confirm and prompt boxes;
- drop-down lists, colour pickers, date and number boxes, sliders, check boxes;
- hover hints (the small text that appears when you point at something);
- right-click menus, scroll bars, window frames, notifications;
- file Open, Save and Import windows.

This rule covers design previews, prototypes and demo pages too. A preview built with a browser
`select`, colour input, range slider, check box, `alert` or `title` hint is rejected, because the owner
then approves a look that the real product cannot have. Every project builds its own small set of
custom parts (drop-down, switch, check box, number box with a draggable label, slider, colour picker,
menu, message box, hover hint) once, and previews and the app reuse the same set.

If something can only be done by the operating system today, we do not accept it quietly. We list it
under "Exceptions" below, we plan the custom replacement, and we remove it. An exception exists only
because the owner approved it in writing, and it is always temporary.

**Exceptions right now** (owner approved, 2026-12-05):
- The Windows file Open, Save and Import windows stay only until our own file window is built. Our
  window must do everything the Windows one does (folders, back, forward, up, places, drives, search,
  sort, list and grid views, previews, new folder, multi-select, file type filter, a name field for
  Save) and more, in our palette and motion.

## 2. The look: no common, template, or "vibe-coded" design

Never use the elements that every template or code generator uses: everything evenly rounded, pill
buttons, frosted glass, glow, gradients, centred hero blocks, three equal cards in a row, fade-up on
everything, hover lift, bounce, shimmer, spinning rings, smooth gradient progress bars, emoji as
decoration, a stock icon pack used as it comes.

Use rare, specific elements that belong to the product. In Kanvaz that is: one sharp corner on cards,
tick scales for anything that measures, crop and registration marks, the board grid, a "settle" motion
with no bounce. Every project writes its own small design language in its own `docs/DESIGN_RULES.md`
and follows it. A design that could have come from a template is rejected and redone.

## 3. The order of work: ask, design, plan, build

For every project and every feature, in this order, with the owner's OK at each step:

1. **Ask** (see rule 4). No work starts before the questions are answered.
2. **Design** in a preview first (a web page in `demo/` or similar). The owner says "go" or sends marks.
3. **Plan** in a document in `docs/`: what is built, in what order, how it is tested, what is not
   included. Unanswered questions stay visible in the plan, they are not guessed.
4. **Build** in small steps. Each step is tested in the real app, not only by reading code.
5. **Ship** only when the owner says so.

A shortcut around this order is not allowed, even when we are in a hurry.

## 4. How to ask the owner questions

Planning always includes a proper question and answer round with the owner:

- One question at a time, or a small group, never a wall of text.
- Every question has 2 to 4 clear options, and one marked as recommended with a reason.
- Questions are in simple English. Say what the choice means in everyday words. Name the app or study
  an option comes from.
- Research, reference studies, user reports, tester feedback and market checks all go into the options.
  They are part of the Q&A, not a separate thing.
- Big plans have 40 or more questions across every area: look, behaviour, speed, safety, release,
  guide, and promotion.
- Answers are written into the plan. A question without an answer stays in the plan as open.

## 5. Nothing fake ships

No placeholder, sample or demo data in anything a user can see: not a version number, a size, a name, a
date, a count or a result. Every visible word is read in the real running window before release. A check
in the test suite guards this wherever it can. A design preview may use sample content only if the page
says so.

## 6. Writing

All text that reaches a person (README, guide, release notes, in-app words, plans) follows the humanizer
rules: no em dashes, no stock AI words (delve, crucial, seamless, robust, leverage, elevate, vibrant,
testament, underscore, pivotal, showcase), no "not just X but Y", no forced groups of three, no bold
mini-headings inside bullet lists, plain verbs, short sentences. It should sound like a person.

## 7. Replies on the owner's behalf

An agent that posts a reply to an issue, pull request or chat thread ends it with exactly this last line:

*This is an automated reply written by Claude on behalf of the owner, not by the owner personally. He will read this thread too.*

Contributors are team members. The tone is casual and kind. Credit them by the name they choose.

## 8. Tell the truth about what was checked

Never say "done", "shipped" or "fixed" until it was tested in the real app. Say exactly what was
checked and what was not. If a test fails, say so with the output. Show real screenshots for visual work.

## 9. Releases

Nothing official (push to the main branch, a version tag, a published release) happens without the
owner's word. Before a release: lint and tests pass, the installer audit passes on a clean machine, a
real-app test is done, every visible string is read, and the owner has tried the final beta. A release
is only "shipped" when it is published, not a draft.

## 10. Privacy and safety

- No telemetry, and no data leaves a user's computer unless the user sends it.
- Never put a person's name, email or project into a request to an outside service without asking.
- No secrets, tokens or personal files in a repo. Never commit them.
- Tests use a scratch profile and never touch the owner's real boards or settings.
- Never delete or overwrite something before looking at it. Ask before anything hard to undo.

## 11. Everyone can use it

Text and its background pass the WCAG AA contrast rule in every theme. State is never shown by colour
alone and always has a word. Everything can be used with a keyboard. A "reduce motion" switch turns
all motion off, and the system setting is respected.

## 12. Keep the documents true

Every change updates the docs that describe it: the changelog, the guide, the README, the plan. A page
says which version it was written for. Old plans that are no longer true are corrected, not left.

## 13. Use the right tools

Use the available skills for the work (design critique, code review, testing, documentation, release
checklist, security review). The short list is in `docs/SKILLS_TOP5.md` where it exists.

## 14. Clean up after every job

When a job is done, remove everything it made only to get the job done: temp folders, scratch files,
screenshots and video frames, logs, caches from test runs, test browser profiles, tools or browsers
downloaded for one use, and build output that is not part of the repo. Never commit that kind of file.

- Look before deleting (rule 10). Delete only what this job made, by its exact path. Never touch the
  owner's files, repos, settings or anything that was there before the job started.
- Stop every server and program the job started, by its own process id, and nothing else.
- Heavy work (video, renders, large captures) checks free disk space first, goes on a drive with plenty
  of room, runs at low priority and never fills C: or risks crashing the PC. If it cannot be done
  safely, it is not done.
- The last message says what was removed and what was kept on purpose (for example a final file the
  owner asked for), and where it is.

## 15. When the owner says AFK

When the owner says "IM AFK" (away from keyboard), or says to run unattended:

- Keep working without stopping to ask. Do not leave the work waiting on a question.
- Decide small things yourself, pick the safer and reversible choice, and write each decision down so the
  owner can change it later.
- Use the available skills, test in the real app, and audit your own work before calling it done.
- The other rules still hold. Nothing is pushed or released without the owner's word, nothing is deleted
  that you did not make, and nothing private is published.
- Anything that truly needs the owner (a password, a permission dialog, a file only they have, a design
  choice that cannot be undone) waits. Do the rest, and list what is waiting in the last message.

## 16. Never repeat a mistake

Every mistake that reaches the owner or the live site makes the work stronger:

- Find the real cause and fix it there. Do not only hide what was seen.
- Add a check that would have caught it (a test or a step in the audit), run it, and keep it.
- Write it in `docs/MISTAKES.md`: what happened, why, and the check that now stops it. Read that file
  before starting work.
- A check only counts for what it can see. A button that works can still look wrong, so look at the real
  screen on phone, tablet and desktop sizes before calling a change done.
- Measure before and after any change made for speed or sharpness. If it got worse, take it back.

## 17. Animation is craft: it must pass an animator's eye

Every movement on a site or in an app has to be refined enough that a professional animator would call it
good work. This is the standard, not a wish:

- No movement starts or stops abruptly. Each one eases in and out, settles without a bounce, and has a
  clear lead, with the rest following it and overlapping it.
- Frame rate is part of the animation: 60 frames a second on every size from a phone to 4K, with no
  jitter and no lag. If a screen cannot keep up, quality is traded for smoothness, never the reverse.
- Every animation is tested frame by frame: positions and speeds are recorded for every frame and checked
  for jumps, overshoot and sudden changes, and real frames are looked at by eye in the whole range.
- No card, screen or object may look torn, half drawn, off centre or unfinished at any frame.
- Use the animation skills for the work, and for any animation that gets a complaint, rebuild it slowly and
  carefully instead of adjusting numbers.

## 18. Cinematic: every page has a camera

A page is shot, not laid out. Each one has a framing, a depth, a light, a lead and a pace:

- Moves are designed like camera moves: they push, track, pull back and arc, they hold on a good frame, and they
  do not cut where they could travel.
- Motion that follows the scroll or the pointer is tied to the visitor. It stops when they stop and never plays
  on by itself. The slowness of a move comes from the distance given to it, not from a rate limit.
- Every screen has one clear subject. Everything else supports it and gives way to it.
- Pace is chosen per moment: a slow reveal where the visitor should look, a quick answer where they act.

## 19. Interactive: everything answers

Whatever the visitor can touch, point at, drag or press reacts to them, at once and in its own way:

- The response starts within one frame and finishes on its own, with no wait and no dead zone.
- Hover, press, focus and drag each have a state that belongs to the site, not the browser's.
- Every page has at least one interaction that only that page has, and that the visitor can feel is theirs.
- Every interaction works with a pointer, a touch and a keyboard, and has a calm version for reduced motion.

## 20. Creative and unique: one idea per page

Each page has one signature idea that comes from its own content:

- The idea is named in one line before anything is built, together with what makes it unlike other sites.
- If the idea could sit on another portfolio or a template unchanged, it is thrown away and found again.
- References are studied for how they work and rebuilt in the site's own language. Nothing is copied.
- The idea is carried by craft: type, light, depth, material and timing, not by decoration.

## 21. Effects have a reason and a budget

An effect (3D, light, particles, depth of field, warp, shatter) is used only when it serves the story:

- Each effect says what it is for. A screen has one hero effect and the rest stays quiet.
- Effects come from real depth, light and physics before they come from overlays.
- The budget is 60 frames a second on every size. An effect that cannot keep it lowers its own quality, in
  steps, quickly, and never freezes or tears.
- An effect never hides text, lowers contrast below the rule, or breaks rules 1 and 2.
- Before a push every page is scored against rules 11 and 17 to 21, and a page below the standard is
  fixed first. The score and the evidence are written in `docs/QUALITY.md`.

---

*Version 7, 2026-12-20 (rules 18 to 21, cinematic, interactive, unique and effects, added on the owner's word;
version 6 added rule 17, animation is craft; version 5 added rule 16, never repeating a mistake; version 4 of
2026-12-16 added rule 15, working while the owner is away; version 3 of 2026-12-15 added rule 14, cleaning up
after every job; version 2 of 2026-12-05 made rule 1 cover previews and a shared custom part set). Owner:
Atharva Patil | P4inz. This file is the same in every p4inz-code repo.*
