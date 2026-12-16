/* Buttons and links that behave like small magnets: each leans toward a cursor that comes near, and fills with
   colour from the side the cursor arrived from. Mouse only; nothing moves with Motion off. */
(() => {
  'use strict';
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  if (!fine.matches) return;
  const root = document.documentElement;
  const PULL =
    '.act, .send, .top .mark, .themesw, .motionsw, .filters button, .opt, .wbtn, .foot a, .ri, .thumbs button, .label a, .starts button, .fxpick button';
  const FILL =
    '.act, .top nav a, .filters button, .opt, .foot a, .ri, .label a, .starts button, .fxpick button, .themesw, .motionsw, .wbtn';
  const REACH = 36; // how far outside itself a button feels the cursor
  const pulled = new Map(); // element to where it is and where it wants to be
  let mx = -999,
    my = -999,
    raf = 0,
    stale = 0,
    list = [];

  const collect = () => {
    list = [...document.querySelectorAll(PULL)];
    for (const el of list) if (el.matches(FILL)) el.classList.add('fx');
  };
  function aim() {
    const now = performance.now();
    if (now - stale > 400) {
      stale = now;
      collect();
    }
    const on = root.dataset.motion !== 'off';
    for (const el of list) {
      const v = pulled.get(el) || { x: 0, y: 0, tx: 0, ty: 0 };
      const r = el.getBoundingClientRect(),
        left = r.left - v.x,
        top = r.top - v.y; // where it sits when not pulled
      const dx = mx - (left + r.width / 2),
        dy = my - (top + r.height / 2);
      const near = on && r.width && Math.abs(dx) < r.width / 2 + REACH && Math.abs(dy) < r.height / 2 + REACH;
      const most = Math.min(12, 5 + r.width * 0.04);
      v.tx = near ? Math.max(-most, Math.min(most, dx * 0.32)) : 0;
      v.ty = near ? Math.max(-most, Math.min(most, dy * 0.42)) : 0;
      if (near || v.x || v.y) pulled.set(el, v);
    }
  }
  function frame() {
    raf = 0;
    aim();
    let moving = false;
    for (const [el, v] of pulled) {
      v.x += (v.tx - v.x) * 0.2;
      v.y += (v.ty - v.y) * 0.2;
      if (Math.abs(v.tx - v.x) < 0.05 && Math.abs(v.ty - v.y) < 0.05) {
        v.x = v.tx;
        v.y = v.ty;
      } else moving = true;
      el.style.translate = v.x || v.y ? `${v.x.toFixed(2)}px ${v.y.toFixed(2)}px` : '';
      if (!v.x && !v.y && !v.tx && !v.ty) pulled.delete(el);
    }
    if (moving) raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  addEventListener(
    'pointermove',
    (e) => {
      mx = e.clientX;
      my = e.clientY;
      wake();
    },
    { passive: true },
  );
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('pointerleave', () => {
    mx = my = -999;
    wake();
  });

  // the fill comes in from, and leaves by, the side the cursor crossed
  function side(el, e) {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    const from = Math.abs(x) > Math.abs(y) ? (x < 0 ? '0% 50%' : '100% 50%') : y < 0 ? '50% 0%' : '50% 100%';
    el.style.setProperty('--from', from);
    el.style.setProperty('--grow', Math.abs(x) > Math.abs(y) ? '0% 100%' : '100% 0%');
  }
  for (const type of ['pointerover', 'pointerout']) {
    document.addEventListener(type, (e) => {
      const el = e.target.closest?.(FILL);
      if (el && !el.contains(e.relatedTarget)) {
        el.classList.add('fx');
        side(el, e);
      }
    });
  }
  collect();
})();
