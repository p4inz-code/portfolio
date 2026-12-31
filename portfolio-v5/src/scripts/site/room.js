/* A small room of objects at the top right of a page, made of what that page is about (standard S3). Each page has one model
   from the 3D model brief (cages/), drawn in flat solids by the same tiny 3D as the main page. They turn toward the pointer and rest when the page is not in view. Pages with no
   features to show yet get no room. Phones and small windows get none, to stay light. */
import { setFocal, drawModel, PART_COLOURS, collectPoints, fitScale } from './mini3d.js';
import { skipper } from './calm.js';

(() => {
  const root = document.documentElement,
    page = document.body.dataset.page,
    main = document.querySelector('main');
  /* each page's model (from the 3D model brief, cages in cages/) and how it moves. At rest a model is seen three quarters on
     and a little from above (tilt and yaw, in radians), the way its renders show it, because straight on a flat part is only
     a line. It sways a little around that and leans with the pointer; parts that mean something move on their own. */
  const SCENES = {
    '3d': { cage: () => import('./cages/studio.js'), tilt: 0.3, yaw: 0.5, turn: 0.22 },
    about: { cage: () => import('./cages/sketchbook.js'), tilt: 1.0, yaw: 0.35, turn: 0.22 },
    services: { cage: () => import('./cages/tools.js'), tilt: 0.25, yaw: -0.4, turn: 0.22 },
    status: {
      cage: () => import('./cages/status.js'),
      tilt: 0.2,
      yaw: -0.45,
      turn: 0.22,
      // a heartbeat: the five light strips take turns, top to bottom
      move: (n, t) => {
        if (!n.startsWith('light')) return null;
        const k = +n.slice(5) - 1,
          hot = Math.max(0, 1 - Math.abs(((t * 2) % 7) - k) / 1.2);
        return { c: hot > 0.35 ? 'yellow' : 'ink' };
      },
    },
    contact: {
      cage: () => import('./cages/letter.js'),
      tilt: -0.6,
      yaw: 0.3,
      turn: 0.22,
      // the paper plane drifts in towards the envelope and back
      move: (n, t) => {
        if (!/^(wing|keel)/.test(n)) return null;
        const f = Math.sin(t * 0.6);
        return { x: -0.12 * (f + 1), y: 0.06 * Math.sin(t * 1.2), z: 0 };
      },
    },
    // the Support page's bill covers most of the room, so the cup stands small on its top edge
    support: { cage: () => import('./cages/cup.js'), tilt: 0.55, yaw: 0.3, turn: 0.22, at: [0.6, 0.2], size: 0.5 },
    resume: {
      cage: () => import('./cages/resume.js'),
      tilt: 0.15,
      yaw: 0.3,
      turn: 0.22,
      move: (n, t) => (n.startsWith('sheet') ? { x: Math.sin(t * 0.5 + +n.slice(5)) * 0.025 } : null),
    },
    404: {
      cage: () => import('./cages/disc.js'),
      tilt: 0.3,
      yaw: 0.35,
      turn: 0.22,
      // the broken disc: the pieces drift apart from the middle and come back together
      move: (n, t, part) => {
        const m = part.mid,
          d = Math.hypot(m[0], m[1]) || 1,
          k = 0.22 * (0.5 - 0.5 * Math.cos(t * 0.55)),
          i = +n.slice(5);
        return { x: (m[0] / d) * k, y: (m[1] / d) * k, z: Math.sin(i * 1.7) * k * 0.8 };
      },
    },
  };
  const ON_BAND = page === 'resume';
  const scene = SCENES[page];
  if (!scene || !main || matchMedia('(max-width: 899px)').matches || root.dataset.motion === 'off') return;
  let parts = null;
  const at = scene.at || [0.5, 0.5]; // where the model's middle sits, as parts of the canvas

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
  addEventListener('resize', () => parts && size());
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
  /* draws the page's model at time t, leaned by the pointer (ax, ay), u pixels per scene step */
  const make = (t, ax, ay, pl, u) => {
    const dark = !ON_BAND && lum(pl.bg) < 0.35,
      colours = PART_COLOURS[ON_BAND ? 'band' : dark ? 'dark' : 'light'];
    drawModel(
      ctx,
      parts,
      {
        x: W * at[0],
        y: H * at[1],
        z: 0,
        s: 18 * u * (scene.size || 1),
        rx: ax + scene.tilt,
        ry: ay + scene.yaw + Math.sin(t * 0.3) * scene.turn,
        line: ON_BAND ? '#130a2a' : dark ? '#0e0624' : pl.text,
        lw: 1,
      },
      colours,
      scene.move && ((n, i) => scene.move(n, t, parts[i])),
    );
  };
  const lum = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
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
            make(t, -my * 0.4, mx * 0.6, pl, H / 40);
      });
    fit = fitScale(pts, W * at[0], H * at[1], W, H, 6);
  };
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
    make(t, -aim.y * 0.4, aim.x * 0.6, pl, (H / 40) * fit);
  };
  scene.cage().then((m) => {
    parts = m.default;
    size();
    requestAnimationFrame(frame);
  });
})();
