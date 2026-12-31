/* Objects for the project rooms on the Work page: each product's model from the 3D model brief (cages/), split between the
   two sides of the room, with what the product does as motion. Only products with a model get objects; the rest get none,
   never a stand-in. */
import { setFocal, drawModel, PART_COLOURS, collectPoints, fitScale } from './mini3d.js';

/* a part's middle; a group of parts moved so its own middle is at 0, 0, 0 (each side of a room is drawn about its anchor) */
const mid = (p) => [0, 1, 2].map((k) => p.v.reduce((s, v) => s + v[k], 0) / p.v.length);
const group = (parts, test) => {
  const g = parts.filter((p) => test.test(p.n)),
    vs = g.flatMap((p) => p.v),
    c = [0, 1, 2].map((k) => (Math.min(...vs.map((v) => v[k])) + Math.max(...vs.map((v) => v[k]))) / 2);
  return g.map((p) => {
    const v = p.v.map((q) => [q[0] - c[0], q[1] - c[1], q[2] - c[2]]);
    return { ...p, v, mid: mid({ v }) };
  });
};
/* 0 to 1 and back, smoothly, over a period of length per seconds */
const wave = (t, per) => 0.5 - 0.5 * Math.cos((t / per) * Math.PI * 2);

/* each product: which cage, how its parts split into a left group (side -1) and a right group (side 1), and how they move.
   draw(o, t, g) gets the kit, the time and the groups. */
const SCENES = {
  kanvaz: {
    cage: () => import('./cages/kanvaz.js'),
    split: (p) => [group(p, /^card/), group(p, /^toolbar/)],
    // the cards float at their own depths; the floating island toolbar on the right
    draw: (o, t, [cards, bar]) => {
      o.model(-1, cards, 15, 0.2, (n) => ({ y: Math.sin(t * 0.6 + +n.slice(4)) * 0.03 }));
      o.model(1, bar, 16, 0.5);
    },
  },
  beamdrop: {
    cage: () => import('./cages/beamdrop.js'),
    split: (p) => [group(p, /^(base|lid|screen|packet)/), group(p, /^(phone|packet)/)],
    // packets leave the computer on the left and arrive at the phone on the right
    draw: (o, t, [pc, phone]) => {
      const go = (n, side) => {
        if (!n.startsWith('packet')) return null;
        const f = (t * 0.3 + +n.slice(6) / 3) % 1;
        return side < 0
          ? { x: 0.25 + f * 0.6, y: -Math.sin(f * Math.PI) * 0.25, a: f < 0.5 ? 1 : 2 - f * 2 }
          : { x: -0.9 + f * 0.7, y: -Math.sin(f * Math.PI) * 0.2, a: f < 0.5 ? f * 2 : 1, s: f > 0.9 ? 0 : 1 };
      };
      o.model(-1, pc, 15, 0.25, (n) => go(n, -1));
      o.model(1, phone, 12, 0.15, (n) => go(n, 1));
    },
  },
  mink: {
    cage: () => import('./cages/mink.js'),
    split: (p) => [group(p, /^sheet/), group(p, /^block/)],
    // the source sheets press together into one block, and the block is the one .exe
    draw: (o, t, [sheets, block]) => {
      const f = wave(t, 6.5);
      o.model(-1, sheets, 14, 0.45, (n, i, part) => ({ y: -part.mid[1] * f * 0.8 }));
      o.model(1, block, 8, 0.4);
    },
  },
  ascent: {
    cage: () => import('./cages/ascent.js'),
    split: (p) => [group(p, /./), group(p, /^platform/)],
    // a tower whose platforms re-roll every few seconds, a climber that hops up it, and a second tower being rebuilt
    draw: (o, t, [tower, rebuild]) => {
      const cyc = Math.floor(t / 6.9),
        roll = (i, c) => {
          const r = Math.sin((c + i) * 12.9898) * 43758.5453;
          return ((r - Math.floor(r)) * 2 - 1) * 0.12;
        };
      o.model(-1, tower, 15, 0.15, (n) =>
        n.startsWith('platform')
          ? { x: roll(+n.slice(8), cyc) }
          : { y: -Math.abs(Math.sin(t * 2.2)) * 0.08, x: Math.sin(t * 0.7) * 0.1 },
      );
      o.model(1, rebuild, 13, 0.15, (n) => {
        const k = +n.slice(8),
          f = (t % 6.9) / 6.9;
        return { x: roll(k, cyc + 5), a: f * 7 > k - 1 ? 1 : 0 };
      });
    },
  },
  'painz-browser': {
    cage: () => import('./cages/browser.js'),
    split: (p) => [group(p, /^(sphere|octahedron)/), group(p, /^shield/)],
    // quiet: one sphere with a small part going round it, and the shield that keeps trackers out
    draw: (o, t, [sphere, shield]) => {
      o.model(-1, sphere, 14, 0.15, (n, i, part) =>
        n === 'octahedron'
          ? {
              x: Math.cos(t * 0.45) * 0.9 - part.mid[0],
              z: Math.sin(t * 0.45) * 0.7 - part.mid[2],
              y: Math.sin(t * 0.3) * 0.15 - part.mid[1],
            }
          : null,
      );
      o.model(1, shield, 9, 0.1);
    },
  },
};

export function hasObjects(slug) {
  return !!SCENES[slug];
}

export function startObjects(cv, slug) {
  const scene = SCENES[slug];
  if (!scene) return;
  scene.cage().then((m) => run(cv, scene, scene.split(m.default)));
}

function run(cv, scene, groups) {
  const make = (o, t) => scene.draw(o, t, groups);
  const ctx = cv.getContext('2d'),
    root = document.documentElement;
  let W = 0,
    H = 0,
    last = performance.now();
  /* each side's group leans toward the pointer only while the pointer is near it (within 180 by 150 pixels of its anchor);
     anywhere else, and when the pointer leaves the page, it goes back to rest */
  const aim = { [-1]: { x: 0, y: 0 }, 1: { x: 0, y: 0 } },
    want = { [-1]: { x: 0, y: 0 }, 1: { x: 0, y: 0 } };
  const move = (e) => {
    const r = cv.getBoundingClientRect();
    for (const side of [-1, 1]) {
      const dx = (e.clientX - r.left - W * (side < 0 ? 0.075 : 0.925)) / 180,
        dy = (e.clientY - r.top - H * 0.68) / 150,
        over = Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
      want[side].x = over ? dx : 0;
      want[side].y = over ? -dy : 0;
    }
  };
  const rest = () => [-1, 1].forEach((side) => (want[side].x = want[side].y = 0));
  root.addEventListener('pointerleave', rest);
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
  const kit = (t, ax, ay, pl, u, lean = () => ({ x: 0, y: 0 })) => {
    const at = (side) => ({ x: W * (side < 0 ? 0.075 : 0.925), y: H * 0.68 });
    return {
      /* a group of parts on one side, size in scene steps, its own tilt, and a move for its parts as drawModel takes it */
      model: (side, parts, s, tilt, move) =>
        drawModel(
          ctx,
          parts,
          {
            x: at(side).x,
            y: at(side).y,
            z: 0,
            s: s * u * k(side),
            rx: ax + tilt - lean(side).y * 0.35,
            ry: ay + lean(side).x * 0.5 - 0.3, // a little turned, so the fronts (screens, lights, the shield) face the room
            line: '#0e0624',
            lw: 1,
          },
          PART_COLOURS.dark,
          move && ((n, i) => move(n, i, parts[i])),
        ),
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
            make(only(kit(t, -my * 0.35, mx * 0.5, pl, u), s), t);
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
      root.removeEventListener('pointerleave', rest);
      return;
    }
    requestAnimationFrame(frame);
    if (cv.offsetParent === null || document.hidden) return;
    if (!W || W !== cv.clientWidth) size();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = root.dataset.motion === 'off' ? 4 : now / 1000,
      pl = null; // the rooms are dark in both themes, so the models take the dark colours
    for (const side of [-1, 1]) {
      aim[side].x += (want[side].x - aim[side].x) * (1 - Math.pow(0.03, dt));
      aim[side].y += (want[side].y - aim[side].y) * (1 - Math.pow(0.03, dt));
    }
    ctx.clearRect(0, 0, W, H);
    setFocal(Math.min(W, H) * 1.9);
    make(
      kit(t, 0, 0, pl, Math.min(H / 110, W / 170), (side) => aim[side]),
      t,
    );
  };
  requestAnimationFrame(frame);
}
