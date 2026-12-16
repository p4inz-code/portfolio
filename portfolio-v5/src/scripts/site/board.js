/* The About board: cards can be picked up by their title bar, with a pointer or the arrow keys, and the
   threads between them follow. Narrow screens keep them stacked. */
(() => {
  'use strict';
  const board = document.getElementById('board');
  if (!board) return;
  const svg = board.querySelector('.threads'),
    tidy = document.getElementById('tidy');
  const wide = matchMedia('(min-width: 701px)');
  const cards = [...board.querySelectorAll('.card')];
  const at = new Map(cards.map((c) => [c, { x: 0, y: 0 }]));
  const byName = (n) => board.querySelector(`[data-card="${n}"]`);
  const PAIRS = [
    ['photo', 'why'],
    ['why', 'how'],
    ['why', 'made'],
  ];
  const NS = 'http://www.w3.org/2000/svg';
  const threads = PAIRS.map(([a, b]) => {
    const line = document.createElementNS(NS, 'line'),
      pin = [0, 1].map(() => {
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('width', 7);
        r.setAttribute('height', 7);
        return r;
      });
    svg.append(line, ...pin);
    return { a: byName(a), b: byName(b), line, pin };
  });
  // from the middle of one card's edge to the nearest edge of the other
  function draw() {
    const o = board.getBoundingClientRect();
    for (const t of threads) {
      const A = t.a.getBoundingClientRect(),
        B = t.b.getBoundingClientRect();
      const sideways = Math.max(B.left - A.right, A.left - B.right) > Math.max(B.top - A.bottom, A.top - B.bottom);
      const p = sideways
        ? [B.left > A.left ? A.right : A.left, A.top + 23, B.left > A.left ? B.left : B.right, B.top + 23]
        : [
            A.left + A.width / 2,
            B.top > A.top ? A.bottom : A.top,
            B.left + B.width / 2,
            B.top > A.top ? B.top : B.bottom,
          ];
      const [x1, y1, x2, y2] = [p[0] - o.left, p[1] - o.top, p[2] - o.left, p[3] - o.top];
      t.line.setAttribute('x1', x1);
      t.line.setAttribute('y1', y1);
      t.line.setAttribute('x2', x2);
      t.line.setAttribute('y2', y2);
      [
        [x1, y1],
        [x2, y2],
      ].forEach(([x, y], i) => {
        t.pin[i].setAttribute('x', x - 3.5);
        t.pin[i].setAttribute('y', y - 3.5);
      });
    }
  }
  function put(card, x, y) {
    const o = board.getBoundingClientRect(),
      r = card.getBoundingClientRect(),
      now = at.get(card);
    // stay on the board
    const dx = Math.max(o.left - r.left, Math.min(o.right - r.right, x - now.x)),
      dy = Math.max(o.top - r.top, Math.min(o.bottom - r.bottom, y - now.y));
    now.x += dx;
    now.y += dy;
    card.style.setProperty('--dx', `${now.x}px`);
    card.style.setProperty('--dy', `${now.y}px`);
    tidy.hidden = [...at.values()].every((v) => !v.x && !v.y);
    draw();
  }
  function reset() {
    for (const [card, v] of at) {
      v.x = 0;
      v.y = 0;
      card.style.removeProperty('--dx');
      card.style.removeProperty('--dy');
    }
    tidy.hidden = true;
    draw();
  }
  let z = 1;
  for (const card of cards) {
    const grab = card.querySelector('.grab');
    grab.addEventListener('pointerdown', (e) => {
      if (!wide.matches || e.button) return;
      e.preventDefault();
      const from = at.get(card),
        ox = e.clientX - from.x,
        oy = e.clientY - from.y;
      card.classList.add('held');
      card.style.zIndex = ++z;
      grab.setPointerCapture(e.pointerId);
      const drag = (ev) => put(card, ev.clientX - ox, ev.clientY - oy);
      const drop = () => {
        grab.removeEventListener('pointermove', drag);
        card.classList.remove('held');
      };
      grab.addEventListener('pointermove', drag);
      grab.addEventListener('pointerup', drop, { once: true });
      grab.addEventListener('pointercancel', drop, { once: true });
    });
    grab.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (!d || !wide.matches) return;
      e.preventDefault();
      card.style.zIndex = ++z;
      const v = at.get(card);
      put(card, v.x + d[0], v.y + d[1]);
    });
  }
  function setup() {
    reset();
    board.classList.toggle('movable', wide.matches);
    for (const card of cards) {
      const grab = card.querySelector('.grab');
      if (wide.matches) {
        grab.tabIndex = 0;
        grab.setAttribute('aria-description', 'Drag, or use the arrow keys, to move this card');
      } else {
        grab.removeAttribute('tabindex');
        grab.removeAttribute('aria-description');
      }
    }
  }
  // the story strip can be pulled sideways with the mouse, as well as scrolled
  const reel = document.querySelector('.reel');
  reel?.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button || e.target.closest('a')) return;
    const x = e.clientX,
      from = reel.scrollLeft;
    reel.classList.add('dragging');
    reel.setPointerCapture(e.pointerId);
    const move = (ev) => {
      reel.scrollLeft = from - (ev.clientX - x);
    };
    const stop = () => {
      reel.removeEventListener('pointermove', move);
      reel.classList.remove('dragging');
    };
    reel.addEventListener('pointermove', move);
    reel.addEventListener('pointerup', stop, { once: true });
    reel.addEventListener('pointercancel', stop, { once: true });
  });
  tidy.addEventListener('click', () => {
    reset();
    window.say?.('The cards are back in place.');
  });
  wide.addEventListener('change', setup);
  new ResizeObserver(draw).observe(board);
  setup();
})();
