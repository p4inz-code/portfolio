# References

Collected 2026-12-08 from the owner. This is raw material for the reference audit in
`docs/REDESIGN_PLAN_2026-12.md` (section 13). Nothing here is a design decision yet. Nothing here is to be copied:
the audit takes a principle from each item and refuses the surface.

> **Public repository note (2026-12-08).** The images, contact sheets and site captures listed below are other
> people's work and are kept on the owner's machine only. They are not committed. This file is the public index.
> The recordings are local too, for size.

## Layout

| Folder | What it holds | In git |
|---|---|---|
| `images/` | the five still images the owner sent | **no**, third party work, local only |
| `sheets/` | contact sheets cut from the two recordings (one frame every 2 s for recording 1, every 10 s for recording 2) | **no**, local only |
| `sites/` | first-screen captures of the two live sites | **no**, local only |
| `videos/` | the two screen recordings, 113 MB and 818 MB | **no**, see `.gitignore` |

## Images

| File | What it is | What the owner's eye was probably on |
|---|---|---|
| `images/ref-01-pinterest-editorial-design.webp` | A Pinterest search for "editorial design". **Each small picture on it is a reference of its own**, not the board as a whole (owner's correction, 2026-12-08). Ten are broken out below | See "The posters in ref-01" |
| `images/ref-02-particle-rocket-3d-site.jpg` | Dark site, a rocket built from particles, caption "3D websites aren't even cool" | One 3D object as the whole hero |
| `images/ref-03-galaxy-anime-reveal-frame.png` | A Samsung Galaxy launch frame. A black screen with the logo. An anime hand sweeps across it and black ink strokes peel away like a curtain, uncovering a face underneath. A tiny chibi character holds a "20W" charger at the bottom | **A hand swiping a curtain aside to show what is behind it.** Owner: "one swiping the curtain and the hand showing the project" |
| `images/ref-04-noomo-labs-jellyfish-hero.jpg` | Noomo Labs hero, a 3D jellyfish under huge condensed black type | Type and object sharing one scene |
| `images/ref-05-bespoke-3d-controller-card.jpg` | A glassy card with a 3D controller | A single product object on a card |

My first reading of ref-01 and ref-03 was wrong (I called ref-01 a board of layouts and ref-03 a character reveal). The
owner corrected it, and the table above is the corrected reading. The other three readings are still mine and
unconfirmed.

### The posters in ref-01

| # | What it is (read from the picture) | What each is good for |
|---|---|---|
| a | "BROKEN / HOLLOW PRAYER": a bitmap halftone statue with a blindfold, red type above and below, tiny credits in the corners | Bitmap grain on a photo, one accent colour, type split above and below the subject |
| b | "WOMAN" magazine cover: grey halftone, a hand reaches in front of a huge condensed word, a design tool selection box drawn on the face, a barcode | The subject in front of the type (depth by overlap). A UI frame used as decoration |
| c | "VELVET": a giant thin serif word, a dancer crossing it, thin grid lines through the figure, small data columns, a vertical barcode | Overlap between figure and type, hairline grid, tiny metadata at the edges |
| d | A portfolio poster with tilted cards over a block of orange-red | Cards at angles over type |
| e | "THE EDGE": heavy orange condensed type over a canoe photo, a small "field notes, date" header | Scale contrast between giant type and small mono notes |
| f | "Track number 09": a huge numeral behind a seated person on a flat orange field | A giant number as the background layer |
| g | A modular black and white grid of tiles around a hand holding a sphere, tiny captions | Modular tiles, one object, quiet captions |
| h | "PORTFOLIO" poster where the letter O is replaced by a face, a torn paper strip at the bottom with Hello, skills and experience | A letter replaced by a character. Torn paper edges. A portfolio laid out like a poster |
| i | Dark editorial spreads ("I want to be", "The beauty trap") | Magazine spreads on a dark ground |
| j | A purple set of tiles with 3D objects and small captions | Series of tiles with one object each |

The owner did not say which part of each image matters. The column on the right is my reading and is to be confirmed
(plan question Q45).

## Recordings

Both are screen captures of someone scrolling and clicking through live sites. The audio track exists but cannot be
transcribed here (no speech-to-text tool is installed), so only the picture was studied.

### `videos/rec-01-0851pm-35s.mp4` (34.8 s) is fojcikdominik.com

Sheets: `sheets/rec01-sheet-1.jpg`, `sheets/rec01-sheet-2.jpg`.

What happens, in order:

1. Dark open: the designer's own portrait rendered as a grid of small cells over a curved wireframe grid. The cursor
   disturbs the cells and they scatter like data noise. Name bottom left, a two line role at the right in tiny mono
   caps, "let's talk" and "menu" top right.
2. Scroll turns the page into a pale void. Each project is a curved screen floating in it (Salesforce AI Trust Map,
   Triar, Catalogue). A small index on the left lists the projects with the current one marked.
3. A scroll step lets the camera fly through one of the screens into a dark 3D room that shows the project in
   context. Catalogue has its own room with lights and stands.
4. About: the camera drops into a long machine hall (white robot arms, a conveyor of boards). The text is tiny mono
   caps, left aligned, nothing centred.
5. "Who I work with": a cold blue city seen from above, with a pulse of light.
6. Contact: a warm red alley at night. The cursor leaves glitch trails in the picture. A short heading, a form and
   three links, set small.

Things worth studying: one continuous camera instead of sections, a different mood per chapter, tiny mono type
against a huge image, the cursor as a physical thing that disturbs the picture, a loader that is part of the design.
The site is a WebGL experience. Our CSP and our static host would need a plan for that (plan section 5).

### `videos/rec-02-0857pm-5min.mp4` (305 s) is a showreel of many portfolio and studio sites

Sheets: `sheets/rec02-sheet-1.jpg` to `rec02-sheet-4.jpg`. Names below were read off the frames and could be wrong. Times are rounded to the nearest 10 s sample.

| About time | Site seen | What it does |
|---|---|---|
| 0:00 to 0:55 | A designer portfolio ("Quang") | Letters scatter and assemble into the headline. Sticker like badges. Giant "MY CTRL" type cropped by the viewport edge. A menu made of tilted white bars. A "Back to your seat" chip. A small face in the corner that talks back |
| 1:00 to 1:15 | play-maker, "Creative Allies" | Huge condensed letters with colour split, a script word over it, a toucan photo with a floating label |
| 1:20 to 2:15 | Screenagers studio (an HUD ring loader opens it at 1:20) | Black humanoid figures with glowing eyes, an HUD ring loader, a chamber with figures on rails, "hold to join" |
| 2:20 to 2:35 | Monit Sharma "Second Wind" | A low poly running track as the scroll path, confetti at the finish |
| 2:40 to 3:05 | slsh.studio | Plain light page, a folded paper shape you can drag, "leave with a mark", a downloadable mark |
| 3:10 to 4:10 | Tovmach, Propagande Studio, Diego Gomes | Torn paper edge, a headline eaten by a smudge, a cut out silhouette of the owner with tool chips floating |
| 4:10 to 4:25 | A night city scroll story | Lines of text appear over photographs, one line at a time |
| 4:30 to 5:05 | An eye that follows the cursor, a Behance case page, a counter page, Font Brief | Small playful toys and plain data |

Things worth studying across the reel: type used as the picture, one toy per page (drag, hold, follow), loaders that
belong to the world, a quiet light page next to loud dark ones.

## Live sites

| Site | File | Notes |
|---|---|---|
| https://www.fojcikdominik.com/ | `sites/fojcikdominik-hero.jpg` | The same site as recording 1. The owner calls it "super awesome". Text read from the page: "Independent design engineer building stunning websites for ambitious startups and worldwide brands." |
| https://premotio.com/ | `sites/premotio-hero.jpg` | Light page. Two huge headline halves at the corners ("Designed already" and "Now make it move") with motion blurred picture cards drifting between them, in a floating pill header. Copy says the product turns finished design into motion without a video editor |

Both were opened in the in-app browser and read as text. Only the first screen was captured. Neither was crawled.

## Pinterest pins (owner links)

Pinterest hides the pin details behind a log in wall and I did not log in. What is known comes from the page title and
the visible part of the image.

| Pin | What it shows | Owner's note |
|---|---|---|
| https://in.pinterest.com/pin/150729918774783637/ | A Behance "Portfolio Design", a UI/UX designer, giant red condensed word behind a cut out photo | |
| https://in.pinterest.com/pin/328903579059883884/ | A Behance "Artist Portfolio", a 3D generalist, outlined "PORTFOLIO" type over a portrait in violet and pink | |
| https://in.pinterest.com/pin/514465957452201532/ | "Timeline Animation": a dark HUD with gold wireframe orbit rings and a numbered timeline | |
| https://in.pinterest.com/pin/621989398580723128/ | "web designing 2026": the particle rocket site, the same as `ref-02` | |
| https://in.pinterest.com/pin/355643701854831278/ | "Dark Theme Bg": a small glowing black cat, rim lit in soft colour, on pure black | "a cat playing on sidebar will be very good" |

## What the owner asked for with these

- Save everything here (done, except the recordings stay out of git).
- Study the video neatly, no hurry (done at contact sheet level, see above).
- Ship the fixes. This meant the header chip overlap and the scroll judder only.
- Plan the redesign. The aim is not a whole new UI. The aim is a site "worth seeing 100 times".
