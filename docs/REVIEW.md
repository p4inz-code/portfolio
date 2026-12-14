# Review this

Previews only. Nothing here is on the live site.

## Start here
Open http://127.0.0.1:4340/demo/review/approve.html after starting the server below. Every pending decision is on that one page, with a preview link for each. The status picker is at `/demo/review/status.html`.

## Open it
From the repository root:

    python -m http.server 4340 --bind 127.0.0.1

Then open http://127.0.0.1:4340/demo/03/ (main page). Its menu reaches the other pages, and every page has the side rail and footer. BeamDrop's three directions are at /demo/case/beamdrop/tube.html (you picked the tube).

## What to judge
1. The rail, Kany, the live cells and the windows. New this round. See `docs/PARTS.md`.
2. The 13 other page previews. `docs/PAGES_DESIGN.md`.
3. Sound: approve a source in `docs/PARTS.md`, or say no sound.

## Waiting for your word
- **v5.65.1** (the old studio name removed from the live site) is on the branch `fix/retired-studio-name`. It is not on `main`, so the live site still shows the name.

## Your old design
Branch `backup/site-design-v5.65.0` on GitHub, and `Desktop/portfolio-zip/backups/site-design-v5.65.0/` with the built site, source, fonts and a screenshot of each page.

## Why this is a separate branch
The local `redesign-plan` branch has the reference images (other people's work) committed in it, and an earlier round of live site edits you have not approved. Neither is in this branch. Do not push `redesign-plan` as it is.
