# Quality record, 2026-12-21 (standard S4), updated for v6.8.2

Each page is scored 1 to 10 against rule 17 and the portfolio standards S1 to S4: **Cin**ematic (a camera, a lead, a pace), **Ani**mation craft,
**Cre**ative (a signature idea), **Int**eractive, **Uni**que to this site. The bar is 8. These are my own judgements
from real frames at phone, tablet and desktop sizes; the evidence column says what was looked at or measured.
Scores are not measurements, and nothing here replaces the owner's eye.

| Page | Cin | Ani | Cre | Int | Uni | Signature idea and evidence |
|---|---|---|---|---|---|---|
| Main | 9 | 9 | 9 | 8 | 9 | The disc, the solid word, and a camera that shoots it like a title sequence. Frames at 5 phone and tablet sizes and desktop; 60 fps from phone to 4K; camera follows scroll, jerk 0.6 to 6 |
| Work | 8 | 8 | 8 | 8 | 8 | Screens arriving whole along one 3D path. Frame test: peak 1.15 screens/s, no overshoot, gentle start, jerk 18 to 55; 0 frames over 17.2 ms |
| About | 7 | 7 | 8 | 8 | 8 | A pinboard of notes. Seen in frames only, not re-tested this sprint |
| Resume | 6 | 6 | 8 | 7 | 8 | A poster, with a download sheet. Seen in frames only |
| Support | 8 | 7 | 8 | 6 | 8 | Pieces of the broken disc adrift in 3D behind a receipt. Frames at 3 sizes; fainter below 1100 px |
| Contact | 6 | 8 | 8 | 9 | 8 | A completeness ruler and a sent stamp. Stepped through 0, 1, 3, 5 of 5 and the send |
| Status | 6 | 8 | 8 | 7 | 9 | A release heartbeat for every product, one tick per real GitHub release. Reveal frames at desktop and phone |
| Services | 6 | 7 | 8 | 8 | 8 | Real work as a fan of plates that opens on hover or focus. Frames at rest, opening, open and on a phone |
| 3D | 7 | 8 | 8 | 9 | 8 | A solid 3D that turns to face the pointer. Frames at rest and at three pointer positions; angle speeds logged |
| Privacy, Terms, Accessibility, Editorial | 5 | 6 | 7 | 7 | 7 | A reading ruler beside the contents. Calm on purpose, see the note below |
| Kanvaz | 7 | 7 | 9 | 7 | 9 | The board grid, crop marks and tick scale. Frames only |
| BeamDrop | 7 | 8 | 8 | 7 | 8 | A transfer bar that fills as you read. Screens are v4.0.2 captures, the app is on v4.2.0 |
| Kinoz | 7 | 7 | 8 | 8 | 8 | A chapter timeline you can jump along. Frames only |
| Painz Browser | 8 | 8 | 9 | 9 | 9 | A crack through the page and eight themes that re-colour it live. Frames only |
| Nexus | 7 | 8 | 8 | 7 | 9 | A lock that seats itself once. Frames only |
| Pursue OS | 6 | 7 | 8 | 6 | 8 | A red evidence thread through the workflow diagram. Frames only |
| Project Ascent | 7 | 7 | 8 | 7 | 8 | A pixel language for a pixel game. Frames only |
| Mission OS | 6 | 6 | 8 | 8 | 7 | A seven step installer you click through. Frames only |

## Below the bar, and why it stands

- **The four long text pages** (Privacy, Terms, Accessibility, Editorial) score 5 to 6 on cinematic and animation on
  purpose: they are documents, and calm is the right pace. They got a reading ruler. The owner should confirm
  that this reading of standard S1 is right for legal text.
- **Resume, Pursue OS, Mission OS** are at 6 on cinematic. Each has a signature, but its framing and pace were not
  rebuilt this sprint. They are first on the next one.
- **Case studies seen in frames only** (About, Resume, Kanvaz, Kinoz, Painz, Nexus, Pursue, Ascent, Mission): their
  animations were not run through a frame by frame test. Rule 17 asks for that, so it is still owed.

## v6.5.0 additions

- Every page except the main one has the motion graphics kit (S5): a title in rising masked lines, a rule that draws
  above each section heading, and a shutter of straight slats between pages. Looked at on Services, desktop. Not yet
  scored page by page, so the other rows above are still the v6.4.0 scores.
- The new alignment check in the audit found real faults, now fixed: the header switches ran off a 320 screen, the
  Kanvaz page scrolled sideways on an upright tablet (a specificity bug made worse by its 99 release ticks), and long
  words could widen a table.

## Measurements (v6.4.0 build)

- `npm test`: 54 checks, all passing (the checks guard the rules and the numbers listed here).
- `npm run audit` on all 23 pages: nothing found. It covers looks (no browser-drawn controls, no repeated ids, no
  broken pictures, no script errors, no sideways scroll) at 320x640, 390x844, 844x390, 768x1024, 1024x768, 1366x768,
  1920x1080 and 2560x1440 with every window open; contrast in light and dark; keyboard focus; reduced motion.
- Speed, scrolling: 60 fps on phone, tablet, laptop, 1080p, 1440p and 4K for `/`, `/work/`, `/status/`, `/contact/`,
  `/services/` and `/3d/`, with no frame over 50 ms. (Status was at 55 fps until its reveal stopped animating
  clip-path.)
- Work frame by frame: one step peaks at 1.15 screens/s, starts at 0.016, no overshoot, jerk 18 to 55; three notches
  move exactly three screens.
- Main page frame by frame: the camera tied to scroll, chapter moves with jerk 0.6 to 6; the word reveal keeps its
  own original pace.
- Phone and tablet walks of the 3D main page at 360x740, 390x844, 430x932, 768x1024 and 844x390: zero overflow, the
  word whole on every portrait size, the picture above a slim title strip.


## v6.7.0 additions (first round of visitor feedback)

- Eleven people answered the feedback form. Ten of eleven would point someone to the site; the 3D page having nothing to see
  and phone scrolling were the two most repeated problems. The plan is `PLAN_FEEDBACK_ROUND1` (private), and this release is
  its phone and wayfinding part.
- Phone: a swipe is a step. `tools/frame-tests/touch-steps.mjs` emulates a phone and flicks: five flicks move exactly five
  projects, two flicks back move two back (0 1 2 3 4 5 4 3). With the swipe step switched off the same test fails (0 0 0 0
  0 0 0 0), so the test does catch the old fault.
- Both themes: a screenshot of every page in light and dark, and of every world of the main page in dark, was read before
  release. It found the Resume page's wire plates dark on dark violet and the closing board staying paper at night; both
  fixed and covered by tests.
- The main page was opened in a real Chrome: it starts on the cracking scene, again on a return from another page, with no
  console errors.
- Chat: 40 website questions added to the corpus (the 3D works, showreel, work, status, feedback, pages, feed, About). All
  6,185 corpus questions and 723 holdout questions resolve to the right entry, and every answer now shows who wrote it.
- `npm test`: 68 checks, all passing. `npm run gate`: open.

Not measured: a real phone, Safari, Firefox, and the owner's own mouse and screen. The touch trail's accuracy under a real
address bar is untested; it is now read against the picture box, which should remove the cause.

## v6.7.1 audit (2026-12-21)

What was run, and what it found. Everything found was fixed or is listed under "Left as it is".

- **Live crawl** of all 22 pages in the sitemap, 154 assets and 61 external links: every page has a language, title,
  description, canonical, share tags, one h1, alt text and safe link targets. No broken internal link. Three external
  answers are not faults (a bot block from LinkedIn and Buy Me a Coffee, and Cloudflare's own email protection link).
- **Browser sweep** of all 22 built pages with a script that clicks every button and switch and presses keys: no failed or
  4xx request on any page and one unhandled error (an aborted theme transition on the Mission OS demo), now fixed.
- **Static accessibility scan** of every built page: names on all buttons and links, labels on all fields, one main,
  no skipped headings, no positive tab index, a skip link. Nothing found.
- **Security:** both functions refuse a body that is not an object (the JSON `null` used to crash them), the AI tier can only
  link to the site's own addresses, JSON written into pages cannot close its own script tag, no secrets in the files or the
  full git history, the live headers and origin checks hold, and the chat matcher survived 57 hostile inputs (huge,
  repeated, odd characters) with the slowest at 6.5 ms.
- **Work page:** the governor fix above, measured at 2525 by 1380 with a 1.25 pixel ratio: no resize in a smooth run, 60
  frames a second, the work done by the page per frame about half a millisecond.
- **Dependencies:** `npm audit fix` took 14 findings down to 8. The remaining 8 sit in the build tool (Astro 5, sharp, zod)
  and need Astro 7, a major version; they affect only the build on this computer and the deploy, not what visitors receive.
- **Weight:** two unused pictures (3.4 MB) removed, built scripts cached for a year, fonts for a month.

Left as it is, on purpose: `script-src 'unsafe-inline'` in the content policy (the pages carry small inline scripts and
moving them to hashes is a separate job); `www.atharvapatil.tech` has no DNS record, which is a Cloudflare setting and not
in this repository.

Not measured: a real phone, Safari, Firefox, and the owner's own mouse and screen.

## v6.8.0 pages, search and load (2026-12-22)

**Load.** Measured with `tools/frame-tests/load-test.mjs` on this machine (RTX 4060, 1493 by 1312 at 1.5, page idle for six
seconds, window focused), live v6.7.1 against this build:

| Page | GPU idle before | GPU idle after |
| --- | --- | --- |
| Main | about 18 to 22 percent, 540 GL draws a second | 3.5 percent, 270 draws a second |
| 3D | 9.9 percent | 1.8 percent |
| Work | 5.7 to 6.8 percent, 90 canvas redraws a second | about 5 percent, 45 redraws a second |
| About | 1.4 percent | 1.4 percent |

The main thread was already under 5 percent everywhere. The raw GPU counter moves by a few points from run to run, so the
redraw and draw call counts are the firmer numbers. The camera frame test on the main page gives the same numbers as the
unchanged build (dive-spin jerk 131 against 131, chapter spin 0.7, flick within its own run to run range).
`work-governor` and `touch-steps` pass.

**Search.** 43 pages, 0 problems in the built page check. 20 projects gained a page; the sitemap, `llms.txt`,
`llms-full.txt` and `projects.json` carry them. Titles are 62 characters or less and descriptions 110 to 160, enforced by a test.

**Not measured:** how any of it ranks (that takes weeks of real crawling), a real phone, Safari, Firefox. Not done here:
Search Console and Bing verification, which need the owner's accounts.

## v6.8.1 and v6.8.2 (2026-12-22)

**v6.8.1.** The first swipe on the main page was ignored on some phone page heights (the first stop read a hair below 0).
Found by the touch test after v6.8.0, root cause proved by changing only the footer height (298 and 396 pass, 330 fails, the old
footer at +70 fails too). Fixed with a tolerance; `touch-steps.mjs` now runs at five page heights and passed all five.

**v6.8.2, security.** Inline scripts are hashed into script-src after every build (20 today, policy 1,567 characters, a guard
stops the build past 1,900). Checked that every inline script on the live pages is in that set, so Cloudflare does not alter
them. The browser audit now fails on any policy violation, proved by planting an unhashed script (audit exit 1) and then
passing on six real pages. API answers carry no-store, nosniff, DENY framing and a default-src 'none' policy. The contact
function got its own end to end tests (7), one of which found and now guards a crash when the mail service is unreachable.

Not changed, on purpose: style-src keeps 'unsafe-inline' (Astro writes scoped styles and the pages set style attributes); the
remaining npm advisories sit in the build tool and need Astro 7. Repository settings (Dependabot alerts are off on 29 public
repos, secret scanning is off on kanvaz-beta) are the owner's to switch on.

