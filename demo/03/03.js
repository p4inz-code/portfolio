/* Prototype 03: higher detail point cloud portrait, curtain with a hand, and a scroll walkthrough past five curved
   screens that show the real project captures. Each chapter has its own palette. Raw WebGL, no libraries.
   Local only, never deployed. */
(() => {
  'use strict';
  const P = window.PALETTES;
  const root = document.documentElement, body = document.body;
  const $ = (s) => document.querySelector(s);
  const say = (t) => { const l = $('#live'); l.textContent = ''; setTimeout(() => { l.textContent = t; }, 30); };
  const state = { pal: Math.max(0, P.findIndex((p) => p.id === 'violetsaffron')), theme: 'light', hand: 'line', slow: false, still: false,
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches };
  const INK = '#0b0a0a';
  const HANDS = [{ id: 'line', n: 'Ink hand' }, { id: 'sil', n: 'Silhouette' }];
  const BASE = '../../portfolio-v5/public/assets/';
  // The five chapters. Each takes one of the five yellow and purple palettes as a stand-in mood. The real per project
  // palettes are chosen later. Captures are the real ones from the site, the Painz one is the prototype capture.
  const CH = [   // the owner's five, 14 December 2026
    { name: 'Kanvaz',         sub: 'Real capture, dark theme',               pal: 'violetsaffron',  img: 'kanvaz/kanvaz-showcase-dark.webp', icon: 'kanvaz.png' },
    { name: 'BeamDrop',       sub: 'Real capture, v4.0.0',                   pal: 'plummustard',    img: '../case/beamdrop/img/desktop.png', icon: 'beamdrop.png' },
    { name: 'MINK',           sub: 'Project banner, placeholder capture',    pal: 'aubergineciron', img: 'banners/mink.webp', icon: 'mink.svg' },
    { name: 'Project Ascent', sub: 'Real capture, title screen',             pal: 'lilacbutter',    img: 'ascent/ascent-01-title.webp', icon: 'project-ascent.png' },
    { name: 'Painz Browser',  sub: 'Prototype capture, not a built browser', pal: 'indigohoney',    img: 'painz-browser/painz-hero.webp', icon: 'painz-browser.png' },
  ];
  const S0 = (n) => 0.36 + n * 0.125;   // scroll position where chapter n is centred
  /* The page scroll has one extra act: between ACT0 and ACT1 the camera waits while the disc leaves and the word
     turns into a solid object. camS maps page scroll to the camera's path; pageS maps back. */
  const ACT0 = 0.07, ACT1 = 0.34;
  const camS = (p) => (p < ACT0 ? p / ACT0 * 0.1 : p < ACT1 ? 0.1 : 0.1 + (p - ACT1) / (1 - ACT1) * 0.9);
  const pageS = (s) => (s <= 0.1 ? s / 0.1 * ACT0 : ACT1 + (s - 0.1) / 0.9 * (1 - ACT1));

  /* ------------------------------------------------------------ colour helpers */
  const hexTo = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
  const KEYS_C = ['bg', 's1', 's2', 'text', 'muted', 'faint', 'accent', 'accent2'];
  const palVec = (p) => { const m = p[state.theme], o = {}; for (const k of KEYS_C) o[k] = hexTo(m[k]); return o; };
  const blendVec = (a, b, t) => { const o = {}; for (const k of KEYS_C) o[k] = mixc(a[k], b[k], t); return o; };
  const sm = (t) => t * t * (3 - 2 * t);
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  let PV = [], HERO = null;
  function palettes() { HERO = palVec(P[state.pal]); PV = CH.map((c) => palVec(P.find((p) => p.id === c.pal))); }

  /* ------------------------------------------------------------ controls */
  function applyPalette() {
    palettes(); root.dataset.theme = state.theme;
    document.querySelectorAll('[data-pal]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.pal === state.pal)));
    document.querySelectorAll('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === state.theme)));
    if (hand.el) buildHand();
  }
  $('#pal').innerHTML = P.map((p, i) => `<button type="button" class="pb" data-pal="${i}" aria-pressed="false"><i style="background:${p.dark.accent}"></i>${p.name}</button>`).join('');
  $('#hands').innerHTML = HANDS.map((h) => `<button type="button" class="pb" data-hand="${h.id}" aria-pressed="${h.id === state.hand}">${h.n}</button>`).join('');
  $('#railList').innerHTML = CH.map((c, i) => `<li><button type="button" data-go="${i}"><span class="n">${String(i + 1).padStart(2, '0')}</span><img src="../pages/icons/${c.icon}" alt="" width="20" height="20" style="vertical-align:-4px;margin-right:6px;object-fit:contain">${c.name}</button></li>`).join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pal !== undefined) { state.pal = +b.dataset.pal; applyPalette(); }
    else if (b.dataset.themeSet) { state.theme = b.dataset.themeSet; applyPalette(); }
    else if (b.dataset.hand) { state.hand = b.dataset.hand; document.querySelectorAll('[data-hand]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); buildHand(); play(); }
    else if (b.id === 'replay') { scrollTo(0, 0); play(); }
    else if (b.id === 'slow') { state.slow = !state.slow; b.setAttribute('aria-pressed', String(state.slow)); play(); }
    else if (b.id === 'still') { state.still = !state.still; b.setAttribute('aria-pressed', String(state.still)); body.dataset.still = state.still ? '1' : ''; if (state.still) finish(false); }
    else if (b.dataset.go !== undefined) { scrollTo({ top: pageS(S0(+b.dataset.go) + 0.012) * scrollMax(), behavior: state.reduce ? 'auto' : 'smooth' }); }
  });

  /* ------------------------------------------------------------ matrices */
  const M = {
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
    look(e, c, u = [0, 1, 0]) {
      let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
      let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
    },
    mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  };

  /* ------------------------------------------------------------ WebGL: points and curved screens */
  const gl = $('#gl').getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
  let hasGL = !!gl, ready = false, pp, sp, U = {}, V = {};
  const VS = `
    attribute vec3 a_pos; attribute vec3 a_col; attribute float a_rnd; attribute vec3 a_rgb;
    uniform mat4 u_mvp; uniform vec2 u_res; uniform vec2 u_mouse; uniform float u_mspeed; uniform float u_time;
    uniform float u_ps; uniform float u_oth; uniform float u_kind; uniform float u_front; uniform float u_pxu; uniform float u_cell; uniform float u_near;
    uniform vec3 u_c0; uniform vec3 u_c1; uniform vec3 u_ac; uniform vec3 u_ac2; uniform vec3 u_flat; uniform vec3 u_shock; uniform vec4 u_shard[8]; uniform vec2 u_lean; uniform float u_zoff; uniform float u_dim; uniform float u_pass; uniform float u_cellw; uniform float u_wordfade; uniform float u_ex; uniform float u_turn; uniform float u_boil; uniform float u_boilamt;
    varying vec4 v_col; varying float v_shape;
    float hash1(float x) { return fract(sin(x * 127.1) * 43758.5453); }
    void main() {
      vec3 p = a_pos; float alpha = 1.0; vec3 col = u_flat; float sz = 1.0;
      bool port = (u_kind < 0.5) || (u_kind > 3.5 && u_kind < 4.5);
      v_shape = -1.0;
      if (port) {
        col = a_rgb * 1.14;                                              // the colour of the profile picture itself
        if (u_kind > 3.5) {
          sz = 0.86 + 0.34 * a_col.g;                                  // brighter cells are a touch bigger
          float r = fract(a_rnd * 57.3);
          v_shape = r < 0.012 ? 1.0 : (r < 0.024 ? 2.0 : 0.0);          // a few plus marks and hollow cells, the tech grain
        }
        col *= 0.8 + 0.2 * sin(u_time * (1.2 + a_rnd * 3.0) + a_rnd * 30.0);   // slow twinkle
        if (a_rnd > 0.996) col = mix(u_ac2, vec3(0.93, 0.86, 1.0), step(0.78, fract(a_rnd * 97.0 + u_time * 0.9)));   // a few cells sparkle
        if (a_rnd > 0.9993) col = u_ac;
        vec4 q0 = u_mvp * vec4(p, 1.0);
        float sx = (q0.x / q0.w * 0.5 + 0.5) * u_res.x;
        float prog = clamp((u_front - sx) / 360.0 + (a_rnd - 0.5) * 0.4, 0.0, 1.0);
        float e = prog * prog * (3.0 - 2.0 * prog);
        vec3 scatter = vec3((fract(a_rnd * 17.3) - 0.5) * 2.4, (fract(a_rnd * 31.7) - 0.5) * 1.8, (fract(a_rnd * 7.7) - 0.3) * 1.8);
        p = mix(p + scatter, p, e);
        alpha = smoothstep(0.0, 0.2, prog);
        alpha *= (u_kind > 3.5) ? (1.0 - 0.7 * u_near) : mix(0.2, 1.0, u_near);   // cells from far, fine grain from near
        p.z += sin(u_time * 0.8 + a_rnd * 40.0) * 0.008;
        // shard parallax: each shard of the broken disc sits at its own depth, moves with the lean, drifts, and flies apart on a click
        int sid = int(a_col.b + 0.5); vec4 sd = u_shard[0];
        for (int k = 1; k < 8; k++) { if (k == sid) sd = u_shard[k]; }
        if (sid > 0) {
          p.z += sd.z + sin(u_time * 0.5 + sd.w * 6.283) * 0.025;
          p.xy += u_lean * sd.z * 0.9;
          vec2 outward = sd.xy / max(length(sd.xy), 0.12);
          if (u_pass < 0.5 && sd.z >= 0.0) alpha = 0.0;           // pass 0 draws only the shards that sit behind the word
          if (u_pass > 0.5 && sd.z < 0.0) alpha = 0.0;            // pass 1 draws the rest, in front of it
          if (u_shock.z >= 0.0) p.xy += outward * 0.14 * exp(-u_shock.z * 2.2) * (1.0 - exp(-u_shock.z * 14.0));
        }
        p.z += u_zoff;
        if (sid == 0 && u_pass < 0.5) alpha = 0.0;
      } else if (u_kind < 1.5) { alpha = 0.5; }
      else if (u_kind < 2.5) { alpha = 0.95; }
      else if (u_kind < 3.5) { alpha = 0.55 * (0.5 + 0.5 * sin(u_time * 0.6 + a_rnd * 40.0)); p.y += sin(u_time * 0.2 + a_rnd * 20.0) * 0.06; }
      else {                                    // the word: a flat face of cells, which grows sides and turns as you scroll
        float back = max(0.0, -1.3 - a_pos.z);
        alpha = 0.97 * u_wordfade * (back > 0.001 ? step(0.01, u_ex) : 1.0);
        col = u_flat * (0.93 + 0.07 * hash1(a_rnd * 31.0));
        if (back > 0.001) col = mix(u_ac2, u_flat, clamp(back / 0.72, 0.0, 1.0) * 0.75) * (0.9 + 0.1 * hash1(a_rnd * 7.0));
        p.z = -1.3 - back * u_ex;
        float ct = cos(u_turn), st = sin(u_turn); vec3 mid = vec3(0.0, 0.0, -1.3 - 0.36 * u_ex), q = p - mid;
        p = vec3(q.x * ct + q.z * st, q.y, -q.x * st + q.z * ct) + mid;
        p.xy += (vec2(hash1(a_rnd * 31.0 + u_boil), hash1(a_rnd * 17.0 + u_boil)) - 0.5) * 0.014 * u_boilamt;   // redrawn by hand, ten times a second
        p.xy += u_lean * -0.3; v_shape = 0.0;
      }
      if (port) { float ax = u_lean.y * 0.1, ay = -u_lean.x * 0.15; float cx = cos(ax), sx2 = sin(ax), cy2 = cos(ay), sy2 = sin(ay);
        p = vec3(p.x * cy2 + p.z * sy2, p.y, -p.x * sy2 + p.z * cy2); p = vec3(p.x, p.y * cx - p.z * sx2, p.y * sx2 + p.z * cx); }   // the whole disc leans toward the cursor, so the depth gaps show
      if (port) { float ang = u_time * 0.06; float ca = cos(ang), sa = sin(ang); p.xy = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y); }   // the disc turns, very slowly
      vec4 clip = u_mvp * vec4(p, 1.0);
      vec2 ndc = clip.xy / clip.w; vec2 asp = vec2(u_res.x / u_res.y, 1.0);
      vec2 d = (ndc - u_mouse) * asp; float dist = length(d);
      float push = (port ? 1.0 : 0.2) * (1.0 - smoothstep(0.0, 0.07, dist));
      vec2 dir = d / max(dist, 0.0001); vec2 tang = vec2(-dir.y, dir.x);
      ndc += (dir * push * push * 0.03) / asp;   // a small push right under the pointer
      ndc.x += (fract(a_rnd * 91.7) - 0.5) * push * (0.015 + u_mspeed * 0.1);
      if (port) {
        col = mix(col, u_ac2, push * push * 0.5);
        if (u_shock.z >= 0.0) {                                             // a click sends a violet ring through the portrait
          vec2 ds = (ndc - u_shock.xy) * asp; float dd = length(ds), age = u_shock.z, ring = age * 1.5;
          float wv = exp(-pow((dd - ring) / 0.07, 2.0)) * exp(-age * 1.2);
          float wake = exp(-pow((dd - ring + 0.24) / 0.24, 2.0)) * exp(-age * 0.9);   // behind the ring the cells drift, as in empty space
          ndc += ds / max(dd, 0.0001) / asp * wv * 0.12;
          ndc += vec2(sin(a_rnd * 40.0 + age * 3.1), cos(a_rnd * 23.0 + age * 2.3)) / asp * wake * 0.05;
          float spark = step(0.66, fract(a_rnd * 13.7 + u_time * 2.4)) * clamp(wv + wake, 0.0, 1.0);
          col = mix(col, u_ac2, clamp(wv + wake * 0.85, 0.0, 1.0));
          col = mix(col, vec3(0.93, 0.86, 1.0), clamp(spark * 1.5, 0.0, 1.0));
          sz *= 1.0 + spark * 1.3; alpha = min(1.0, alpha + wv);
        }
      }
      clip.xy = ndc * clip.w; gl_Position = clip;
      gl_PointSize = u_kind > 3.5 ? clamp((u_kind > 4.5 ? u_cellw : u_cell) * u_pxu / max(clip.w, 0.2) * sz, 1.0, 60.0) : clamp(u_ps / max(clip.w, 0.2), 1.0, 8.0);
      if (!port && u_kind < 4.5) alpha *= u_oth * exp(-clip.w * 0.04);
      if (port) alpha *= u_dim;
      v_col = vec4(col, alpha);
    }`;
  const FS = `precision mediump float; varying vec4 v_col; varying float v_shape;
    void main() {
      vec2 c = gl_PointCoord - 0.5;
      if (v_shape < -0.5) { if (dot(c, c) > 0.25) discard; }
      else if (v_shape > 0.5 && v_shape < 1.5) { if (abs(c.x) > 0.13 && abs(c.y) > 0.13) discard; }
      else if (v_shape > 1.5) { if (max(abs(c.x), abs(c.y)) < 0.28) discard; }
      gl_FragColor = v_col;
    }`;
  const VS2 = `attribute vec3 a_pos; attribute vec2 a_uv; attribute vec3 a_ctr; attribute vec3 a_tile;
    uniform mat4 u_mvp; uniform float u_reveal; uniform float u_mode; uniform vec3 u_right; uniform vec3 u_up; uniform vec3 u_nrm; uniform vec3 u_mid;
    varying vec2 v_uv; varying float v_w; varying float v_e;
    vec3 rot(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
    void main() {
      float h = a_tile.z;
      float e = u_mode > 3.5 ? step(a_tile.y, u_reveal * 1.15) : smoothstep(0.0, 1.0, clamp(u_reveal * 1.7 - h * 0.7, 0.0, 1.0));
      float k = 1.0 - e; vec3 off = vec3(0.0); float ang = 0.0;
      if (u_mode < 0.5) { off = u_up * (2.4 * k) + u_nrm * (0.9 * k); ang = (h - 0.5) * 1.8 * k; }                         // Kanvaz: cards dropped onto the board, tumbling
      else if (u_mode < 1.5) { off = u_right * ((h < 0.5 ? -1.0 : 1.0) * 3.2 * k) + u_nrm * (0.4 * k * h); ang = (h - 0.5) * 0.5 * k; }   // Pursue OS: evidence cards slide in from both sides
      else if (u_mode < 2.5) { off = u_up * (-0.5 * k * floor(h * 4.0 + 1.0)); }                                            // Ascent: pixel blocks climb up in steps
      else if (u_mode < 3.5) { vec3 dir = normalize(a_ctr - u_mid + vec3(0.001)); off = dir * (2.6 * k) + u_nrm * ((h - 0.5) * 2.8 * k); ang = (h - 0.5) * 3.2 * k; }   // Painz: shards burst outward from the middle and fall back in
      else { off = u_right * (-0.7 * k); }                                                                                 // MINK: written in row by row from the top
      vec3 pos = a_ctr + rot(a_pos - a_ctr, u_nrm, ang) + off;
      gl_Position = u_mvp * vec4(pos, 1.0); v_uv = a_uv; v_w = gl_Position.w; v_e = e;
    }`;
  const FS2 = `precision mediump float; uniform sampler2D u_tex; uniform vec3 u_tint; uniform float u_oth; varying vec2 v_uv; varying float v_w; varying float v_e;
    void main() {
      vec3 c = texture2D(u_tex, v_uv).rgb;
      c *= 0.94 + 0.06 * sin(v_uv.y * 760.0);
      c = mix(c, u_tint, 0.06 + (1.0 - smoothstep(0.0, 0.5, v_e)) * 0.55);
      float edge = smoothstep(0.0, 0.03, min(min(v_uv.x, 1.0 - v_uv.x), min(v_uv.y, 1.0 - v_uv.y)));
      gl_FragColor = vec4(c, u_oth * exp(-v_w * 0.03) * (0.4 + 0.6 * edge) * smoothstep(0.0, 0.25, v_e));
    }`;
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const link = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const uni = (p, names) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));

  const sets = [];     // point sets
  const screens = [];  // curved screens
  const MON = [];
  function pointSet(pos, lum, rnd, kind, chap, ids, rgb) {
    const n = rnd.length, data = new Float32Array(n * 10);
    for (let i = 0; i < n; i++) { data[i * 10] = pos[i * 3]; data[i * 10 + 1] = pos[i * 3 + 1]; data[i * 10 + 2] = pos[i * 3 + 2]; data[i * 10 + 3] = lum ? lum[i] : 0; data[i * 10 + 4] = lum ? lum[i] : 0; data[i * 10 + 5] = ids ? ids[i] : 0; data[i * 10 + 6] = rnd[i]; if (rgb) { data[i * 10 + 7] = rgb[i * 3]; data[i * 10 + 8] = rgb[i * 3 + 1]; data[i * 10 + 9] = rgb[i * 3 + 2]; } }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const s = { buf, n, kind, chap: chap ?? -1 }; sets.push(s); return s;
  }


  // Cut the disc into shards along its cracks. Dark pixels are cracks, they are widened by two pixels so thin ones close,
  // then each connected solid area becomes a shard. Pixels in the cracks and in tiny pieces join the nearest shard.
  const SHARDS = new Float32Array(32);
  function segmentShards(d, w, h, W, H) {
    const val = new Float32Array(w * h), disc = new Uint8Array(w * h), crack = new Uint8Array(w * h);
    for (let k = 0; k < w * h; k++) { const v = Math.max(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) / 255; val[k] = v; disc[k] = v >= 0.1 ? 1 : 0; crack[k] = disc[k] && v < 0.45 ? 1 : 0; }
    for (let pass = 0; pass < 2; pass++) {                       // widen the cracks
      const src = crack.slice();
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; if (src[k - 1] || src[k + 1] || src[k - w] || src[k + w]) crack[k] = disc[k]; }
    }
    const lab = new Int16Array(w * h), sizes = [0], stack = [];
    let n = 0;
    for (let k0 = 0; k0 < w * h; k0++) {
      if (!disc[k0] || crack[k0] || lab[k0]) continue;
      n++; let size = 0; stack.push(k0); lab[k0] = n;
      while (stack.length) {
        const k = stack.pop(); size++; const x = k % w, y = (k / w) | 0;
        if (x > 0) { const q = k - 1; if (disc[q] && !crack[q] && !lab[q]) { lab[q] = n; stack.push(q); } }
        if (x < w - 1) { const q = k + 1; if (disc[q] && !crack[q] && !lab[q]) { lab[q] = n; stack.push(q); } }
        if (y > 0) { const q = k - w; if (disc[q] && !crack[q] && !lab[q]) { lab[q] = n; stack.push(q); } }
        if (y < h - 1) { const q = k + w; if (disc[q] && !crack[q] && !lab[q]) { lab[q] = n; stack.push(q); } }
      }
      sizes[n] = size;
    }
    // keep the seven biggest pieces as shards 1..7
    const order = sizes.map((s2, i) => [s2, i]).filter((e) => e[1] > 0 && e[0] >= 1500).sort((a, b) => b[0] - a[0]).slice(0, 7);
    const remap = new Int16Array(n + 1); order.forEach((e, rank) => { remap[e[1]] = rank + 1; });
    const out = new Uint8Array(w * h); let queue = [];
    for (let k = 0; k < w * h; k++) { if (lab[k] && remap[lab[k]]) { out[k] = remap[lab[k]]; queue.push(k); } }
    for (let head = 0; head < queue.length; head++) {            // grow the shards into the cracks and the tiny pieces
      const k = queue[head], x = k % w, y = (k / w) | 0, id = out[k];
      for (const q of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, y > 0 ? k - w : -1, y < h - 1 ? k + w : -1]) { if (q >= 0 && disc[q] && !out[q]) { out[q] = id; queue.push(q); } }
    }
    // centroid and a depth for each shard. The hub (the ring around the hole) comes forward, the others alternate in and out.
    const acc = Array.from({ length: 8 }, () => ({ x: 0, y: 0, n: 0 }));
    for (let k = 0; k < w * h; k++) { const id = out[k]; if (id) { acc[id].x += (k % w); acc[id].y += ((k / w) | 0); acc[id].n++; } }
    const depths = [0, 0.05, -0.05, 0.04, -0.06, 0.03, -0.045, 0.045];
    let hub = 0, hubD = 1e9;
    for (let id = 1; id <= order.length; id++) { const cx = acc[id].x / acc[id].n / w - 0.5, cy = 0.5 - acc[id].y / acc[id].n / h, dd = Math.hypot(cx, cy); if (dd < hubD) { hubD = dd; hub = id; } }
    for (let id = 1; id <= order.length; id++) {
      const cx = (acc[id].x / acc[id].n / w - 0.5) * W, cy = (0.5 - acc[id].y / acc[id].n / h) * H;
      SHARDS.set([cx, cy, id === hub ? 0.1 : depths[id], Math.random()], id * 4);
    }
    return { label: out, count: order.length };
  }

  const CELL_STEP = 1;
  function buildHero(img) {
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, w, h).data;
    const H = 1.95, W = H * w / h;
    const shardMap = segmentShards(d, w, h, W, H).label;
    // the disc is a shallow dome with a raised rim, so tilting it shows the edge
    const place = (i, j, l) => {
      const px = (i / w - 0.5) * W, py = (0.5 - j / h) * H, r = Math.hypot(px, py) / (H * 0.46);
      return [px, py, Math.max(0, 1 - r * r) * 0.08 + (l - 0.5) * 0.04];
    };
    const px4 = (i, j) => { const k = (j * w + i) * 4, r = d[k] / 255, g = d[k + 1] / 255, b = d[k + 2] / 255, v = Math.max(r, g, b); return { r, g, b, l: Math.min(1, v), bg: v < 0.1 }; };
    // 1. cells: one square for every pixel of the picture, in the picture's own colour
    const cp = [], cl = [], cr = [], crgb = [];
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      let R = 0, G = 0, B = 0, n = 0, bgc = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const v = px4(i + di, j + dj); R += v.r; G += v.g; B += v.b; n++; if (v.bg) bgc++; }
      if (bgc > 6) continue;
      const l = Math.max(R, G, B) / n;
      const pz = place(i, j, l); cp.push(pz[0], pz[1], pz[2]);
      cl.push(l, l, shardMap[j * w + i]); cr.push(Math.random()); crgb.push(R / n, G / n, B / n);
    }
    const cn = cr.length, cdata = new Float32Array(cn * 10);
    for (let t = 0; t < cn; t++) {
      cdata[t * 10] = cp[t * 3]; cdata[t * 10 + 1] = cp[t * 3 + 1]; cdata[t * 10 + 2] = cp[t * 3 + 2];
      cdata[t * 10 + 3] = cl[t * 3]; cdata[t * 10 + 4] = cl[t * 3 + 1]; cdata[t * 10 + 5] = cl[t * 3 + 2]; cdata[t * 10 + 6] = cr[t];
      cdata[t * 10 + 7] = crgb[t * 3]; cdata[t * 10 + 8] = crgb[t * 3 + 1]; cdata[t * 10 + 9] = crgb[t * 3 + 2];
    }
    for (let t = cn - 1; t > 0; t--) { const u = Math.floor(Math.random() * (t + 1)); for (let f = 0; f < 10; f++) { const tmp = cdata[t * 10 + f]; cdata[t * 10 + f] = cdata[u * 10 + f]; cdata[u * 10 + f] = tmp; } }
    const cbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cbuf); gl.bufferData(gl.ARRAY_BUFFER, cdata, gl.STATIC_DRAW);
    sets.push({ buf: cbuf, n: cn, kind: 4, chap: -1 });
    CELL_WORLD = H / h;
    // 2. fine grain for the close view: tiny round particles on the bright parts, with the picture's colour
    const pos = [], lum = [], rnd = [], ids = [], rgb = []; let tries = 0;
    while (rnd.length < 70000 && tries < 3000000) {
      tries++;
      const i = Math.floor(Math.random() * w), j = Math.floor(Math.random() * h), v = px4(i, j);
      if (v.bg || Math.random() > 0.2 + 0.8 * v.l) continue;
      const pz = place(i, j, v.l); pos.push(pz[0], pz[1], pz[2] + (Math.random() - 0.5) * 0.02); lum.push(v.l); rnd.push(Math.random()); ids.push(shardMap[j * w + i]); rgb.push(v.r, v.g, v.b);
    }
    pointSet(Float32Array.from(pos), Float32Array.from(lum), Float32Array.from(rnd), 0, -1, Float32Array.from(ids), Float32Array.from(rgb));
  }
  let CELL_WORLD = 0.01;


  // The word behind the disc, as in the Noomo reference: huge, solid, and the subject weaves in front of and behind it.
  // It is drawn as cells from the real Commune letters, so the tear and the walkthrough treat it like everything else.
  let WORD_CELL = 0.01;
  const DEPTH = 0.72;                    // how far back the letters go when they become solid
  async function buildWord() {
    try { await document.fonts.load("400 200px Commune"); } catch (e) { /* the fallback face still gives a word */ }
    const cw = 1800, chh = 900, c = document.createElement('canvas'); c.width = cw; c.height = chh;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.font = "400 100px Commune, Impact, sans-serif"; const m = x.measureText('P4INZ');
    const hh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, ww = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
    const k = Math.min(chh * 0.78 / hh, cw * 0.96 / ww) * 100;
    x.font = `400 ${k}px Commune, Impact, sans-serif`; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    const m2 = x.measureText('P4INZ');
    x.fillText('P4INZ', (cw - (m2.actualBoundingBoxRight + m2.actualBoundingBoxLeft)) / 2 + m2.actualBoundingBoxLeft, (chh + (m2.actualBoundingBoxAscent - m2.actualBoundingBoxDescent)) / 2 + chh * 0.06);
    const d = x.getImageData(0, 0, cw, chh).data, Hd = 4.3, Wd = Hd * cw / chh, STEP = 3, pos = [], rnd = [];
    const solid = (i, j) => i >= 0 && j >= 0 && i < cw && j < chh && d[(j * cw + i) * 4 + 3] >= 128;
    const edge = [];                                          // the outline of the letters
    for (let j = 0; j < chh; j += 4) for (let i = 0; i < cw; i += 4) {
      if (solid(i, j) && !(solid(i - 4, j) && solid(i + 4, j) && solid(i, j - 4) && solid(i, j + 4))) edge.push(i, j);
    }
    for (let k = 30; k >= 1; k--) for (let e = 0; e < edge.length; e += 2) {        // deepest first, so nearer layers cover them
      pos.push((edge[e] / cw - 0.5) * Wd, (0.5 - edge[e + 1] / chh) * Hd, -1.3 - DEPTH * k / 30); rnd.push(Math.random());
    }
    for (let j = 0; j < chh; j += STEP) for (let i = 0; i < cw; i += STEP) {
      if (d[(j * cw + i) * 4 + 3] < 128) continue;
      pos.push((i / cw - 0.5) * Wd, (0.5 - j / chh) * Hd, -1.3); rnd.push(Math.random());
    }
    WORD_CELL = Hd / chh * STEP * 1.12;
    pointSet(Float32Array.from(pos), null, Float32Array.from(rnd), 5);
  }

  function buildWorld() {
    const fp = [], fr = [];
    for (let xg = -9; xg <= 9; xg += 0.5) for (let z = 5; z >= -48; z -= 0.05) { fp.push(xg, -1.3, z); fr.push(Math.random()); }
    for (let z = 5; z >= -48; z -= 0.5) for (let xg = -9; xg <= 9; xg += 0.05) { fp.push(xg, -1.3, z); fr.push(Math.random()); }
    pointSet(Float32Array.from(fp), null, Float32Array.from(fr), 1);
    const dp = [], dr = [];
    for (let i = 0; i < 6000; i++) { dp.push((Math.random() - 0.5) * 16, Math.random() * 6 - 1.3, 5 - Math.random() * 54); dr.push(Math.random()); }
    pointSet(Float32Array.from(dp), null, Float32Array.from(dr), 3);
  }

  // one curved screen per chapter: a mesh with the capture on it, and a frame of points around it
  function buildScreen(n, img) {
    const side = n % 2 === 0 ? 1 : -1, cx = side * 2.5, cz = -6 - n * 7.6, cy = 0.05, yaw = -side * 0.34;
    const MW = 3.5, MH = Math.min(2.2, MW * img.naturalHeight / img.naturalWidth), BEND = 0.32, NX = 24, NY = 14;
    const place = (lx, ly) => {
      const lz = BEND * (lx / (MW / 2)) ** 2;
      return [cx + lx * Math.cos(yaw) + lz * Math.sin(yaw), cy + ly, cz - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
    };
    // the screen is cut into tiles (24 by 14). Every tile knows its centre, so it can fly in on its own.
    const v = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const hsh = Math.random(), ctr = place(((i + 0.5) / NX - 0.5) * MW, (0.5 - (j + 0.5) / NY) * MH);
      for (const [di, dj] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) {
        const lx = ((i + di) / NX - 0.5) * MW, ly = (0.5 - (j + dj) / NY) * MH;
        v.push(...place(lx, ly), (i + di) / NX, (j + dj) / NY, ...ctr, (i + 0.5) / NX, (j + 0.5) / NY, hsh);
      }
    }
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const nx = Math.sin(yaw), nz = Math.cos(yaw);
    screens[n] = { vb, tex, count: NX * NY * 6, right: [Math.cos(yaw), 0, -Math.sin(yaw)], nrm: [nx, 0, nz], mid: [cx, cy, cz] };
    MON[n] = { cx, cy, cz, yaw, nx, nz };
  }

  function initGL() {
    pp = link(VS, FS); sp = link(VS2, FS2);
    U = uni(pp, ['u_mvp', 'u_res', 'u_mouse', 'u_mspeed', 'u_time', 'u_ps', 'u_oth', 'u_kind', 'u_front', 'u_pxu', 'u_cell', 'u_near', 'u_c0', 'u_c1', 'u_ac', 'u_ac2', 'u_flat', 'u_shock', 'u_shard', 'u_lean', 'u_zoff', 'u_dim', 'u_pass', 'u_cellw', 'u_wordfade', 'u_ex', 'u_turn', 'u_boil', 'u_boilamt']);
    V = uni(sp, ['u_mvp', 'u_tex', 'u_reveal', 'u_tint', 'u_oth', 'u_mode', 'u_right', 'u_up', 'u_nrm', 'u_mid']);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); initPost();
  }


  /* ------------------------------------------------------------ the cursor, as on the reference site: rows of the picture tear sideways */
  let fbo = null, fboTex = null, fw = 0, fh = 0, pprog = null, PU = {};
  const PVS = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
  const PFS = `precision mediump float;
    uniform sampler2D u_scene; uniform vec2 u_res; uniform vec2 u_cur; uniform float u_amp; uniform float u_time; uniform vec3 u_hi;
    float h(float x) { return fract(sin(x * 127.1 + 17.3) * 43758.5453); }
    void main() {
      vec2 uv = gl_FragCoord.xy / u_res;
      float row = floor(gl_FragCoord.y / 3.0);
      float slot = floor(u_time * 14.0);
      float n = h(row * 1.7 + slot * 0.37), n2 = h(row * 3.1 + slot * 1.13);
      float v = exp(-pow((uv.y - u_cur.y) / 0.1, 2.0));               // rows close to the pointer's height tear the most
      float hx = 0.55 + 0.45 * exp(-pow((uv.x - u_cur.x) / 0.55, 2.0));
      float k = u_amp * v * hx;
      float shift = (n - 0.5) * 2.0 * k * 0.01;                          // each row slides by its own amount
      if (n2 > 0.96) shift *= 1.8;                                       // a few rows are dragged much further
      float split = k * 0.0015;
      vec4 tg = texture2D(u_scene, vec2(uv.x + shift, uv.y));
      vec4 tr = texture2D(u_scene, vec2(uv.x + shift + split, uv.y));
      vec4 tb = texture2D(u_scene, vec2(uv.x + shift - split, uv.y));
      float a = max(tg.a, max(tr.a, tb.a));
      vec3 c = vec3(tr.r, tg.g, tb.b);                                   // premultiplied
      float dash = step(0.992, n2) * step(0.12, v) * step(0.4, fract(uv.x * 9.0 + n * 7.0)) * k;       // short bright streaks in the torn rows
      c += u_hi * dash * 0.18; a = max(a, dash * 0.2);
      gl_FragColor = vec4(c / max(a, 0.0001), a);
    }`;
  function initPost() {
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    pprog = gl.createProgram(); gl.attachShader(pprog, sh(gl.VERTEX_SHADER, PVS)); gl.attachShader(pprog, sh(gl.FRAGMENT_SHADER, PFS)); gl.linkProgram(pprog);
    for (const k of ['u_scene', 'u_res', 'u_cur', 'u_amp', 'u_time', 'u_hi']) PU[k] = gl.getUniformLocation(pprog, k);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); postBuf = b;
  }
  let postBuf = null;
  function ensureFbo() {
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    if (fbo && w === fw && h === fh) return;
    fw = w; fh = h;
    if (!fboTex) fboTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, fboTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (!fbo) fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
  }

  /* ------------------------------------------------------------ frame governor (keeps it smooth on weak machines) */
  const gov = { q: 1, acc: 0, n: 0, fps: 60 };
  function govern(dt) {
    gov.acc += dt; gov.n++;
    if (gov.n >= 40) {
      const avg = gov.acc / gov.n; gov.fps = Math.round(1 / avg);
      if (avg > 0.024 && gov.q > 0.35) gov.q = Math.max(0.35, gov.q - 0.15);
      else if (avg < 0.0185 && gov.q < 1) gov.q = Math.min(1, gov.q + 0.05);
      gov.acc = 0; gov.n = 0;
      // still slow on a dense screen: draw at one pixel per point, once, instead of removing parts of the picture
      if (gov.q <= 0.55 && !gov.lowres && devicePixelRatio > 1) { gov.lowres = true; size(); }
    }
  }

  /* ------------------------------------------------------------ the camera path */
  const KEYS = [];
  function buildKeys() {
    KEYS.length = 0;
    KEYS.push([0.00, [0, 0.05, 3.9], [0, 0.0, 0]]);
    KEYS.push([0.10, [0, 0.05, 3.7], [0, 0.0, 0]]);
    KEYS.push([0.20, [0, 0.0, 1.0], [0, 0.0, -2]]);
    KEYS.push([0.28, [0, -0.05, -1.5], [0, -0.05, -6]]);
    MON.forEach((m, n) => {
      const a = [m.cx + m.nx * 4.6, 0.0, m.cz + m.nz * 4.6], b = [m.cx + m.nx * 3.7, 0.0, m.cz + m.nz * 3.7], t = [m.cx, 0.05, m.cz];
      KEYS.push([S0(n) - 0.03, a, t]); KEYS.push([S0(n) + 0.045, b, t]);
    });
    const l = MON[4]; KEYS.push([1.0, [l.cx * 0.5, 0, l.cz - 1.5], [l.cx * 0.5, 0, l.cz - 9]]);
  }
  function camAt(s) {
    let i = 0; while (i < KEYS.length - 2 && s > KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1], t = sm(clamp01((s - a[0]) / (b[0] - a[0])));
    return [a[1].map((v, k) => v + (b[1][k] - v) * t), a[2].map((v, k) => v + (b[2][k] - v) * t)];
  }

  /* ------------------------------------------------------------ the hand */
  const hand = { el: $('#hand'), w: 0, h: 0 };
  const BOX = [640, 380];
  function tapered(bx, by, ang, len, r0, r1, bend) {
    const a0 = ang * Math.PI / 180, a1 = (ang + bend) * Math.PI / 180, N = 16, L = [], R = [];
    let x = bx, y = by; const pts = [[x, y, a0]];
    for (let i = 1; i <= N; i++) { const t = i / N, a = t < 0.5 ? a0 : a0 + (a1 - a0) * ((t - 0.5) / 0.5); x += Math.cos(a) * len / N; y += Math.sin(a) * len / N; pts.push([x, y, a]); }
    pts.forEach(([px, py, a], i) => { const k = i / N, knuckle = 1 + 0.07 * Math.sin(k * Math.PI * 3), r = (r0 + (r1 - r0) * k) * knuckle; L.push([px - Math.sin(a) * r, py + Math.cos(a) * r]); R.push([px + Math.sin(a) * r, py - Math.cos(a) * r]); });
    const tip = pts[N], cap = [];
    for (let k = 1; k < 9; k++) { const th = tip[2] - Math.PI / 2 + Math.PI * k / 9; cap.push([tip[0] + Math.cos(th) * r1, tip[1] + Math.sin(th) * r1]); }
    const poly = [...L, ...cap.reverse(), ...R.reverse()];
    return { d: 'M' + poly.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z', tip: [tip[0], tip[1]], ang: tip[2], pts };
  }
  function buildHand() {
    const m = P[state.pal]; const fill = m.light.bg, shade = m.light.s2, accent = m.dark.accent;
    hand.w = Math.min(innerWidth * 0.55, 700); hand.h = hand.w * BOX[1] / BOX[0];
    const F = [tapered(268, 150, -15, 255, 19, 14, -5), tapered(272, 190, -4, 292, 20, 14.5, -3), tapered(270, 230, 8, 264, 19, 14, 3), tapered(258, 268, 20, 192, 17, 12, 6)];
    const thumb = tapered(160, 150, -62, 168, 24, 16, 24);
    const palm = 'M120 118 C150 90 262 108 292 138 L296 282 C262 306 168 314 118 284 C90 236 90 166 120 118 Z';
    const arm = 'M-520 138 L135 126 L132 292 L-520 312 Z';
    const cuff = 'M96 120 L142 124 L138 296 L92 292 C80 250 80 170 96 120 Z';
    const shapes = [arm, palm, thumb.d, ...F.map((f) => f.d)];
    const creases = F.map((f) => { const a = f.pts[5], b = f.pts[10]; const nx = -Math.sin(a[2]), ny = Math.cos(a[2]); return `<path d="M${a[0] - nx * 11} ${a[1] - ny * 11}L${a[0] + nx * 11} ${a[1] + ny * 11}M${b[0] - nx * 9} ${b[1] - ny * 9}L${b[0] + nx * 9} ${b[1] + ny * 9}" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".5" fill="none"/>`; }).join('');
    const palmLines = `<path d="M168 160 C196 190 214 226 206 266 M200 154 C226 178 250 200 268 214" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".4"/>`;
    const nails = [...F, thumb].map((f) => { const cx = f.tip[0] - Math.cos(f.ang) * 12, cy = f.tip[1] - Math.sin(f.ang) * 12; return `<ellipse cx="${cx}" cy="${cy}" rx="11" ry="8" transform="rotate(${f.ang * 180 / Math.PI} ${cx} ${cy})" fill="${accent}" opacity=".92"/>`; }).join('');
    let defs = '', inner = '';
    if (state.hand === 'line') {
      inner = shapes.map((d) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>`).join('') + shapes.map((d) => `<path d="${d}" fill="${fill}"/>`).join('')
        + `<path d="${cuff}" fill="${accent}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + creases + palmLines + nails;
    } else {
      inner = shapes.map((d) => `<path d="${d}" fill="${accent}"/>`).join('');
    }
    hand.tip = F[1].tip; hand.cy = 190;
    hand.el.innerHTML = `<svg viewBox="0 0 ${BOX[0]} ${BOX[1]}" width="${hand.w}" height="${hand.h}" focusable="false"><defs>${defs}</defs>${inner}</svg>`;
  }
  const placeHand = (front, y) => { const k = hand.w / BOX[0]; hand.el.style.transform = `translate(${Math.round(front - hand.tip[0] * k)}px, ${Math.round(y - hand.cy * k)}px)`; };

  /* ------------------------------------------------------------ the curtain */
  const cv = $('#curtain'), ctx = cv.getContext('2d');
  const probe = document.createElement('canvas'); probe.width = 48; probe.height = 27; const pctx = probe.getContext('2d', { willReadFrequently: true });
  const BH = 8, SLOPE = 0.5;
  let W = 0, Hh = 0, nb = 0, noise = [], cleared = [], raf = 0, mode = 'idle', t0 = 0, dur = 1700, travelled = 0, last = null, downAt = null, probeAt = 0;
  let front = -400;
  function setup() {
    W = innerWidth; Hh = innerHeight; cv.width = W; cv.height = Hh; nb = Math.ceil(Hh / BH);
    noise = Array.from({ length: nb }, Math.random); for (let p = 0; p < 4; p++) noise = noise.map((v, i) => (v + (noise[i - 1] ?? v) + (noise[i + 1] ?? v)) / 3);
    const mx = Math.max(...noise), mn = Math.min(...noise); noise = noise.map((v) => (v - mn) / (mx - mn || 1));
    cleared = new Array(nb).fill(0);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK; ctx.fillRect(0, 0, W, Hh);
    ctx.fillStyle = P[state.pal].dark.accent; ctx.globalAlpha = 0.16; for (let i = 0; i < 26; i++) ctx.fillRect(0, Math.random() * Hh, W, 1); ctx.globalAlpha = 1;
  }
  function sweepTo(f, hy, jag = 120) {
    const ac = P[state.pal].dark.accent;
    for (let b = 0; b < nb; b++) {
      const y = b * BH, edge = f - SLOPE * Math.abs(y + BH / 2 - hy) - noise[b] * jag;
      if (edge > cleared[b]) { const x0 = Math.max(0, cleared[b] - 1); ctx.clearRect(x0, y, Math.min(W, edge) - x0 + 1, BH); cleared[b] = edge; }
      if (edge > 0 && edge < W && Math.random() < 0.35) { ctx.fillStyle = ac; ctx.globalAlpha = 0.9; ctx.fillRect(edge, y + 2, 3 + Math.random() * 18, 2); ctx.globalAlpha = 1; }
    }
  }
  const coverage = () => { pctx.clearRect(0, 0, 48, 27); pctx.drawImage(cv, 0, 0, 48, 27); const d = pctx.getImageData(0, 0, 48, 27).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 40) c++; return c / (48 * 27); };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function frameAuto(now) {
    if (mode !== 'auto') return;
    const t = Math.min(1, (now - t0) / dur), hy = Hh * 0.52 + Math.sin(t * Math.PI * 2.2) * Hh * 0.07;
    const start = -0.3 * hand.w, end = W + SLOPE * Hh * 0.5 + 140, f = start + (end - start) * ease(t);
    sweepTo(f, hy); placeHand(f, hy); front = Math.max(front, f);
    if (t >= 1) { finish(false); return; }
    raf = requestAnimationFrame(frameAuto);
  }
  function play() {
    cancelAnimationFrame(raf); body.dataset.curtain = ''; front = -400;
    if (state.reduce || state.still) { finish(false); return; }
    setup(); buildHand(); dur = state.slow ? 3400 : 1700; mode = 'auto'; travelled = 0; last = null; downAt = null;
    placeHand(-0.3 * hand.w, Hh / 2); t0 = performance.now(); raf = requestAnimationFrame(frameAuto); say('Intro playing. Press Escape to skip.');
  }
  function finish(fade) {
    cancelAnimationFrame(raf); mode = 'idle';
    const from = front, t1 = performance.now(); (function tw(n) { const t = Math.min(1, (n - t1) / 650); front = from + (innerWidth + 900 - from) * t; if (t < 1) requestAnimationFrame(tw); })(t1);
    if (!fade) { body.dataset.curtain = 'done'; return; }
    body.dataset.curtain = 'fade'; setTimeout(() => { if (mode === 'idle') body.dataset.curtain = 'done'; }, 280);
  }
  cv.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  cv.addEventListener('pointerup', (e) => { if (downAt && performance.now() - downAt.t < 350 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 8) { finish(true); say('Intro skipped.'); } downAt = null; });
  cv.addEventListener('pointermove', (e) => {
    if (mode === 'idle') return;
    if (last) travelled += Math.hypot(e.clientX - last.x, e.clientY - last.y); last = { x: e.clientX, y: e.clientY };
    if (mode === 'auto' && travelled > 40 && (downAt === null || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8)) { mode = 'manual'; cancelAnimationFrame(raf); say('You are wiping the curtain.'); }
    if (mode !== 'manual') return;
    sweepTo(e.clientX, e.clientY, 30); front = Math.max(front, e.clientX);
    ctx.globalCompositeOperation = 'destination-out'; const r = Math.min(W, Hh) * 0.09 + 50;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(e.clientX + (Math.random() - 0.5) * r * 0.7, e.clientY + (Math.random() - 0.5) * r * 0.7, r * (0.55 + Math.random() * 0.5), 0, 6.283); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over'; placeHand(e.clientX, e.clientY);
    const n = performance.now(); if (n - probeAt > 150) { probeAt = n; if (coverage() > 0.85) finish(true); }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && mode !== 'idle') { finish(true); say('Intro skipped.'); } });


  /* ------------------------------------------------------------ the metal: a brushed, blurred, grainy sheet behind everything */
  const mcv = $('#metal'), mgl = mcv.getContext('webgl', { antialias: false });
  let mprog = null, mU = {};
  const MVS = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
  const MFS = `precision mediump float;
    uniform vec2 u_res; uniform float u_time; uniform vec2 u_mouse; uniform float u_scroll;
    uniform vec3 u_bg; uniform vec3 u_body; uniform vec3 u_hi; uniform vec3 u_sp;
    float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * n(p); p *= 2.03; a *= 0.5; } return v; }
    void main() {
      vec2 p = gl_FragCoord.xy / u_res;
      float t = u_time * 0.03;
      float broad = fbm(vec2(p.x * 1.5 + t, p.y * 0.9 - t * 0.6) + vec2(0.0, u_scroll * 1.4));        // big soft shapes, the blur
      float brush = fbm(vec2(p.x * 3.0 + t * 2.0, p.y * 140.0));                                        // fine streaks along x, the brushing
      float band = exp(-pow((p.x * 0.75 + p.y * 0.55 - (0.30 + u_scroll * 0.55 + u_mouse.x * 0.05)) / 0.20, 2.0));   // a slow specular sweep
      float band2 = exp(-pow((p.x * 0.75 + p.y * 0.55 - (0.78 + u_scroll * 0.35)) / 0.07, 2.0)) * 0.5;
      float body = smoothstep(0.25, 0.85, broad);
      vec3 col = mix(u_bg, u_body, body * 0.85);
      col = mix(col, u_hi, (band * 0.2 + band2 * 0.12) * (0.7 + brush * 0.5));
      col += u_sp * band * band * 0.10 * brush;                                                         // a trace of warm metal in the brightest part
      col *= 0.97 + 0.06 * brush;
      col += (h(gl_FragCoord.xy + fract(u_time) * 71.0) - 0.5) * 0.045;                                // fine grain, also stops banding
      col *= 1.0 - 0.38 * pow(length(p - 0.5) * 1.15, 2.0);                                             // edges fall away
      gl_FragColor = vec4(col, 1.0);
    }`;
  function initMetal() {
    if (!mgl) return;
    const sh = (t, src) => { const x = mgl.createShader(t); mgl.shaderSource(x, src); mgl.compileShader(x); if (!mgl.getShaderParameter(x, mgl.COMPILE_STATUS)) throw new Error(mgl.getShaderInfoLog(x)); return x; };
    mprog = mgl.createProgram(); mgl.attachShader(mprog, sh(mgl.VERTEX_SHADER, MVS)); mgl.attachShader(mprog, sh(mgl.FRAGMENT_SHADER, MFS)); mgl.linkProgram(mprog); mgl.useProgram(mprog);
    for (const k of ['u_res', 'u_time', 'u_mouse', 'u_scroll', 'u_bg', 'u_body', 'u_hi', 'u_sp']) mU[k] = mgl.getUniformLocation(mprog, k);
    const b = mgl.createBuffer(); mgl.bindBuffer(mgl.ARRAY_BUFFER, b); mgl.bufferData(mgl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), mgl.STATIC_DRAW);
    const a = mgl.getAttribLocation(mprog, 'a'); mgl.enableVertexAttribArray(a); mgl.vertexAttribPointer(a, 2, mgl.FLOAT, false, 0, 0);
  }
  function drawMetal(now, mood, s) {
    if (!mprog) return;
    const w = Math.max(2, Math.round(innerWidth * 0.5)), h = Math.max(2, Math.round(innerHeight * 0.5));
    if (mcv.width !== w || mcv.height !== h) { mcv.width = w; mcv.height = h; }
    const dark = state.theme === 'dark';
    mgl.viewport(0, 0, w, h); mgl.uniform2f(mU.u_res, w, h); mgl.uniform1f(mU.u_time, now / 1000);
    mgl.uniform2f(mU.u_mouse, mouse.lx, mouse.ly); mgl.uniform1f(mU.u_scroll, s);
    mgl.uniform3fv(mU.u_bg, mood.bg);
    mgl.uniform3fv(mU.u_body, mixc(mood.bg, mood.accent2, dark ? 0.30 : 0.14));
    mgl.uniform3fv(mU.u_hi, dark ? mixc(mood.text, mood.accent2, 0.35) : mixc(mood.text, mood.accent2, 0.5));
    mgl.uniform3fv(mU.u_sp, mood.accent);
    mgl.drawArrays(mgl.TRIANGLES, 0, 3);
  }

  /* ------------------------------------------------------------ main loop */
  const mouse = { x: 5, y: 5, tx: 5, ty: 5, sp: 0, lx: 0, ly: 0, moved: false };
  addEventListener('pointermove', (e) => { mouse.moved = true; mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = -((e.clientY / innerHeight) * 2 - 1); });
    const shock = { x: 0, y: 0, t0: 0 };
  addEventListener('pointerdown', (e) => { if (mode !== 'idle' || e.target.closest('button,a,aside')) return; shock.x = (e.clientX / innerWidth) * 2 - 1; shock.y = -((e.clientY / innerHeight) * 2 - 1); shock.t0 = performance.now(); });
  let sTarget = 0, sCur = 0, tPrev = performance.now(), dpr = 1, lastChap = -1, announceTimer = 0;
  const scrollMax = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  addEventListener('scroll', () => { sTarget = scrollY / scrollMax(); }, { passive: true });
  const giant = $('#giant'), intro = $('#intro'), label = $('#label'), rail = $('#rail');
  // the frame readout is for testing only: open the page with ?debug to see it
  const meter = location.search.includes('debug') ? Object.assign(document.createElement('p'), { className: 'meter' }) : null;
  if (meter) { meter.style.whiteSpace = 'pre'; document.body.appendChild(meter); }
  const sv = (el, k, v) => el.style.setProperty(k, v);
  function size() { dpr = Math.min(devicePixelRatio || 1, gov.lowres ? 1 : 2); const c = $('#gl'); c.width = Math.round(innerWidth * dpr); c.height = Math.round(innerHeight * dpr); }
  addEventListener('resize', () => { size(); if (mode !== 'idle') play(); });

  function moodAt(s) {
    // the hero palette first, then each chapter's palette as the camera passes
    const c0 = S0(0);
    if (s <= c0) return blendVec(HERO, PV[0], sm(clamp01((s - 0.12) / (c0 - 0.12))));
    const c = (s - c0) / 0.125;
    if (c >= 4) return PV[4];
    const i = Math.floor(c);
    return blendVec(PV[i], PV[i + 1], sm(clamp01((c - i - 0.35) / 0.65)));
  }

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - tPrev) / 1000); tPrev = now; govern(dt);
    const T = state.reduce ? 4000 : now;                                  // with motion off, time stands still
    if (state.reduce) sCur = sTarget; else sCur += (sTarget - sCur) * (1 - Math.pow(0.0008, dt));
    const nx = mouse.x, ny = mouse.y;
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.pow(0.001, dt)); mouse.y += (mouse.ty - mouse.y) * (1 - Math.pow(0.001, dt));
    mouse.sp += (Math.min(1, Math.hypot(mouse.x - nx, mouse.y - ny) * 14) - mouse.sp) * 0.2;
    const s = camS(sCur), mood = HERO ? moodAt(s) : null;
    const act = clamp01((sCur - ACT0) / (ACT1 - ACT0));                       // 0 at the hero, 1 when the word has turned
    if (mood) { for (const k of ['bg', 's2', 'text', 'muted', 'faint', 'accent', 'accent2']) sv(root, '--' + k, css(mood[k])); if (!state.still) drawMetal(T, mood, s); }
    sv(giant, '--gs', (1 + Math.max(0, s - 0.06) * 14).toFixed(3)); sv(giant, '--go', Math.max(0, 1 - Math.max(0, s - 0.1) * 7).toFixed(3));
    sv(intro, '--io', Math.max(0, 1 - s * 14).toFixed(3));
    sv(rail, '--ro', sm(clamp01((s - 0.26) / 0.08)).toFixed(3));
    body.toggleAttribute('data-walk', s > 0.18);
    let near = -1, nv = 0;
    CH.forEach((c, n) => { const v = clamp01(1 - Math.abs(s - (S0(n) + 0.012)) / 0.06); if (v > nv) { nv = v; near = n; } });
    sv(label, '--lo', nv.toFixed(3));
    if (s < 0.28) { lastChap = -1; clearTimeout(announceTimer); }     // back at the top: the next chapter is news again
    if (near !== lastChap && nv > 0.05) {
      lastChap = near; $('#labelN').textContent = String(near + 1).padStart(2, '0') + ' / 05'; $('#labelName').textContent = CH[near].name; $('#labelSub').textContent = CH[near].sub;
      document.querySelectorAll('#railList button').forEach((b) => b.setAttribute('aria-current', String(+b.dataset.go === near)));
      clearTimeout(announceTimer);   // wait for the scroll to settle, so passing chapters are not all read out
      announceTimer = setTimeout(() => say(`${CH[near].name}, project ${near + 1} of ${CH.length}. ${CH[near].sub}.`), 600);
    }
    if (!ready || state.still) return;
    const lt = mouse.moved && !state.reduce ? [Math.max(-1, Math.min(1, mouse.tx)), Math.max(-1, Math.min(1, mouse.ty))] : [0, 0];
    mouse.lx += (lt[0] - mouse.lx) * (1 - Math.pow(0.02, dt)); mouse.ly += (lt[1] - mouse.ly) * (1 - Math.pow(0.02, dt));
    const [eye, tgt] = camAt(s);
    const e = [eye[0] + mouse.lx * 0.16, eye[1] + mouse.ly * 0.09, eye[2]];
    const vp = M.mul(M.persp(0.82, innerWidth / innerHeight, 0.1, 90), M.look(e, tgt));
    const oth = sm(clamp01((s - 0.1) / 0.2));
    ensureFbo(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.enable(gl.BLEND);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const mv = new Float32Array(vp), unit = dpr * (innerHeight / 900), q = gov.q;

    // screens first, far to near. Each project's screen arrives its own way (the mode is the project number).
    gl.useProgram(sp); gl.uniformMatrix4fv(V.u_mvp, false, mv); gl.uniform1f(V.u_oth, oth);
    const aA = gl.getAttribLocation(sp, 'a_pos'), aU = gl.getAttribLocation(sp, 'a_uv'), aCt = gl.getAttribLocation(sp, 'a_ctr'), aT = gl.getAttribLocation(sp, 'a_tile');
    for (let n = 4; n >= 0; n--) {
      const sc = screens[n]; if (!sc) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, sc.vb);
      gl.enableVertexAttribArray(aA); gl.vertexAttribPointer(aA, 3, gl.FLOAT, false, 44, 0); gl.enableVertexAttribArray(aU); gl.vertexAttribPointer(aU, 2, gl.FLOAT, false, 44, 12);
      gl.enableVertexAttribArray(aCt); gl.vertexAttribPointer(aCt, 3, gl.FLOAT, false, 44, 20); gl.enableVertexAttribArray(aT); gl.vertexAttribPointer(aT, 3, gl.FLOAT, false, 44, 32);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sc.tex); gl.uniform1i(V.u_tex, 0);
      gl.uniform1f(V.u_reveal, state.reduce ? (s > S0(n) - 0.08 ? 1 : 0) : sm(clamp01((s - (S0(n) - 0.12)) / 0.09)));
      gl.uniform1f(V.u_mode, n); gl.uniform3fv(V.u_right, sc.right); gl.uniform3f(V.u_up, 0, 1, 0); gl.uniform3fv(V.u_nrm, sc.nrm); gl.uniform3fv(V.u_mid, sc.mid);
      gl.uniform3fv(V.u_tint, PV[n].accent);
      gl.drawArrays(gl.TRIANGLES, 0, sc.count);
    }
    // points
    gl.useProgram(pp);
    gl.uniformMatrix4fv(U.u_mvp, false, mv); gl.uniform2f(U.u_res, innerWidth, innerHeight); gl.uniform2f(U.u_mouse, mouse.x, mouse.y);
    gl.uniform1f(U.u_mspeed, mouse.sp); gl.uniform1f(U.u_time, T / 1000); gl.uniform1f(U.u_front, front); gl.uniform1f(U.u_oth, oth);
    const c0 = mixc(mood.bg, mood.accent2, 0.42), c1 = mixc(mood.accent2, mood.text, 0.45);
    gl.uniform3fv(U.u_c0, c0); gl.uniform3fv(U.u_c1, c1); gl.uniform3fv(U.u_ac, mood.accent); gl.uniform3fv(U.u_ac2, mood.accent2);
    gl.uniform1f(U.u_pxu, gl.drawingBufferHeight * 0.5 / Math.tan(0.41)); gl.uniform1f(U.u_cell, CELL_WORLD * 1.12);
    gl.uniform1f(U.u_near, sm(clamp01((3.7 - eye[2]) / 1.9)));
    const sh = shock.t0 && !state.reduce ? (now - shock.t0) / 1000 : -1;
    gl.uniform3f(U.u_shock, shock.x, shock.y, sh >= 0 && sh < 2.6 ? sh : -1);
    gl.uniform4fv(U.u_shard, SHARDS);
    gl.uniform2f(U.u_lean, mouse.lx + (state.reduce ? 0 : Math.sin(now / 2600) * 0.1), mouse.ly + (state.reduce ? 0 : Math.cos(now / 3300) * 0.07));     // it breathes a little even when the cursor is still

    const aP = gl.getAttribLocation(pp, 'a_pos'), aC = gl.getAttribLocation(pp, 'a_col'), aR = gl.getAttribLocation(pp, 'a_rnd'), aG = gl.getAttribLocation(pp, 'a_rgb');
    gl.uniform1f(U.u_cellw, WORD_CELL * 1.0); gl.uniform1f(U.u_wordfade, 1 - sm(clamp01((s - 0.14) / 0.14)));
    // the act: the disc leaves, the letters gain depth and turn, in steps like drawn animation
    const stepped = (v) => (state.reduce ? v : Math.floor(v * 36) / 36);
    const ex = stepped(sm(clamp01((act - 0.16) / 0.5))), turn = stepped(sm(clamp01((act - 0.26) / 0.62)));
    gl.uniform1f(U.u_ex, ex); gl.uniform1f(U.u_turn, turn * 0.6 + (state.reduce ? 0 : mouse.lx * 0.16 * ex));
    gl.uniform1f(U.u_boil, Math.floor(T / 100) % 64); gl.uniform1f(U.u_boilamt, state.reduce ? 0 : ex * (act < 0.99 ? 1 : 0.5));
    const discDim = 1 - sm(clamp01(act / 0.34));
    const drawSet = (st, pass) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, st.buf);
      gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 40, 0);
      gl.enableVertexAttribArray(aC); gl.vertexAttribPointer(aC, 3, gl.FLOAT, false, 40, 12);
      gl.enableVertexAttribArray(aR); gl.vertexAttribPointer(aR, 1, gl.FLOAT, false, 40, 24);
      gl.enableVertexAttribArray(aG); gl.vertexAttribPointer(aG, 3, gl.FLOAT, false, 40, 28);
      gl.uniform1f(U.u_kind, st.kind); gl.uniform1f(U.u_pass, pass);
      const flat = st.kind === 1 ? mood.accent2 : st.kind === 5 ? mood.text : mood.muted;
      gl.uniform3fv(U.u_flat, flat);
      gl.uniform1f(U.u_ps, (st.kind === 0 ? 4.6 : st.kind === 1 ? 7 : 7) * unit);
      gl.uniform1f(U.u_zoff, 0); gl.uniform1f(U.u_dim, st.kind === 0 || st.kind === 4 ? discDim : 1);
      // only the loose grain (0) and dust (3) thin out: they are in random order. The word, disc and floor always draw whole.
      gl.drawArrays(gl.POINTS, 0, st.kind === 0 || st.kind === 3 ? Math.floor(st.n * q) : st.n);
    };
    const byKind = (k) => sets.filter((st) => st.kind === k);
    for (const st of byKind(1).concat(byKind(3))) drawSet(st, 1);     // floor and dust
    for (const st of byKind(5)) drawSet(st, 1);                       // the word first
    for (const st of byKind(4).concat(byKind(0))) drawSet(st, 0.5);   // then the whole disc in front of it (pass 0.5 draws every shard)
    // the tear pass: the scene is drawn again to the canvas with rows pushed sideways around the pointer
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pprog); gl.bindBuffer(gl.ARRAY_BUFFER, postBuf);
    const pa = gl.getAttribLocation(pprog, 'a'); gl.enableVertexAttribArray(pa); gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fboTex); gl.uniform1i(PU.u_scene, 0);
    gl.uniform2f(PU.u_res, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(PU.u_cur, (mouse.x + 1) / 2, (mouse.y + 1) / 2);
    gl.uniform1f(PU.u_amp, mouse.moved && !state.reduce ? Math.min(1, 0.2 + mouse.sp * 0.5) : 0);
    gl.uniform1f(PU.u_time, T / 1000); gl.uniform3fv(PU.u_hi, mood.text);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    if (meter) meter.textContent = `${gov.fps} fps  ·  detail ${Math.round(gov.q * 100)}%\ncamera z ${e[2].toFixed(1)}`;
  }

  /* ------------------------------------------------------------ the motion switch: our own part, with a word for each state */
  const motionSw = $('#motion');
  function setMotion(on, announce = true) {
    state.reduce = !on;
    motionSw.setAttribute('aria-checked', String(on)); motionSw.querySelector('b').textContent = on ? 'On' : 'Off';
    try { sessionStorage.setItem('p4inz-motion', on ? 'on' : 'off'); } catch (e) { /* storage can be blocked, the switch still works */ }
    if (!on) finish(false);
    if (announce) say(on ? 'Motion is on.' : 'Motion is off. Nothing moves except what you scroll.');
  }
  motionSw.addEventListener('click', () => setMotion(motionSw.getAttribute('aria-checked') !== 'true'));
  { let saved = null; try { saved = sessionStorage.getItem('p4inz-motion'); } catch (e) { saved = null; }
    setMotion(saved ? saved === 'on' : !state.reduce, false); }

  // the prototype controls wrap onto more rows on narrower windows, so the header follows their height and is never hidden under them
  const protoBar = $('.proto');
  new ResizeObserver(() => root.style.setProperty('--proto-h', `${protoBar.offsetHeight}px`)).observe(protoBar);

  /* ------------------------------------------------------------ start */
  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('load ' + src)); i.src = src; });
  async function start() {
    size(); applyPalette();
    if (!hasGL) { say('WebGL is not available, so this prototype shows the still page only.'); finish(false); return; }
    try { initMetal(); } catch (err) { console.error(err); }
    try { initGL(); } catch (err) { console.error(err); hasGL = false; finish(false); return; }
    requestAnimationFrame(loop);
    try {
      const disc = await load('disc.png'); buildWorld(); await buildWord(); buildHero(disc);
      const imgs = await Promise.all(CH.map((c) => load(c.img.startsWith('../') ? c.img : BASE + c.img)));
      imgs.forEach((im, n) => buildScreen(n, im));
      buildKeys(); ready = true;
      if (state.reduce) { body.dataset.curtain = 'done'; front = 5000; } else play();
    } catch (err) { console.error(err); say('A file failed to load: ' + err.message); finish(false); }
  }
  start();
})();
