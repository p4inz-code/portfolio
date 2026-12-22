/* One shared idea of "nobody is here". While someone is moving the pointer, scrolling or typing, every loop on the page draws
   every frame. When nobody has touched the page for a moment and nothing is travelling, the page only breathes, and a breath
   does not need sixty pictures a second: its ambient loops draw every second frame, every fourth after a long quiet or when the
   window has lost focus. The first touch brings every frame back. Motion that someone is watching in response to their own
   input is never slowed. (Measured with tools/frame-tests/load-test.mjs: GPU use of an idle page.) */
let touched = performance.now();
const mark = () => (touched = performance.now());
for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart', 'touchmove', 'scroll'])
  addEventListener(e, mark, { passive: true });

// how many frames pass between two drawn ones right now: 1, 2 or 4
export function stride(now = performance.now()) {
  const quiet = now - touched;
  if (quiet < 1500) return 1;
  if (quiet > 8000 && !document.hasFocus()) return 4;
  return quiet > 60000 ? 4 : 2;
}
// a loop asks once per frame whether to leave this frame out
export function skipper() {
  let n = 0;
  const skip = (now) => {
    const s = stride(now);
    if (s === 1) return ((n = 0), false);
    return ++n % s !== 0;
  };
  return skip;
}
