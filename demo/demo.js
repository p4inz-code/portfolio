/* Prototype 01: palette switcher and the curtain with the hand. Local only, never deployed.
   Plain JavaScript, no libraries. The curtain is a canvas that is erased from behind a hand. */
(() => {
  'use strict';
  const P = window.PALETTES;
  const root = document.documentElement;
  const body = document.body;
  const $ = (s) => document.querySelector(s);
  const INK = '#0b0a0a';
  const HANDS = [
    { id: 'line',  name: 'Ink line art' },
    { id: 'shade', name: '3D stand-in' },
    { id: 'photo', name: 'Own hand stand-in' },
    { id: 'sil',   name: 'Silhouette' },
  ];
  const state = {
    pal: Math.max(0, P.findIndex((p) => p.id === 'verdibrass')),
    theme: 'light',
    hand: 'line',
    slow: false,
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
  const live = $('#live');
  const say = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); };

  /* ------------------------------------------------------------ palette */
  const ROLES = [
    ['text',  'Text'],
    ['muted', 'Secondary text'],
    ['faint', 'Faint text'],
    ['acc',   'Accent (links)'],
    ['acc2',  'Second accent'],
  ];
  const COLOR_KEY = { text: 'text', muted: 'muted', faint: 'faint', acc: 'accent', acc2: 'accent2' };

  function applyPalette() {
    const p = P[state.pal];
    const m = p[state.theme];
    for (const k of ['bg', 's1', 's2', 'text', 'muted', 'faint', 'accent', 'accent2']) root.style.setProperty('--' + k, m[k]);
    root.dataset.theme = state.theme;
    $('#blurb').textContent = p.name + '. ' + p.blurb;
    $('#modeName').textContent = state.theme;
    $('#swatches').innerHTML = ['bg', 's1', 's2', 'text', 'muted', 'faint', 'accent', 'accent2']
      .map((k) => `<div class="sw" style="background:${m[k]};color:${k === 'bg' || k === 's1' || k === 's2' ? m.text : m.bg}"><b>${k}</b>${m[k]}</div>`).join('');
    $('#contrastRows').innerHTML = ROLES.map(([k, label]) => {
      const col = m[COLOR_KEY[k]];
      const r = p.contrast[state.theme][k];
      return `<tr><th scope="row">${label}</th><td class="ok">${col}</td><td class="ok">${r.toFixed(1)} to 1</td><td style="color:${col}">Aa The quick brown fox</td></tr>`;
    }).join('');
    $('#evidence').textContent = `${p.firstPicks} of 150 simulated personas ranked this palette first overall. Category: ${p.category}. The persona run is a simulation, not real visitors.`;
    document.querySelectorAll('[data-pal]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.pal === state.pal)));
    document.querySelectorAll('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === state.theme)));
    if (hand.el) buildHand();
  }

  $('#paletteButtons').innerHTML = P.map((p, i) =>
    `<button type="button" class="pbtn" data-pal="${i}" aria-pressed="false"><i style="background:${p.dark.accent}"></i>${p.name}</button>`).join('');
  $('#handButtons').innerHTML = HANDS.map((h) =>
    `<button type="button" class="pbtn" data-hand="${h.id}" aria-pressed="${h.id === state.hand}">${h.name}</button>`).join('');

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pal !== undefined) { state.pal = +b.dataset.pal; applyPalette(); say('Palette: ' + P[state.pal].name); }
    else if (b.dataset.themeSet) { state.theme = b.dataset.themeSet; applyPalette(); say('Theme: ' + state.theme); }
    else if (b.dataset.hand) {
      state.hand = b.dataset.hand;
      document.querySelectorAll('[data-hand]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      buildHand(); play(); say('Hand: ' + b.textContent);
    }
    else if (b.id === 'replay') play();
    else if (b.id === 'slow') { state.slow = !state.slow; b.setAttribute('aria-pressed', String(state.slow)); play(); }
    else if (b.id === 'reduce') {
      state.reduce = !state.reduce; b.setAttribute('aria-pressed', String(state.reduce));
      if (state.reduce) { finish(false); say('Reduced motion is on, so there is no curtain.'); } else play();
    }
  });

  /* ------------------------------------------------------------ the hand */
  // One drawing, four renderings. Shapes are capsules (thick round lines) in a 560 by 300 box, fingers pointing right.
  const CAPS = [
    { x1: -420, y1: 190, x2: 150, y2: 178, w: 74 },   // forearm, runs off screen to the left
    { x1: 240, y1: 132, x2: 430, y2: 124, w: 30 },    // index
    { x1: 245, y1: 166, x2: 470, y2: 164, w: 30 },    // middle
    { x1: 245, y1: 200, x2: 445, y2: 205, w: 29 },    // ring
    { x1: 232, y1: 232, x2: 370, y2: 240, w: 26 },    // little finger
    { x1: 150, y1: 128, x2: 222, y2: 52,  w: 32 },    // thumb
  ];
  const PALM = { x: 110, y: 108, w: 150, h: 138, r: 46 };
  const TIP = 485 / 560;       // where the fingertips sit, as a share of the hand width
  const CENTRE = 170 / 300;    // vertical centre of the fingers, as a share of the hand height
  const hand = { el: $('#hand'), w: 0, h: 0 };

  function buildHand() {
    const p = P[state.pal];
    const fill = p.light.bg, accent = p.dark.accent;
    hand.w = Math.min(innerWidth * 0.5, 640);
    hand.h = hand.w * 300 / 560;
    const caps = (stroke, extra = 0, cap = 'round') => CAPS.map((c) =>
      `<line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="${stroke}" stroke-width="${c.w + extra}" stroke-linecap="${cap}"/>`).join('');
    const palm = (f, s, sw) => `<rect x="${PALM.x}" y="${PALM.y}" width="${PALM.w}" height="${PALM.h}" rx="${PALM.r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
    const nails = [1, 2, 3, 4, 5].map((i) => { const c = CAPS[i]; return `<line x1="${c.x2 - 20}" y1="${c.y2}" x2="${c.x2 - 6}" y2="${c.y2 - (i === 5 ? 6 : 0)}" stroke="${accent}" stroke-width="${c.w - 14}" stroke-linecap="round"/>`; }).join('');
    let inner = '';
    let defs = '';
    switch (state.hand) {
      case 'line':
        inner = caps(INK, 10) + palm(INK, INK, 10) + caps(fill) + palm(fill, fill, 0) + nails;
        break;
      case 'shade':
        defs = `<linearGradient id="hg" gradientUnits="userSpaceOnUse" x1="100" y1="60" x2="480" y2="250"><stop offset="0" stop-color="${fill}"/><stop offset="1" stop-color="${p.light.faint}"/></linearGradient>
                <filter id="hs" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="16" stdDeviation="12" flood-color="#000" flood-opacity=".55"/></filter>`;
        inner = `<g filter="url(#hs)">${caps(INK, 8)}${palm(INK, INK, 8)}${caps('url(#hg)')}${palm('url(#hg)', 'url(#hg)', 0)}</g>${nails}`;
        break;
      case 'photo':
        defs = `<filter id="hp" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="saturate" values="0" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="m"/><feBlend in="m" in2="SourceGraphic" mode="multiply"/></filter>`;
        inner = `${caps(INK, 8)}${palm(INK, INK, 8)}<g filter="url(#hp)">${caps(p.light.bg)}${palm(p.light.bg, p.light.bg, 0)}</g>
                 <text x="250" y="292" fill="#fff" font-family="monospace" font-size="15" text-anchor="middle">stand-in: your own hand photo</text>`;
        break;
      default: // silhouette
        inner = caps(accent) + palm(accent, accent, 0);
    }
    hand.el.innerHTML = `<svg viewBox="0 0 560 300" width="${hand.w}" height="${hand.h}" focusable="false"><defs>${defs}</defs>${inner}</svg>`;
  }
  const placeHand = (front, y) => {
    hand.el.style.transform = `translate(${Math.round(front - TIP * hand.w)}px, ${Math.round(y - CENTRE * hand.h)}px)`;
  };

  /* ------------------------------------------------------------ the curtain */
  const cv = $('#curtain');
  const ctx = cv.getContext('2d');
  const probe = document.createElement('canvas'); probe.width = 48; probe.height = 27;
  const pctx = probe.getContext('2d', { willReadFrequently: true });
  const BH = 10;           // band height in px
  const SLOPE = 0.55;      // how far the cleared edge lags above and below the hand
  let W = 0, H = 0, nb = 0, noise = [], cleared = [];
  let raf = 0, mode = 'idle', t0 = 0, dur = 1500, travelled = 0, last = null, downAt = null, probeAt = 0;

  function setup() {
    W = innerWidth; H = innerHeight;
    cv.width = W; cv.height = H;
    nb = Math.ceil(H / BH);
    noise = Array.from({ length: nb }, Math.random);
    for (let pass = 0; pass < 4; pass++) noise = noise.map((v, i) => (v + (noise[i - 1] ?? v) + (noise[i + 1] ?? v)) / 3);
    const mx = Math.max(...noise), mn = Math.min(...noise);
    noise = noise.map((v) => (v - mn) / (mx - mn || 1));
    cleared = new Array(nb).fill(0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = P[state.pal].dark.accent;
    ctx.globalAlpha = 0.14;
    for (let i = 0; i < 22; i++) ctx.fillRect(0, Math.random() * H, W, 1);
    ctx.globalAlpha = 1;
  }

  // erase each band up to a ragged edge that trails the hand, and leave a few spark ticks on the front
  function sweepTo(front, hy, jag = 110) {
    const accent = P[state.pal].dark.accent;
    for (let b = 0; b < nb; b++) {
      const y = b * BH;
      const edge = front - SLOPE * Math.abs(y + BH / 2 - hy) - noise[b] * jag;
      if (edge > cleared[b]) {
        ctx.clearRect(Math.max(0, cleared[b] - 1), y, Math.min(W, edge) - Math.max(0, cleared[b] - 1) + 1, BH);
        cleared[b] = edge;
      }
      if (edge > 0 && edge < W && Math.random() < 0.3) {
        ctx.fillStyle = accent; ctx.globalAlpha = 0.85;
        ctx.fillRect(edge, y + 3, 3 + Math.random() * 14, 2);
        ctx.globalAlpha = 1;
      }
    }
  }
  const coverage = () => {
    pctx.clearRect(0, 0, 48, 27); pctx.drawImage(cv, 0, 0, 48, 27);
    const d = pctx.getImageData(0, 0, 48, 27).data;
    let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 40) clear++;
    return clear / (48 * 27);
  };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function frame(now) {
    if (mode !== 'auto') return;
    const t = Math.min(1, (now - t0) / dur);
    const hy = H * 0.5 + Math.sin(t * Math.PI * 2.4) * H * 0.07;
    const start = -0.25 * hand.w;
    const end = W + SLOPE * H * 0.5 + 130 + 10;
    const front = start + (end - start) * ease(t);
    sweepTo(front, hy);
    placeHand(front, hy);
    if (t >= 1) { finish(false); return; }
    raf = requestAnimationFrame(frame);
  }

  function play() {
    cancelAnimationFrame(raf);
    body.dataset.curtain = '';
    if (state.reduce) { finish(false); return; }
    setup(); buildHand();
    dur = state.slow ? 3000 : 1500;
    mode = 'auto'; travelled = 0; last = null; downAt = null;
    placeHand(-0.25 * hand.w, H / 2);
    t0 = performance.now();
    raf = requestAnimationFrame(frame);
    say('Intro playing. Press Escape to skip.');
  }
  function finish(fade) {
    cancelAnimationFrame(raf); mode = 'idle';
    if (!fade) { body.dataset.curtain = 'done'; return; }
    body.dataset.curtain = 'fade';
    setTimeout(() => { if (mode === 'idle') body.dataset.curtain = 'done'; }, 280);
  }

  // the visitor takes over by moving the pointer; a plain click or Escape skips
  cv.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  cv.addEventListener('pointerup', (e) => {
    if (downAt && performance.now() - downAt.t < 350 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 8) { finish(true); say('Intro skipped.'); }
    downAt = null;
  });
  cv.addEventListener('pointermove', (e) => {
    if (mode === 'idle') return;
    if (last) travelled += Math.hypot(e.clientX - last.x, e.clientY - last.y);
    last = { x: e.clientX, y: e.clientY };
    if (mode === 'auto' && travelled > 40 && (downAt === null || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8)) {
      mode = 'manual'; cancelAnimationFrame(raf); say('You are wiping the curtain.');
    }
    if (mode !== 'manual') return;
    sweepTo(e.clientX, e.clientY, 30);
    ctx.globalCompositeOperation = 'destination-out';
    const r = Math.min(W, H) * 0.09 + 50;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(e.clientX + (Math.random() - 0.5) * r * 0.7, e.clientY + (Math.random() - 0.5) * r * 0.7, r * (0.55 + Math.random() * 0.5), 0, 6.283);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    placeHand(e.clientX, e.clientY);
    const n = performance.now();
    if (n - probeAt > 150) { probeAt = n; if (coverage() > 0.85) finish(true); }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && mode !== 'idle') { finish(true); say('Intro skipped.'); } });
  addEventListener('resize', () => { if (mode !== 'idle') play(); });

  applyPalette();
  buildHand();
  if (state.reduce) { $('#reduce').setAttribute('aria-pressed', 'true'); body.dataset.curtain = 'done'; }
  else requestAnimationFrame(() => setTimeout(play, 120));
})();
