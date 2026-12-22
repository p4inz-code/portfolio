# Frame by frame tests (rule 17)

Each file starts its own local server for `dist/`, drives headless Edge and prints numbers. Run from a folder you can
write to, with Windows-style paths:

    node tools/frame-tests/work-steps.mjs <dist> <empty.json containing []> <out folder>
    node tools/frame-tests/main-steps.mjs <dist> <empty.json> <out folder>
    node tools/frame-tests/speed-matrix.mjs <dist> <out folder> --devices phone,tablet,laptop,fhd,qhd,4k --pages /,/work/

- `work-steps`: the Work page. Needs `/work/?debug`, which records the position of every frame. Reports peak speed,
  first speed, overshoot, jerk and how many screens each push moves: one notch, three quick notches, a slow spin, a
  reversal and a trackpad swipe. The wheel moves the goal as it is pushed and the push settles on a screen when it stops.
- `main-steps`: the main page camera, the same numbers, plus how long it keeps moving after you stop.
- `speed-matrix`: frame times while scrolling, at six device sizes.

Pass marks: no overshoot, a first-frame speed near zero, jerk in the tens, no frame over 50 ms, 60 fps.
- `touch-steps`: a phone size with touch emulated. Five flicks must move exactly five projects, and two flicks back move two
  back. Prints PASS or FAIL.

    node tools/frame-tests/touch-steps.mjs <dist> <empty.json> <out folder>
- `work-governor`: on a wide window with a fast machine, a run of wheel notches on `/work/?debug` must not change the canvas
  size. It fails if the page lowers its own picture density while frames are on time. Prints PASS or FAIL.
- `load-test`: how hard a page works the machine. Prints GPU use (the 3D engine of every browser process of the run, from the
  Windows counters), main thread and script time, animation frames and GL draw calls a second, idle, while scrolling and
  after. Run it on the live site and on a local build and compare. Use `MSYS_NO_PATHCONV=1` in Git Bash so `/` stays a page.

      node tools/frame-tests/load-test.mjs <base url> <profile folder> [/,/work/,/3d/]

