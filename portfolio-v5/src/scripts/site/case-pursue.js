/* The Pursue OS case study: one red thread is pulled through every pinned area, in order, when the board comes into view. */
(() => {
  const board = document.getElementById('pu-board');
  if (!board) return;
  const svg = document.getElementById('pu-thread'),
    path = svg.querySelector('path');
  const draw = () => {
    const box = board.getBoundingClientRect(),
      pins = [...board.querySelectorAll('li i')].map((p) => {
        const r = p.getBoundingClientRect();
        return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
      });
    if (pins.length < 2) return;
    // a slack thread: each leg sags a little between its two pins
    let d = `M ${pins[0][0].toFixed(1)} ${pins[0][1].toFixed(1)}`;
    for (let i = 1; i < pins.length; i++) {
      const [x0, y0] = pins[i - 1],
        [x1, y1] = pins[i],
        sag = Math.min(34, Math.hypot(x1 - x0, y1 - y0) * 0.12);
      d += ` Q ${((x0 + x1) / 2).toFixed(1)} ${(Math.max(y0, y1) + sag).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }
    path.setAttribute('d', d);
  };
  draw();
  addEventListener('resize', draw);
  document.fonts.ready.then(draw);
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          board.classList.add('on');
          seen.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    seen.observe(board);
  } else board.classList.add('on');
})();
