/* Tiny objects for the project rooms on the Work page: what each product does, as wire and flat solids on a canvas laid over
   the room. Only products with something to show get objects; the rest get none, never a stand-in. */
import { mix, setFocal, draw3, MESH, collectPoints, fitScale } from './mini3d.js';

const hexOf = (css) => {
  const x = document.createElement('canvas').getContext('2d');
  x.fillStyle = css || '#000';
  return x.fillStyle.startsWith('#') ? x.fillStyle : '#000000';
};

/* each scene gets the helper kit and the time, and draws a left group (side -1) and a right group (side 1) */
const SCENES = {
  kanvaz: (o, t) => {
    // cards joined by typed connections on the left, the floating island toolbar and a small always on top window on the right
    const P = [
      [-10, -6, 0],
      [4, -10, 30],
      [8, 4, -20],
      [-6, 8, 10],
    ];
    P.forEach(([x, y, z], k) => o.slab(-1, x, y + Math.sin(t * 0.6 + k) * 0.6, z, 12, k === 3));
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ].forEach(([a, b]) => o.line(-1, P[a], P[b]));
    o.cube(1, -4, -6, 0, 3, false);
    o.slab(1, 0, 6, 10, 20, true); // the island
    o.slab(1, -2, -8, -10, 9, false); // MoodLock
  },
  beamdrop: (o, t) => {
    // a computer and a phone with packets between them, and the QR code the phone scans
    o.cube(-1, -8, 6, 0, 1, false, 13, 0.9, 8);
    o.cube(-1, -8, 1, 4, 1, false, 13, 8, 0.5);
    for (let k = 0; k < 4; k++) {
      const f = (t * 0.32 + k / 4) % 1;
      o.cube(-1, -6 + f * 16, 2 - f * 10 - Math.sin(f * Math.PI) * 10, 12, 1.6, true);
    }
    o.cube(-1, 10, -4, 0, 1, true, 4.4, 9, 0.8);
    const qr = [1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1];
    qr.forEach(
      (v, i) => v && o.cube(1, (i % 5) * 3 - 6, Math.floor(i / 5) * 3 - 6, 0, 2.6, i % 7 === 0, 2.6, 2.6, 0.6),
    );
  },
  mink: (o, t) => {
    // source sheets press into one block, and the block is the one .exe
    const f = (t * 0.16) % 1;
    for (let k = 0; k < 5; k++) {
      const q = Math.min(1, Math.max(0, f * 1.5 - k * 0.07));
      o.sheet(-1, 0, (k - 2) * 2.6 * (1 - q), 10 * (1 - q), 12 * (1 - q * 0.4), f < 0.62);
    }
    o.cube(-1, 0, 0, 0, 1, true, 6.4 * Math.min(1, Math.max(0, (f - 0.6) * 10)), 2.6, 4.4);
    o.cube(1, 0, 0, 0, 1, true, 9, 5, 5);
  },
  ascent: (o, t) => {
    // a tower of platforms that re-rolls, a climber, and a second tower being rebuilt
    const cyc = Math.floor(t / 6.9);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const r = Math.sin((cyc + (side > 0 ? 5 : 0) + k) * 12.9898) * 43758.5453,
          ox = ((r - Math.floor(r)) * 2 - 1) * 5;
        o.cube(side, ox, (2.5 - k) * 5, 0, 1, false, 7, 0.8, 3.6);
      }
    }
    const f = ((t % 6.9) / 1.15) % 1;
    o.cube(-1, Math.sin(t * 2) * 3, 2 - f * 10 - Math.sin(f * Math.PI) * 4, 4, 1.8, true);
  },
  'painz-browser': (o, t) => {
    // quiet: one fine sphere with a small orbiting part, a column of tabs, a shield that keeps the trackers out
    o.ico(-1, 0, 0, 0, 9 * (1 + Math.sin(t * 0.5) * 0.015));
    o.octa(-1, Math.cos(t * 0.45) * 14, Math.sin(t * 0.3) * 4, Math.sin(t * 0.45) * 12, 1.8, true);
    for (let k = 0; k < 4; k++) o.slab(1, -8, (k - 1.5) * 7, 0, 9, k === 1);
    o.octa(1, 8, -2, 0, 5, false);
  },
};

export function hasObjects(slug) {
  return !!SCENES[slug];
}

export function startObjects(cv, slug) {
  const make = SCENES[slug];
  if (!make) return;
  const ctx = cv.getContext('2d'),
    root = document.documentElement;
  let W = 0,
    H = 0,
    last = performance.now();
  const aim = { x: 0, y: 0 },
    want = { x: 0, y: 0 };
  const move = (e) => {
    want.x = (e.clientX / innerWidth) * 2 - 1;
    want.y = -((e.clientY / innerHeight) * 2 - 1);
  };
  addEventListener('pointermove', move, { passive: true });
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    measure();
  };
  /* the helper kit a scene draws with; each side's group is scaled by its own fit, about its own anchor */
  let fitL = 1,
    fitR = 1;
  const k = (side) => (side < 0 ? fitL : fitR);
  const kit = (t, ax, ay, pl, u) => {
    const card = [mix(pl.bg, pl.text, 0.5), mix(pl.bg, pl.text, 0.14)],
      acc = [pl.accent, mix(pl.accent, pl.bg, 0.55)];
    const at = (side) => ({ x: W * (side < 0 ? 0.075 : 0.925), y: H * 0.68 });
    const base = (side, x, y, z) => ({
      x: at(side).x + x * u * k(side),
      y: at(side).y + y * u * k(side),
      z: z * u * k(side),
      rx: ax,
      ry: ay,
    });
    return {
      slab: (side, x, y, z, s, hot) =>
        draw3(ctx, MESH.slab, { ...base(side, x, y, z), s: s * u * k(side), line: pl.accent, fill: hot ? acc : card }),
      sheet: (side, x, y, z, s, show = true) =>
        show &&
        draw3(ctx, MESH.sheet, {
          ...base(side, x, y, z),
          s: 1,
          sx: s * u * k(side),
          sz: s * 0.8 * u * k(side),
          rx: ax + 0.5,
          line: pl.text,
          fill: null,
        }),
      cube: (side, x, y, z, s, hot, sx = 1, sy = 1, sz = 1) =>
        draw3(ctx, MESH.cube, {
          ...base(side, x, y, z),
          s: s * u * k(side),
          sx,
          sy,
          sz,
          rx: ax + (sx === 1 ? t * 0.3 : 0.15),
          ry: ay + (sx === 1 ? t * 0.4 : 0),
          line: pl.accent,
          fill: hot ? acc : card,
        }),
      octa: (side, x, y, z, s, hot) =>
        draw3(ctx, MESH.octa, {
          ...base(side, x, y, z),
          s: s * u * k(side),
          rx: ax + t * 0.2,
          ry: ay + t * 0.3,
          line: pl.accent,
          fill: hot ? acc : null,
        }),
      ico: (side, x, y, z, s) =>
        draw3(ctx, MESH.ico, {
          ...base(side, x, y, z),
          s: s * u * k(side),
          rx: ax + t * 0.1,
          ry: ay + t * 0.15,
          line: pl.text,
          fill: null,
          lw: 1,
        }),
      line: (side, a, b) => {
        const p = at(side);
        ctx.strokeStyle = pl.accent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x + a[0] * u * k(side), p.y + a[1] * u * k(side));
        ctx.lineTo(p.x + b[0] * u * k(side), p.y + b[1] * u * k(side));
        ctx.stroke();
      },
    };
  };
  /* the objects turn and move, so each side is tried over many moments and leans, and drawn smaller if any vertex would reach
     past the edge of the canvas, where it would be cut flat */
  const only = (o, s) =>
    Object.fromEntries(Object.entries(o).map(([n, f]) => [n, (side, ...a) => side === s && f(side, ...a)]));
  const measure = () => {
    fitL = fitR = 1;
    setFocal(Math.min(W, H) * 1.9);
    const pl = { bg: '#000000', text: '#ffffff', accent: '#ffffff' },
      u = Math.min(H / 110, W / 170);
    for (const s of [-1, 1]) {
      const pts = collectPoints(() => {
        for (let t = 0; t < 40; t += 0.37)
          for (const [mx, my] of [
            [0, 0],
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ])
            make(only(kit(t, -my * 0.35, mx * 0.5 + Math.sin(t * 0.3) * 0.12, pl, u), s), t);
      });
      const a = { x: W * (s < 0 ? 0.075 : 0.925), y: H * 0.68 },
        f = fitScale(pts, a.x, a.y, W, H, 6);
      if (s < 0) fitL = f;
      else fitR = f;
    }
  };
  const frame = (now) => {
    if (!cv.isConnected) {
      removeEventListener('pointermove', move);
      return;
    }
    requestAnimationFrame(frame);
    if (cv.offsetParent === null || document.hidden) return;
    if (!W || W !== cv.clientWidth) size();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = root.dataset.motion === 'off' ? 4 : now / 1000,
      cs = getComputedStyle(root);
    const pl = { bg: '#140c24', text: '#f2ebd5', accent: hexOf(cs.getPropertyValue('--accent')) };
    aim.x += (want.x - aim.x) * (1 - Math.pow(0.03, dt));
    aim.y += (want.y - aim.y) * (1 - Math.pow(0.03, dt));
    ctx.clearRect(0, 0, W, H);
    setFocal(Math.min(W, H) * 1.9);
    make(kit(t, -aim.y * 0.35, aim.x * 0.5 + Math.sin(t * 0.3) * 0.12, pl, Math.min(H / 110, W / 170)), t);
  };
  requestAnimationFrame(frame);
}
