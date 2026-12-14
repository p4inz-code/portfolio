# Handover: build the approved redesign into the real site

Written 2026-12-14. Planning and design are done. This is the build. The owner wants it finished tonight.

## Start here: where things stand (2026-12-15, just after midnight IST)
1. **v5.65.1 is live** and `main` is at 3047449.
2. **The redesign is built as v6.0.0** on the local branch `redesign-build` (worktree `.claude/worktrees/redesign-build`). Since the first build: Kany, the meow and the sound switch removed; main page word is solid 3D that you fly through; the Shard cursor added with a rail switch (stored as `nb-pointer`). Builds, 45 tests pass. **Not pushed, not live, only on this PC.**
3. **Do not push yet.** The owner answered "Changes first" (`demo/review/build-check-2026-12-15.txt`). Changes go through the build chat; only it edits `redesign-build`.
4. **As of commit 805c201 on `redesign-build`** (checked: 45 tests pass, `main` still 3047449): DownloadForge Pro hidden, Obsidian Labs gone from the site, About simpler, new main page and Work changes, bigger pointer.
   - Waiting on the owner: a yes to download six screenshots from their repositories (about 1.1 MB); a clean BeamDrop capture; the audit plan in `docs/AUDIT_PLAN_2026-12.md` (that file is on `redesign-build`), mainly how much old changelog the Status page keeps.
   - The audit is planned, not started. Case studies come after the site is live.
5. **Not checked:** a real phone, iPhone Safari, a screen reader, speed on a slow computer, the live contact form.
6. **After it is live:** check the live pages and the contact form, then the content audit the owner asked for (what should and should not be on the site), then the case study designs.
7. **If you are a new chat:** read this block, then the list under "Read first". The build chat is "Build the approved redesign"; send it changes rather than starting over.

## The job
Build the approved previews in `demo/` into the real Astro site (`portfolio-v5/`) on a new branch made from `origin/main`. **Do not push to `main`.** Show the owner the built version first; it goes live on their word. Case study pages keep their current design.

## Read first
1. `P4INZ_RULES.md`
2. `demo/review/approvals-2026-12-14.txt`, the owner's answers word for word
3. `demo/review/choices.txt`, every project's status and the main page five
4. `docs/PARTS.md`, `docs/PAGES_DESIGN.md`, `docs/REVIEW.md`

## Changes the owner asked for, on top of the previews
| Item | Change |
|---|---|
| Wave on the disc | Softer (`demo/03/03.js`, the ring and wake in the vertex shader) |
| Meow | Removed during the build, with the cat and the sound switch |
| Page not found | The broken disc in the big 404 turns slowly. Stop it when Motion is off |
| Phone and tablet main page | Better spacing (`demo/phone/`). "It's all good to go" otherwise |
| Resume | Small improvements. They like the style |
| About | "Make it more unique". The preview is a headline, a fact table and lists |
| Support | "Something which convinces and makes the visitor at least donate a dollar ... convincing and worth paying". Only true facts: no invented numbers, goals or supporters. Keep the UPI and Buy Me a Coffee codes exactly |
| Work library | "Same to same" as the reference, see below |
| Cat | Removed during the build |
| Custom cursor | New. See `docs/CURSOR_PLAN.md`. Build only the set the owner picks |
| BeamDrop case study | Idea and design are liked, the look can be better. It is a case study, so it is not part of tonight |

## The library reference, as seen in the recording
fojcikdominik.com, first 17 seconds of `references/videos/rec-01-0851pm-35s.mp4` (local only). Cut frames with:
`ffmpeg -i <file> -vf "fps=2,scale=480:-1,tile=4x6" tile-%d.jpg`
- A pale, empty space.
- One large screen, curved like an old picture tube, right of centre.
- On the left, "Selected work" with a small numbered list, a dot on the current one.
- Scrolling: the next screen comes in tilted from the bottom right, the last leaves tilted toward the top left. A water like ripple crosses the screens as they move.
- Opening a project flies into its screen, into a room: three screens on the wall, benches, then the name, a short text, tags and a row of thumbnails.
The current preview (`demo/pages/work.js`) only stacks curved screens straight up and down. Rebuild it to match. 30 entries: group them by shelf in the list.

## Information to update
- Versions and dates from GitHub (public repositories only), statuses from `choices.txt`. `demo/pages/make-library.py` builds the data.
- New to the site: BeamDrop, Kinoz, Repose Vault, TextRepairo, DownloadForge Pro, VelvetGlass, repo-map, Skyprism, DocFlow. The Discord bot is hidden.
- `demo/pages/icons/` holds each app's own icon.
- The chat answers come from `portfolio-v5/src/data`; update the data there so the chat matches.
- Then audit what should and should not be on the site, and ask the owner.

## Build notes
- Chat must call `/api/chat` again (`functions/api/chat.ts`), contact form `/api/contact` with Turnstile. The previews fake both or send nothing.
- Self host Commune and Fliege Mono (SIL OFL, licences in `demo/fonts-test/`). Check the content security policy in `public/_headers` for fonts, audio and scripts.
- Privacy, Accessibility and Editorial policy texts describe the old design (Fontshare, stored keys, command palette, "every screenshot is a real capture" although three Nexus ones are painted). Update them.
- Keep the machine files, feeds, sitemap, structured data and `tests/` passing (45 tests). Bump `site.ts` and add a changelog entry.
- The main page prototype has its own controls (palette, replay, hand) that must not ship.
- Phones and upright tablets get the static main page layout, not the 3D one.

## Do not
- Do not push the local branch `redesign-plan`: it has other people's reference images committed (commit f3eaac7) and an unapproved round of live site edits (7be88fb). Take files from it; never push it.
- Do not drive the browser pane while the owner is reviewing. Check with headless Edge.
- Do not use the earlier studio name anywhere new.

## Safety net
The design that was live before is saved: branch `backup/site-design-v5.65.0` on GitHub, and `Desktop/portfolio-zip/backups/site-design-v5.65.0/`.

## State
- `main` is at v5.65.1 (commit 3047449), pushed 2026-12-14.
- Previews are pushed to `review/redesign-2026-12-14`.
- Preview server: `python -m http.server 4340 --bind 127.0.0.1` from the repository root.
