/* A tiny 3D for wire and flat solid objects, drawn on a 2D canvas: shared by the main page and the page rooms. */
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const ss = (v) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
export const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const A = hexRgb(a),
    B = hexRgb(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, '0'),
    ).join('')
  );
};
export const rgba = (h, a) => {
  const c = hexRgb(h);
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
};
export const rng = (seed) => {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

/* ------------------------------------------------------------ a tiny 3D: wire and flat solids, drawn on the canvases */
const box = (w, h, d) => {
  const x = w / 2,
    y = h / 2,
    z = d / 2;
  return {
    v: [
      [-x, -y, -z],
      [x, -y, -z],
      [x, y, -z],
      [-x, y, -z],
      [-x, -y, z],
      [x, -y, z],
      [x, y, z],
      [-x, y, z],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ],
    f: [
      [0, 3, 2, 1],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [2, 3, 7, 6],
      [1, 2, 6, 5],
      [0, 4, 7, 3],
    ],
  };
};
const octa = (r) => ({
  v: [
    [r, 0, 0],
    [-r, 0, 0],
    [0, r, 0],
    [0, -r, 0],
    [0, 0, r],
    [0, 0, -r],
  ],
  e: [
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [1, 2],
    [1, 3],
    [1, 4],
    [1, 5],
    [2, 4],
    [4, 3],
    [3, 5],
    [5, 2],
  ],
  f: [
    [0, 2, 4],
    [2, 1, 4],
    [1, 3, 4],
    [3, 0, 4],
    [2, 0, 5],
    [1, 2, 5],
    [3, 1, 5],
    [0, 3, 5],
  ],
});
const ico = (r) => {
  const t = (1 + Math.sqrt(5)) / 2,
    base = [
      [-1, t, 0],
      [1, t, 0],
      [-1, -t, 0],
      [1, -t, 0],
      [0, -1, t],
      [0, 1, t],
      [0, -1, -t],
      [0, 1, -t],
      [t, 0, -1],
      [t, 0, 1],
      [-t, 0, -1],
      [-t, 0, 1],
    ],
    tri = [
      [0, 11, 5],
      [0, 5, 1],
      [0, 1, 7],
      [0, 7, 10],
      [0, 10, 11],
      [1, 5, 9],
      [5, 11, 4],
      [11, 10, 2],
      [10, 7, 6],
      [7, 1, 8],
      [3, 9, 4],
      [3, 4, 2],
      [3, 2, 6],
      [3, 6, 8],
      [3, 8, 9],
      [4, 9, 5],
      [2, 4, 11],
      [6, 2, 10],
      [8, 6, 7],
      [9, 8, 1],
    ],
    v = base.map((q) => q),
    cache = {},
    mid = (a, b) => {
      const k = a < b ? a + '_' + b : b + '_' + a;
      if (cache[k] !== undefined) return cache[k];
      v.push([(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2]);
      return (cache[k] = v.length - 1);
    },
    f = [];
  tri.forEach(([a, b, c]) => {
    const ab = mid(a, b),
      bc = mid(b, c),
      ca = mid(c, a);
    f.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
  });
  const vv = v.map((q) => {
    const l = Math.hypot(q[0], q[1], q[2]);
    return [(q[0] / l) * r, (q[1] / l) * r, (q[2] / l) * r];
  });
  const seen = new Set(),
    e = [];
  f.forEach((tr) =>
    [
      [0, 1],
      [1, 2],
      [2, 0],
    ].forEach(([i, j]) => {
      const a = tr[i],
        b = tr[j],
        k = a < b ? a + '_' + b : b + '_' + a;
      if (!seen.has(k)) {
        seen.add(k);
        e.push([a, b]);
      }
    }),
  );
  return { v: vv, e, f };
};
let FL = 1200;
export const setFocal = (v) => (FL = v);
/* where a scene lands, without drawing it: inside collectPoints every draw3 call only adds its vertices to the list. The rooms
   of objects use it to find the size at which no object reaches past the edge of its canvas, where it would be cut flat. */
let SINK = null;
export const collectPoints = (fn) => {
  const pts = [];
  SINK = pts;
  try {
    fn();
  } finally {
    SINK = null;
  }
  return pts;
};
/* the largest scale (at most 1), about the point (ox, oy), that keeps every point at least pad inside a W by H box */
export const fitScale = (pts, ox, oy, W, H, pad) => {
  let k = 1;
  for (const p of pts) {
    const dx = p.x - ox,
      dy = p.y - oy;
    if (dx > 0.01) k = Math.min(k, (W - pad - ox) / dx);
    else if (dx < -0.01) k = Math.min(k, (pad - ox) / dx);
    if (dy > 0.01) k = Math.min(k, (H - pad - oy) / dy);
    else if (dy < -0.01) k = Math.min(k, (pad - oy) / dy);
  }
  return Math.max(0.25, k);
};
export const DUMMY = document.createElement('canvas').getContext('2d'); // for working out where a vertex lands without drawing it
export const MESH = {
  slab: box(1, 0.62, 0.06),
  sheet: box(1, 0.02, 0.72),
  cube: box(1, 1, 1),
  ico: ico(1),
  octa: octa(1),
};
/* o: x, y (screen), z (depth, positive is away), s (size in pixels), rx, ry, rz, line (stroke colour), fill [lit, dark] or null,
   lw, alpha, sx, sy, sz (stretch). Edges fade with depth, faces are flat shaded and sorted back to front. */
export function draw3(c, m, o) {
  const cx = Math.cos(o.rx || 0),
    sx = Math.sin(o.rx || 0),
    cy = Math.cos(o.ry || 0),
    sy = Math.sin(o.ry || 0),
    cz = Math.cos(o.rz || 0),
    sz = Math.sin(o.rz || 0),
    fl = FL,
    S = o.s,
    kx = o.sx || 1,
    ky = o.sy || 1,
    kz = o.sz || 1;
  const P = m.v.map(([x0, y0, z0]) => {
    let x = x0 * kx * S,
      y = y0 * ky * S,
      z = z0 * kz * S;
    let t = y * cx - z * sx;
    z = y * sx + z * cx;
    y = t;
    t = x * cy + z * sy;
    z = -x * sy + z * cy;
    x = t;
    t = x * cz - y * sz;
    y = x * sz + y * cz;
    x = t;
    const zz = z + (o.z || 0),
      k = fl / (fl + zz);
    return { x: o.x + x * k, y: o.y + y * k, z, k };
  });
  if (SINK) {
    for (const p of P) SINK.push(p);
    return P;
  }
  const al = o.alpha === undefined ? 1 : o.alpha;
  if (al <= 0) return;
  if (o.fill) {
    const fs = m.f
      .map((f) => {
        const a = P[f[0]],
          b = P[f[1]],
          d = P[f[2]],
          ux = b.x - a.x,
          uy = b.y - a.y,
          vx = d.x - a.x,
          vy = d.y - a.y,
          crossz = ux * vy - uy * vx,
          z = f.reduce((q, i) => q + P[i].z, 0) / f.length;
        // a flat light from the upper left: the face's tilt in view space gives its tone
        const A = m.v[f[0]],
          B = m.v[f[1]],
          C = m.v[f[2]];
        let nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]),
          ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]),
          nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
        let t = ny * cx - nz * sx;
        nz = ny * sx + nz * cx;
        ny = t;
        t = nx * cy + nz * sy;
        nz = -nx * sy + nz * cy;
        nx = t;
        t = nx * cz - ny * sz;
        ny = nx * sz + ny * cz;
        nx = t;
        const l = Math.hypot(nx, ny, nz) || 1,
          lam = clamp((-nx * 0.45 - ny * 0.55 - nz * 0.7) / l, -1, 1) * 0.5 + 0.5;
        return { f, z, lam, crossz };
      })
      .sort((p, q) => q.z - p.z);
    c.globalAlpha = al;
    // only the faces turned towards the eye, nearer than the middle of the solid
    const mid = P.reduce((q, p) => q + p.z, 0) / P.length,
      shown = fs.filter((q) => q.z <= mid + 1e-6);
    shown.forEach(({ f, lam }) => {
      c.fillStyle = mix(o.fill[1], o.fill[0], lam);
      c.beginPath();
      f.forEach((i, k) => (k ? c.lineTo(P[i].x, P[i].y) : c.moveTo(P[i].x, P[i].y)));
      c.closePath();
      c.fill();
    });
    c.lineWidth = o.lw || Math.max(1, S * 0.03);
    c.strokeStyle = o.line;
    c.globalAlpha = al * 0.95;
    shown.forEach(({ f }) => {
      c.beginPath();
      f.forEach((i, k) => (k ? c.lineTo(P[i].x, P[i].y) : c.moveTo(P[i].x, P[i].y)));
      c.closePath();
      c.stroke();
    });
    c.globalAlpha = 1;
    return P;
  }
  c.lineWidth = o.lw || Math.max(1, S * 0.03);
  const zr = S * 1.2 + 1;
  m.e.forEach(([i, j]) => {
    const a = P[i],
      b = P[j],
      d = clamp(1 - ((a.z + b.z) / 2 + zr) / (zr * 2), 0.18, 1);
    c.globalAlpha = al * (0.25 + d * 0.75);
    c.strokeStyle = o.line;
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
  });
  c.globalAlpha = 1;
  return P;
}

/* The colours of the models' parts (named in the cage files) in each place a room can sit: the light page, the dark page, and
   a violet band (the Resume page's, and the Work page's dark rooms use 'dark'). [lit, shadow] for the flat light. Each set
   keeps ink parts visible on its own background and violet parts off a violet one. */
export const PART_COLOURS = {
  light: {
    cream: ['#eee5c6', '#c4ba98'],
    sand: ['#ddd6ba', '#aea486'],
    ink: ['#3a2c5e', '#180d32'],
    violet: ['#6f48bd', '#3f2180'],
    lilac: ['#8e63d8', '#5f37a8'],
    yellow: ['#fbcb2f', '#c99a12'],
  },
  dark: {
    cream: ['#f2ebd5', '#bdb497'],
    sand: ['#d4ccb2', '#a39a7d'],
    ink: ['#4a3a7c', '#2a1d52'],
    violet: ['#9b78e0', '#6a46b8'],
    lilac: ['#c19fe9', '#8e6bc4'],
    yellow: ['#fbcb2f', '#c99a12'],
  },
  band: {
    cream: ['#f9f2d8', '#cfc6a8'],
    sand: ['#e2dcc3', '#b3aa8e'],
    ink: ['#2a1d52', '#130a2a'],
    violet: ['#c19fe9', '#9677c8'],
    lilac: ['#d8c2f2', '#a98fd0'],
    yellow: ['#fbcb2f', '#c99a12'],
  },
};

/* Draws a model made of convex parts (from cages/*.js). Each part goes through draw3 on its own, back to front by the depth of
   its middle after turning, so parts hide each other properly. o is as for draw3 (x, y, z, s, rx, ry, rz, line, lw, alpha);
   colours is one of PART_COLOURS. move(name, i) may return { x, y, z } (an offset in model units), c (another colour name),
   a (alpha, 0 hides the part) and s (scale of the part about its own middle). Each part's middle is kept on it as mid. */
export function drawModel(c, parts, o, colours, move) {
  const cx = Math.cos(o.rx || 0),
    sx = Math.sin(o.rx || 0),
    cy = Math.cos(o.ry || 0),
    sy = Math.sin(o.ry || 0);
  const list = parts.map((p, i) => {
    const mid = p.mid || (p.mid = [0, 1, 2].map((k) => p.v.reduce((s, v) => s + v[k], 0) / p.v.length)),
      m = (move && move(p.n, i)) || {},
      dx = m.x || 0,
      dy = m.y || 0,
      dz = m.z || 0,
      k = m.s === undefined ? 1 : m.s;
    let v = p.v;
    if (dx || dy || dz || k !== 1)
      v = p.v.map((q) => [
        mid[0] + (q[0] - mid[0]) * k + dx,
        mid[1] + (q[1] - mid[1]) * k + dy,
        mid[2] + (q[2] - mid[2]) * k + dz,
      ]);
    // the depth of the part's middle after the same turn draw3 gives it (x, then y; z turns do not change depth)
    const y0 = mid[1] + dy,
      z0 = mid[2] + dz,
      z1 = y0 * sx + z0 * cx,
      z = -(mid[0] + dx) * sy + z1 * cy;
    return { p, v, z, m };
  });
  list.sort((a, b) => b.z - a.z);
  for (const { p, v, m } of list) {
    const a = (o.alpha === undefined ? 1 : o.alpha) * (m.a === undefined ? 1 : m.a);
    if (a <= 0.01) continue;
    draw3(c, { v, f: p.f, e: p.e }, { ...o, alpha: a, fill: colours[m.c || p.c] || colours.cream });
  }
}
