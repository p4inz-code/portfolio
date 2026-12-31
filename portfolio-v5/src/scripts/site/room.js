/* A small room of objects at the top right of a page, made of what that page is about (standard S3). Wire and flat solids
   from the same tiny 3D as the main page. They turn toward the pointer and rest when the page is not in view. Pages with no
   features to show yet get no room. Phones and small windows get none, to stay light. */
import { mix, setFocal, draw3, MESH, collectPoints, fitScale } from './mini3d.js';
import { skipper } from './calm.js';

(() => {
  const root = document.documentElement,
    page = document.body.dataset.page,
    main = document.querySelector('main');
  const SCENES = {
    '3d': (c, t, o) => {
      o.cube(-8, 0, 0, 14, true);
      o.octa(30, -12, -10, 9);
      o.ico(24, 22, 20, 6);
    },
    about: (c, t, o) => {
      o.slab(-18, 2, 0, 20, false);
      o.slab(16, -6, 18, 22, true);
      o.cube(-2, -16, 30, 3, true);
    },
    services: (c, t, o) => {
      o.cube(-26, 4, 0, 10, true); // code
      o.octa(0, -4, 10, 8); // the 3D
      o.sheet(26, 6, 0, 18); // the design
    },
    status: (c, t, o) => {
      // a heartbeat: a row of bars that take turns
      for (let k = 0; k < 11; k++) {
        const hot = Math.max(0, 1 - Math.abs(((t * 2.2) % 14) - k) / 2.2);
        o.bar((k - 5) * 7, 14, 0, 4 + hot * 22 + ((k * 7) % 5), k % 4 === 0);
      }
    },
    contact: (c, t, o) => {
      // a sheet and packets arriving on it
      o.sheet(0, 10, 0, 26);
      for (let k = 0; k < 3; k++) {
        const f = (t * 0.4 + k / 3) % 1;
        o.cube(-34 + f * 34, -26 + f * 30, 10, 3.5, true);
      }
    },
    support: (c, t, o) => {
      o.slab(-12, 0, 0, 20, false);
      o.cube(26, -6 + Math.sin(t * 1.2) * 2, 10, 7, true);
    },
    resume: (c, t, o) => {
      for (let k = 0; k < 3; k++) o.sheet(k * 6 - 6, k * -5, k * 8, 24);
    },
  };
  const ON_BAND = page === 'resume';
  const make = SCENES[page];
  if (!make || !main || matchMedia('(max-width: 899px)').matches || root.dataset.motion === 'off') return;

  const box = document.createElement('div');
  box.className = 'room';
  box.setAttribute('aria-hidden', 'true');
  const cv = document.createElement('canvas');
  box.append(cv);
  main.prepend(box);
  const ctx = cv.getContext('2d');
  const hexOf = (css) => {
    const x = document.createElement('canvas').getContext('2d');
    x.fillStyle = css || '#000';
    return x.fillStyle.startsWith('#') ? x.fillStyle : '#000000';
  };
  const aim = { x: 0, y: 0 },
    want = { x: 0, y: 0 };
  addEventListener(
    'pointermove',
    (e) => {
      want.x = (e.clientX / innerWidth) * 2 - 1;
      want.y = -((e.clientY / innerHeight) * 2 - 1);
    },
    { passive: true },
  );
  let W = 0,
    H = 0,
    on = true,
    last = performance.now();
  const size = () => {
    const r = box.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    setFocal(Math.min(W, H) * 2.2);
    measure();
  };
  addEventListener('resize', size);
  new IntersectionObserver((l) => (on = l[0].isIntersecting)).observe(box);

  // the colours are read from the page when the theme changes, not on every frame
  let palette = null;
  const readPalette = () => {
    const cs = getComputedStyle(root);
    palette = {
      bg: hexOf(cs.getPropertyValue('--bg')),
      text: hexOf(cs.getPropertyValue('--text')),
      accent: hexOf(cs.getPropertyValue('--accent')),
    };
  };
  new MutationObserver(() => (palette = null)).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme', 'style', 'class'],
  });
  /* the helper kit a scene draws with, at the unit u (pixels per scene step) */
  const kit = (t, ax, ay, pl, u) => {
    const cx = W / 2,
      cy = H / 2,
      card = [mix(pl.bg, pl.text, 0.42), mix(pl.bg, pl.text, 0.1)],
      acc = [pl.accent, mix(pl.accent, pl.bg, 0.55)];
    const base = (x, y, z) => ({ x: cx + x * u, y: cy + y * u, z: z * u, rx: ax, ry: ay });
    return {
      slab: (x, y, z, s, hot) =>
        draw3(ctx, MESH.slab, { ...base(x, y, z), s: s * u, line: pl.accent, fill: hot ? acc : card, alpha: 1 }),
      sheet: (x, y, z, s) =>
        draw3(ctx, MESH.sheet, {
          ...base(x, y, z),
          s: 1,
          sx: s * u,
          sz: s * 0.8 * u,
          rx: ax + 0.5,
          line: pl.text,
          fill: null,
        }),
      cube: (x, y, z, s, hot) =>
        draw3(ctx, MESH.cube, {
          ...base(x, y, z),
          s: s * u,
          rx: ax + t * 0.3,
          ry: ay + t * 0.4,
          line: pl.accent,
          fill: hot ? acc : card,
        }),
      octa: (x, y, z, s) =>
        draw3(ctx, MESH.octa, {
          ...base(x, y, z),
          s: s * u,
          rx: ax + t * 0.2,
          ry: ay + t * 0.3,
          line: pl.accent,
          fill: acc,
        }),
      ico: (x, y, z, s) =>
        draw3(ctx, MESH.ico, {
          ...base(x, y, z),
          s: s * u,
          rx: ax + t * 0.1,
          ry: ay + t * 0.15,
          line: pl.text,
          fill: null,
          lw: 1,
        }),
      bar: (x, y, z, h, hot) =>
        draw3(ctx, MESH.cube, {
          ...base(x, y - h / 2, z),
          s: 1,
          sx: 4 * u,
          sy: h * u,
          sz: 4 * u,
          rx: ax * 0.5,
          ry: ay * 0.6,
          line: pl.accent,
          fill: hot ? acc : card,
        }),
    };
  };
  /* objects turn and move, so the scene is tried over many moments and every way the pointer can lean it, and drawn smaller if
     any vertex would reach past the edge of the canvas (it would be cut flat there) */
  let fit = 1;
  const measure = () => {
    const pl = { bg: '#000000', text: '#ffffff', accent: '#ffffff' },
      pts = collectPoints(() => {
        for (let t = 0; t < 40; t += 0.37)
          for (const [mx, my] of [
            [0, 0],
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ])
            make(null, t, kit(t, -my * 0.4, mx * 0.6 + Math.sin(t * 0.3) * 0.15, pl, H / 40));
      });
    fit = fitScale(pts, W / 2, H / 2, W, H, 6);
  };
  size();
  const calm = skipper();
  const frame = (now) => {
    requestAnimationFrame(frame);
    if (!on || document.hidden || calm(now)) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!palette && !ON_BAND) readPalette();
    const t = now / 1000,
      // the Resume page puts its room over a violet band that is the same in both themes, so the room takes the band's colours
      // (cream and yellow on violet), not the page's ink, which would vanish on it
      pl = ON_BAND ? { bg: '#2a1466', text: '#f9f2d8', accent: '#fbcb2f' } : palette;
    aim.x += (want.x - aim.x) * (1 - Math.pow(0.03, dt));
    aim.y += (want.y - aim.y) * (1 - Math.pow(0.03, dt));
    ctx.clearRect(0, 0, W, H);
    const ay = aim.x * 0.6 + Math.sin(t * 0.3) * 0.15,
      ax = -aim.y * 0.4;
    make(ctx, t, kit(t, ax, ay, pl, (H / 40) * fit));
  };
  requestAnimationFrame(frame);
})();
