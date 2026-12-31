/* P2: everything on the main page after the P4INZ word.
   Five worlds and a closing board, built as motion graphics: flat shape layers drawn on a canvas, a few solid 3D parts,
   one card that turns edge on between worlds, and a circle of the next world's colour that grows out of the card.
   The scroll gives a position `at` from -0.7 (the lead in over the word) to 5 (the closing board). Every world has a
   plateau in the scroll, so a card stays whole while you read it, and a short dwell holds it when you arrive.
   Only transform and opacity are animated in the page. The canvas redraws flat lines, squares and text. */

import { clamp, ss, mix, rgba, rng, setFocal, draw3, MESH, DUMMY } from './mini3d.js';

const PAGES = [
  ['All the work', 'Every project, with versions.', '/work/', 'work'],
  ['3D and VFX', 'The 3D and VFX side.', '/3d/', '3d'],
  ['About and Resume', 'Who is behind P4inz.', '/about/', 'about'],
  ['Services', 'What I can build for you.', '/services/', 'services'],
  ['Status', 'Every release, from GitHub.', '/status/', 'status'],
  ['Contact', 'Email, GitHub, Discord, Instagram.', '/contact/', 'contact'],
];
/* the pictures on the closing board are made of what is true today, read from the page's own data: the project icons,
   the real portrait and its first line, the real release ticks, the real email and three real product pictures */
const DATA = (() => {
  try {
    return JSON.parse(document.getElementById('p2data')?.textContent || '{}');
  } catch (e) {
    return {};
  }
})();
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* the word WORK as a dot matrix: five columns by seven rows a letter, the same grid under every letter */
const DOTS = (() => {
  const F = {
    W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
    O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  };
  let c = '';
  [...'WORK'].forEach((ch, n) =>
    F[ch].forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === '1') c += `<circle cx="${n * 6 + x + 0.5}" cy="${y + 0.5}" r="0.36"/>`;
      }),
    ),
  );
  return `<svg viewBox="0 0 23 7" aria-hidden="true">${c}</svg>`;
})();
const THUMB = {
  work: () =>
    `<div class="wk">${(DATA.icons || []).map((u, i) => `<img src="${esc(u)}" alt="" width="28" height="28" style="--i:${i}">`).join('')}${DOTS}</div>`,
  '3d': () => '<div class="d3"><b>3D</b><em>Renders on the way</em></div>',
  about: () =>
    `<div class="ab"><img src="${esc(DATA.portrait || '')}" alt="" width="64" height="64"><p>${esc(DATA.note || '')}</p></div>`,
  services: () =>
    `<div class="fan">${(DATA.shots || []).map((u, i) => `<img src="${esc(u)}" alt="" style="--r:${(i - 1) * 13}deg">`).join('')}</div>`,
  status: () =>
    `<div class="tk">${(DATA.ticks || []).map((h, i) => `<i style="height:${h}%;--d:${(i % 7) * -0.35}s"></i>`).join('')}<em>${esc(DATA.version || '')}, ${DATA.releases || ''} Kanvaz releases</em></div>`,
  contact: () =>
    `<div class="rl"><small>Write to me</small><b>${esc(DATA.email || '')}</b><span class="cells"><i></i><i></i><i></i><i></i><i></i></span><small>0 of 5 filled in</small></div>`,
};
/* the closing board is a graph like the Kanvaz board: a card for each page, with its picture, joined by lines.
   x, y and w are in units of the board's width. The wide board is 1.7 times as wide as it is tall, the upright one 0.7. */
const GRAPH = {
  // the hub is Work, the page a visitor came for; the rest are smaller and sit round it
  wide: {
    h: 100 / 1.7,
    nodes: [
      [34, 8, 32],
      [40, 38, 20],
      [4, 6, 24],
      [72, 34, 24],
      [72, 6, 24],
      [4, 34, 24],
    ],
    edges: [
      [0, 2, 'who'],
      [0, 5, 'talk'],
      [0, 3, 'hire'],
      [0, 4, 'ships'],
      [0, 1, 'also'],
    ],
  },
  tall: {
    h: 100 / 0.7,
    nodes: [
      [22, 11, 56],
      [54, 52, 42],
      [4, 49, 42],
      [4, 83, 42],
      [54, 86, 42],
      [29, 117, 42],
    ],
    edges: [
      [0, 2, ''],
      [0, 1, ''],
      [0, 3, ''],
      [0, 4, ''],
      [0, 5, ''],
    ],
  },
};

export function createP2({ host, items, pal, onStop }) {
  const N = items.length + 1; // the projects, then the closing board
  const END = N - 1;
  const $ = (s, r = host) => r.querySelector(s);
  const cv = $('#p2bg'),
    ctx = cv.getContext('2d', { alpha: true }),
    fg = $('#p2fg'),
    fctx = fg.getContext('2d', { alpha: true }),
    ui = $('#p2ui');
  const footEl = document.querySelector('.foot');
  const reduceMotion = () => document.documentElement.dataset.motion === 'off';

  /* ------------------------------------------------------------ layout */
  let W = 0,
    H = 0,
    wide = true,
    unit = 8,
    sc = 1,
    L = null;
  const ratio = items.map((it) => it.ratio || 1.6).concat(1.6);
  function layout() {
    W = innerWidth;
    H = innerHeight;
    wide = W / H >= 1.15;
    unit = Math.min(W, H) / 100;
    setFocal(Math.min(W, H) * 1.7);
    const top = Math.max(74, H * 0.115);
    if (wide) {
      const boxW = W * 0.56,
        boxH = Math.min(H * 0.7, H - 140);
      L = { wide, cx: W * 0.35, cy: H * 0.53, boxW, boxH, capX: W * 0.68, capW: W * 0.27, capY: H * 0.53 };
    } else {
      const boxW = W * 0.9,
        boxH = (W * 0.9) / 1.55;
      L = { wide, cx: W / 2, cy: top + boxH / 2, boxW, boxH, capX: W * 0.06, capW: W * 0.88, capY: top + boxH + 26 };
    }
    L.top = top;
    host.style.setProperty('--cx', L.cx + 'px');
    host.style.setProperty('--cy', L.cy + 'px');
    host.style.setProperty('--capx', L.capX + 'px');
    host.style.setProperty('--capw', L.capW + 'px');
    host.style.setProperty('--capy', L.capY + 'px');
    host.dataset.wide = String(wide);
    host.dataset.short = String(H < 700);
    // the canvas keeps a pixel budget: sharp on a phone, a little lighter on a big screen
    const lowEnd = innerWidth <= 700 && (navigator.hardwareConcurrency || 8) <= 4; // a weak phone draws fewer pixels
    const budget = (wide ? 3.4e6 : 2.6e6) * (lowEnd ? 0.65 : 1);
    sc = Math.min(devicePixelRatio || 1, Math.sqrt(budget / (W * H)), qual);
    cv.width = fg.width = Math.round(W * sc);
    cv.height = fg.height = Math.round(H * sc);
    fit(near);
    buildBoard();
    capDirty = true;
  }
  let qual = 2;

  /* ------------------------------------------------------------ the card */
  const card = $('#p2card'),
    frameEl = $('.frame', card),
    pics = items.map((it, i) => {
      const im = new Image();
      im.alt = '';
      im.decoding = 'async';
      im.draggable = false;
      im.onload = () => {
        ratio[i] = im.naturalWidth / im.naturalHeight;
        if (i === near) fit(i);
      };
      im.src = it.img;
      frameEl.append(im);
      return im;
    }),
    board = $('#p2board');
  let near = -1,
    cw = 320,
    chh = 200,
    ccx = 0,
    ccy = 0;
  function fit(i) {
    if (i < 0) i = 0;
    const r = ratio[i];
    let w = Math.min(L.boxW, L.boxH * r),
      h = w / r;
    if (i === END && !L.wide) {
      // upright screens: the closing board is a tall card that takes the room the caption leaves free
      w = L.boxW;
      h = Math.min(H - L.top - 84, w / 0.7);
    }
    cw = w;
    chh = h;
    card.style.setProperty('--cw', w + 'px');
    card.style.setProperty('--ch', h + 'px');
    let left = L.cx - w / 2,
      top = i === END && !L.wide ? L.cy - L.boxH / 2 : L.cy - h / 2;
    if (i === END && L.wide) {
      // wide screens: the closing board takes the middle of the screen, there is no caption beside it
      w = Math.min(W * 0.8, (H - 160) * 1.7);
      h = w / 1.7;
      cw = w;
      chh = h;
      card.style.setProperty('--cw', w + 'px');
      card.style.setProperty('--ch', h + 'px');
      left = W / 2 - w / 2;
      top = (H - h) / 2 + 12;
    }
    ccx = left + w / 2;
    ccy = top + h / 2;
    card.style.setProperty('--cl', left + 'px');
    card.style.setProperty('--ct', top + 'px');
    card.style.setProperty('--sh', Math.max(8, Math.min(18, w * 0.022)) + 'px');
  }
  function show(i) {
    near = i;
    pics.forEach((p, k) => (p.style.opacity = k === i ? '1' : '0'));
    card.dataset.end = String(i === END);
    board.inert = i !== END;
    fit(i);
    const pl = pal(i);
    card.style.setProperty('--a', pl.accent);
    // the closing board is a dark card on the ground in both themes: on paper it is the page ink, on the dark ground it is a
    // lighter violet, never the page text (which is cream at night and would swallow the board's cream lettering)
    const lum = (h) => {
      const n = parseInt(String(h).slice(1, 7), 16);
      return (((n >> 16) & 255) * 0.2126 + ((n >> 8) & 255) * 0.7152 + (n & 255) * 0.0722) / 255;
    };
    card.style.setProperty('--fill', i === END ? (lum(pl.bg) < 0.5 ? '#2a1466' : pl.text) : '#000');
    if (onStop) onStop(i);
  }

  /* ------------------------------------------------------------ captions */
  const caps = items.map((it, i) => {
    const el = document.createElement('section');
    el.className = 'p2cap';
    el.setAttribute('aria-label', it.name);
    el.inert = true;
    el.innerHTML =
      `<span class="mask"><span class="n">${String(i + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}</span></span>` +
      `<span class="mask"><h2>${it.name}</h2></span>` +
      `<span class="mask"><p class="tag">${it.tag}</p></span>` +
      (it.facts.length ? `<span class="mask"><ul>${it.facts.map((f) => `<li>${f}</li>`).join('')}</ul></span>` : '') +
      `<span class="mask"><em>${it.sub}</em></span>` +
      `<span class="mask"><a class="act solid" href="${it.href}">Open ${it.name}</a></span>`;
    ui.append(el);
    return { el, lines: [...el.children] };
  });
  let tiles = [],
    glines = [],
    packets = [],
    edgesXY = [];
  let labs = [],
    lean = [],
    edgesIdx = [],
    hov = -1; // the card the pointer or the keyboard is on
  function buildBoard() {
    // the closing board's own shape: a wide screen gets 1.7, an upright one takes the height the screen leaves, so the
    // layout follows the card that is really there (a near square window gets a wide graph on a squarer card)
    const aspect = wide ? 1.7 : Math.max(0.7, L.boxW / Math.min(H - L.top - 84, L.boxW / 0.7)),
      lay = aspect >= 0.95;
    const g = { h: 100 / aspect, edges: (lay ? GRAPH.wide : GRAPH.tall).edges };
    let nh;
    if (lay) {
      g.nodes = GRAPH.wide.nodes.map(([x, y, w]) => [x, (y * g.h) / GRAPH.wide.h, w]);
      nh = (w) => w / 1.6 + 5.5; // a node is its picture and a line of label, in board widths
    } else {
      // upright: the same stack drawn a little smaller when the screen leaves less height than 1.43 widths
      const f = g.h / GRAPH.tall.h;
      g.nodes = GRAPH.tall.nodes.map(([x, y, w]) => [50 + (x + w / 2 - 50) * f - (w * f) / 2, y * f, w * f]);
      nh = (w) => w / 2.2 + 8 * f;
    }
    const cx = (k) => g.nodes[k][0] + g.nodes[k][2] / 2,
      cy = (k) => g.nodes[k][1] + nh(g.nodes[k][2]) / 2;
    board.dataset.shape = lay ? 'wide' : 'tall';
    board.innerHTML =
      `<h3>The rest of the site</h3><div class="writes">${DATA.artstation ? `<a class="write" href="${esc(DATA.artstation)}" target="_blank" rel="noopener noreferrer">3D on ArtStation</a>` : ''}<a class="write" href="/contact/">Write to me</a></div>` +
      `<svg class="links" viewBox="0 0 100 ${g.h.toFixed(2)}" preserveAspectRatio="none" aria-hidden="true">${g.edges
        .map(
          ([p, q]) =>
            `<path d="M${cx(p).toFixed(2)} ${cy(p).toFixed(2)}L${cx(q).toFixed(2)} ${cy(q).toFixed(2)}" pathLength="1"/>`,
        )
        .join('')}</svg>` +
      PAGES.map((p, k) => {
        const [x, y, w] = g.nodes[k];
        return `<a class="t${k === 0 ? ' hub' : ''}" href="${p[2]}" style="left:${x}%;top:${((y / g.h) * 100).toFixed(2)}%;width:${w}%"><i class="th" data-k="${p[3]}">${THUMB[p[3]]()}</i><b>${p[0]}</b><span>${p[1]}</span></a>`;
      }).join('') +
      (lay
        ? g.edges
            .map(([p, q, t]) => {
              // on the line, just outside the hub, so the word is never under a card
              const f = 0.62;
              return `<u class="lab" style="left:${(cx(p) + (cx(q) - cx(p)) * f).toFixed(2)}%;top:${(((cy(p) + (cy(q) - cy(p)) * f) / g.h) * 100).toFixed(2)}%">${t}</u>`;
            })
            .join('')
        : '');
    tiles = [...board.querySelectorAll('.t')];
    glines = [...board.querySelectorAll('path')];
    labs = [...board.querySelectorAll('.lab')];
    packets = [];
    edgesXY = g.edges.map(([p, q]) => [cx(p), cy(p), cx(q), cy(q)]);
    edgesIdx = g.edges.map(([p, q]) => [p, q]);
    lean = tiles.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    glines.forEach((l) => (l._w = 1.5));
    hov = -1;
    tiles.forEach((t, k) => {
      t.addEventListener('pointerenter', () => (hov = k));
      t.addEventListener('pointerleave', () => (hov = -1));
      t.addEventListener('focus', () => (hov = k));
      t.addEventListener('blur', () => (hov = -1));
    });
  }

  /* ------------------------------------------------------------ the motifs, one flat drawing per world */
  /* the caption of each world is measured once per layout, and the drawing keeps a clear margin round it */
  const capBox = [];
  let capDirty = true;
  const measureCaps = () => {
    capDirty = false;
    caps.forEach((c, i) => {
      const r = c.el.getBoundingClientRect();
      capBox[i] = i < END && r.width > 0 ? { x: r.left - 16, y: r.top - 12, w: r.width + 32, h: r.height + 24 } : null;
    });
  };
  const hole = (c, i) => {
    const b = capBox[i];
    if (!b) return;
    c.beginPath();
    c.rect(0, 0, W, H);
    c.rect(b.x, b.y, b.w, b.h);
    c.clip('evenodd');
  };
  const G = {}; // per world data made once
  function data(i) {
    if (G[i] && G[i].key === W + 'x' + H) return G[i];
    const r = rng(i * 7919 + 5),
      d = { key: W + 'x' + H };
    if (i === 0) {
      d.n = Array.from({ length: wide ? 20 : 13 }, (_, k) => {
        const a = (k / (wide ? 20 : 13)) * Math.PI * 2 + r() * 0.5,
          rr = 0.5 + r() * 0.5;
        return {
          x: W * 0.5 + Math.cos(a) * W * 0.55 * rr,
          y: H * 0.5 + Math.sin(a) * H * 0.55 * rr,
          ph: r() * 6.28,
          mini: k % 4 === 1,
        };
      });
      d.e = [];
      d.n.forEach((a, k) => {
        const near2 = d.n
          .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
          .filter((o) => o.j !== k)
          .sort((p, q) => p.d - q.d)
          .slice(0, 2);
        near2.forEach((o) => {
          if (!d.e.some((e) => (e[0] === o.j && e[1] === k) || (e[0] === k && e[1] === o.j))) d.e.push([k, o.j]);
        });
      });
    } else if (i === 2) {
      d.rows = Array.from({ length: 40 }, () => ({
        ind: Math.floor(r() * 4),
        tok: Array.from({ length: 2 + Math.floor(r() * 3) }, () => ({ w: 3 + r() * 10, key: r() < 0.28 })),
        speed: 0.6 + r() * 0.8,
      }));
    }
    G[i] = d;
    return d;
  }

  const line = (x1, y1, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  function motif(i, t, a, vel) {
    const pl = pal(i),
      u = unit,
      cx = L.cx,
      cy = L.cy;
    ctx.fillStyle = pl.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    hole(ctx, i); // lines, points and the outline word keep out of the caption
    const d = data(i);
    ctx.lineWidth = Math.max(1, u * 0.14);
    if (i === 0) {
      // a reference board: points joined by lines that draw themselves on, with a tick scale down the edge
      ctx.strokeStyle = rgba(pl.text, 0.3);
      d.e.forEach((e, k) => {
        const A = d.n[e[0]],
          B = d.n[e[1]],
          p = ss(a * 1.5 - k * 0.025);
        let ax = A.x + Math.sin(t * 0.3 + A.ph) * u * 1.2,
          ay = A.y + Math.cos(t * 0.27 + A.ph) * u * 1.2,
          bx = B.x + Math.sin(t * 0.3 + B.ph) * u * 1.2,
          by = B.y + Math.cos(t * 0.27 + B.ph) * u * 1.2;
        // a line leaves an outlined card at its edge, never from the middle of it
        const clip = (n, x, y, tx, ty) => {
          if (!n.mini) return [x, y];
          const dx = tx - x,
            dy = ty - y,
            s = Math.min((u * 2.2) / Math.abs(dx || 1e-6), (u * 1.5) / Math.abs(dy || 1e-6));
          return [x + dx * s, y + dy * s];
        };
        [ax, ay] = clip(A, ax, ay, bx, by);
        [bx, by] = clip(B, bx, by, ax, ay);
        if (p > 0) line(ax, ay, ax + (bx - ax) * p, ay + (by - ay) * p);
      });
      d.n.forEach((n, k) => {
        const x = n.x + Math.sin(t * 0.3 + n.ph) * u * 1.2,
          y = n.y + Math.cos(t * 0.27 + n.ph) * u * 1.2,
          p = ss(a * 1.6 - k * 0.03);
        if (p <= 0) return;
        if (n.mini) {
          ctx.strokeStyle = rgba(pl.text, 0.55);
          ctx.strokeRect(x - u * 2.2 * p, y - u * 1.5 * p, u * 4.4 * p, u * 3 * p);
        } else {
          ctx.fillStyle = pl.accent;
          const s = u * 1.1 * p;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      });
      if (ptr) {
        // the pointer is a point on the board: it joins the three nearest points
        ctx.strokeStyle = rgba(pl.accent, 0.7);
        d.n
          .map((n) => ({ n, d: Math.hypot(n.x - ptr.x, n.y - ptr.y) }))
          .sort((p, q) => p.d - q.d)
          .slice(0, 3)
          .forEach(({ n }) => line(ptr.x, ptr.y, n.x, n.y));
        ctx.fillStyle = pl.accent;
        ctx.fillRect(ptr.x - u * 0.7, ptr.y - u * 0.7, u * 1.4, u * 1.4);
      }
      ctx.strokeStyle = rgba(pl.text, 0.4);
      for (let k = 0; k * u * 2 < H; k++) line(0, k * u * 2, (k % 5 ? 1.2 : 2.6) * u * ss(a * 2 - k * 0.01), k * u * 2);
    } else if (i === 1) {
      // a transfer: waves leave the computer, small packets cross the line, the cells fill in steps
      const ox = W * 0.08,
        oy = H * 0.86;
      ctx.strokeStyle = pl.accent;
      for (let k = 0; k < 4; k++) {
        const f = (t * 0.32 + k / 4) % 1,
          r = f * Math.min(W, H) * 1.05 * ss(a * 1.4);
        ctx.globalAlpha = (1 - f) * 0.9;
        ctx.beginPath();
        ctx.arc(ox, oy, r, -1.45, -0.15);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = pl.accent;
      ctx.fillRect(ox - u * 1.6, oy - u * 1.1, u * 3.2, u * 2.2);
      ctx.strokeStyle = rgba(pl.text, 0.3);
      line(0, H * 0.93, W, H * 0.93);
      for (let k = 0; k < 7; k++) {
        const x = (((t * 0.07 + k / 7) % 1) * W * 1.1 - W * 0.05) * ss(a * 2);
        ctx.fillStyle = k % 3 ? rgba(pl.text, 0.65) : pl.accent;
        ctx.fillRect(x, H * 0.93 - u * 0.9, u * 1.8, u * 1.8);
      }
      const cells = wide ? 24 : 14,
        done = Math.floor(((t * 0.18) % 1) * (cells + 1)),
        cw = (W * 0.5) / cells;
      for (let k = 0; k < cells; k++) {
        ctx.fillStyle = k < done ? pl.accent : rgba(pl.text, 0.18);
        ctx.fillRect(W * 0.25 + k * cw, H * 0.045, cw - u * 0.4, u * 0.8);
      }
    } else if (i === 2) {
      // source lines typed on, scrolling up, then a bar that compiles them
      const rowH = u * 3.1,
        off = (t * u * 3) % rowH;
      for (let side = 0; side < 2; side++) {
        const x0 = side ? W * 0.8 : W * 0.03,
          span = W * 0.17;
        for (let k = 0; k < Math.ceil(H / rowH) + 1; k++) {
          const row = d.rows[(k + side * 11) % d.rows.length],
            y = k * rowH - off,
            typed = clamp(a * 38 - (k + side * 3) * 1.1) * span;
          let x = x0 + row.ind * u * 1.8;
          for (const tk of row.tok) {
            const w = Math.min(tk.w * u * 0.8, Math.max(0, x0 + typed - x));
            if (w > 0) {
              ctx.fillStyle = tk.key ? pl.accent : rgba(pl.text, 0.32);
              ctx.fillRect(x, y, w, u * 1.15);
            }
            x += tk.w * u * 0.8 + u * 0.9;
          }
        }
      }
      const cells = wide ? 30 : 16,
        f = (t * 0.16) % 1,
        done = Math.floor(f * 1.15 * (cells + 1)),
        cw = (W * 0.62) / cells;
      for (let k = 0; k < cells; k++) {
        ctx.fillStyle = k < done ? pl.accent : rgba(pl.text, 0.18);
        ctx.fillRect(W * 0.19 + k * cw, H * 0.93, cw - u * 0.4, u * 1.1);
      }
      if (done > cells) {
        ctx.fillStyle = pl.accent;
        ctx.fillRect(W * 0.19 + W * 0.62 + u * 1.2, H * 0.93 - u * 0.5, u * 6, u * 2.1);
        ctx.fillStyle = pl.bg;
        ctx.font = `${u * 1.3}px "Fliege Mono", monospace`;
        ctx.textBaseline = 'middle';
        ctx.fillText('.exe', W * 0.19 + W * 0.62 + u * 2.4, H * 0.93 + u * 0.55);
      }
      if (Math.floor(t * 2) % 2 === 0) {
        ctx.fillStyle = pl.accent;
        ctx.fillRect(W * 0.03, H * 0.93, u * 0.9, u * 1.6);
      }
    } else if (i === 3) {
      // a tower with levels that re-roll, and a climber hopping up the platforms
      const dy = H * 0.14,
        hop = 1.15,
        j = Math.floor(t / hop),
        f = (t / hop) % 1;
      const plat = (n) => {
        const rr = rng(Math.floor(n / 8) * 131 + n * 17 + 3);
        return { x: W * 0.5 + (rr() * 2 - 1) * W * 0.34, y: -n * dy, w: u * (9 + rr() * 9) };
      };
      const A = plat(j),
        B = plat(j + 1),
        e = ss(f),
        px = A.x + (B.x - A.x) * e,
        py = A.y + (B.y - A.y) * e - 4 * u * 3 * f * (1 - f) * 4,
        off = H * 0.66 - py;
      ctx.strokeStyle = rgba(pl.text, 0.2);
      for (let k = 0; k < 40; k++) {
        const rr = rng(k * 55 + 9),
          x = rr() * W,
          y = (((rr() * H * 1.4 + off * (0.15 + rr() * 0.2)) % (H * 1.4)) + H * 1.4) % (H * 1.4);
        ctx.fillStyle = rgba(pl.text, 0.35);
        ctx.fillRect(x, y - H * 0.2, u * 0.45, u * 0.45);
      }
      for (let n = j - 6; n < j + 10; n++) {
        const p = plat(n),
          y = p.y + off,
          grow = ss(a * 2.2 - Math.abs(n - j) * 0.08);
        ctx.fillStyle = n === j || n === j + 1 ? pl.accent : rgba(pl.text, 0.3);
        ctx.fillRect(p.x - (p.w * grow) / 2, y, p.w * grow, u * 0.9);
      }
      ctx.fillStyle = pl.accent2 || pl.accent;
      ctx.fillRect(px - u * 0.8, py + off - u * 2.6, u * 1.6, u * 2.6);
      ctx.fillStyle = pl.bg;
      ctx.fillRect(px - u * 0.35, py + off - u * 2.1, u * 0.5, u * 0.5);
    } else if (i === 4) {
      // quiet: one large circle, one dot on it, one line, a caret
      const R = Math.min(W, H) * (wide ? 0.62 : 0.52) * (1 + Math.sin(t * 0.4) * 0.006);
      ctx.strokeStyle = rgba(pl.text, 0.28);
      ctx.beginPath();
      ctx.arc(cx, cy, R * ss(a * 1.6), 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.64 * ss(a * 1.6), 0, Math.PI * 2);
      ctx.stroke();
      line(0, cy + R * 0.82, W * ss(a * 1.4), cy + R * 0.82);
      const ang = -1.2 + t * 0.12;
      ctx.fillStyle = pl.accent;
      ctx.fillRect(cx + Math.cos(ang) * R - u * 0.6, cy + Math.sin(ang) * R - u * 0.6, u * 1.2, u * 1.2);
      if (Math.floor(t * 1.4) % 2 === 0) ctx.fillRect(W * 0.9, cy + R * 0.82 - u * 2.4, u * 0.8, u * 1.6);
    } else {
      // the closing board: a ruled sheet that draws itself, with registration marks at the corners
      ctx.strokeStyle = rgba(pl.text, 0.16);
      const step = u * 8,
        gx = cx % step,
        gy = cy % step;
      for (let x = gx - step; x < W + step; x += step) {
        const k = Math.abs(x - cx) / W;
        line(x, 0, x, H * ss(a * 1.8 - k * 0.5));
      }
      for (let y = gy - step; y < H + step; y += step) {
        const k = Math.abs(y - cy) / H;
        line(0, y, W * ss(a * 1.8 - k * 0.5), y);
      }
      ctx.strokeStyle = pl.accent;
      ctx.lineWidth = Math.max(1.5, u * 0.22);
      for (const [mx, my] of [
        [u * 6, u * 14],
        [W - u * 6, u * 14],
        [u * 6, H - u * 14],
        [W - u * 6, H - u * 14],
      ]) {
        const s = u * 2.2 * ss(a * 2);
        line(mx - s, my, mx + s, my);
        line(mx, my - s, mx, my + s);
      }
    }
    ctx.globalAlpha = 1;
    // the name as a long outline word on a rail, with an echo that follows the speed of the scroll
    if (i < END) {
      const word = items[i].name.split(' ').pop().toUpperCase(),
        size = Math.min(H * (wide ? 0.62 : 0.4), W * (wide ? 0.4 : 0.5));
      ctx.font = `400 ${size}px Commune, Impact, sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1.5, u * 0.22);
      const x = cx - (at - i) * W * 0.95,
        y = L.cy;
      for (let k = 3; k >= 0; k--) {
        ctx.strokeStyle = k ? rgba(pl.accent, 0.1 + (3 - k) * 0.03) : rgba(pl.accent, 0.62);
        ctx.strokeText(word, x - vel * k * W * 0.018, y);
      }
      ctx.textAlign = 'start';
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------ the solid parts: a small 3D object for each world */
  const aim = { x: 0, y: 0 };
  let ptr = null;
  // an object never lies over the picture: if it would touch the card it is drawn behind it, where it only peeks out
  const touchesCard = (o) => {
    const r = o.s * Math.max(o.sx || 1, o.sy || 1, o.sz || 1) * 0.62 + 6,
      sh = Math.max(8, Math.min(18, cw * 0.022));
    return Math.abs(o.x - ccx) < cw / 2 + r + sh && Math.abs(o.y - ccy) < chh / 2 + r + sh;
  };
  function scene(c, i, t, a, layer) {
    c.save();
    hole(c, i);
    sceneBody(c, i, t, a, layer);
    c.restore();
  }
  function sceneBody(c, i, t, a, layer) {
    const pl = pal(i),
      u = unit * (wide ? 1.05 : 1.5),
      e = ss(a * 1.6),
      TR = { x: ccx + cw / 2, y: ccy - chh / 2 },
      BL = { x: ccx - cw / 2, y: ccy + chh / 2 },
      ay = aim.x * 0.5,
      ax = -aim.y * 0.35,
      card2 = [mix(pl.bg, pl.text, 0.42), mix(pl.bg, pl.text, 0.1)],
      acc = [pl.accent, mix(pl.accent, pl.bg, 0.55)];
    if (e <= 0) return;
    // wantFront: this object likes the foreground. It gets it only when it is clear of the picture.
    const put = (m, o, wantFront) => {
      const front = wantFront && !touchesCard(o);
      if ((layer === 'front') === front) return draw3(c, m, o);
    };
    if (i === 0) {
      // a reference board in depth: cards at different distances, joined by lines that were drawn on
      const C = { x: TR.x + u * 6, y: TR.y - u * 2 },
        pts = [
          [-9, -4, 0],
          [6, -8, 40],
          [10, 3, -30],
          [-2, 7, 20],
          [-13, 6, -50],
          [2, -1, 70],
        ],
        P = pts.map((q, k) => ({
          x: C.x + q[0] * u * 1.6,
          y: C.y + q[1] * u * 1.4 + Math.sin(t * 0.6 + k) * u * 0.5,
          z: q[2] * u,
        }));
      if (layer === 'back') {
        c.strokeStyle = rgba(pl.accent, 0.8);
        c.lineWidth = Math.max(1, u * 0.16);
        [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 0],
          [0, 4],
          [1, 5],
          [5, 3],
        ].forEach(([p, q], k) => {
          const f = ss(a * 2 - k * 0.12);
          c.beginPath();
          c.moveTo(P[p].x, P[p].y);
          c.lineTo(P[p].x + (P[q].x - P[p].x) * f, P[p].y + (P[q].y - P[p].y) * f);
          c.stroke();
        });
      }
      pts.forEach((q, k) => {
        put(
          MESH.slab,
          {
            x: P[k].x,
            y: P[k].y,
            z: P[k].z,
            s: u * 11,
            rx: ax + Math.sin(t * 0.5 + k) * 0.06,
            ry: ay + (k - 2.5) * 0.07,
            line: pl.accent,
            fill: k === 3 ? acc : card2,
            alpha: e,
          },
          k === 5 || k === 1,
        );
      });
    } else if (i === 1) {
      // a computer and a phone, and packets that fly between them
      const C1 = { x: BL.x - u * 4, y: BL.y + u * 3 },
        C2 = { x: TR.x + u * 6, y: TR.y + u * 8 };
      put(
        MESH.cube,
        {
          x: C1.x,
          y: C1.y,
          z: 30 * u,
          s: 1,
          sx: u * 13,
          sy: u * 0.9,
          sz: u * 8,
          rx: ax + 0.18,
          ry: ay - 0.3,
          line: pl.text,
          fill: card2,
          alpha: e,
        },
        false,
      );
      put(
        MESH.cube,
        {
          x: C1.x - Math.sin(ay - 0.3) * u * 3,
          y: C1.y - u * 4.6,
          z: 36 * u,
          s: 1,
          sx: u * 13,
          sy: u * 8,
          sz: u * 0.5,
          rx: ax + 0.08,
          ry: ay - 0.3,
          line: pl.accent,
          fill: card2,
          alpha: e,
        },
        false,
      );
      for (let k = 0; k < 5; k++) {
        const f = (t * 0.32 + k / 5) % 1,
          x = C1.x + (C2.x - C1.x) * f,
          y = C1.y + (C2.y - C1.y) * f - Math.sin(f * Math.PI) * u * 16;
        put(
          MESH.cube,
          {
            x,
            y,
            z: 10 * u * (1 - f),
            s: u * 1.5,
            rx: t + k,
            ry: t * 1.3,
            line: pl.accent,
            fill: acc,
            alpha: e * Math.min(1, f * 6, (1 - f) * 6),
          },
          true,
        );
      }
      put(
        MESH.cube,
        {
          x: C2.x,
          y: C2.y,
          z: -20 * u,
          s: 1,
          sx: u * 4.6,
          sy: u * 9,
          sz: u * 0.8,
          rx: ax,
          ry: ay + 0.35,
          line: pl.accent,
          fill: acc,
          alpha: e,
        },
        true,
      );
    } else if (i === 2) {
      // source sheets slide together and compile into one block
      const C = { x: TR.x + u * 8, y: TR.y + u * 6 },
        f = (t * 0.16) % 1;
      for (let k = 0; k < 5; k++) {
        const q = ss(f * 1.5 - k * 0.07);
        put(
          MESH.sheet,
          {
            x: C.x,
            y: C.y + (k - 2) * u * 2.4 * (1 - q),
            z: 20 * u * (1 - q),
            s: 1,
            sx: u * 11 * (1 - q * 0.45),
            sy: 1,
            sz: u * 9 * (1 - q * 0.5),
            rx: ax + 0.5,
            ry: ay + 0.4,
            line: pl.text,
            fill: null,
            alpha: e * (1 - ss((f - 0.62) / 0.08)),
          },
          false,
        );
      }
      const q = ss((f - 0.6) / 0.1);
      put(
        MESH.cube,
        {
          x: C.x,
          y: C.y,
          z: 0,
          s: 1,
          sx: u * 6.4,
          sy: u * 2.6,
          sz: u * 4.4,
          rx: ax + 0.5,
          ry: ay + 0.4 + t * 0.2,
          line: pl.accent,
          fill: acc,
          alpha: e * q,
        },
        true,
      );
    } else if (i === 3) {
      // the tower: platforms that re-roll, and the climber hopping up them
      const C = { x: wide ? (TR.x + L.capX) / 2 : TR.x + u * 6, y: L.cy },
        cyc = Math.floor(t / 6.9),
        r = rng(cyc * 31 + 7),
        ang = t * 0.22 + ay,
        pl7 = Array.from({ length: 7 }, (_, k) => ({
          ox: (r() * 2 - 1) * u * 6,
          oz: (r() * 2 - 1) * u * 5,
          oy: (3 - k) * u * 5.5,
        }));
      const at3 = (q) => {
        const x = q.ox * Math.cos(ang) + q.oz * Math.sin(ang),
          z = -q.ox * Math.sin(ang) + q.oz * Math.cos(ang);
        return { x: C.x + x, y: C.y + q.oy, z };
      };
      pl7.forEach((q) => {
        const P = at3(q);
        put(
          MESH.cube,
          {
            x: P.x,
            y: P.y,
            z: P.z,
            s: 1,
            sx: u * 7,
            sy: u * 0.8,
            sz: u * 3.6,
            rx: ax * 0.5,
            ry: ang,
            line: pl.accent,
            fill: card2,
            alpha: e,
          },
          true,
        );
      });
      const hop = 1.15,
        j = Math.floor((t % 6.9) / hop) % 6,
        f = ((t % 6.9) / hop) % 1,
        A = at3(pl7[6 - j]),
        B = at3(pl7[5 - j]),
        k2 = ss(f);
      put(
        MESH.cube,
        {
          x: A.x + (B.x - A.x) * k2,
          y: A.y + (B.y - A.y) * k2 - Math.sin(f * Math.PI) * u * 4 - u * 1.6,
          z: A.z + (B.z - A.z) * k2,
          s: u * 1.8,
          rx: t,
          ry: t * 1.3,
          line: pl.bg,
          fill: acc,
          alpha: e,
        },
        true,
      );
    } else if (i === 4) {
      // quiet: a fine wire sphere that breathes, and one small solid orbiting it
      const C = { x: TR.x + u * 7, y: TR.y + u * 6 },
        br = 1 + Math.sin(t * 0.5) * 0.015,
        an = t * 0.45;
      put(
        MESH.ico,
        {
          x: C.x,
          y: C.y,
          z: 0,
          s: u * 9 * br,
          rx: ax + t * 0.05,
          ry: ay + t * 0.08,
          line: pl.text,
          fill: null,
          lw: Math.max(1, u * 0.1),
          alpha: e * 0.9,
        },
        false,
      );
      put(
        MESH.ico,
        {
          x: BL.x - u * 5,
          y: BL.y + u * 1,
          z: 160 * u,
          s: u * 3.2,
          rx: t * 0.1,
          ry: t * 0.13,
          line: pl.accent,
          fill: null,
          lw: 1,
          alpha: e * 0.7,
        },
        false,
      );
      put(
        MESH.octa,
        {
          x: C.x + Math.cos(an) * u * 14,
          y: C.y + Math.sin(an * 0.7) * u * 4,
          z: Math.sin(an) * u * 14,
          s: u * 1.8,
          rx: t,
          ry: t * 0.7,
          line: pl.accent,
          fill: acc,
          alpha: e,
        },
        true,
      );
    } else {
      // the board: a wire cube you can turn, with a solid corner for each kind of page
      const C = { x: BL.x - u * 6, y: BL.y - u * 2 },
        o = {
          x: C.x,
          y: C.y,
          z: 0,
          s: u * 13,
          rx: ax + t * 0.12,
          ry: ay + t * 0.18,
          line: pl.accent,
          fill: null,
          alpha: e,
        };
      if (layer === 'back') draw3(c, MESH.cube, o);
      else {
        const Q = draw3(DUMMY, MESH.cube, { ...o, alpha: 0.0001 });
        [0, 2, 5, 7].forEach((v, k) => {
          const q = Q[v];
          put(
            MESH.cube,
            {
              x: q.x,
              y: q.y,
              z: q.z,
              s: u * 2.2,
              rx: t + k,
              ry: t * 0.8,
              line: pl.bg,
              fill: k % 2 ? acc : card2,
              alpha: e,
            },
            true,
          );
        });
      }
    }
  }

  /* ------------------------------------------------------------ the frame */
  let at = -0.7,
    fil = -0.7,
    vel = 0,
    dwell = 0,
    lock = null,
    arrive = 1,
    lastStop = null,
    armed = false,
    tilt = { x: 0, y: 0 },
    slow = 0,
    nFrames = 0,
    covers = false;
  const ringW = () => Math.max(2, unit * 0.28);
  /* Every move between two worlds is cut a different way. The way is chosen when you arrive at a stop and stays the same
     until you arrive at the next one, so scrubbing back and forth inside a move always shows the same cut. */
  let seed = (Math.random() * 1e9) | 0;
  const KINDS = ['flipY', 'flipX', 'slide', 'zoom', 'tumble'],
    DIRS = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
  const cut = (b) => {
    if (b < 0) return { kind: 'flipY', sgn: 1, d: [1, 0], wipe: 'circle' };
    const r = rng(seed * 131 + b * 17 + 5),
      kind = KINDS[Math.floor(r() * KINDS.length)],
      d = DIRS[Math.floor(r() * 4)];
    return { kind, sgn: r() < 0.5 ? -1 : 1, d, wipe: kind === 'slide' || r() < 0.35 ? 'band' : 'circle' };
  };
  // where the next world starts: the middle of the card, or the edge the new card comes in from
  const origin = (st) => {
    if (st.wipe === 'band' || st.kind !== 'slide') return [L.cx, L.cy];
    return [L.cx - st.d[0] * W * 0.5, L.cy - st.d[1] * H * 0.5];
  };
  const reach = (ox, oy) => Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) * 1.04;
  const shape = (c, st, g, ox, oy) => {
    c.beginPath();
    if (st.wipe === 'circle') c.arc(ox, oy, reach(ox, oy) * g, 0, Math.PI * 2);
    else {
      const [dx, dy] = st.d;
      if (dx) c.rect(dx > 0 ? 0 : W * (1 - g), 0, W * g, H);
      else c.rect(0, dy > 0 ? 0 : H * (1 - g), W, H * g);
    }
  };
  const edge = (c, st, g, ox, oy, col, w) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    if (st.wipe === 'circle') c.arc(ox, oy, reach(ox, oy) * g, 0, Math.PI * 2);
    else {
      const [dx, dy] = st.d;
      if (dx) {
        const x = dx > 0 ? W * g : W * (1 - g);
        c.moveTo(x, 0);
        c.lineTo(x, H);
      } else {
        const y = dy > 0 ? H * g : H * (1 - g);
        c.moveTo(0, y);
        c.lineTo(W, y);
      }
    }
    c.stroke();
  };
  function frame(now, dt, target, o) {
    const T = reduceMotion() ? 4 : now / 1000;
    // follow the scroll: a soft ease behind it, a speed cap so no move is quicker than about 0.8 s, and a dwell on arrival
    if (reduceMotion()) {
      at = fil = target;
      vel = 0;
    } else {
      let goal = target;
      if (dwell > 0) {
        dwell -= dt;
        if (lock !== null && Math.sign(goal - lock) === arrive && dwell > 0) goal = lock;
      }
      fil += (goal - fil) * (1 - Math.exp(-dt / 0.14));
      const k = 44,
        c = 2 * Math.sqrt(k),
        most = 1.3;
      vel += (k * (fil - at) - c * vel) * dt;
      vel = most * Math.tanh(vel / most); // a soft ceiling on the speed, so reaching it has no corner
      at += vel * dt;
      if (Math.abs(goal - at) < 0.0004 && Math.abs(vel) < 0.002) {
        at = fil = goal;
        vel = 0;
      }
      const r = Math.round(at);
      if (!armed && r >= 0 && r <= END && Math.abs(at - r) < 0.012 && Math.abs(vel) < 0.12) {
        armed = true;
        arrive = lastStop === null || r === lastStop ? arrive : Math.sign(r - lastStop);
        lastStop = r;
        lock = r;
        dwell = 0.65; // the card stays whole for a moment before the next move can start
        seed = (Math.random() * 1e9) | 0; // and the next move is cut a new way
      }
      if (armed && Math.abs(at - lastStop) > 0.2) armed = false;
    }
    if (capDirty) measureCaps();
    const nr = clamp(Math.round(at), 0, END);
    if (nr !== near) show(nr);
    // world colours: the circle of the next world grows from the card
    ctx.setTransform(sc, 0, 0, sc, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const base = clamp(Math.floor(at), 0, END),
      f = at - Math.floor(at);
    let g = 0,
      back = base,
      front = -1;
    if (at < 0) {
      g = ss((at + 0.7) / 0.55);
      front = 0;
      back = -1;
    } else if (base < END) {
      g = ss((f - 0.1) / 0.8);
      front = base + 1;
    }
    const aOf = (i) => ss(1 - Math.abs(at - i) * 1.5);
    const pt = o.pointer;
    ptr = pt ? { x: ((pt.x + 1) / 2) * W, y: ((1 - pt.y) / 2) * H } : null;
    const idle = reduceMotion() ? 0 : Math.sin(T * 0.3) * 0.25;
    aim.x += ((pt ? pt.x : idle) - aim.x) * (1 - Math.pow(0.03, dt));
    aim.y += ((pt ? pt.y : Math.cos(T * 0.23) * 0.12) - aim.y) * (1 - Math.pow(0.03, dt));
    fctx.setTransform(sc, 0, 0, sc, 0, 0);
    fctx.clearRect(0, 0, W, H);
    if (back >= 0) {
      motif(back, T, aOf(back), vel);
      scene(ctx, back, T, aOf(back), 'back');
      scene(fctx, back, T, aOf(back), 'front');
    }
    const st = cut(at < 0 ? -1 : base),
      [ox, oy] = origin(st);
    if (front >= 0 && g > 0.001) {
      ctx.save();
      shape(ctx, st, g, ox, oy);
      ctx.clip();
      motif(front, T, aOf(front), vel);
      scene(ctx, front, T, aOf(front), 'back');
      ctx.restore();
      fctx.save();
      shape(fctx, st, g, ox, oy);
      fctx.clip();
      scene(fctx, front, T, aOf(front), 'front');
      fctx.restore();
      if (g < 0.995) {
        const pl = pal(front);
        edge(ctx, st, g, ox, oy, pl.accent, ringW());
        edge(
          ctx,
          st,
          Math.max(0, g - (st.wipe === 'circle' ? 0.0 : 0.012)),
          ox,
          oy,
          rgba(pl.text, 0.35),
          Math.max(1, unit * 0.12),
        );
      }
    }

    // the card: one frame that turns edge on at the cut, and takes the next picture while it is a line
    const a = at < 0 ? clamp(at, -0.5, 0) : f < 0.5 ? f : f - 1;
    const p = o.pointer;
    tilt.x += ((p ? p.x : 0) - tilt.x) * (1 - Math.pow(0.02, dt));
    tilt.y += ((p ? p.y : 0) - tilt.y) * (1 - Math.pow(0.02, dt));
    const ta = (L.wide ? 1 : 0.4) * (1 - Math.min(1, Math.abs(a) * 2)),
      m = Math.abs(a) * 2;
    card.style.visibility = at < -0.5 ? 'hidden' : 'visible';
    // at the very end the footer rises over the screen: the closing board makes room for it instead of going under it
    let lift = '';
    if (near === END) {
      const ft = footEl ? footEl.getBoundingClientRect().top : H,
        push = clamp(H - ft, 0, H * 0.5),
        s2 = 1 - (push / H) * 0.55;
      lift = ` translate3d(0,${(-push * 0.5).toFixed(1)}px,0) scale(${s2.toFixed(3)})`;
    }
    let kindT = '',
      fade = 1;
    {
      const far = st.d[0] ? W * 1.15 : H * 1.15;
      if (st.kind === 'flipY') kindT = ` rotateY(${(a * -180 * st.sgn).toFixed(2)}deg)`;
      else if (st.kind === 'flipX') kindT = ` rotateX(${(a * 180 * st.sgn).toFixed(2)}deg)`;
      else if (st.kind === 'slide')
        kindT = ` translate3d(${(st.d[0] * a * 2 * far).toFixed(1)}px,${(st.d[1] * a * 2 * far).toFixed(1)}px,0) rotateZ(${(a * 7 * st.sgn).toFixed(2)}deg)`;
      else if (st.kind === 'zoom') {
        kindT = ` scale(${(a >= 0 ? 1 + a * 3.2 : 1 + a * 1.6).toFixed(3)})`;
        fade = 1 - ss((m - 0.55) / 0.45);
      } else {
        kindT = ` rotateZ(${(a * -110 * st.sgn).toFixed(2)}deg) rotateY(${(a * -80).toFixed(2)}deg) translate3d(${(st.d[0] * a * 90).toFixed(1)}px,${(st.d[1] * a * 90).toFixed(1)}px,0)`;
        fade = 1 - ss((m - 0.55) / 0.45);
      }
    }
    card.style.opacity = fade.toFixed(3);
    card.style.transform = `perspective(1500px) rotateX(${(-tilt.y * 2.6 * ta).toFixed(3)}deg) rotateY(${(tilt.x * 3.4 * ta).toFixed(3)}deg)${kindT}${lift}`;
    // captions
    caps.forEach((c, i) => {
      const d = Math.abs(at - i),
        v = clamp(1 - d * 2.6);
      c.el.style.opacity = v;
      c.el.inert = v < 0.55;
      c.el.style.visibility = v <= 0 ? 'hidden' : 'visible';
      c.lines.forEach((ln, k) => {
        const q = ss((v - 0.05 - k * 0.1) / 0.5);
        ln.firstChild.style.transform = `translate3d(0,${((1 - q) * 105).toFixed(2)}%,0)`;
      });
    });
    // the closing board: its heading and tiles come up one after another
    const ev = clamp(1 - Math.abs(at - END) * 2.2);
    glines.forEach((l, k) => (l.style.strokeDashoffset = (1 - ss((ev - 0.3 - k * 0.05) / 0.4)).toFixed(3)));
    labs.forEach((l, k) => (l.style.opacity = ss((ev - 0.55 - k * 0.05) / 0.3).toFixed(3)));
    // each card has weight: it leans toward the pointer on a damped spring (no bounce), the nearer the more, and its hard
    // shadow slides the other way, so it reads as a sheet of card on a surface. The lines of the card you are on pull tight
    // and the others step back.
    const step = Math.min(dt, 0.05),
      live = ev > 0.6 && !reduceMotion() && ptr;
    tiles.forEach((t, k) => {
      const q = ss((ev - 0.1 - k * 0.08) / 0.45),
        bob = reduceMotion() ? 0 : Math.sin(T * 0.9 + k * 1.3) * 3 * q,
        z = (14 + (k % 3) * 16) * q + (hov === k ? 22 : 0); // the cards stand off the board at three different heights, so the tilt shows real depth
      let tx = 0,
        ty = 0,
        sx = 5,
        sy = 5;
      if (live) {
        const r = t.getBoundingClientRect(),
          dx = (ptr.x - (r.left + r.width / 2)) / (W * 0.5),
          dy = (ptr.y - (r.top + r.height / 2)) / (H * 0.5),
          near = Math.exp(-(dx * dx + dy * dy) * 1.4);
        tx = clamp(dx, -1, 1) * 7 * near; // degrees about the vertical axis
        ty = clamp(-dy, -1, 1) * 7 * near; // degrees about the horizontal axis
        sx = 5 - clamp(dx, -1, 1) * 3 * near;
        sy = 5 + clamp(dy, -1, 1) * 3 * near;
      }
      const L = lean[k];
      if (L) {
        // critically damped spring: stiffness 110, damping 2 * sqrt(110), so it arrives without overshoot
        L.vx += (110 * (tx - L.x) - 21 * L.vx) * step;
        L.vy += (110 * (ty - L.y) - 21 * L.vy) * step;
        L.x += L.vx * step;
        L.y += L.vy * step;
      }
      t.style.opacity = q;
      t.style.setProperty('--sx', (L ? sx : 5).toFixed(2));
      t.style.setProperty('--sy', (L ? sy : 5).toFixed(2));
      t.style.transform = `translate3d(0,${((1 - q) * 16 + bob).toFixed(2)}px,${z.toFixed(1)}px) rotateY(${(L ? L.x : 0).toFixed(2)}deg) rotateX(${(L ? L.y : 0).toFixed(2)}deg)`;
    });
    glines.forEach((l, k) => {
      const e = edgesIdx[k],
        on = hov >= 0 && e && (e[0] === hov || e[1] === hov),
        w = hov < 0 ? 1.5 : on ? 3.2 : 1,
        a = hov < 0 ? 0.7 : on ? 1 : 0.3;
      l._w += (w - l._w) * Math.min(1, step * 12);
      l.style.strokeWidth = l._w.toFixed(2);
      l.style.strokeOpacity = a;
    });
    // a small packet runs along each line, one after another
    glines.forEach((l, k) => {
      const pk = packets[k];
      if (!pk) return;
      const f = (T * 0.22 + k * 0.17) % 1,
        e = edgesXY[k];
      pk.setAttribute('x', (e[0] + (e[2] - e[0]) * f - 0.7).toFixed(2));
      pk.setAttribute('y', (e[1] + (e[3] - e[1]) * f - 0.7).toFixed(2));
      pk.style.opacity = ev > 0.8 ? 1 : 0;
    });
    // a light quality governor for the canvas
    nFrames++;
    slow += dt > 0.024 ? 1 : -0.02;
    slow = Math.max(0, slow);
    if (slow > 24 && qual > 0.7) {
      qual = Math.max(0.7, qual - 0.25);
      slow = 0;
      layout();
    }
    return { at, near, g, covers };
  }

  layout();
  show(0);
  addEventListener('resize', layout);
  return {
    frame,
    layout,
    show,
    get at() {
      return at;
    },
    get covers() {
      return covers;
    },
    get stopped() {
      return Math.abs(at - Math.round(at)) < 0.02 && Math.abs(vel) < 0.1;
    },
    refresh() {
      // the theme changed: props take new colours and the captions follow the page variables
      show(near);
    },
    get count() {
      return N;
    },
  };
}
