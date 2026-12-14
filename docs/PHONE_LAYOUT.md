# Phone layout: three options

*Written 2026-12-13. This is the design step (rule 3). Nothing here is built into the site and nothing is chosen yet.
Preview: `demo/phone.html`, served from the repository root (launch name `redesign-demo`, port 4340).*

**Chosen on 2026-12-13: option C, the banner.** The owner also said the desktop main page is fine as it stands.
Both are still previews: nothing goes into the live site until the remaining work is done and the owner says so.

## What is the same in all three

- A top bar with the mark and our own theme switch.
- The disc is a still picture cut from the official logo. No 3D, no scroll choreography, no cursor effects.
- The giant P4INZ is drawn as vector letters in Commune, so it stays sharp.
- The sentence sits on a flat plate with one cut corner.
- Below the first screen, the five featured projects in one column, each with its capture, name, tagline and, where the picture is not the running product, a line saying what it is.
- A bottom taskbar with Menu, Chat and Search. Menu opens our own panel with the five entries. Escape or a tap outside closes it.

## The three first screens

| Option | What it does | Good | Costs |
|---|---|---|---|
| A, stacked | P4 over INZ, the disc beside P4 | The biggest letters, nothing covered | Reads as two words. The disc is small |
| B, foot | The disc on top, P4INZ on one line under it | The whole word reads, the disc is clear. **Recommended** | Smaller letters than A |
| C, banner | P4INZ on top, the disc hanging from it | Closest to the desktop | The disc covers the lower part of three letters |

## Checked

In the built-in browser at 375 wide and 667, 760 and 844 tall: nothing runs off the side, the sentence and taskbar never
collide, and the word is not hidden under the sentence. Dark and light. Menu opens, takes focus, closes on Escape and
gives focus back. Buttons are at least 44 px tall. All text sits on flat palette colours. No console errors.

Not checked: a real phone, Safari on iOS, a screen reader, landscape.

## Open questions

1. ~~Which first screen~~ Answered: C.
2. The menu. The earlier decision put the menu in the title bar. Five entries do not fit a phone's top bar, so this puts them behind a Menu button in the taskbar. Keep that, or a Menu button in the top bar?
3. The curtain with the hand on a phone: play it, or go straight to the page?
4. The default theme. The plan says light first. The desktop prototype you approved opens dark.
5. The logo file is 460 pixels. On a sharp phone screen the disc is a little soft. A larger original would fix that.
