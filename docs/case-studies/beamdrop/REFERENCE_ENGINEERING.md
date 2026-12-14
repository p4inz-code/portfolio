# BeamDrop case study: reference engineering

Written 2026-12-14. Stage: **waiting at the gate**. No design has been made. Under section 4 of the redesign plan, design starts only after the owner reads the rules and says go.

## 01 Brief

**What it is.** A free, open source (GPL-3.0) app for Windows, macOS and Linux that sends files to a phone or another computer over your own Wi-Fi or USB. The receiving side needs only a browser.

**Who reads the page.** Someone with a large video stuck on a PC, a photographer or editor, a teacher or event host sharing to many phones, a developer judging the work.

**What the page must get across.** It stays inside your own network. The phone installs nothing. You press Allow before anything connects.

**What it must feel like.** Physical and direct, like handing something across a room.

### Facts checked today against the repository
| Fact | Value | Checked in |
|---|---|---|
| Newest release | v4.0.1, 13 December 2026 | GitHub releases |
| Largest file | 1 TB | `src/server.js` |
| Devices at once | 128 | `src/server.js` |
| Connecting | QR code or 4 digit PIN, then Allow on the PC | README |
| macOS build | Apple Silicon only | release files |
| Hardware testing | Windows only; macOS and Linux builds are made by CI | `docs/KNOWN_ISSUES.md` |

The page must say the last two plainly. No transfer speed is claimed, because none was measured.

### Where BeamDrop's own pages disagree (worth fixing in that repository)
- Room limit: the code and README say 128, the in app guide and the website say 64.
- The desktop screenshot says "Up to 256 GB per file" and shows v4.0.0. It needs a new capture before the case study can use it.
- `CHANGELOG.md` has no 4.0.1 section.
- The website shows "94.2 MB/s" in its hero. The case study will not repeat it.

## 02 Reference audit

Layers are the seven in section 4 of the plan.

| Ref | What it is | Layer | Question it answers | Take | Refuse |
|---|---|---|---|---|---|
| R1 | [CIA museum: pneumatic tube carrier](https://www.cia.gov/legacy/museum/artifact/pneumatic-tube-carrier/) | 6, 7 | What does a thing that carries a file look like? | 36.5 by 9 cm (about 4 to 1), clear yellow body, ribbed, two dark end caps. About 150 stations in one building | Photographic gloss, the agency's branding |
| R2 | [Wikipedia: pneumatic tube](https://en.wikipedia.org/wiki/Pneumatic_tube) | 1, 5 | What is such a system for? | Capsules moved between stations, mostly inside one building. The 1943 photo: a wall of tube mouths with labels | The nostalgia: sepia, brass, steampunk |
| R3 | BeamDrop's README, desktop and phone screens | 1 | What actually happens when you use it? | Add, scan, Allow, receive. File tiles with a format tag | Its black and blue look |
| R4 | [BeamDrop's website](https://p4inz-code.github.io/beamdrop/) | 2 | What is the default treatment already in use? | Nothing | Two tone headline, tilted device mockups, floating badge, glow |
| R5 | [LocalSend](https://localsend.org/), the nearest open source rival | 2 | What would make us look like everyone else? | Nothing | Centred headline with a coloured second line, two pill buttons, one framed screenshot |
| R6 | [Flags of the World: signal code flags](https://crwflags.com/fotw/flags/xf-ics.html) | 4 | How do you signal to be read from far away? | Square flags, very few flat colours | Spelling whole sentences in flags |
| R7 | [Wikipedia: bag tag](https://en.wikipedia.org/wiki/Bag_tag) | 4, 7 | How do you label something so it reaches the right place? | Huge destination code, small detail lines, a stub you keep | Airline branding |

The default to avoid is clear from R4 and R5: BeamDrop's own site already looks like its rival's.

## 03 Three directions

Palettes for all three are in `palettes.png` and pass the contrast targets in light and dark (`palettes.py`).

### A. The tube (recommended)
Your network is one building. A file leaves one station and arrives at another, and never goes outside. That is the product's whole promise, shown instead of claimed.

Rules:
1. One tube runs down the page, 44px wide on desktop and 20px on phones. Each section is a station named for what you do there: Add, Scan, Allow, Receive. (R2, R3)
2. The carrier keeps R1's proportion, 4 to 1, with a clear ribbed body and two solid caps. It moves only when the reader scrolls, with `transform` only, and never loops. (R1)
3. The tube starts and ends on the page. No clouds, globes or arrows that leave it. (R2)
4. The one button that matters is our own **Allow**. Pressing it sends the carrier, as the real app waits for Allow on the PC. With motion off, the carrier is simply shown at the far station. (R3)
5. Real captures sit in station openings with square corners and a 2px rule. No device frames, no shadow. (R3, R4)
6. Figures are read like a gauge: large tabular numerals with the unit after, and only figures from the table above. (R1, R7)

Never: glass, glow, radar rings, brass and rivets, a two tone headline, a made up speed.

### B. Signal flags
Loud and flat: square blocks of blue, yellow, red, black and white, with each step marked by a flag and its word. Strongest colour of the three, weakest link to what BeamDrop does. Needs two more sources before it has full rules.

### C. The bag tag
Each file is luggage with a tag: a huge route code (PC to PHONE), small detail lines, a tear off stub that is the QR code. Clear and witty, but a tag suggests something sent far away, which is the opposite of the promise. Needs two more sources before it has full rules.

## 04 Counterfactual (direction A)

| Rule | Without it, the default would be | Kept? |
|---|---|---|
| 1 Tube and stations | Three equal feature cards | Yes, the order is real |
| 2 Carrier 4 to 1, scroll only | A dot on a dashed arc that loops (R4 does this) | Yes |
| 3 Nothing leaves | A cloud with a line through it | Yes |
| 4 Allow button | A Download button as the only action | Yes. Download still sits beside it |
| 5 Station openings | Tilted laptop and phone | Yes |
| 6 Gauge figures | A row of small grey badges | Yes, but drop it if only two figures are solid |

The risk in A: a tube down the page can look like decoration. The test is whether a reader can tell the four steps with the text hidden.

## Gate

To go on: pick A, B or C. For A, say go or change a rule.

## Prototypes (2026-12-14)
The owner asked to see all three. `demo/case/beamdrop/tube.html`, `flags.html` and `tag.html`, with the same facts in each.

- A: the carrier follows the reading and cannot pass Allow until it is pressed.
- B: BeamDrop spelled in code flags; each step has a flag with a real meaning where one exists; Allow raises the flag C.
- C: one long tag with the route, handling instructions, an Allow stamp and a stub with a real QR code to the latest release.

To settle before a build: the fonts are Windows system fonts (Bahnschrift, Sitka, Cascadia Mono), so A and B need open licensed stand ins. The two captures show v4.0.0 and need retaking. Rules for B and C still rest on fewer sources than the plan asks.

Checked at 375, 768 and 1280 wide: no sideways scroll, the Allow buttons work, no console errors. Looked at by eye in light and dark. Not checked: a real phone, a screen reader, whether the QR code scans.

**Decision, 2026-12-14:** the owner picked direction A, the tube.
