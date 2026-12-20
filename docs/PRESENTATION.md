# Presenting with a purpose

Rule 20 of `P4INZ_RULES.md` makes this file binding. Before a screen is built, answer the eight questions below in a
short note (a few lines each is enough). The note goes in the plan or the pull request.

1. **Subject.** What is this screen about, in one line? If there are two subjects, there are two screens.
2. **Hierarchy.** What is the lead, what supports it, what is background? Size, position and motion follow that order.
3. **Reading path.** In what order does an eye, a thumb or a keyboard move through the screen? The path has a start, a
   middle and an end, and the action (open, send, buy) is at the end of it.
4. **Evidence.** What real thing proves each claim: a capture, a version, a number from GitHub, a date? Nothing is
   shown that is not real. Pictures are full size, sharp, and labelled when they are prototypes.
5. **Keep and cut.** What stays, what is cut, and why. Each element has a reason in one line. A box with no content is
   cut. Repeats are cut.
6. **Where.** Where each kept thing sits, by the alignment skills in `docs/ALIGNMENT.md`: safe box, grid, anchors.
   Related things sit together, and unrelated things have room between them.
7. **Per device.** What the phone drops or changes, what the tablet keeps, what the 4K screen adds. Content is edited
   for each size, never only squeezed.
8. **States.** The empty, loading, error, hover, focus, pressed and finished look of each interactive part. Each is
   designed, readable, and can be reversed (rule 19).

A screen is finished when each answer can still be said out loud after looking at the real build.
