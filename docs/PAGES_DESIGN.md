# Other pages: design preview

Status on 2026-12-13: first design of About, Work, 3D and VFX, and Contact. Preview only, in `demo/pages/`, not part of the site, not yet approved by the owner.

Open with the `redesign-demo` server: `/demo/pages/about.html`, `work.html`, `3d.html`, `contact.html`.

## Shared
- Light first, with a switch to dark. Violet and Saffron, Commune for headings, Fliege Mono for text.
- A still frame of the metal sheet from the main page sits behind every page. No moving 3D on these pages.
- Header on desktop. On phones a bottom bar with a Menu button, as in the chosen phone layout.
- No native select, tooltip or alert. The two drop down lists on Contact are our own, with arrow keys, Home, End, Enter and Escape.

## Each page
- About: the role sentence large, a plain fact table, the ship log as a ledger with large months, five principles, the three ways of working.
- Work: all 20 projects as one list with filters by state. On desktop one large picture follows the row in use. On phones each row carries its own picture.
- 3D and VFX: a large "3D", the facts, and four plates for the planned work, each marked "Not made yet".
- Contact: ways to reach the owner on the left, a message form on the right. The preview sends nothing.

## Where the words and numbers come from
`python demo/pages/make-data.py` builds `data.js` from the last site build (`portfolio-v5/dist`). Project states were checked against GitHub on 2026-12-07. The text on the 3D, About and Contact pages is copied or tightened from the built pages. The retired studio name is left out.

## Checked
Built-in browser at 1280x800 and 375x760: no sideways scroll, no console errors, filters, drop down lists, form messages, phone menu with Escape, light and dark. Text contrast measured from screenshots against the metal.

Not checked: a real phone, iOS Safari, a screen reader, landscape, tablet widths.

## For the owner to decide
1. The retired studio name: the fix for the live site (v5.65.1) is on the local branch `fix/retired-studio-name` and is not pushed. It must be merged into this branch too before the redesign is built.
2. About has no photo here. The live About page has one.
3. Pursue OS, Mission OS, Glint, CrossPort and DRAFT only have GitHub's automatic repo cards as pictures. The preview shows them as having no picture. Real captures are needed.
4. The Veris and Obscura banners look like mock-ups, not captures of the programs. Keep or replace.
5. The ship log still names Obsidian Labs, an earlier studio name. Keep or drop.
6. The menu links to the live Status page. It has no redesign yet.

## Main page changes made with this round
- Opens in the light theme, as chosen. The phone preview does too.
- Its menu, and the phone preview's menu, now open these pages.
- Fixed: on a slow frame rate the detail governor drew only the first part of each point list, which cut off the lower half of P4INZ and thinned the disc into noise. The word, disc and floor now always draw whole. Only loose grain and dust thin out, and a slow high density screen drops to a lower resolution once. Seen at the lowest detail level (35%) in both themes.

## Second round: the other ordinary pages (2026-12-14)
Services, Resume, Status, Privacy, Terms, Accessibility, Editorial policy, Support and the not found page. `python demo/pages/make-pages.py` builds them from the last site build, so their words and numbers are the site's own. Every preview page now has a footer that reaches the pages not in the header.

- Services: a price list, four kinds of work as wide rows, questions as two columns, one closing band.
- Resume: contact and downloads on the left, the sheet on the right. It has a print style.
- Status: one table of all products and the changelog, latest 8 first.
- Policy pages: contents on the left, text on the right.
- Support: the two ways to give, then what is supported.
- Not found: the broken disc stands where the zero was.

Checked: 13 pages at 375, 768 and 1280 wide (in frames): no sideways scroll, no broken pictures, no dead in page links, touch targets on phone. A few pages looked at by eye in light and dark. Changelog buttons work.

Not checked: printing the resume, a real phone, a screen reader.

Left out of the previews, to decide before the build: the command palette (Ctrl+K) and the game on the not found page. The policy texts describe the current site (Fontshare fonts, command palette, game score, "every screenshot is a real capture") and must be updated when the redesign ships.

Still to design: the case studies (Kanvaz, Pursue OS, Project Ascent, Painz Browser, Mission OS and its demo, Nexus, and BeamDrop which is new). Each gets its own palette and theme after reference work, BeamDrop first.

## Backup of the current design
`Desktop/portfolio-zip/backups/site-design-v5.65.0/` (built site and source) and the local branch `backup/site-design-v5.65.0`.
