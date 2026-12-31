/* The main page on a wide screen: a portrait of the broken disc made of cells, a cover that cracks and flies apart, and a
   scroll walkthrough past five curved screens. Each chapter has its own palette. Raw WebGL, no libraries.
   Phones, upright tablets and machines without WebGL keep the plain page underneath. */
import { GLYPHS, UNITS } from './word-glyphs.js';
import { createP2 } from './p2.js';
import { skipper, stride } from './calm.js';

(() => {
  'use strict';
  const P = [
    {
      id: 'violetsaffron',
      light: {
        bg: '#F9F2D8',
        s1: '#EDE7CD',
        s2: '#DFD9BF',
        text: '#180D32',
        accent: '#552F9F',
        accent2: '#7444C6',
        muted: '#443E62',
        faint: '#5E577B',
      },
      dark: {
        bg: '#1A0C3A',
        s1: '#241250',
        s2: '#301B63',
        text: '#F2EBD5',
        accent: '#FBCB2F',
        accent2: '#C19FE9',
        muted: '#CDC2A1',
        faint: '#AC9F74',
      },
    },
    {
      id: 'plummustard',
      light: {
        bg: '#F6EED8',
        s1: '#EBE3CD',
        s2: '#DDD5BF',
        text: '#2D1028',
        accent: '#6F2563',
        accent2: '#8A35A8',
        muted: '#54374E',
        faint: '#6E5167',
      },
      dark: {
        bg: '#1D0919',
        s1: '#261122',
        s2: '#311B2C',
        text: '#F1E7D2',
        accent: '#E7BA5A',
        accent2: '#CF7883',
        muted: '#B6AC95',
        faint: '#968B73',
      },
    },
    {
      id: 'aubergineciron',
      light: {
        bg: '#F4F1DA',
        s1: '#E9E5CF',
        s2: '#DBD8C2',
        text: '#230E2A',
        accent: '#6F287E',
        accent2: '#8838AE',
        muted: '#4F3A56',
        faint: '#69546F',
      },
      dark: {
        bg: '#18071D',
        s1: '#200F26',
        s2: '#2B1930',
        text: '#ECE9D2',
        accent: '#CEDD46',
        accent2: '#C483C7',
        muted: '#AEAB91',
        faint: '#8F8A70',
      },
    },
    {
      id: 'lilacbutter',
      light: {
        bg: '#FCF7D4',
        s1: '#F0EBC9',
        s2: '#E2DDBB',
        text: '#25163B',
        accent: '#663E9E',
        accent2: '#7040C4',
        muted: '#4C3E64',
        faint: '#65587E',
      },
      dark: {
        bg: '#302442',
        s1: '#392D4C',
        s2: '#443857',
        text: '#F4F0D1',
        accent: '#F7E785',
        accent2: '#CBAFED',
        muted: '#D6D2B2',
        faint: '#B2AC8C',
      },
    },
    {
      id: 'indigohoney',
      light: {
        bg: '#F8F0DA',
        s1: '#ECE4CF',
        s2: '#DED6C1',
        text: '#0C1135',
        accent: '#313DA8',
        accent2: '#5F45C0',
        muted: '#364062',
        faint: '#50597B',
      },
      dark: {
        bg: '#010323',
        s1: '#04092C',
        s2: '#0A1437',
        text: '#F3EBD5',
        accent: '#F7AC4D',
        accent2: '#8391E2',
        muted: '#ACA185',
        faint: '#8D8263',
      },
    },
  ];
  const NARROW = matchMedia('(max-width: 700px)');
  const root = document.documentElement,
    body = document.body;
  const $ = (s) => document.querySelector(s);
  // the opening is a film that starts at the top: a reload never lands halfway down it with the footer over the hero
  if (root.dataset.home === '3d') {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    scrollTo(0, 0);
  }
  const say = (t) => {
    const l = $('#live');
    l.textContent = '';
    setTimeout(() => {
      l.textContent = t;
    }, 30);
  };
  const state = {
    pal: 0,
    get theme() {
      return root.dataset.theme === 'dark' ? 'dark' : 'light';
    },
    get reduce() {
      return root.dataset.motion === 'off';
    },
  };
  const INK = '#0b0a0a';
  // The five chapters. Each takes one of the five yellow and purple palettes as a stand-in mood. The real per project
  // palettes are chosen later. Captures are the real ones from the site, the Painz one is the prototype capture.
  const CH = [
    // the owner's five, 14 December 2026
    {
      name: 'Kanvaz',
      sub: 'Real capture, dark theme',
      pal: 'violetsaffron',
      img: '/assets/kanvaz/kanvaz-showcase-dark.webp',
    },
    {
      name: 'BeamDrop',
      sub: 'Real capture, its website',
      pal: 'plummustard',
      img: '/assets/beamdrop/beamdrop-site.webp',
    },
    { name: 'MINK', sub: 'Real capture, its website', pal: 'aubergineciron', img: '/assets/mink/mink-site.webp' },
    {
      name: 'Project Ascent',
      sub: 'Real capture, title screen',
      pal: 'lilacbutter',
      img: '/assets/ascent/ascent-01-title.webp',
    },
    {
      name: 'Painz Browser',
      sub: 'Prototype capture, not a built browser',
      pal: 'indigohoney',
      img: '/assets/painz-browser/painz-hero.webp',
    },
  ];
  const GAP = 0.14; // camera distance between two chapters
  const S0 = (n) => 0.36 + n * GAP; // scroll position where chapter n is centred
  /* The page scroll has one extra act: between ACT0 and ACT1 the camera waits while the disc leaves and the word
     turns into a solid object. camS maps page scroll to the camera's path; pageS maps back. */
  /* The page is PAGE screens of scroll, in percent. P1 is the first 600: the hero and the word, at the pace it always had.
     P2 is the rest: a lead in where the first world grows out over the word (LEAD), then STOP for every project and
     one more for the closing board, then a last rest. Inside a stop the card holds still for almost half of it. */
  const LEAD = 160,
    STOP = 280,
    LAST = 160,
    PAGE = 600 + LEAD + STOP * 5 + LAST,
    ACT0 = 55 / PAGE,
    ACT1 = 600 / PAGE,
    CAP = (0.0806 * 2600) / PAGE; // the word reveal keeps its original speed, whatever the page length
  const camS = (p) => (p < ACT0 ? (p / ACT0) * 0.1 : 0.1);
  // the page position (0 to 1) to the P2 position: -0.7 over the word, 0 to 5 for the stops
  const p2At = (p) => {
    const v = p * PAGE - 600;
    if (v <= 0) return -0.7;
    if (v < LEAD) return -0.7 + 0.7 * (v / LEAD);
    const w = Math.min(5, (v - LEAD) / STOP),
      i = Math.min(4, Math.floor(w)),
      f = w - i;
    return w >= 5 ? 5 : i + (f < 0.22 ? 0 : f > 0.78 ? 1 : sm((f - 0.22) / 0.56));
  };
  const stopP = (i) => (600 + LEAD + STOP * i) / PAGE;

  /* ------------------------------------------------------------ colour helpers */
  const hexTo = (h) => [
    parseInt(h.slice(1, 3), 16) / 255,
    parseInt(h.slice(3, 5), 16) / 255,
    parseInt(h.slice(5, 7), 16) / 255,
  ];
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
  const KEYS_C = ['bg', 's1', 's2', 'text', 'muted', 'faint', 'accent', 'accent2'];
  const palVec = (p) => {
    const m = p[state.theme],
      o = {};
    for (const k of KEYS_C) o[k] = hexTo(m[k]);
    return o;
  };
  const blendVec = (a, b, t) => {
    const o = {};
    for (const k of KEYS_C) o[k] = mixc(a[k], b[k], t);
    return o;
  };
  const sm = (t) => t * t * (3 - 2 * t);
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  let PV = [],
    HERO = null;
  function palettes() {
    HERO = palVec(P[state.pal]);
    PV = CH.map((c) => palVec(P.find((p) => p.id === c.pal)));
    PV.push(palVec(P[0])); // the closing board's ground follows the theme: paper by day, the dark violet by night
  }
  const hexPal = (i) => (i >= CH.length ? P[0][state.theme] : P.find((p) => p.id === CH[i].pal)[state.theme]);

  /* ------------------------------------------------------------ the project list */
  const links = [...document.querySelectorAll('#railList a')];
  function applyPalette() {
    palettes();
    if (p2) p2.refresh(p2Images());
  }
  links.forEach((a, i) =>
    a.addEventListener('click', (e) => {
      // in the walkthrough the first press flies to the project, the second opens it
      if (!ready || e.ctrlKey || e.metaKey || e.shiftKey || a.getAttribute('aria-current') === 'true') return;
      e.preventDefault();
      settleTo(stopP(i) * scrollMax());
    }),
  );

  /* ------------------------------------------------------------ matrices */
  const M = {
    persp(fov, asp, n, f) {
      const t = 1 / Math.tan(fov / 2);
      return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
    },
    look(e, c, u = [0, 1, 0]) {
      let zx = e[0] - c[0],
        zy = e[1] - c[1],
        zz = e[2] - c[2];
      let l = Math.hypot(zx, zy, zz) || 1;
      zx /= l;
      zy /= l;
      zz /= l;
      let xx = u[1] * zz - u[2] * zy,
        xy = u[2] * zx - u[0] * zz,
        xz = u[0] * zy - u[1] * zx;
      l = Math.hypot(xx, xy, xz) || 1;
      xx /= l;
      xy /= l;
      xz /= l;
      const yx = zy * xz - zz * xy,
        yy = zz * xx - zx * xz,
        yz = zx * xy - zy * xx;
      return [
        xx,
        yx,
        zx,
        0,
        xy,
        yy,
        zy,
        0,
        xz,
        yz,
        zz,
        0,
        -(xx * e[0] + xy * e[1] + xz * e[2]),
        -(yx * e[0] + yy * e[1] + yz * e[2]),
        -(zx * e[0] + zy * e[1] + zz * e[2]),
        1,
      ];
    },
    mul(a, b) {
      const o = new Array(16);
      for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++)
          o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    },
  };

  /* ------------------------------------------------------------ WebGL: points and curved screens */
  const gl =
    root.dataset.home === '3d'
      ? $('#gl').getContext('webgl', {
          alpha: true,
          antialias: true,
          premultipliedAlpha: true,
          powerPreference: 'high-performance',
        })
      : null;
  let hasGL = !!gl,
    ready = false,
    p2 = null,
    pp,
    sp,
    U = {},
    V = {};
  const VS = `
    attribute vec3 a_pos; attribute vec3 a_col; attribute float a_rnd; attribute vec3 a_rgb;
    uniform mat4 u_mvp; uniform vec2 u_res; uniform vec2 u_mouse; uniform float u_mspeed; uniform float u_time;
    uniform float u_ps; uniform float u_oth; uniform float u_kind; uniform float u_front; uniform float u_pxu; uniform float u_cell; uniform float u_near;
    uniform vec3 u_c0; uniform vec3 u_c1; uniform vec3 u_ac; uniform vec3 u_ac2; uniform vec3 u_flat; uniform vec3 u_shock; uniform vec4 u_shard[8]; uniform vec2 u_lean; uniform float u_zoff; uniform float u_dim; uniform float u_pass;
    varying vec4 v_col; varying float v_shape;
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
          if (u_shock.z >= 0.0) p.xy += outward * 0.1 * exp(-u_shock.z * 0.8) * (1.0 - exp(-u_shock.z * 3.5));
        }
        p.z += u_zoff;
        p.xy *= 1.0 + max(0.0, u_zoff) * 0.22;                   // the shards open up as the disc comes at the eye
        if (sid == 0 && u_pass < 0.5) alpha = 0.0;
      } else if (u_kind < 1.5) { alpha = 0.5; }
      else if (u_kind < 2.5) { alpha = 0.95; }
      else { alpha = 0.55 * (0.5 + 0.5 * sin(u_time * 0.6 + a_rnd * 40.0)); p.y += sin(u_time * 0.2 + a_rnd * 20.0) * 0.06; }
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
          // a steady swell: the ring is a little wide, runs out in about three seconds and fades in and out
          vec2 ds = (ndc - u_shock.xy) * asp; float dd = length(ds), age = u_shock.z;
          float ring = 1.7 * (1.0 - exp(-age * 0.5));
          float env = smoothstep(0.0, 0.2, age) * (1.0 - smoothstep(1.6, 3.6, age));
          float wv = exp(-pow((dd - ring) / 0.115, 2.0)) * env;
          float wake = exp(-pow((dd - ring + 0.3) / 0.34, 2.0)) * env;           // behind the ring the cells drift, as in empty space
          ndc += ds / max(dd, 0.0001) / asp * wv * 0.05;
          // neighbouring cells move together, so the portrait swirls like water instead of breaking into dust
          ndc += vec2(sin(ndc.y * 7.0 + age * 0.9), cos(ndc.x * 7.0 + age * 0.7)) / asp * wake * 0.014;
          ndc += vec2(sin(a_rnd * 40.0), cos(a_rnd * 23.0)) / asp * wake * 0.0025;
          float tw = smoothstep(0.3, 1.0, 0.5 + 0.5 * sin(u_time * 1.1 + a_rnd * 60.0)) * step(0.8, fract(a_rnd * 13.7));
          float spark = tw * clamp(wv + wake * 0.7, 0.0, 1.0);                    // each sparkle breathes up and down
          col = mix(col, u_ac2, clamp(wv * 0.7 + wake * 0.5, 0.0, 1.0));
          col = mix(col, vec3(0.93, 0.86, 1.0), clamp(spark * 0.7, 0.0, 1.0));
          sz *= 1.0 + spark * 0.35; alpha = min(1.0, alpha + wv * 0.5);
        }
      }
      clip.xy = ndc * clip.w; gl_Position = clip;
      if (port) alpha *= smoothstep(0.25, 1.7, clip.w);       // what reaches the eye is gone
      gl_PointSize = u_kind > 3.5 ? clamp(u_cell * u_pxu / max(clip.w, 0.2) * sz, 1.0, 150.0) : clamp(u_ps / max(clip.w, 0.2), 1.0, 8.0);
      if (!port) alpha *= u_oth * exp(-clip.w * 0.04);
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
    uniform mat4 u_mvp; uniform float u_reveal; uniform float u_leave; uniform float u_mode; uniform vec3 u_right; uniform vec3 u_up; uniform vec3 u_nrm; uniform vec3 u_mid;
    varying vec2 v_uv; varying float v_w; varying float v_e;
    vec3 rot(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
    void main() {
      float h = a_tile.z, h2 = fract(h * 13.7), h3 = fract(h * 29.3);
      float e = smoothstep(0.0, 1.0, clamp(u_reveal * 1.7 - h * 0.7, 0.0, 1.0));
      float k = 1.0 - e, ang = 0.0, size = 1.0; vec3 off = vec3(0.0), axis = u_nrm, mid = a_ctr - u_mid;
      if (u_mode < 0.5) {            // Kanvaz: cut-outs settling in from far in front and far behind
        off = u_nrm * ((h - 0.45) * 7.0 * k) + u_right * ((h2 - 0.5) * 3.6 * k) + u_up * ((h3 - 0.5) * 2.6 * k); ang = (h - 0.5) * 2.0 * k;
      } else if (u_mode < 1.5) {     // BeamDrop: everything sent out from one point
        off = -mid * k + u_nrm * (sin(h * 6.28) * 1.6 * k); size = 0.15 + 0.85 * e; ang = k * 4.0 * (h2 - 0.5);
      } else if (u_mode < 2.5) {     // MINK: spiralling up a tunnel from deep behind
        float r = k * 2.6, th = h * 6.28 + k * 5.0;
        off = u_right * (cos(th) * r) + u_up * (sin(th) * r) - u_nrm * (7.0 * k * (0.4 + h)); ang = k * 3.0;
      } else if (u_mode < 3.5) {     // Project Ascent: blocks climbing up in steps
        off = u_up * (-0.6 * k * floor(h * 5.0 + 1.0));
      } else {                       // Painz: a cloud of specks drawing together
        float th = h * 6.28, z = h2 * 2.0 - 1.0, r = sqrt(1.0 - z * z) * 3.0;
        off = (u_right * (cos(th) * r) + u_up * (sin(th) * r) + u_nrm * (z * 2.2)) * k; size = 0.12 + 0.88 * e * e;
      }
      vec3 pos = a_ctr + rot((a_pos - a_ctr) * size, axis, ang) + off;
      float lk = clamp((u_leave - h * 0.4) / 0.6, 0.0, 1.0), le = lk * lk;
      if (lk > 0.0) {                // the screen breaks and the shards go past the eye
        vec3 turn = normalize(u_right * (h2 - 0.5) + u_up * (h3 - 0.5) + u_nrm * 0.25);
        vec3 mine = a_ctr + off;
        pos = mine + rot(pos - mine, turn, le * 6.0) + (normalize(mid + vec3(0.001)) * (1.1 + h2) + u_nrm * (1.0 + h3 * 2.4)) * le * 1.5;
      }
      gl_Position = u_mvp * vec4(pos, 1.0); v_uv = a_uv; v_w = gl_Position.w; v_e = e * (1.0 - le * le);
    }`;
  // flat pieces around each screen: the project's name in huge rows, and small cut-outs floating in depth
  const VS3 = `attribute vec3 a_pos; attribute vec2 a_uv; uniform mat4 u_mvp; uniform vec2 u_shift; varying vec2 v_uv;
    void main() { v_uv = a_uv + u_shift; gl_Position = u_mvp * vec4(a_pos, 1.0); }`;
  const FS3 = `precision mediump float; uniform sampler2D u_tex; uniform vec3 u_tint; uniform float u_flat; uniform float u_alpha; varying vec2 v_uv;
    void main() {
      vec4 c = texture2D(u_tex, v_uv);
      gl_FragColor = vec4(mix(c.rgb, u_tint, u_flat), mix(1.0, c.a, u_flat) * u_alpha);
    }`;
  /* Each project's screen is alive in its own way, and only while it is the one on show. The capture itself is never changed or
     redrawn: Kanvaz links its cards, BeamDrop sends a file across, MINK runs its code, Ascent rebuilds its level, Painz cracks. */
  const FS2 = `precision mediump float; uniform sampler2D u_tex; uniform vec3 u_tint; uniform float u_oth; uniform float u_fx; uniform float u_live; uniform float u_clock; uniform float u_soft; varying vec2 v_uv; varying float v_w; varying float v_e;
    float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float link(vec2 p, vec2 a, vec2 b, float seed, out float t) {
      vec2 pa = p - a, ba = b - a;
      t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      float d = length(pa - ba * t);
      float head = fract(u_clock * 0.28 + seed);
      return exp(-pow(d / 0.0022, 2.0)) * (0.3 + 1.1 * exp(-pow((t - head) * 6.0, 2.0)));
    }
    void main() {
      vec2 uv = v_uv;
      float live = u_live * smoothstep(0.7, 1.0, v_e);
      float built = 1.0, front = 0.0;
      if (u_fx > 2.5 && u_fx < 3.5) {                                  // Project Ascent: the level is torn down and built up again, from the floor
        float cyc = mod(u_clock, 9.0);
        float prog = cyc < 6.0 ? 1.0 : (cyc < 6.8 ? 1.0 - (cyc - 6.0) / 0.8 : (cyc - 6.8) / 2.2);
        prog = mix(1.0, prog, live);
        vec2 cell = floor(uv * vec2(64.0, 36.0));
        float order = (1.0 - uv.y) * 0.6 + hs(cell) * 0.4;
        built = step(order, prog * 1.02);
        front = exp(-pow((order - prog) / 0.025, 2.0)) * (1.0 - step(0.999, prog));
      }
      vec3 c = texture2D(u_tex, uv).rgb;
      if (u_soft > 0.02) {                                             // rack focus: only the project on show is sharp
        vec2 reach = vec2(0.0065, 0.0105) * u_soft;
        for (int i = 0; i < 12; i++) {
          float a = float(i) * 0.5236, ring = mod(float(i), 2.0) < 0.5 ? 1.0 : 0.55;
          c += texture2D(u_tex, uv + reach * ring * vec2(cos(a), sin(a))).rgb;
        }
        c /= 13.0;
        c *= 1.0 - 0.14 * u_soft;                                      // and the others sit back a little
      }
      c = pow(c, vec3(0.92)) * 1.04;                                   // a touch of lift, so a dark capture does not sink into the room
      vec3 glow = mix(u_tint, vec3(1.0), 0.55);
      if (u_fx < 0.5) {                                                // Kanvaz: cards linked, with a pulse running along every link
        vec2 p = vec2(uv.x * 1.7, uv.y);
        float t, k = 0.0;
        k += link(p, vec2(0.30 * 1.7, 0.34), vec2(0.33 * 1.7, 0.45), 0.0, t);
        k += link(p, vec2(0.33 * 1.7, 0.56), vec2(0.29 * 1.7, 0.62), 0.2, t);
        k += link(p, vec2(0.455 * 1.7, 0.45), vec2(0.425 * 1.7, 0.62), 0.45, t);
        k += link(p, vec2(0.60 * 1.7, 0.50), vec2(0.55 * 1.7, 0.62), 0.7, t);
        k += link(p, vec2(0.55 * 1.7, 0.74), vec2(0.55 * 1.7, 0.79), 0.9, t);
        c += glow * k * live * 0.9;
      } else if (u_fx < 1.5) {                                         // BeamDrop: a file crosses from one side to the other
        float x = fract(u_clock * 0.3), dx = uv.x - x;
        float body = (dx < 0.0 ? exp(dx * 10.0) : exp(-dx * 70.0)) * exp(-pow((uv.y - 0.5) / 0.007, 2.0));
        float spot = exp(-(dx * dx) / 0.0006 - pow((uv.y - 0.5) / 0.03, 2.0));
        float land = exp(-pow((uv.x - 0.965) / 0.03, 2.0)) * exp(-pow((uv.y - 0.5) / 0.1, 2.0)) * smoothstep(0.9, 1.0, x) * 0.7;
        c += glow * (body * 0.8 + spot * 1.1 + land) * live;
      } else if (u_fx < 2.5) {                                         // MINK: a line of light reads down the code, then the answer lights up
        float ph = fract(u_clock * 0.18);
        float y0 = 0.2 + 0.46 * ph;
        float inCode = step(0.5, uv.x) * step(uv.x, 0.85);
        float scan = exp(-pow((uv.y - y0) / 0.02, 2.0)) * inCode;
        float answer = smoothstep(0.82, 0.96, ph) * (1.0 - smoothstep(0.96, 1.0, ph)) * exp(-pow((uv.y - 0.645) / 0.02, 2.0)) * step(0.5, uv.x) * step(uv.x, 0.6);
        c += glow * (scan * 0.22 + answer * 0.9) * live;
      } else if (u_fx < 3.5) {                                         // Project Ascent, continued: unbuilt blocks fall dark, the edge of the build glows
        c = mix(vec3(0.02, 0.025, 0.07), c, built);
        c += glow * front * 0.9 * live;
      } else {                                                         // Painz Browser: a crack runs across the page and burns at its tip
        float pr = fract(u_clock / 6.5) * 1.35;
        float cy = 0.5 + 0.17 * sin(uv.x * 5.0 + 0.6) + 0.05 * sin(uv.x * 19.0) + 0.02 * sin(uv.x * 47.0);
        float d = abs(uv.y - cy);
        float body = exp(-pow(d / 0.0018, 2.0)) * step(uv.x, pr) * (1.0 - smoothstep(1.0, 1.35, pr));
        float tip = exp(-(pow(uv.x - pr, 2.0) / 0.0009 + d * d / 0.0006)) * (1.0 - smoothstep(1.0, 1.2, pr));
        c += (glow * body * 0.8 + vec3(1.0, 0.78, 0.25) * tip * 1.2) * live;
      }
      c = mix(c, u_tint, (1.0 - smoothstep(0.0, 0.5, v_e)) * 0.55);    // the project's colour only while the screen arrives
      float d2 = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
      c = mix(c, vec3(1.0), (1.0 - smoothstep(0.0, 0.005, d2)) * 0.22); // a crisp hairline border
      float edge = smoothstep(0.0, 0.01, d2);
      gl_FragColor = vec4(c, u_oth * exp(-v_w * 0.012) * (0.55 + 0.45 * edge) * smoothstep(0.0, 0.25, v_e));
    }`;
  const mk = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const link = (vs, fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  };
  const uni = (p, names) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));

  const sets = []; // point sets
  const screens = []; // curved screens
  let fp = null,
    F = {};
  const MON = [];
  function pointSet(pos, lum, rnd, kind, chap, ids, rgb) {
    const n = rnd.length,
      data = new Float32Array(n * 10);
    for (let i = 0; i < n; i++) {
      data[i * 10] = pos[i * 3];
      data[i * 10 + 1] = pos[i * 3 + 1];
      data[i * 10 + 2] = pos[i * 3 + 2];
      data[i * 10 + 3] = lum ? lum[i] : 0;
      data[i * 10 + 4] = lum ? lum[i] : 0;
      data[i * 10 + 5] = ids ? ids[i] : 0;
      data[i * 10 + 6] = rnd[i];
      if (rgb) {
        data[i * 10 + 7] = rgb[i * 3];
        data[i * 10 + 8] = rgb[i * 3 + 1];
        data[i * 10 + 9] = rgb[i * 3 + 2];
      }
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const s = { buf, n, kind, chap: chap ?? -1 };
    sets.push(s);
    return s;
  }

  // Cut the disc into shards along its cracks. Dark pixels are cracks, they are widened by two pixels so thin ones close,
  // then each connected solid area becomes a shard. Pixels in the cracks and in tiny pieces join the nearest shard.
  const SHARDS = new Float32Array(32);
  function segmentShards(d, w, h, W, H) {
    const val = new Float32Array(w * h),
      disc = new Uint8Array(w * h),
      crack = new Uint8Array(w * h);
    for (let k = 0; k < w * h; k++) {
      const v = Math.max(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) / 255;
      val[k] = v;
      disc[k] = v >= 0.1 ? 1 : 0;
      crack[k] = disc[k] && v < 0.45 ? 1 : 0;
    }
    for (let pass = 0; pass < 2; pass++) {
      // widen the cracks
      const src = crack.slice();
      for (let y = 1; y < h - 1; y++)
        for (let x = 1; x < w - 1; x++) {
          const k = y * w + x;
          if (src[k - 1] || src[k + 1] || src[k - w] || src[k + w]) crack[k] = disc[k];
        }
    }
    const lab = new Int16Array(w * h),
      sizes = [0],
      stack = [];
    let n = 0;
    for (let k0 = 0; k0 < w * h; k0++) {
      if (!disc[k0] || crack[k0] || lab[k0]) continue;
      n++;
      let size = 0;
      stack.push(k0);
      lab[k0] = n;
      while (stack.length) {
        const k = stack.pop();
        size++;
        const x = k % w,
          y = (k / w) | 0;
        if (x > 0) {
          const q = k - 1;
          if (disc[q] && !crack[q] && !lab[q]) {
            lab[q] = n;
            stack.push(q);
          }
        }
        if (x < w - 1) {
          const q = k + 1;
          if (disc[q] && !crack[q] && !lab[q]) {
            lab[q] = n;
            stack.push(q);
          }
        }
        if (y > 0) {
          const q = k - w;
          if (disc[q] && !crack[q] && !lab[q]) {
            lab[q] = n;
            stack.push(q);
          }
        }
        if (y < h - 1) {
          const q = k + w;
          if (disc[q] && !crack[q] && !lab[q]) {
            lab[q] = n;
            stack.push(q);
          }
        }
      }
      sizes[n] = size;
    }
    // keep the seven biggest pieces as shards 1..7
    const order = sizes
      .map((s2, i) => [s2, i])
      .filter((e) => e[1] > 0 && e[0] >= 1500)
      .sort((a, b) => b[0] - a[0])
      .slice(0, 7);
    const remap = new Int16Array(n + 1);
    order.forEach((e, rank) => {
      remap[e[1]] = rank + 1;
    });
    const out = new Uint8Array(w * h);
    let queue = [];
    for (let k = 0; k < w * h; k++) {
      if (lab[k] && remap[lab[k]]) {
        out[k] = remap[lab[k]];
        queue.push(k);
      }
    }
    for (let head = 0; head < queue.length; head++) {
      // grow the shards into the cracks and the tiny pieces
      const k = queue[head],
        x = k % w,
        y = (k / w) | 0,
        id = out[k];
      for (const q of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, y > 0 ? k - w : -1, y < h - 1 ? k + w : -1]) {
        if (q >= 0 && disc[q] && !out[q]) {
          out[q] = id;
          queue.push(q);
        }
      }
    }
    // centroid and a depth for each shard. The hub (the ring around the hole) comes forward, the others alternate in and out.
    const acc = Array.from({ length: 8 }, () => ({ x: 0, y: 0, n: 0 }));
    for (let k = 0; k < w * h; k++) {
      const id = out[k];
      if (id) {
        acc[id].x += k % w;
        acc[id].y += (k / w) | 0;
        acc[id].n++;
      }
    }
    const depths = [0, 0.05, -0.05, 0.04, -0.06, 0.03, -0.045, 0.045];
    let hub = 0,
      hubD = 1e9;
    for (let id = 1; id <= order.length; id++) {
      const cx = acc[id].x / acc[id].n / w - 0.5,
        cy = 0.5 - acc[id].y / acc[id].n / h,
        dd = Math.hypot(cx, cy);
      if (dd < hubD) {
        hubD = dd;
        hub = id;
      }
    }
    for (let id = 1; id <= order.length; id++) {
      const cx = (acc[id].x / acc[id].n / w - 0.5) * W,
        cy = (0.5 - acc[id].y / acc[id].n / h) * H;
      SHARDS.set([cx, cy, id === hub ? 0.1 : depths[id], Math.random()], id * 4);
    }
    return { label: out, count: order.length };
  }

  const CELL_STEP = 1;
  // a short break between heavy steps, so a slow phone can paint and answer a touch (each phase here is about 100 ms at 6x CPU)
  const breath = () => new Promise((res) => setTimeout(res, 0));
  async function buildHero(img) {
    const w = img.naturalWidth,
      h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, w, h).data;
    const H = 1.95,
      W = (H * w) / h;
    const shardMap = segmentShards(d, w, h, W, H).label;
    await breath();
    // the disc is a shallow dome with a raised rim, so tilting it shows the edge
    const place = (i, j, l) => {
      const px = (i / w - 0.5) * W,
        py = (0.5 - j / h) * H,
        r = Math.hypot(px, py) / (H * 0.46);
      return [px, py, Math.max(0, 1 - r * r) * 0.08 + (l - 0.5) * 0.04];
    };
    // 1. cells: one square for every pixel of the picture, in the picture's own colour
    const cp = [],
      cl = [],
      cr = [],
      crgb = [];
    for (let j = 1; j < h - 1; j++)
      for (let i = 1; i < w - 1; i++) {
        // the sums for the nine pixels around this one, read straight from the array: px4 made nine small
        // objects per pixel, which on a phone cost more in garbage collection than the arithmetic itself
        let R = 0,
          G = 0,
          B = 0,
          n = 0,
          bgc = 0;
        for (let dj = -1; dj <= 1; dj++)
          for (let di = -1; di <= 1; di++) {
            const k = ((j + dj) * w + (i + di)) * 4,
              r = d[k] / 255,
              g = d[k + 1] / 255,
              b = d[k + 2] / 255;
            R += r;
            G += g;
            B += b;
            n++;
            if (Math.max(r, g, b) < 0.1) bgc++;
          }
        if (bgc > 6) continue;
        const l = Math.max(R, G, B) / n;
        const pz = place(i, j, l);
        cp.push(pz[0], pz[1], pz[2]);
        cl.push(l, l, shardMap[j * w + i]);
        cr.push(Math.random());
        crgb.push(R / n, G / n, B / n);
      }
    await breath();
    const cn = cr.length,
      cdata = new Float32Array(cn * 10);
    for (let t = 0; t < cn; t++) {
      cdata[t * 10] = cp[t * 3];
      cdata[t * 10 + 1] = cp[t * 3 + 1];
      cdata[t * 10 + 2] = cp[t * 3 + 2];
      cdata[t * 10 + 3] = cl[t * 3];
      cdata[t * 10 + 4] = cl[t * 3 + 1];
      cdata[t * 10 + 5] = cl[t * 3 + 2];
      cdata[t * 10 + 6] = cr[t];
      cdata[t * 10 + 7] = crgb[t * 3];
      cdata[t * 10 + 8] = crgb[t * 3 + 1];
      cdata[t * 10 + 9] = crgb[t * 3 + 2];
    }
    for (let t = cn - 1; t > 0; t--) {
      const u = Math.floor(Math.random() * (t + 1));
      for (let f = 0; f < 10; f++) {
        const tmp = cdata[t * 10 + f];
        cdata[t * 10 + f] = cdata[u * 10 + f];
        cdata[u * 10 + f] = tmp;
      }
    }
    const cbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cbuf);
    gl.bufferData(gl.ARRAY_BUFFER, cdata, gl.STATIC_DRAW);
    sets.push({ buf: cbuf, n: cn, kind: 4, chap: -1 });
    CELL_WORLD = H / h;
    await breath();
    // 2. fine grain for the close view: tiny round particles on the bright parts, with the picture's colour
    const pos = [],
      lum = [],
      rnd = [],
      ids = [],
      rgb = [];
    let tries = 0;
    while (rnd.length < 70000 && tries < 3000000) {
      tries++;
      // the pixel read straight from the array, without a new object for each of the hundreds of thousands of tries
      const i = Math.floor(Math.random() * w),
        j = Math.floor(Math.random() * h),
        k = (j * w + i) * 4,
        vr = d[k] / 255,
        vg = d[k + 1] / 255,
        vb = d[k + 2] / 255,
        vmax = Math.max(vr, vg, vb),
        vl = Math.min(1, vmax);
      if (vmax < 0.1 || Math.random() > 0.2 + 0.8 * vl) continue;
      const pz = place(i, j, vl);
      pos.push(pz[0], pz[1], pz[2] + (Math.random() - 0.5) * 0.02);
      lum.push(vl);
      rnd.push(Math.random());
      ids.push(shardMap[j * w + i]);
      rgb.push(vr, vg, vb);
    }
    pointSet(
      Float32Array.from(pos),
      Float32Array.from(lum),
      Float32Array.from(rnd),
      0,
      -1,
      Float32Array.from(ids),
      Float32Array.from(rgb),
    );
  }
  let CELL_WORLD = 0.01;

  // The word behind the disc: the five letters as real solids, built from the outlines in the font, smoothed at the
  // edges. They stand flat at first and grow depth toward the back; nothing turns. How they leave is one of four
  // ways, so the owner can pick: ?fx=gateway, tunnel, shatter or dots, or ?pick for the chooser.
  const DEPTH = 1.5,
    FRONT = -1.3,
    LOW = -0.258;
  const FX = ['gateway', 'tunnel', 'shatter', 'dots'];
  const asked = new URLSearchParams(location.search);
  let fx = FX.includes(asked.get('fx')) ? asked.get('fx') : 'gateway';
  let wp = null,
    WU = {},
    wbuf = null,
    dp = null,
    DU = {},
    dbuf = null,
    dots = 0,
    spk = null,
    SU = {},
    pbuf = null;
  const letters = [];
  let eyeNow = [0, 0.2, 7];
  const DUST = 720; // specks of dust hanging in the hall
  let gdata = null,
    dust = [],
    dustAt = 0;
  const inv4 = (m) => {
    // a general 4 by 4 inverse, to turn the pointer into a ray through the scene
    const o = new Array(16),
      [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m;
    const b00 = a00 * a11 - a01 * a10,
      b01 = a00 * a12 - a02 * a10,
      b02 = a00 * a13 - a03 * a10,
      b03 = a01 * a12 - a02 * a11,
      b04 = a01 * a13 - a03 * a11,
      b05 = a02 * a13 - a03 * a12,
      b06 = a20 * a31 - a21 * a30,
      b07 = a20 * a32 - a22 * a30,
      b08 = a20 * a33 - a23 * a30,
      b09 = a21 * a32 - a22 * a31,
      b10 = a21 * a33 - a23 * a31,
      b11 = a22 * a33 - a23 * a32;
    const r = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06 || 1);
    o[0] = (a11 * b11 - a12 * b10 + a13 * b09) * r;
    o[1] = (a02 * b10 - a01 * b11 - a03 * b09) * r;
    o[2] = (a31 * b05 - a32 * b04 + a33 * b03) * r;
    o[3] = (a22 * b04 - a21 * b05 - a23 * b03) * r;
    o[4] = (a12 * b08 - a10 * b11 - a13 * b07) * r;
    o[5] = (a00 * b11 - a02 * b08 + a03 * b07) * r;
    o[6] = (a32 * b02 - a30 * b05 - a33 * b01) * r;
    o[7] = (a20 * b05 - a22 * b02 + a23 * b01) * r;
    o[8] = (a10 * b10 - a11 * b08 + a13 * b06) * r;
    o[9] = (a01 * b08 - a00 * b10 - a03 * b06) * r;
    o[10] = (a30 * b04 - a31 * b02 + a33 * b00) * r;
    o[11] = (a21 * b02 - a20 * b04 - a23 * b00) * r;
    o[12] = (a11 * b07 - a10 * b09 - a12 * b06) * r;
    o[13] = (a00 * b09 - a01 * b07 + a02 * b06) * r;
    o[14] = (a31 * b01 - a30 * b03 - a32 * b00) * r;
    o[15] = (a20 * b03 - a21 * b01 + a22 * b00) * r;
    return o;
  };
  const unproject = (m, x, y, z) => {
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [
      (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
      (m[1] * x + m[5] * y + m[9] * z + m[13]) / w,
      (m[2] * x + m[6] * y + m[10] * z + m[14]) / w,
    ];
  };
  /* The dust is simulated, not animated: it drifts, it is pushed aside around the pointer's ray and swirled a little, and it
     settles back. It is lit by the projector beam that travels with the scroll, and specks far from the focus are larger and
     softer, as in a lens. */
  function stepDust(mvp, act) {
    const now = performance.now(),
      dt = dustAt ? Math.min(0.05, (now - dustAt) / 1000) : 0;
    dustAt = now;
    const t = state.reduce ? 0 : now / 1000,
      still = state.reduce,
      im = inv4(mvp),
      o = unproject(im, mouse.x, mouse.y, -1),
      f = unproject(im, mouse.x, mouse.y, 1);
    let dx = f[0] - o[0],
      dy = f[1] - o[1],
      dz = f[2] - o[2];
    const dl = Math.hypot(dx, dy, dz) || 1;
    dx /= dl;
    dy /= dl;
    dz /= dl;
    const push = mouse.moved && !still ? 0.9 + 7 * mouse.sp : 0,
      beamX = -3.9 + 7.8 * clamp01(act * 0.9 + 0.04),
      focus = Math.hypot(eyeNow[0], eyeNow[1] - LOW, eyeNow[2] - FRONT) || 7;
    let n = 0;
    for (const d of dust) {
      if (!still) {
        const wx = d.x - o[0],
          wy = d.y - o[1],
          wz = d.z - o[2],
          tt = wx * dx + wy * dy + wz * dz,
          px = wx - dx * tt,
          py = wy - dy * tt,
          pz = wz - dz * tt,
          dist = Math.hypot(px, py, pz);
        if (push && dist < 1.25) {
          const k = Math.pow(1 - dist / 1.25, 2) * push * dt * 9,
            inv = 1 / (dist || 1);
          d.vx += px * inv * k + (dy * pz - dz * py) * inv * k * 0.45; // pushed away, and swirled around the ray
          d.vy += py * inv * k + (dz * px - dx * pz) * inv * k * 0.45;
          d.vz += pz * inv * k + (dx * py - dy * px) * inv * k * 0.45;
        }
        d.vx += (Math.sin(t * 0.31 + d.ph) * 0.05 + (d.hx - d.x) * 0.16) * dt;
        d.vy += (Math.cos(t * 0.23 + d.ph * 1.7) * 0.04 + 0.012 + (d.hy - d.y) * 0.16) * dt;
        d.vz += (Math.sin(t * 0.19 + d.ph * 2.3) * 0.04 + (d.hz - d.z) * 0.16) * dt;
        const damp = Math.exp(-1.7 * dt);
        d.vx *= damp;
        d.vy *= damp;
        d.vz *= damp;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        if (d.y > LOW + 3.3) {
          d.y -= 6.6; // drifted out of the top, it comes round the bottom
          d.hy -= 6.6;
        }
      }
      const lit =
          Math.exp(-Math.pow((d.x - beamX) / 2.1, 2)) * (0.45 + 0.55 * clamp01(1 - Math.abs(d.y - LOW - 0.6) / 3.4)),
        away = Math.hypot(d.x - eyeNow[0], d.y - eyeNow[1], d.z - eyeNow[2]),
        coc = Math.min(2.2, (Math.abs(away - focus) / focus) * 2.4),
        tw = 0.8 + 0.2 * Math.sin(t * 1.3 + d.ph * 5);
      gdata.set(
        [
          d.x,
          d.y,
          d.z,
          ((0.16 + 0.84 * lit) * tw) / (1 + coc * 1.1),
          (0.028 + 0.03 * d.sz) * (1 + coc * 1.6),
          d.warm * (0.3 + 0.7 * lit),
        ],
        n,
      );
      n += 6;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, pbuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, gdata);
  }
  // glints that run along the outline of every letter, each with a short fading tail. They are moved on the CPU, a few hundred
  // points a frame, and carry their own alpha, size and colour.
  const MOTE_VS = `attribute vec3 a_pos; attribute vec3 a_g;
    uniform mat4 u_vp; uniform mat4 u_model; uniform float u_px; uniform float u_alpha;
    varying float v_a; varying float v_t;
    void main() {
      vec4 c = u_vp * u_model * vec4(a_pos, 1.0);
      gl_Position = c;
      gl_PointSize = clamp(u_px * a_g.y / max(c.w, 0.3), 1.5, 16.0);
      v_a = u_alpha * a_g.x; v_t = a_g.z;
    }`;
  const MOTE_FS = `precision mediump float; varying float v_a; varying float v_t; uniform vec3 u_c1; uniform vec3 u_c2;
    void main() {
      float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
      float a = smoothstep(0.5, 0.08, d) * v_a;
      gl_FragColor = vec4(mix(u_c1, u_c2, v_t) * a, a);
    }`;
  const WVS = `attribute vec3 a_pos; attribute vec3 a_nrm; attribute vec3 a_ctr; attribute float a_rnd;
    uniform mat4 u_vp; uniform mat4 u_model; uniform float u_depth; uniform float u_break;
    varying vec3 v_n; varying float v_z; varying float v_y; varying float v_w; varying float v_hit; varying vec3 v_p; varying vec3 v_world;
    vec3 rot(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
    void main() {
      vec3 s = vec3(1.0, 1.0, u_depth);
      vec3 p = a_pos * s, c = a_ctr * s, n = a_nrm;
      float k = clamp((u_break - a_rnd * 0.4) / 0.6, 0.0, 1.0), e = k * k;
      if (k > 0.0) {                                             // each shard tumbles about its own middle, toward the eye
        vec3 axis = normalize(vec3(fract(a_rnd * 13.1) - 0.5, fract(a_rnd * 7.3) - 0.5, fract(a_rnd * 3.7) - 0.5) + 0.001);
        vec3 away = vec3(c.x * 0.55 + (fract(a_rnd * 31.0) - 0.5) * 1.6, c.y * 0.5 + (fract(a_rnd * 17.0) - 0.5) * 1.6, 1.0 + fract(a_rnd * 5.0) * 1.6);
        p = c + away * e * 3.4 + rot(p - c, axis, e * 7.0);
        n = rot(n, axis, e * 7.0);
      }
      vec4 w = u_model * vec4(p, 1.0);
      v_n = normalize(mat3(u_model[0].xyz, u_model[1].xyz, u_model[2].xyz) * n); v_z = a_pos.z; v_y = a_pos.y; v_hit = k; v_p = a_pos; v_world = w.xyz;
      gl_Position = u_vp * w; v_w = gl_Position.w;
    }`;
  // The letters are painted steel: a greyed purple, a little metallic and a little rough, with a fine brushed grain. They
  // reflect a dark hall with one projector beam in it, and the beam travels across them as the page scrolls.
  const WFS = `precision highp float; uniform vec3 u_face; uniform vec3 u_side; uniform float u_alpha; uniform float u_rim; uniform float u_front;
    uniform float u_sweep; uniform vec3 u_eye; uniform vec2 u_mouse; uniform vec2 u_res; uniform float u_hole;
    varying vec3 v_n; varying float v_z; varying float v_y; varying float v_w; varying float v_hit; varying vec3 v_p; varying vec3 v_world;
    float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
    vec3 hall(vec3 r) {                                              // what the paint reflects
      float up = r.y * 0.5 + 0.5;
      vec3 c = mix(vec3(0.02, 0.012, 0.05), vec3(0.20, 0.12, 0.36), pow(up, 1.7));
      float beam = exp(-pow((r.x - (u_sweep * 1.5 - 0.75)) / 0.26, 2.0)) * exp(-pow((r.y - 0.02) / 0.5, 2.0));
      c += vec3(1.0, 0.92, 0.80) * beam * 1.5;                      // the projector light
      c += vec3(0.45, 0.32, 0.9) * exp(-pow((r.y + 0.2) / 0.06, 2.0)) * (0.5 + 0.5 * sin(r.x * 5.0 + u_sweep * 4.0)) * 0.3;
      return c;
    }
    void main() {
      // the pointer acts on the letters as it does on the disc: a small gap opens right under it, with a ragged edge of
      // loose specks, because each speck of the edge goes at its own distance
      if (u_hole > 0.0) {
        vec2 dd = (gl_FragCoord.xy / u_res - (u_mouse * 0.5 + 0.5)) * vec2(u_res.x / u_res.y, 1.0);
        if (length(dd) < u_hole * (0.45 + 0.6 * hh(floor(gl_FragCoord.xy / 3.0)))) discard;
      }
      vec3 N = normalize(v_n);
      float grain = vn(vec2(v_p.x * 3.0, v_p.y * 240.0)) - 0.5, peel = vn(v_p.xy * 13.0) - 0.5, fine = vn(v_p.xy * 95.0) - 0.5;
      N = normalize(N + vec3(grain * 0.055 + peel * 0.035, fine * 0.04 + peel * 0.03, 0.0));
      vec3 V = normalize(u_eye - v_world), R = reflect(-V, N);
      vec3 L = normalize(vec3(mix(-1.0, 1.0, u_sweep), 0.85, 0.65));
      float nl = max(dot(N, L), 0.0), nv = max(dot(N, V), 0.0);
      float F = 0.45 + 0.55 * pow(1.0 - nv, 5.0);
      // the colours are the original ones: the page's ink on the face, the accent on the sides. On a dark page the cream ink is softened so it never glares.
      float lum = dot(u_face, vec3(0.2126, 0.7152, 0.0722));
      vec3 faceC = lum > 0.5 ? mix(u_face, u_side, 0.45) * 0.82 : u_face;
      vec3 col;
      if (v_z > -0.001) {
        col = mix(faceC, u_side, 0.16 * smoothstep(0.6, -1.9, v_y)) * (0.94 + 0.12 * nl);
      } else {
        float lit = clamp(0.62 + 0.45 * dot(v_n, normalize(vec3(-0.45, 0.82, 0.35))), 0.2, 1.1);
        col = mix(u_side, u_side * 0.28, smoothstep(0.0, 1.0, -v_z)) * lit;
        // a border around every face: a dark chamfer where the face turns into the side, with a thin bright line just outside it
        col = mix(col, u_side * 0.5, 0.9 * u_rim * step(-0.05, v_z));
        col = mix(col, mix(u_side, vec3(1.0), 0.75), 0.9 * u_rim * step(-0.07, v_z) * step(v_z, -0.05));
      }
      col *= 1.0 + grain * 0.16 + peel * 0.08;                        // a fine brushed grain over the colour
      col += mix(faceC, u_side, 0.5) * hall(R) * (0.04 + 0.16 * F);   // and a little of the projector hall in the paint
      col = mix(col, mix(u_side, vec3(1.0), 0.35), v_hit * pow(abs(v_n.y), 3.0));   // a shard catches the light as it tips
      float al = u_alpha * smoothstep(0.25, 1.4, v_w) * smoothstep(20.0, 7.0, v_w);
      gl_FragColor = vec4(col * al, al);
    }`;
  const DVS = `attribute vec3 a_home; attribute vec3 a_dir; attribute float a_rnd;
    uniform mat4 u_vp; uniform float u_burst; uniform float u_fly; uniform float u_px; uniform float u_time;
    uniform vec3 u_c0; uniform vec3 u_c1; uniform vec3 u_c2; varying vec3 v_col; varying float v_w;
    void main() {
      float k = clamp((u_burst - a_rnd * 0.35) / 0.65, 0.0, 1.0), e = k * k * (3.0 - 2.0 * k);
      vec3 p = a_home + a_dir * e * (1.4 + fract(a_rnd * 9.1) * 2.6);
      p.xy += vec2(sin(u_time + a_rnd * 40.0), cos(u_time * 0.8 + a_rnd * 23.0)) * 0.05 * e;
      p.z += u_fly * 8.0;
      gl_Position = u_vp * vec4(p, 1.0); v_w = gl_Position.w;
      float big = step(0.985, fract(a_rnd * 53.0));                 // a few grow into larger discs
      gl_PointSize = clamp((0.062 + big * e * 0.22) * u_px / max(v_w, 0.3), 1.0, 90.0);
      float t = fract(a_rnd * 71.0);
      v_col = mix(u_c0, u_c1, e * step(0.45, t)); v_col = mix(v_col, u_c2, e * step(0.93, t));
    }`;
  const DFS = `precision mediump float; uniform float u_alpha; varying vec3 v_col; varying float v_w;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = u_alpha * smoothstep(0.5, 0.4, d) * smoothstep(0.25, 1.4, v_w);
      if (a < 0.01) discard;
      gl_FragColor = vec4(v_col * a, a);
    }`;
  function initWord() {
    wp = link(WVS, WFS);
    WU = uni(wp, [
      'u_vp',
      'u_model',
      'u_depth',
      'u_break',
      'u_face',
      'u_side',
      'u_alpha',
      'u_rim',
      'u_front',
      'u_sweep',
      'u_eye',
      'u_mouse',
      'u_res',
      'u_hole',
    ]);
    spk = link(MOTE_VS, MOTE_FS);
    SU = uni(spk, ['u_vp', 'u_model', 'u_time', 'u_px', 'u_alpha', 'u_c1', 'u_c2']);
    dp = link(DVS, DFS);
    DU = uni(dp, ['u_vp', 'u_burst', 'u_fly', 'u_px', 'u_time', 'u_c0', 'u_c1', 'u_c2', 'u_alpha']);
  }
  // even-odd test against all the outlines of one letter
  const inside = (rings, x, y) => {
    let hit = false;
    for (const r of rings)
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const [ax, ay] = r[i],
          [bx, by] = r[j];
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
      }
    return hit;
  };
  const hash = (x, y) => {
    const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  function triangle(out, a, b, c, n) {
    // every triangle knows its middle, so it can break away alone
    const m = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3),
      rnd = hash(m[0] * 9.3 + m[2], m[1] * 7.7);
    for (const v of [a, b, c]) out.push(v[0], v[1], v[2], n[0], n[1], n[2], m[0], m[1], m[2], rnd);
  }
  // fill: cut the letter into level strips at every corner, then each strip into small pieces
  function fill(rings, out) {
    const ys = [...new Set(rings.flatMap((r) => r.map((p) => p[1])))].sort((a, b) => a - b);
    for (let k = 0; k < ys.length - 1; k++) {
      const y0 = ys[k],
        y1 = ys[k + 1],
        mid = (y0 + y1) / 2,
        cross = [];
      for (const r of rings)
        for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
          const [ax, ay] = r[j],
            [bx, by] = r[i];
          if (ay < mid !== by < mid) {
            const at = (y) => ax + ((bx - ax) * (y - ay)) / (by - ay);
            cross.push([at(mid), at(y0), at(y1)]);
          }
        }
      cross.sort((a, b) => a[0] - b[0]);
      for (let s = 0; s + 1 < cross.length; s += 2) {
        const l = cross[s],
          r = cross[s + 1],
          nu = Math.max(1, Math.ceil((r[0] - l[0]) / 0.2)),
          nv = Math.max(1, Math.ceil((y1 - y0) / 0.22));
        const at = (i, j) => {
          const u = i / nu,
            v = j / nv,
            inner = i > 0 && i < nu && j > 0 && j < nv;
          const x0 = l[1] + (r[1] - l[1]) * u,
            x1 = l[2] + (r[2] - l[2]) * u,
            x = x0 + (x1 - x0) * v,
            y = y0 + (y1 - y0) * v;
          return inner ? [x + (hash(x, y) - 0.5) * 0.11, y + (hash(y, x) - 0.5) * 0.11, 0] : [x, y, 0];
        };
        for (let j = 0; j < nv; j++)
          for (let i = 0; i < nu; i++) {
            const a = at(i, j),
              b = at(i + 1, j),
              c = at(i + 1, j + 1),
              d = at(i, j + 1);
            triangle(out, a, b, c, [0, 0, 1]);
            triangle(out, a, c, d, [0, 0, 1]);
          }
      }
    }
  }
  function sides(rings, out) {
    for (const r of rings)
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const [ax, ay] = r[j],
          [bx, by] = r[i],
          len = Math.hypot(bx - ax, by - ay);
        if (len < 1e-6) continue;
        let nx = (by - ay) / len,
          ny = -(bx - ax) / len;
        if (inside(rings, (ax + bx) / 2 + nx * 1e-3, (ay + by) / 2 + ny * 1e-3)) {
          nx = -nx;
          ny = -ny;
        } // point the face outward
        const ns = Math.max(1, Math.ceil(len / 0.3)),
          nd = 3,
          at = (s, d) => [ax + ((bx - ax) * s) / ns, ay + ((by - ay) * s) / ns, -d / nd];
        for (let s = 0; s < ns; s++)
          for (let d = 0; d < nd; d++) {
            const a = at(s, d),
              b = at(s + 1, d),
              c = at(s + 1, d + 1),
              e = at(s, d + 1);
            triangle(out, a, b, c, [nx, ny, 0]);
            triangle(out, a, c, e, [nx, ny, 0]);
          }
      }
  }
  async function buildWord() {
    try {
      await document.fonts.load('400 200px Commune');
    } catch (e) {
      /* spacing falls back to another face, the shapes are our own */
    }
    const word = 'P4INZ',
      ctx2 = document.createElement('canvas').getContext('2d');
    ctx2.font = `400 ${UNITS}px Commune, Impact, sans-serif`;
    const placed = [...word].map((ch, i) => {
      const at = ctx2.measureText(word.slice(0, i)).width;
      return GLYPHS[ch].map((ring) => {
        const pts = [];
        for (let k = 0; k < ring.length; k += 2) pts.push([ring[k] + at, ring[k + 1]]);
        return pts;
      });
    });
    const all = placed.flat(2),
      xs = all.map((p) => p[0]),
      ys = all.map((p) => p[1]);
    const x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys);
    const scale = Math.min(3.354 / (y1 - y0), 8.256 / (x1 - x0));
    const data = [],
      cloud = [];
    placed.forEach((rings) => {
      const world = rings.map((r) => r.map(([x, y]) => [(x - (x0 + x1) / 2) * scale, (y - (y0 + y1) / 2) * scale]));
      const from = data.length / 10,
        lx = world.flat().map((p) => p[0]),
        ly = world.flat().map((p) => p[1]);
      sides(world, data);
      fill(world, data);
      letters.push({
        from,
        count: data.length / 10 - from,
        cx: (Math.min(...lx) + Math.max(...lx)) / 2,
      });
      // the same letter as rows of dots, each with somewhere to burst to
      for (let y = Math.min(...ly) + 0.025; y < Math.max(...ly); y += 0.052)
        for (let x = Math.min(...lx) + 0.025; x < Math.max(...lx); x += 0.052) {
          if (!inside(world, x, y)) continue;
          const a = hash(x, y) * Math.PI * 2,
            z = hash(y * 3, x) * 2 - 1,
            r = Math.sqrt(1 - z * z);
          cloud.push(x, y + LOW, FRONT, Math.cos(a) * r + x * 0.25, Math.sin(a) * r, z, hash(x * 5, y * 11));
        }
    });
    wbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, wbuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    pbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pbuf);
    gdata = new Float32Array(DUST * 6);
    gl.bufferData(gl.ARRAY_BUFFER, gdata, gl.DYNAMIC_DRAW);
    dust = Array.from({ length: DUST }, () => {
      // a slab of air around the word, mostly in front of it, each speck with its own size and drift
      const x = (Math.random() - 0.5) * 13,
        y = LOW + (Math.random() - 0.5) * 6.4,
        z = FRONT - 0.7 + Math.pow(Math.random(), 0.8) * 3.4;
      return {
        x,
        y,
        z,
        hx: x,
        hy: y,
        hz: z,
        vx: 0,
        vy: 0,
        vz: 0,
        ph: Math.random() * 6.28,
        sz: 0.5 + Math.random(),
        warm: Math.random() < 0.28 ? 1 : 0,
      };
    });
    dbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, dbuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cloud), gl.STATIC_DRAW);
    dots = cloud.length / 7;
  }
  const span = (a, from, length) => clamp01((a - from) / length);
  const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const at = (x, y, z, turnX = 0, turnY = 0, size = 1) => {
    // where one copy of a letter or the word stands
    const cx = Math.cos(turnX),
      sx = Math.sin(turnX),
      cy = Math.cos(turnY),
      sy = Math.sin(turnY);
    return new Float32Array([
      cy * size,
      0,
      -sy * size,
      0,
      sy * sx * size,
      cx * size,
      cy * sx * size,
      0,
      sy * cx * size,
      -sx * size,
      cy * cx * size,
      0,
      x,
      y,
      z,
      1,
    ]);
  };
  function solid(model, depth, alpha, rim, broken, from, count) {
    gl.uniformMatrix4fv(WU.u_model, false, model);
    gl.uniform1f(WU.u_depth, depth);
    gl.uniform1f(WU.u_alpha, alpha);
    gl.uniform1f(WU.u_rim, rim);
    gl.uniform1f(WU.u_break, broken);
    gl.drawArrays(gl.TRIANGLES, from, count);
  }
  function drawWord(mvp, mood, act, s) {
    const fade = 1 - sm(clamp01((s - 0.14) / 0.14));
    if (!wbuf || fade < 0.005 || (act >= 1 && !state.reduce)) return;
    const way = state.reduce ? 'still' : fx;
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(wp);
    gl.bindBuffer(gl.ARRAY_BUFFER, wbuf);
    const names = [
      ['a_pos', 3, 0],
      ['a_nrm', 3, 12],
      ['a_ctr', 3, 24],
      ['a_rnd', 1, 36],
    ].map(([n, size, off]) => {
      const i = gl.getAttribLocation(wp, n);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, 40, off);
      return i;
    });
    gl.uniformMatrix4fv(WU.u_vp, false, mvp);
    // while it waits, the beam drifts slowly to and fro across the letters, like the light in a film's opening
    const idle = state.reduce
      ? 0
      : (0.5 + 0.5 * Math.sin(performance.now() / 5200)) * 0.22 * (1 - sm(clamp01(act / 0.12)));
    gl.uniform1f(WU.u_sweep, state.reduce ? 0.35 : clamp01(act * 0.9 + 0.04 + idle));
    gl.uniform3fv(WU.u_eye, eyeNow);
    gl.uniform2f(WU.u_mouse, mouse.x, mouse.y);
    gl.uniform2f(WU.u_res, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform1f(WU.u_hole, mouse.moved && !state.reduce ? 0.07 : 0);
    gl.uniform3fv(WU.u_face, mood.text);
    gl.uniform3fv(WU.u_side, mood.accent2);

    if (way === 'tunnel') {
      // the word becomes the walls, floor and ceiling of a passage
      const come = smoother(span(act, 0.3, 0.24)),
        leave = smoother(span(act, 0.84, 0.16));
      const wide = 1 + (1 - come) * 1.4 + leave * 2.2,
        run = act * 11,
        seen = fade * come * (1 - leave);
      if (seen > 0.005)
        for (let i = 0; i < 7; i++) {
          const z = 3 - ((i * 2.7 + 18.9 - (run % 2.7)) % 18.9),
            all = letters[0].from,
            n = letters.reduce((a, l) => a + l.count, 0);
          solid(at(0, -2.55 * wide, z, -Math.PI / 2, 0, 0.62), 0.16, seen, 1, 0, all, n);
          solid(at(0, 2.55 * wide, z, Math.PI / 2, 0, 0.62), 0.16, seen, 1, 0, all, n);
          if (i % 2 === 0)
            for (const y of [-1.2, 1.2]) {
              solid(at(-4.4 * wide, y, z - 1.4, 0, Math.PI / 2, 0.66), 0.16, seen, 1, 0, all, n);
              solid(at(4.4 * wide, y, z - 1.4, 0, -Math.PI / 2, 0.66), 0.16, seen, 1, 0, all, n);
            }
        }
    }
    const pull = way === 'gateway' ? Math.sin(Math.PI * smoother(span(act, 0.74, 0.1))) * -0.45 : 0;
    const main =
      fade *
      (way === 'dots'
        ? 1 - span(act, 0.32, 0.14)
        : way === 'tunnel'
          ? 1 - span(act, 0.72, 0.16)
          : way === 'still'
            ? 1 - smoother(span(act, 0.6, 0.4))
            : 1);
    if (main > 0.005)
      letters.forEach((l, i) => {
        const grow = smoother(span(act, 0.17 + i * 0.012, 0.2));
        const step =
          way === 'still' || way === 'dots' ? 0 : Math.sin(Math.PI * smoother(span(act, 0.44 + i * 0.05, 0.16)));
        let x = l.cx,
          y = LOW,
          z = FRONT + step * 0.55 + pull,
          broken = 0;
        if (way === 'gateway') {
          // the middle one leaves upward, the outer two before the inner two
          const go = span(
            act,
            i === 2 ? 0.8 : i === 0 || i === 4 ? 0.83 : 0.86,
            i === 2 ? 0.17 : i === 0 || i === 4 ? 0.17 : 0.14,
          );
          const out = go * go * go,
            side = Math.sign(i - 2),
            edge = i === 0 || i === 4;
          x += l.cx * out * 1.1 + side * out * (edge ? 3.0 : 1.9);
          y += i === 2 ? out * 7 : edge ? 0 : -out * 0.8;
          z += out * (i === 2 ? 3.5 : 7.4);
        } else if (way === 'tunnel') {
          z -= smoother(span(act, 0.52, 0.4)) * (8 + (i % 2));
        } else if (way === 'shatter') {
          broken = span(act, 0.46 + Math.abs(i - 2) * 0.035, 0.46);
          z += smoother(span(act, 0.4, 0.3)) * 0.5;
        }
        // the mesh is built around the middle of the whole word, so a letter is placed by how far it has moved
        const model = at(x - l.cx, y, z);
        solid(model, 0.002 + DEPTH * grow, main, grow, broken, l.from, l.count);
      });
    names.forEach((i) => gl.disableVertexAttribArray(i));

    const air = fade * (1 - sm(clamp01((act - 0.55) / 0.35))); // the dust thins out as the letters leave
    if (false && pbuf && air > 0.01 && !(way === 'tunnel' && act > 0.3)) {
      stepDust(mvp, act);
      gl.useProgram(spk);
      gl.bindBuffer(gl.ARRAY_BUFFER, pbuf);
      const pa = [
        ['a_pos', 3, 0],
        ['a_g', 3, 12],
      ].map(([nm, size, off]) => {
        const i = gl.getAttribLocation(spk, nm);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, 24, off);
        return i;
      });
      const face = mood.text,
        dark = 0.2126 * face[0] + 0.7152 * face[1] + 0.0722 * face[2] < 0.5,
        tone = (c, w) => [c[0] + (w - c[0]) * 0.6, c[1] + (w - c[1]) * 0.6, c[2] + (w - c[2]) * 0.6]; // pale against a dark page, deep against a light one
      gl.uniformMatrix4fv(SU.u_vp, false, mvp);
      gl.uniformMatrix4fv(SU.u_model, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
      gl.uniform1f(SU.u_px, (gl.drawingBufferHeight * 0.5) / Math.tan(0.41));
      gl.uniform1f(SU.u_alpha, air * (dark ? 1 : 0.6));
      gl.uniform3fv(SU.u_c1, tone(mood.accent2, dark ? 1 : 0));
      gl.uniform3fv(SU.u_c2, dark ? tone(mood.accent, 1) : tone(mood.accent, 0));
      gl.drawArrays(gl.POINTS, 0, DUST);
      pa.forEach((i) => gl.disableVertexAttribArray(i));
    }

    if (way === 'dots') {
      // the letters turn to dots, which burst into a cloud to fly through
      const seen = fade * span(act, 0.3, 0.12) * (1 - span(act, 0.93, 0.07));
      if (seen > 0.005) {
        gl.useProgram(dp);
        gl.bindBuffer(gl.ARRAY_BUFFER, dbuf);
        const d = [
          ['a_home', 3, 0],
          ['a_dir', 3, 12],
          ['a_rnd', 1, 24],
        ].map(([n, size, off]) => {
          const i = gl.getAttribLocation(dp, n);
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, size, gl.FLOAT, false, 28, off);
          return i;
        });
        gl.uniformMatrix4fv(DU.u_vp, false, mvp);
        gl.uniform1f(DU.u_burst, span(act, 0.44, 0.4));
        gl.uniform1f(DU.u_fly, smoother(span(act, 0.66, 0.34)));
        gl.uniform1f(DU.u_px, (gl.drawingBufferHeight * 0.5) / Math.tan(0.41));
        gl.uniform1f(DU.u_time, performance.now() / 900);
        gl.uniform3fv(DU.u_c0, mood.text);
        gl.uniform3fv(DU.u_c1, mood.accent2);
        gl.uniform3fv(DU.u_c2, mood.accent);
        gl.uniform1f(DU.u_alpha, seen);
        gl.drawArrays(gl.POINTS, 0, dots);
        d.forEach((i) => gl.disableVertexAttribArray(i));
      }
    }
    gl.disable(gl.DEPTH_TEST);
  }

  /* the chooser: only with ?pick or ?fx in the address, never for a visitor */
  if (asked.has('pick') || asked.has('fx')) {
    const bar = document.createElement('aside');
    bar.className = 'fxpick';
    bar.setAttribute('aria-label', 'Choose the P4INZ transition');
    bar.innerHTML =
      FX.map((f, i) => `<button type="button" data-fx="${f}" aria-pressed="${f === fx}">${i + 1} ${f}</button>`).join(
        '',
      ) + '<button type="button" data-play>Play it</button>';
    document.body.appendChild(bar);
    let playing = 0;
    const run = () => {
      // the whole move on its own, five seconds, no scrolling needed
      cancelAnimationFrame(playing);
      const t0 = performance.now();
      scrollTo(0, 0);
      (function step(now) {
        const k = clamp01((now - t0 - 300) / 5000);
        scrollTo(0, (ACT0 + (ACT2 - ACT0) * k) * scrollMax());
        if (k < 1) playing = requestAnimationFrame(step);
      })(t0);
    };
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.fx) {
        fx = b.dataset.fx;
        bar.querySelectorAll('[data-fx]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      }
      run();
    });
  }

  function buildWorld() {
    const fp = [],
      fr = [];
    for (let xg = -9; xg <= 9; xg += 0.5)
      for (let z = 5; z >= -48; z -= 0.05) {
        fp.push(xg, -1.3, z);
        fr.push(Math.random());
      }
    for (let z = 5; z >= -48; z -= 0.5)
      for (let xg = -9; xg <= 9; xg += 0.05) {
        fp.push(xg, -1.3, z);
        fr.push(Math.random());
      }
    pointSet(Float32Array.from(fp), null, Float32Array.from(fr), 1);
    const dp = [],
      dr = [];
    for (let i = 0; i < 15000; i++) {
      dp.push((Math.random() - 0.5) * 16, Math.random() * 6 - 1.3, 5 - Math.random() * 54);
      dr.push(Math.random());
    }
    pointSet(Float32Array.from(dp), null, Float32Array.from(dr), 3);
  }

  // one curved screen per chapter: a mesh with the capture on it, and a frame of points around it
  function buildScreen(n, img) {
    const side = n % 2 === 0 ? 1 : -1,
      cx = side * 2.5,
      cz = -6 - n * 7.6,
      cy = 0.05,
      yaw = -side * 0.34;
    const MW = 3.5,
      MH = Math.min(2.2, (MW * img.naturalHeight) / img.naturalWidth),
      BEND = 0.32,
      NX = 22,
      NY = 13;
    const place = (lx, ly, off = 0) => {
      const lz = BEND * (lx / (MW / 2)) ** 2 + off;
      return [cx + lx * Math.cos(yaw) + lz * Math.sin(yaw), cy + ly, cz - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
    };
    // the screen is cut into uneven shards: inner corners are shaken, and the picture's points move with them
    const jit = Array.from({ length: (NX + 1) * (NY + 1) }, () => [
      (Math.random() - 0.5) * 0.72,
      (Math.random() - 0.5) * 0.72,
    ]);
    const uv = (i, j) => {
      const q = jit[j * (NX + 1) + i];
      return [(i + (i > 0 && i < NX ? q[0] : 0)) / NX, (j + (j > 0 && j < NY ? q[1] : 0)) / NY];
    };
    const v = [];
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const quad = [uv(i, j), uv(i, j + 1), uv(i + 1, j), uv(i + 1, j + 1)];
        const halves =
          Math.random() < 0.5
            ? [
                [0, 1, 2],
                [2, 1, 3],
              ]
            : [
                [0, 1, 3],
                [0, 3, 2],
              ];
        for (const tri of halves) {
          const hsh = Math.random(),
            mu = (quad[tri[0]][0] + quad[tri[1]][0] + quad[tri[2]][0]) / 3,
            mv = (quad[tri[0]][1] + quad[tri[1]][1] + quad[tri[2]][1]) / 3;
          const ctr = place((mu - 0.5) * MW, (0.5 - mv) * MH);
          for (const k of tri) {
            const [u, w] = quad[k];
            v.push(...place((u - 0.5) * MW, (0.5 - w) * MH), u, w, ...ctr, mu, mv, hsh);
          }
        }
      }
    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const tex = texture(img, false);
    const nx = Math.sin(yaw),
      nz = Math.cos(yaw);
    screens[n] = {
      vb,
      tex,
      count: v.length / 11,
      right: [Math.cos(yaw), 0, -Math.sin(yaw)],
      nrm: [nx, 0, nz],
      mid: [cx, cy, cz],
    };
    MON[n] = { cx, cy, cz, yaw, nx, nz };
    buildSet(n, place);
  }
  function texture(source, repeat) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  const mesh = (data) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return { b, n: data.length / 5 };
  };
  function buildSet(n, place) {
    // the name, repeated to fill the strip exactly so it can slide for ever
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 256;
    const x = c.getContext('2d'),
      word = CH[n].name.toUpperCase() + '  ';
    x.font = '400 250px Commune, Impact, sans-serif';
    x.fillStyle = '#fff';
    x.textBaseline = 'middle';
    const times = Math.max(1, Math.round(2048 / x.measureText(word).width)),
      w = x.measureText(word).width;
    x.scale(2048 / (times * w), 1);
    for (let i = 0; i < times; i++) x.fillText(word, i * w, 138);
    const strip = (a, b, d, e) => mesh([...a, 0, 0, ...d, 0, 1, ...b, 2, 0, ...b, 2, 0, ...d, 0, 1, ...e, 2, 1]);
    const rows = [1.75, 0, -1.75].map((y) =>
      strip(
        place(-7.5, y + 0.72, -2.6),
        place(7.5, y + 0.72, -2.6),
        place(-7.5, y - 0.72, -2.6),
        place(7.5, y - 0.72, -2.6),
      ),
    );
    rows.push(
      strip(place(-7.5, -1.55, -2.6), place(7.5, -1.55, -2.6), place(-7.5, -1.55, 1.2), place(7.5, -1.55, 1.2)),
    ); // one on the floor
    rows.push(strip(place(-7.5, 2.35, 1.2), place(7.5, 2.35, 1.2), place(-7.5, 2.35, -2.6), place(7.5, 2.35, -2.6))); // one overhead
    // cut-outs: pieces of this capture with one corner cut, placed around the screen at different depths
    const bits = [
      [-2.5, 1.15, 1.1, 0.62],
      [2.35, -0.85, 1.5, 0.55],
      [-2.6, 0.35, -0.7, 0.85],
      [2.55, 0.95, -0.4, 0.7],
      [0.4, 1.75, 0.7, 0.5],
      [1.0, -1.65, 1.8, 0.42],
      [3.3, 0.1, 0.4, 0.5],
    ].map(([px, py, depth, size], i) => {
      const u = (i * 0.37) % 0.6,
        v = (i * 0.23) % 0.55,
        du = 0.34,
        dv = 0.3,
        hw = size / 2,
        hh = size * 0.34;
      const pt = (lx, ly, tu, tv) => [...place(px + lx, py + ly, depth), tu, tv];
      const tl = pt(-hw, hh, u, v),
        tc = pt(hw * 0.55, hh, u + du * 0.78, v),
        tr = pt(hw, hh * 0.45, u + du, v + dv * 0.27),
        br = pt(hw, -hh, u + du, v + dv),
        bl = pt(-hw, -hh, u, v + dv);
      return { ...mesh([...tl, ...bl, ...tc, ...tc, ...bl, ...tr, ...tr, ...bl, ...br]), depth, bob: i * 1.7 };
    });
    screens[n].rows = rows;
    screens[n].bits = bits;
    screens[n].name = texture(c, true);
  }
  function flat(set, mv, alpha, tint, mix, shift) {
    gl.bindBuffer(gl.ARRAY_BUFFER, set.b);
    const a = gl.getAttribLocation(fp, 'a_pos'),
      t = gl.getAttribLocation(fp, 'a_uv');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(t);
    gl.vertexAttribPointer(t, 2, gl.FLOAT, false, 20, 12);
    gl.uniformMatrix4fv(F.u_mvp, false, mv);
    gl.uniform1f(F.u_alpha, alpha);
    gl.uniform3fv(F.u_tint, tint);
    gl.uniform1f(F.u_flat, mix);
    gl.uniform2f(F.u_shift, shift, 0);
    gl.drawArrays(gl.TRIANGLES, 0, set.n);
    gl.disableVertexAttribArray(t);
    gl.disableVertexAttribArray(a);
  }
  // how much of chapter n's surroundings to show at camera position s
  const near3 = (n, s) => sm(clamp01(1 - (Math.abs(s - (S0(n) + 0.01)) - 0.045) / 0.075));
  function around(mv, s, t, front) {
    gl.useProgram(fp);
    for (let n = 4; n >= 0; n--) {
      const sc = screens[n],
        here = near3(n, s);
      if (!sc?.rows || here < 0.005) continue;
      gl.activeTexture(gl.TEXTURE0);
      if (!front) {
        gl.bindTexture(gl.TEXTURE_2D, sc.name);
        gl.uniform1i(F.u_tex, 0);
        sc.rows.forEach((row, i) =>
          flat(
            row,
            mv,
            here * (i > 2 ? 0.04 : 0.075),
            PV[n].accent2,
            1,
            (i % 2 ? -1 : 1) * ((s - S0(n)) * 3.2 + (state.reduce ? 0 : t * 0.012)) + i * 0.17,
          ),
        );
      }
      gl.bindTexture(gl.TEXTURE_2D, sc.tex);
      gl.uniform1i(F.u_tex, 0);
      for (const bit of sc.bits) {
        if (bit.depth > 0 !== front) continue;
        // each drifts up and down on its own, and they slide in from wider out as the chapter comes
        const m = new Float32Array(mv),
          lift = state.reduce ? 0 : Math.sin(t * 0.9 + bit.bob) * 0.06,
          out = (1 - here) * 1.6 * Math.sin(bit.bob * 2.3);
        for (let k = 0; k < 4; k++) m[12 + k] += m[4 + k] * (lift + (1 - here) * 0.9 * Math.cos(bit.bob)) + m[k] * out;
        flat(bit, m, here, PV[n].accent, 0.12, 0);
      }
    }
  }

  function initGL() {
    pp = link(VS, FS);
    sp = link(VS2, FS2);
    fp = link(VS3, FS3);
    F = uni(fp, ['u_mvp', 'u_tex', 'u_tint', 'u_flat', 'u_alpha', 'u_shift']);
    U = uni(pp, [
      'u_mvp',
      'u_res',
      'u_mouse',
      'u_mspeed',
      'u_time',
      'u_ps',
      'u_oth',
      'u_kind',
      'u_front',
      'u_pxu',
      'u_cell',
      'u_near',
      'u_c0',
      'u_c1',
      'u_ac',
      'u_ac2',
      'u_flat',
      'u_shock',
      'u_shard',
      'u_lean',
      'u_zoff',
      'u_dim',
      'u_pass',
    ]);
    V = uni(sp, [
      'u_mvp',
      'u_tex',
      'u_reveal',
      'u_leave',
      'u_tint',
      'u_oth',
      'u_mode',
      'u_right',
      'u_up',
      'u_nrm',
      'u_mid',
      'u_fx',
      'u_live',
      'u_clock',
      'u_soft',
    ]);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    initPost();
    initWord();
  }

  /* ------------------------------------------------------------ the cursor, as on the reference site: rows of the picture tear sideways */
  let fbo = null,
    fboTex = null,
    fw = 0,
    fh = 0,
    pprog = null,
    PU = {};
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
      vec2 rad = uv - 0.5;
      float split = 0.0;                                                   // no colour fringing: it showed as small coloured dots
      vec4 tg = texture2D(u_scene, vec2(uv.x + shift, uv.y));
      vec4 tr = texture2D(u_scene, vec2(uv.x + shift + split, uv.y));
      vec4 tb = texture2D(u_scene, vec2(uv.x + shift - split, uv.y));
      float a = max(tg.a, max(tr.a, tb.a));
      vec3 c = vec3(tr.r, tg.g, tb.b);                                   // premultiplied
      float dash = step(0.992, n2) * step(0.12, v) * step(0.4, fract(uv.x * 9.0 + n * 7.0)) * k;       // short bright streaks in the torn rows
      c += u_hi * dash * 0.18; a = max(a, dash * 0.2);
      // the cinema grade: a soft vignette and fine film grain, laid over whatever is behind as black and white with alpha
      float vig = smoothstep(0.4, 1.1, length(rad * vec2(1.0, 1.15))) * 0.2;
      float g = (h(floor(gl_FragCoord.x * 0.5) * 1.3 + floor(gl_FragCoord.y * 0.5) * 7.1 + floor(u_time * 24.0) * 3.7) - 0.5) * 0.045;
      float ov = vig + abs(g) * (g < 0.0 ? 1.0 : 0.6);
      c = c * (1.0 - ov) + vec3(max(g, 0.0));
      a = a + ov * (1.0 - a);
      gl_FragColor = vec4(c, a);                                        // the canvas takes premultiplied colour
    }`;
  function initPost() {
    const sh = (t, src) => {
      const x = gl.createShader(t);
      gl.shaderSource(x, src);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x));
      return x;
    };
    pprog = gl.createProgram();
    gl.attachShader(pprog, sh(gl.VERTEX_SHADER, PVS));
    gl.attachShader(pprog, sh(gl.FRAGMENT_SHADER, PFS));
    gl.linkProgram(pprog);
    for (const k of ['u_scene', 'u_res', 'u_cur', 'u_amp', 'u_time', 'u_hi']) PU[k] = gl.getUniformLocation(pprog, k);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    postBuf = b;
  }
  let postBuf = null;
  let fboDepth = null;
  function ensureFbo() {
    const w = gl.drawingBufferWidth,
      h = gl.drawingBufferHeight;
    if (fbo && w === fw && h === fh) return;
    fw = w;
    fh = h;
    if (!fboTex) fboTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, fboTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (!fbo) fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
    // the word is drawn into this target too, so the pointer does to the letters what it does to the disc
    if (!fboDepth) fboDepth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, fboDepth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fboDepth);
  }

  /* ------------------------------------------------------------ frame governor (keeps it smooth on weak machines) */
  // a phone with four cores or fewer starts in a calmer setting: less detail until the frame times show it can take more
  const WEAK_PHONE = NARROW.matches && (navigator.hardwareConcurrency || 8) <= 4;
  const gov = { q: WEAK_PHONE ? 0.6 : 1, acc: 0, n: 0, fps: 60 };
  function govern(dt) {
    gov.acc += dt;
    gov.n++;
    if (gov.n >= 40) {
      const avg = gov.acc / gov.n;
      gov.fps = Math.round(1 / avg);
      if (avg > 0.024 && gov.q > 0.35) gov.q = Math.max(0.35, gov.q - 0.15);
      else if (avg < 0.0185 && gov.q < 1) gov.q = Math.min(1, gov.q + 0.05);
      gov.acc = 0;
      gov.n = 0;
      // still slow on a dense screen: draw at one pixel per point, once, instead of removing parts of the picture
      if (gov.q <= 0.55 && !gov.lowres && devicePixelRatio > 1) {
        gov.lowres = true;
        size();
      }
    }
  }

  /* ------------------------------------------------------------ the camera path */
  const KEYS = [];
  function buildKeys() {
    KEYS.length = 0;
    KEYS.push([0.0, [0, 0.05, 3.9], [0, 0.0, 0]]);
    KEYS.push([0.1, [0, 0.05, 3.7], [0, 0.0, 0]]);
    KEYS.push([0.2, [0, 0.0, 1.0], [0, 0.0, -2]]);
    KEYS.push([0.28, [0, -0.05, -1.5], [0, -0.05, -6]]);
    MON.forEach((m, n) => {
      const a = [m.cx + m.nx * 4.6, 0.0, m.cz + m.nz * 4.6],
        b = [m.cx + m.nx * 3.7, 0.0, m.cz + m.nz * 3.7],
        t = [m.cx, 0.05, m.cz];
      KEYS.push([S0(n) - 0.03, a, t]);
      KEYS.push([S0(n) + 0.045, b, t]);
    });
    const l = MON[4];
    if (l) KEYS.push([1.0, [l.cx + l.nx * 3.7, 0.0, l.cz + l.nz * 3.7], [l.cx, 0.05, l.cz]]);
  }
  /* While the word holds the stage the camera shoots it like a title sequence: push in on the P, track along the letters
     close and low, then pull back to the whole word before it opens. It starts and ends exactly on the resting view. */
  function shot(act, rest) {
    if (!letters.length) return rest;
    const first = letters[0].cx,
      last = letters[letters.length - 1].cx,
      keys = [
        [0.18, rest[0], rest[1]],
        [0.36, [first - 0.5, LOW - 0.35, FRONT + 2.2], [first + 0.25, LOW + 0.1, FRONT - 0.3]],
        [0.46, [first + 0.35, LOW - 0.2, FRONT + 2.0], [first + 0.75, LOW + 0.05, FRONT - 0.4]],
        [0.62, [last - 0.35, LOW + 0.45, FRONT + 2.1], [last - 0.6, LOW, FRONT - 0.4]],
        [0.74, [0.9, LOW - 1.0, FRONT + 4.9], [0, LOW + 0.2, FRONT - 0.6]],
        [0.84, rest[0], rest[1]],
      ];
    if (act <= keys[0][0] || act >= keys[keys.length - 1][0]) return rest;
    let i = 0;
    while (i < keys.length - 2 && act > keys[i + 1][0]) i++;
    const a = keys[i],
      b = keys[i + 1],
      t = smoother(clamp01((act - a[0]) / (b[0] - a[0])));
    return [a[1].map((v, k) => v + (b[1][k] - v) * t), a[2].map((v, k) => v + (b[2][k] - v) * t)];
  }
  function camAt(s) {
    let i = 0;
    while (i < KEYS.length - 2 && s > KEYS[i + 1][0]) i++;
    const a = KEYS[i],
      b = KEYS[i + 1],
      t = sm(clamp01((s - a[0]) / (b[0] - a[0])));
    const eye = a[1].map((v, k) => v + (b[1][k] - v) * t),
      tgt = a[2].map((v, k) => v + (b[2][k] - v) * t);
    // Between two projects the camera does not cut across the room: it backs off and rises as it swings round, so both
    // screens are seen in the ring for a moment, then it settles in close on the next one.
    if (Math.hypot(b[2][0] - a[2][0], b[2][2] - a[2][2]) > 0.5) {
      const arc = Math.sin(Math.PI * t),
        dx = eye[0] - tgt[0],
        dz = eye[2] - tgt[2],
        len = Math.hypot(dx, dz) || 1;
      eye[0] += (dx / len) * 2.1 * arc;
      eye[2] += (dz / len) * 2.1 * arc;
      eye[1] += 0.42 * arc;
    }
    return [eye, tgt];
  }

  /* ------------------------------------------------------------ the intro: the dark cover cracks like the broken disc,
     light shows through the cracks, and thick shards drift apart past the eye. Real 3D, about four seconds, and a
     click or Escape skips it. */
  const cv = $('#curtain');
  let cg = null,
    IP = null,
    IU = {},
    BP = null,
    BU2 = {},
    sbuf = null,
    sn = 0,
    qbuf = null;
  let raf = 0,
    mode = 'idle',
    t0 = 0,
    downAt = null,
    R = 2,
    wide = 1.6;
  let front = -400;
  const CRACK = 1250,
    TENSE = 650,
    BURST = 2400,
    TOTAL = CRACK + TENSE + BURST;
  const ROT =
    'vec3 rot(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }';
  function initCurtain() {
    if (cg) return true;
    cg = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!cg) return false;
    const make = (vs, fs) => {
      const sh = (type, src) => {
        const x = cg.createShader(type);
        cg.shaderSource(x, src);
        cg.compileShader(x);
        if (!cg.getShaderParameter(x, cg.COMPILE_STATUS)) throw new Error(cg.getShaderInfoLog(x));
        return x;
      };
      const pr = cg.createProgram();
      cg.attachShader(pr, sh(cg.VERTEX_SHADER, vs));
      cg.attachShader(pr, sh(cg.FRAGMENT_SHADER, fs));
      cg.linkProgram(pr);
      if (!cg.getProgramParameter(pr, cg.LINK_STATUS)) throw new Error(cg.getProgramInfoLog(pr));
      return pr;
    };
    const uniforms = (pr, names) => Object.fromEntries(names.map((n) => [n, cg.getUniformLocation(pr, n)]));
    IP = make(
      `attribute vec3 a_p; attribute vec3 a_n; attribute vec3 a_c; attribute float a_rnd; attribute float a_e;
      uniform mat4 u_vp; uniform float u_open; uniform float u_burst; uniform float u_R;
      varying vec3 v_n; varying vec3 v_pos; varying vec2 v_home; varying float v_e; varying float v_k; varying float v_w;
      ${ROT}
      void main() {
        float away = length(a_c.xy) / u_R;
        float wait = away * 0.3 + fract(a_rnd * 7.1) * 0.14;
        float k = clamp((u_burst - wait) / (1.0 - wait), 0.0, 1.0);
        float e = mix(k * k * k, k * k * (3.0 - 2.0 * k), 0.35);                 // leaves slowly, keeps drifting, then goes
        vec3 axis = normalize(vec3(fract(a_rnd * 13.1) - 0.5, fract(a_rnd * 7.3) - 0.5, fract(a_rnd * 3.7) - 0.5) + 0.001);
        float turn = u_open * 0.16 * (fract(a_rnd * 3.3) - 0.5) + e * (1.6 + 3.4 * fract(a_rnd * 9.7));
        vec3 p = a_c + rot(a_p, axis, turn);
        vec2 dir = a_c.xy / max(length(a_c.xy), 0.001);
        p.xy += dir * (u_open * 0.048 * (0.35 + away) + e * (0.9 + fract(a_rnd * 5.3)) * (0.5 + away));
        p.z += u_open * 0.07 * fract(a_rnd * 11.0) + e * (1.3 + 2.4 * fract(a_rnd * 5.9));
        v_n = rot(a_n, axis, turn); v_pos = p; v_home = a_c.xy + a_p.xy; v_e = a_e; v_k = k;
        gl_Position = u_vp * vec4(p, 1.0); v_w = gl_Position.w;
      }`,
      `precision highp float; uniform float u_crack; uniform float u_line; uniform float u_R; uniform float u_time; uniform vec3 u_eye; uniform float u_glow;
      varying vec3 v_n; varying vec3 v_pos; varying vec2 v_home; varying float v_e; varying float v_k; varying float v_w;
      void main() {
        vec3 n = normalize(v_n), view = normalize(u_eye - v_pos);
        vec3 lamp = normalize(vec3(sin(u_time * 0.7) * 0.8 - 0.3, 0.7, 0.75));
        float diff = max(dot(n, lamp), 0.0), spec = pow(max(dot(reflect(-lamp, n), view), 0.0), 22.0);
        vec3 ink = vec3(0.070, 0.038, 0.160), violet = vec3(0.455, 0.267, 0.776), pale = vec3(0.80, 0.70, 0.98), saffron = vec3(0.984, 0.796, 0.184);
        vec3 col;
        if (v_e >= 0.0) {                                                        // the face of a shard
          col = ink * (0.75 + 0.55 * diff) + violet * spec * 0.85 + pale * pow(1.0 - abs(dot(n, view)), 3.0) * 0.55;
          float d = length(v_home), reach = u_crack * u_R * 1.15;
          if (d < reach) {                                                       // a crack racing out, white hot at its tip
            float line = 1.0 - smoothstep(u_line * 0.45, u_line, v_e);
            float tip = 1.0 - smoothstep(0.0, 0.32, reach - d);
            vec3 hot = mix(saffron, vec3(1.0), 0.45), seam = mix(violet, pale, 0.55);
            seam = mix(seam, hot, u_glow * (1.0 - smoothstep(0.1, 1.5, d)));      // the light behind builds from the middle out
            col = mix(col, mix(seam, hot, tip), line);
            col += saffron * 0.34 * u_glow * (1.0 - smoothstep(0.0, u_line * 7.0, v_e)) * (1.0 - smoothstep(0.1, 1.2, d));   // and spills onto the edges
          }
        } else {                                                                 // its thickness
          col = mix(violet * 0.55, violet, diff) + pale * spec;
        }
        col += saffron * 0.10 * spec;
        float a = (1.0 - smoothstep(0.82, 1.0, v_k)) * smoothstep(0.15, 0.95, v_w);
        gl_FragColor = vec4(col * a, a);
      }`,
    );
    IU = uniforms(IP, ['u_vp', 'u_open', 'u_burst', 'u_R', 'u_crack', 'u_line', 'u_time', 'u_eye', 'u_glow']);
    // the light behind the cover, which shows only through the cracks before it gives way to the page
    BP = make(
      'attribute vec2 a; varying vec2 v; void main() { v = a; gl_Position = vec4(a, 0.0, 1.0); }',
      `precision mediump float; uniform float u_light; uniform float u_cover; uniform float u_aspect; varying vec2 v;
      void main() {
        float r = length(vec2(v.x * u_aspect, v.y));
        vec3 dark = vec3(0.047, 0.024, 0.11);
        vec3 lit = mix(vec3(1.0, 0.95, 0.78), mix(vec3(0.984, 0.796, 0.184), vec3(0.455, 0.267, 0.776), smoothstep(0.15, 0.9, r)), smoothstep(0.0, 0.35, r));
        vec3 col = mix(dark, lit, u_light * (1.0 - smoothstep(0.2, 2.1, r)));
        gl_FragColor = vec4(col * u_cover, u_cover);
      }`,
    );
    BU2 = uniforms(BP, ['u_light', 'u_cover', 'u_aspect']);
    qbuf = cg.createBuffer();
    cg.bindBuffer(cg.ARRAY_BUFFER, qbuf);
    cg.bufferData(cg.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), cg.STATIC_DRAW);
    sbuf = cg.createBuffer();
    return true;
  }
  // break the cover into pieces: rays and rings from the middle, shaken, so no two shards match
  function setup() {
    const dpr2 = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(innerWidth * dpr2);
    cv.height = Math.round(innerHeight * dpr2);
    wide = innerWidth / innerHeight;
    R = Math.hypot(wide, 1) + 0.25;
    const N = 17,
      rings = [0, 0.075, 0.17, 0.3, 0.47, 0.68, 0.9, 1.12],
      THICK = 0.05;
    const turn = Array.from({ length: N }, (_, i) => ((i + (Math.random() - 0.5) * 0.6) / N) * Math.PI * 2);
    const pts = rings.map((r) =>
      turn.map((a) => {
        const inner = r > 0 && r < 1,
          k = inner ? 1 + (Math.random() - 0.5) * 0.32 : 1,
          wob = inner ? (Math.random() - 0.5) * 0.17 : 0;
        return [Math.cos(a + wob) * r * R * k, Math.sin(a + wob) * r * R * k];
      }),
    );
    const data = [];
    for (let k = 0; k < rings.length - 1; k++)
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        const quad = k ? [pts[k][i], pts[k + 1][i], pts[k + 1][j], pts[k][j]] : [pts[0][i], pts[1][i], pts[1][j]];
        for (const poly of k > 1 && Math.random() < 0.65
          ? [
              [quad[0], quad[1], quad[2]],
              [quad[0], quad[2], quad[3]],
            ]
          : [quad]) {
          const mx = poly.reduce((a, p) => a + p[0], 0) / poly.length,
            my = poly.reduce((a, p) => a + p[1], 0) / poly.length,
            rnd = Math.random();
          const push = (x, y, z, nx, ny, nz, e) => data.push(x - mx, y - my, z, nx, ny, nz, mx, my, 0, rnd, e);
          for (let v = 0; v < poly.length; v++) {
            const a = poly[v],
              b = poly[(v + 1) % poly.length],
              len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (len < 1e-5) continue;
            const high = Math.abs((b[0] - a[0]) * (a[1] - my) - (a[0] - mx) * (b[1] - a[1])) / len; // middle to this edge
            push(mx, my, 0, 0, 0, 1, high);
            push(a[0], a[1], 0, 0, 0, 1, 0);
            push(b[0], b[1], 0, 0, 0, 1, 0);
            push(mx, my, -THICK, 0, 0, -1, high);
            push(b[0], b[1], -THICK, 0, 0, -1, 0);
            push(a[0], a[1], -THICK, 0, 0, -1, 0);
            let nx = (b[1] - a[1]) / len,
              ny = -(b[0] - a[0]) / len;
            if (nx * ((a[0] + b[0]) / 2 - mx) + ny * ((a[1] + b[1]) / 2 - my) < 0) {
              nx = -nx;
              ny = -ny;
            }
            for (const [p, z] of [
              [a, 0],
              [b, 0],
              [b, -THICK],
              [a, 0],
              [b, -THICK],
              [a, -THICK],
            ])
              push(p[0], p[1], z, nx, ny, 0, -1);
          }
        }
      }
    cg.bindBuffer(cg.ARRAY_BUFFER, sbuf);
    cg.bufferData(cg.ARRAY_BUFFER, new Float32Array(data), cg.STATIC_DRAW);
    sn = data.length / 11;
  }
  const attribs = (pr, list, stride) =>
    list.map(([name, size, off]) => {
      const i = cg.getAttribLocation(pr, name);
      cg.enableVertexAttribArray(i);
      cg.vertexAttribPointer(i, size, cg.FLOAT, false, stride, off);
      return i;
    });
  const quiet = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  function drawCurtain(ms) {
    const crack = clamp01((ms - 120) / CRACK),
      open = quiet(clamp01((ms - CRACK * 0.8) / (TENSE + CRACK * 0.2))),
      burst = clamp01((ms - CRACK - TENSE) / BURST);
    const w = cv.width,
      h = cv.height;
    cg.viewport(0, 0, w, h);
    cg.clearColor(0, 0, 0, 0);
    cg.clear(cg.COLOR_BUFFER_BIT | cg.DEPTH_BUFFER_BIT);
    cg.enable(cg.BLEND);
    cg.blendFunc(cg.ONE, cg.ONE_MINUS_SRC_ALPHA);
    cg.disable(cg.DEPTH_TEST);

    cg.useProgram(BP);
    cg.bindBuffer(cg.ARRAY_BUFFER, qbuf);
    let on = attribs(BP, [['a', 2, 0]], 8);
    cg.uniform1f(BU2.u_light, open * (1 - clamp01(burst * 2.2)));
    cg.uniform1f(BU2.u_cover, 1 - quiet(clamp01(burst / 0.3)));
    cg.uniform1f(BU2.u_aspect, wide);
    cg.drawArrays(cg.TRIANGLES, 0, 3);
    on.forEach((i) => cg.disableVertexAttribArray(i));

    // the camera eases in while the cracks run, so the whole cover feels heavy
    const dist = 1 / Math.tan(0.4) + 0.16 * (1 - quiet(clamp01(ms / (CRACK + TENSE))));
    const eye = [Math.sin(ms / 1900) * 0.04, Math.cos(ms / 2300) * 0.03, dist];
    const vp = new Float32Array(M.mul(M.persp(0.8, w / h, 0.05, 20), M.look(eye, [0, 0, 0])));
    cg.enable(cg.DEPTH_TEST);
    cg.depthFunc(cg.LEQUAL);
    cg.useProgram(IP);
    cg.bindBuffer(cg.ARRAY_BUFFER, sbuf);
    on = attribs(
      IP,
      [
        ['a_p', 3, 0],
        ['a_n', 3, 12],
        ['a_c', 3, 24],
        ['a_rnd', 1, 36],
        ['a_e', 1, 40],
      ],
      44,
    );
    cg.uniformMatrix4fv(IU.u_vp, false, vp);
    cg.uniform1f(IU.u_open, open);
    cg.uniform1f(IU.u_burst, burst);
    cg.uniform1f(IU.u_R, R);
    cg.uniform1f(IU.u_crack, crack * crack * (3 - 2 * crack));
    cg.uniform1f(IU.u_line, 0.0042 + open * 0.002);
    cg.uniform1f(IU.u_time, ms / 1000);
    cg.uniform1f(IU.u_glow, open * (1 - clamp01(burst * 3)));
    cg.uniform3fv(IU.u_eye, eye);
    cg.drawArrays(cg.TRIANGLES, 0, sn);
    on.forEach((i) => cg.disableVertexAttribArray(i));

    cg.disable(cg.DEPTH_TEST);
    on.forEach((i) => cg.disableVertexAttribArray(i));

    // film bars, which slide away as the page arrives
    const bar = Math.round(h * 0.075 * quiet(clamp01(ms / 500)) * (1 - quiet(clamp01((ms - (TOTAL - 900)) / 900))));
    if (bar > 0) {
      cg.enable(cg.SCISSOR_TEST);
      cg.clearColor(0.016, 0.008, 0.04, 1);
      for (const y of [0, h - bar]) {
        cg.scissor(0, y, w, bar);
        cg.clear(cg.COLOR_BUFFER_BIT);
      }
      cg.disable(cg.SCISSOR_TEST);
    }
  }
  function frameAuto(now) {
    if (mode !== 'auto') return;
    const ms = now - t0;
    drawCurtain(ms);
    cv.style.background = '';
    front = -400 + (innerWidth + 1300) * clamp01((ms - CRACK - TENSE) / (BURST * 0.8)); // the disc gathers as the cover leaves
    if (ms >= TOTAL) {
      finish(false);
      return;
    }
    raf = requestAnimationFrame(frameAuto);
  }
  function play() {
    cancelAnimationFrame(raf);
    body.dataset.curtain = '';
    front = -400;
    if (state.reduce) {
      finish(false);
      return;
    }
    try {
      if (!initCurtain()) {
        finish(false);
        return;
      }
    } catch (err) {
      console.error(err);
      finish(false);
      return;
    }
    setup();
    mode = 'auto';
    downAt = null;
    t0 = performance.now();
    raf = requestAnimationFrame(frameAuto);
    say('Intro playing. Press Escape to skip.');
  }
  function finish(fade) {
    cancelAnimationFrame(raf);
    mode = 'idle';
    cv.style.background = '';
    const from = front,
      t1 = performance.now();
    (function tw(n) {
      const t = Math.min(1, (n - t1) / 650);
      front = from + (innerWidth + 900 - from) * t;
      if (t < 1) requestAnimationFrame(tw);
    })(t1);
    if (!fade) {
      body.dataset.curtain = 'done';
      return;
    }
    body.dataset.curtain = 'fade';
    setTimeout(() => {
      if (mode === 'idle') body.dataset.curtain = 'done';
    }, 420);
  }
  cv.addEventListener('pointerdown', (e) => {
    downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  cv.addEventListener('pointerup', (e) => {
    if (downAt && performance.now() - downAt.t < 350 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 8) {
      finish(true);
      say('Intro skipped.');
    }
    downAt = null;
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mode !== 'idle') {
      finish(true);
      say('Intro skipped.');
    }
  });

  /* ------------------------------------------------------------ the metal: a brushed, blurred, grainy sheet behind everything */
  const mcv = $('#metal'),
    mgl = root.dataset.home === '3d' ? mcv.getContext('webgl', { antialias: false }) : null;
  let mprog = null,
    mU = {};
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
    const sh = (t, src) => {
      const x = mgl.createShader(t);
      mgl.shaderSource(x, src);
      mgl.compileShader(x);
      if (!mgl.getShaderParameter(x, mgl.COMPILE_STATUS)) throw new Error(mgl.getShaderInfoLog(x));
      return x;
    };
    mprog = mgl.createProgram();
    mgl.attachShader(mprog, sh(mgl.VERTEX_SHADER, MVS));
    mgl.attachShader(mprog, sh(mgl.FRAGMENT_SHADER, MFS));
    mgl.linkProgram(mprog);
    mgl.useProgram(mprog);
    for (const k of ['u_res', 'u_time', 'u_mouse', 'u_scroll', 'u_bg', 'u_body', 'u_hi', 'u_sp'])
      mU[k] = mgl.getUniformLocation(mprog, k);
    const b = mgl.createBuffer();
    mgl.bindBuffer(mgl.ARRAY_BUFFER, b);
    mgl.bufferData(mgl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), mgl.STATIC_DRAW);
    const a = mgl.getAttribLocation(mprog, 'a');
    mgl.enableVertexAttribArray(a);
    mgl.vertexAttribPointer(a, 2, mgl.FLOAT, false, 0, 0);
  }
  function drawMetal(now, mood, s) {
    if (!mprog) return;
    const w = Math.max(2, Math.round(innerWidth * 0.5)),
      h = Math.max(2, Math.round(innerHeight * 0.5));
    if (mcv.width !== w || mcv.height !== h) {
      mcv.width = w;
      mcv.height = h;
    }
    const dark = state.theme === 'dark';
    mgl.viewport(0, 0, w, h);
    mgl.uniform2f(mU.u_res, w, h);
    mgl.uniform1f(mU.u_time, now / 1000);
    mgl.uniform2f(mU.u_mouse, mouse.lx, mouse.ly);
    mgl.uniform1f(mU.u_scroll, s);
    mgl.uniform3fv(mU.u_bg, mood.bg);
    mgl.uniform3fv(mU.u_body, mixc(mood.bg, mood.accent2, dark ? 0.3 : 0.14));
    mgl.uniform3fv(mU.u_hi, dark ? mixc(mood.text, mood.accent2, 0.35) : mixc(mood.text, mood.accent2, 0.5));
    mgl.uniform3fv(mU.u_sp, mood.accent);
    mgl.drawArrays(mgl.TRIANGLES, 0, 3);
  }

  /* ------------------------------------------------------------ main loop */
  const mouse = { x: 5, y: 5, tx: 5, ty: 5, sp: 0, lx: 0, ly: 0, moved: false };
  // the pointer is read against the picture's own box, not the window size, so a phone's address bar growing and shrinking
  // can never move the trail away from the finger
  let stageBox = { left: 0, top: 0, width: innerWidth || 1, height: innerHeight || 1 };
  const measureStage = () => {
    const r = $('#gl')?.getBoundingClientRect();
    if (r && r.width && r.height) stageBox = r;
  };
  measureStage();
  addEventListener('resize', measureStage);
  window.visualViewport?.addEventListener('resize', measureStage);
  window.visualViewport?.addEventListener('scroll', measureStage);
  const toNdc = (e) => [
    ((e.clientX - stageBox.left) / stageBox.width) * 2 - 1,
    -(((e.clientY - stageBox.top) / stageBox.height) * 2 - 1),
  ];
  addEventListener('pointermove', (e) => {
    mouse.moved = true;
    [mouse.tx, mouse.ty] = toNdc(e);
  });
  const shock = { x: 0, y: 0, t0: 0 };
  addEventListener('pointerdown', (e) => {
    if (mode !== 'idle' || e.target.closest('button,a,aside,header,.win')) return;
    [shock.x, shock.y] = toNdc(e);
    shock.t0 = performance.now();
  });
  let sTarget = 0,
    sVel = 0,
    sFil = 0,
    sCur = 0,
    tPrev = performance.now(),
    dpr = 1,
    lastChap = -1,
    announceTimer = 0;
  const scrollMax = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  addEventListener(
    'scroll',
    () => {
      sTarget = scrollY / scrollMax();
      if (scrollY !== lastY) dir = scrollY > lastY ? 1 : -1;
      lastY = scrollY;
      clearTimeout(restTimer);
      restTimer = setTimeout(rest, 450);
    },
    { passive: true },
  );
  // Each project is a stop: when the scrolling pauses inside the walk, the page glides on to the screen being approached.
  let restTimer = 0,
    lastY = 0,
    dir = 0,
    held = false;
  for (const [on, off] of [
    ['pointerdown', 'pointerup'],
    ['touchstart', 'touchend'],
  ]) {
    addEventListener(on, () => (held = true), { passive: true });
    addEventListener(off, () => (held = false), { passive: true });
  }
  /* Each project is a stop. When the scrolling pauses, the page eases on to the nearest stop, or to the next one when you
     had pushed past the edge of a plateau. It is our own ease, so a touch, the wheel or a key takes over at once. */
  let settleRaf = 0;
  const cancelSettle = () => {
    cancelAnimationFrame(settleRaf);
    settleRaf = 0;
  };
  function settleTo(y) {
    cancelSettle();
    const y0 = scrollY,
      dist = y - y0;
    if (state.reduce) return scrollTo({ top: y, behavior: 'instant' });
    if (Math.abs(dist) < 2) return;
    const dur = clamp(300 + (Math.abs(dist) / innerHeight) * 150, 360, 950),
      t0 = performance.now();
    const step = (n) => {
      const k = clamp((n - t0) / dur, 0, 1),
        e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      scrollTo({ top: y0 + dist * e, behavior: 'instant' });
      settleRaf = k < 1 ? requestAnimationFrame(step) : 0;
    };
    settleRaf = requestAnimationFrame(step);
  }
  for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
    addEventListener(ev, cancelSettle, { passive: true });
  /* A swipe is a step on a touch screen. A flick that stops early used to fall back to the project it started on, so it had to
     be repeated; now a decisive swipe (36 pixels, or a quick flick) goes exactly one project forward or back. A slow drag
     still follows the finger and the page settles on the nearest stop as before. */
  let tStart = null;
  addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return void (tStart = null);
      const t = e.touches[0];
      tStart = { x: t.clientX, y: t.clientY, at: performance.now(), a: p2 ? p2At(scrollY / scrollMax()) : -1 };
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    (e) => {
      const s = tStart;
      tStart = null;
      // standing on the first project the reading position can come out a hair below 0, because the scroll position is a whole
      // pixel; with a strict 0 the first swipe was thrown away on some page heights (390 by 844 with a 330 pixel footer)
      if (!s || !p2 || root.dataset.home !== '3d' || mode !== 'idle' || state.reduce || s.a < -0.02) return;
      const t = e.changedTouches[0],
        dy = s.y - t.clientY,
        dx = s.x - t.clientX,
        v = Math.abs(dy) / Math.max(performance.now() - s.at, 1);
      if (Math.abs(dy) < Math.abs(dx) * 1.2 || (Math.abs(dy) < 36 && v < 0.35)) return;
      const goal = Math.round(s.a) + (dy > 0 ? 1 : -1);
      if (goal < 0 || goal > 5) return; // past the ends the page scrolls on as usual
      dir = dy > 0 ? 1 : -1;
      clearTimeout(restTimer);
      settleTo(stopP(goal) * scrollMax());
    },
    { passive: true },
  );
  function rest() {
    if (held || root.dataset.home !== '3d' || !p2 || mode !== 'idle') return;
    const a = p2At(scrollY / scrollMax());
    if (a <= -0.69 || a >= 5) return; // the word and the way out stay free
    if (a < 0) return settleTo(a > -0.35 ? stopP(0) * scrollMax() : ACT1 * scrollMax());
    const n = Math.round(a);
    if (Math.abs(a - n) < 0.01) return;
    // a push past the edge of a plateau finishes the move in the direction you were going
    const goal = Math.abs(a - n) > 0.12 ? (dir > 0 ? Math.ceil(a) : Math.floor(a)) : n;
    settleTo(stopP(clamp(goal, 0, 5)) * scrollMax());
  }
  const intro = $('#intro'),
    rail = $('#rail'),
    p2host = $('#p2');
  // the pictures P2 shows: Kanvaz follows the theme, the rest are the same in both
  const p2Images = () =>
    CH.map((c, i) => (i === 0 && state.theme === 'light' ? '/assets/kanvaz/kanvaz-showcase-light.webp' : c.img));
  let announceOn = false;
  function startP2() {
    p2 = createP2({
      host: p2host,
      items: CH.map((c, i) => ({
        name: c.name,
        sub: c.sub,
        img: p2Images()[i],
        tag: links[i]?.dataset.tag || '',
        facts: (links[i]?.dataset.facts || '').split('|').filter(Boolean),
        href: links[i]?.getAttribute('href') || '/work/',
      })),
      pal: hexPal,
      onStop: (i) => {
        links.forEach((a, k) => a.setAttribute('aria-current', String(k === i)));
        if (!announceOn) return;
        clearTimeout(announceTimer); // wait for the scroll to settle, so passing projects are not all read out
        announceTimer = setTimeout(
          () =>
            say(
              i < CH.length
                ? `${CH[i].name}, project ${i + 1} of ${CH.length}. ${CH[i].sub}.`
                : 'The rest of the site.',
            ),
          600,
        );
      },
    });
    announceOn = true;
    if (location.search.includes('debug')) window.__p2 = p2;
  }
  // the frame readout is for testing only: open the page with ?debug to see it
  const meter = location.search.includes('debug')
    ? Object.assign(document.createElement('p'), { className: 'meter' })
    : null;
  if (meter) {
    meter.style.whiteSpace = 'pre';
    document.body.appendChild(meter);
  }
  const sv = (el, k, v) => el.style.setProperty(k, v);
  function size() {
    dpr = Math.min(devicePixelRatio || 1, gov.lowres ? 1 : 2);
    const c = $('#gl');
    c.width = Math.round(innerWidth * dpr);
    c.height = Math.round(innerHeight * dpr);
  }
  addEventListener('resize', () => {
    if (!gl) return;
    size();
    if (mode !== 'idle') play();
  });

  function moodAt(s) {
    // the hero palette first, then each chapter's palette as the camera passes
    const c0 = S0(0);
    if (s <= c0) return blendVec(HERO, PV[0], sm(clamp01((s - 0.12) / (c0 - 0.12))));
    const c = (s - c0) / GAP;
    if (c >= 4) return PV[4];
    const i = Math.floor(c);
    return blendVec(PV[i], PV[i + 1], sm(clamp01((c - i - 0.35) / 0.65)));
  }

  const TRACE = location.search.includes('debug') ? (window.__trace = []) : null;
  const calmSkip = skipper();
  function loop(now) {
    requestAnimationFrame(loop);
    // With the camera at rest, nothing playing and nobody touching the page, the scene only breathes: every second frame is enough
    // (calm.js). tPrev is left alone on a skipped frame, so the next drawn one gets the time of both.
    const atRest =
      ready &&
      mode === 'idle' &&
      !state.reduce &&
      Math.abs(sTarget - sCur) < 0.0001 &&
      Math.abs(sVel) < 0.001 &&
      (!shock.t0 || now - shock.t0 > 5300);
    if (atRest && calmSkip(now)) return;
    const dt = Math.min(0.05, (now - tPrev) / 1000);
    tPrev = now;
    govern(atRest ? dt / stride(now) : dt); // the governor reads frame time, so it is told the time of one frame
    const T = state.reduce ? 4000 : now; // with motion off, time stands still
    if (TRACE) TRACE.push([now - dt * 1000, sCur]); // ?debug keeps every frame's camera position for the frame by frame test
    if (state.reduce) sCur = sTarget;
    else {
      if (sCur < ACT1) {
        // the word reveal plays at the pace it always has
        const d = Math.max(-CAP * dt, Math.min(CAP * dt, (sTarget - sCur) * (1 - Math.pow(0.0008, dt))));
        sCur += d;
        sVel = d / dt;
        sFil = sCur;
      } else {
        /* After the reveal the camera is tied to your scroll: a short soft ease behind it, so it stops when you stop and
           never plays on by itself. The slowness is in the distance: every move has a long stretch of scroll to itself. */
        const most = 0.1,
          k = 34,
          c = 2 * Math.sqrt(k);
        sFil += (sTarget - sFil) * (1 - Math.exp(-dt / 0.16)); // the goal is eased first, so a move starts gently
        sVel = clamp(sVel + (k * (sFil - sCur) - c * sVel) * dt, -most, most);
        sCur += sVel * dt;
        if (Math.abs(sTarget - sCur) < 0.00003 && Math.abs(sVel) < 0.0004 && Math.abs(sTarget - sFil) < 0.00003) {
          sCur = sFil = sTarget;
          sVel = 0;
        }
      }
    }
    const nx = mouse.x,
      ny = mouse.y;
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.pow(0.001, dt));
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.pow(0.001, dt));
    mouse.sp += (Math.min(1, Math.hypot(mouse.x - nx, mouse.y - ny) * 14) - mouse.sp) * 0.2;
    const s = camS(sCur);
    const mood = HERO ? moodAt(s) : null;
    let tint = mood; // the page colours: the word keeps the hero palette, the page follows the world on top
    const act = clamp01((sCur - ACT0) / (ACT1 - ACT0)); // 0 at the hero, 1 when the word has turned
    // P2: the worlds. Their colours blend with the page, and once a world covers the screen the 3D below stops drawing.
    let covered = false;
    const t2 = p2At(sTarget);
    if (p2 && t2 > -0.69) {
      p2host.setAttribute('data-on', '');
      const r = p2.frame(now, dt, t2, {
        pointer:
          mouse.moved && !state.reduce && !NARROW.matches
            ? { x: clamp(mouse.tx, -1, 1), y: clamp(mouse.ty, -1, 1) }
            : null,
      });
      covered = r.covers;
      if (mood) {
        const j = clamp(Math.floor(r.at), 0, CH.length);
        tint = r.at < 0 ? blendVec(mood, PV[0], r.g) : j < CH.length ? blendVec(PV[j], PV[j + 1], r.g) : PV[CH.length];
      }
    } else if (p2) p2host.removeAttribute('data-on');
    if (tint) {
      for (const k of ['bg', 's2', 'text', 'muted', 'faint', 'accent', 'accent2']) sv(root, '--' + k, css(tint[k]));
      if (!covered) drawMetal(T, mood, s);
    }
    sv(intro, '--io', Math.max(0, 1 - s * 14).toFixed(3));
    intro.inert = 1 - s * 14 < 0.5; // its links are never focusable while it is invisible
    sv(rail, '--ro', sm(clamp01((s - 0.26) / 0.08)).toFixed(3));
    body.toggleAttribute('data-walk', t2 > -0.3);
    if (!ready || covered) return;
    const lt =
      mouse.moved && !state.reduce
        ? [Math.max(-1, Math.min(1, mouse.tx)), Math.max(-1, Math.min(1, mouse.ty))]
        : [0, 0];
    mouse.lx += (lt[0] - mouse.lx) * (1 - Math.pow(0.02, dt));
    mouse.ly += (lt[1] - mouse.ly) * (1 - Math.pow(0.02, dt));
    let [eye, tgt] = state.reduce || act <= 0 || act >= 1 ? camAt(s) : shot(act, camAt(s));
    // an upright screen is narrow: the camera stands further back so a screen and the word keep their width
    const aspect = innerWidth / innerHeight,
      chapterBack = aspect < 1.6 ? Math.min(2.2, Math.pow(1.6 / aspect, 0.62)) : 1;
    // the opening frame shows the whole word: stand back further there, and ease to the chapter distance as the word turns
    const wordBack = aspect < 1.6 ? Math.min(3.2, Math.pow(1.6 / aspect, 0.9)) : 1,
      back = chapterBack + (wordBack - chapterBack) * (1 - sm(clamp01(act / 0.18)));
    const e = [
      tgt[0] + (eye[0] - tgt[0]) * back + mouse.lx * 0.16,
      tgt[1] + (eye[1] - tgt[1]) * back + mouse.ly * 0.09,
      tgt[2] + (eye[2] - tgt[2]) * back,
    ];
    // upright: lift the picture into the upper part of the window, the title strip takes the lower part
    if (aspect < 0.85) {
      const drop =
        0.28 * 0.4346 * Math.hypot(e[0] - tgt[0], e[1] - tgt[1], e[2] - tgt[2]) * sm(clamp01((s - 0.2) / 0.1));
      e[1] -= drop;
      tgt = [tgt[0], tgt[1] - drop, tgt[2]];
    }
    // while the hero waits the camera breathes: a slow push in and out, a drift to one side, the way a film holds a title
    if (!state.reduce) {
      const calm = 1 - sm(clamp01(act / 0.1)),
        tt = T / 1000;
      e[0] += Math.sin(tt * 0.21) * 0.32 * calm;
      e[1] += Math.cos(tt * 0.17) * 0.12 * calm;
      e[2] += Math.sin(tt * 0.13) * 0.34 * calm;
    }
    const vp = M.mul(M.persp(0.82, aspect, 0.1, 90), M.look(e, tgt));
    const oth = sm(clamp01((s - 0.1) / 0.12));
    ensureFbo();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.enable(gl.BLEND);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const mv = new Float32Array(vp),
      unit = dpr * (innerHeight / 900),
      q = gov.q;
    // the letters go into the same picture as the disc and the dust, below them, so the pointer tears and ripples the word
    // exactly as it does the disc (the pass at the end moves the rows of this picture round the pointer)
    eyeNow = e;
    drawWord(mv, mood, act, s);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    around(new Float32Array(vp), s, T / 1000, false); // the name rows and the cut-outs behind
    gl.useProgram(sp);
    gl.uniformMatrix4fv(V.u_mvp, false, mv);
    gl.uniform1f(V.u_oth, oth);
    // screens first, far to near. Each project's screen arrives its own way (the mode is the project number).
    gl.useProgram(sp);
    gl.uniformMatrix4fv(V.u_mvp, false, mv);
    gl.uniform1f(V.u_oth, oth);
    const aA = gl.getAttribLocation(sp, 'a_pos'),
      aU = gl.getAttribLocation(sp, 'a_uv'),
      aCt = gl.getAttribLocation(sp, 'a_ctr'),
      aT = gl.getAttribLocation(sp, 'a_tile');
    for (let n = 4; n >= 0 && oth > 0.005; n--) {
      const sc = screens[n];
      if (!sc) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, sc.vb);
      gl.enableVertexAttribArray(aA);
      gl.vertexAttribPointer(aA, 3, gl.FLOAT, false, 44, 0);
      gl.enableVertexAttribArray(aU);
      gl.vertexAttribPointer(aU, 2, gl.FLOAT, false, 44, 12);
      gl.enableVertexAttribArray(aCt);
      gl.vertexAttribPointer(aCt, 3, gl.FLOAT, false, 44, 20);
      gl.enableVertexAttribArray(aT);
      gl.vertexAttribPointer(aT, 3, gl.FLOAT, false, 44, 32);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sc.tex);
      gl.uniform1i(V.u_tex, 0);
      gl.uniform1f(
        V.u_reveal,
        state.reduce ? (s > S0(n) - 0.08 ? 1 : 0) : sm(clamp01(n ? (s - (S0(n) - 0.12)) / 0.09 : (s - 0.11) / 0.18)),
      );
      gl.uniform1f(V.u_leave, n < 4 && !state.reduce ? clamp01((s - (S0(n) + 0.055)) / 0.075) : 0);
      gl.uniform1f(V.u_mode, n);
      gl.uniform3fv(V.u_right, sc.right);
      gl.uniform3f(V.u_up, 0, 1, 0);
      gl.uniform3fv(V.u_nrm, sc.nrm);
      gl.uniform3fv(V.u_mid, sc.mid);
      gl.uniform3fv(V.u_tint, PV[n].accent);
      gl.uniform1f(V.u_fx, n);
      gl.uniform1f(V.u_live, state.reduce ? 0 : clamp01(1 - Math.abs(s - (S0(n) + 0.012)) / 0.1));
      gl.uniform1f(V.u_clock, T / 1000);
      gl.uniform1f(V.u_soft, state.reduce ? 0 : clamp01((Math.abs(s - (S0(n) + 0.012)) - 0.022) / 0.06));
      gl.drawArrays(gl.TRIANGLES, 0, sc.count);
    }
    around(mv, s, T / 1000, true); // the cut-outs in front
    // points
    gl.useProgram(pp);
    gl.uniformMatrix4fv(U.u_mvp, false, mv);
    gl.uniform2f(U.u_res, innerWidth, innerHeight);
    gl.uniform2f(U.u_mouse, mouse.x, mouse.y);
    gl.uniform1f(U.u_mspeed, mouse.sp);
    gl.uniform1f(U.u_time, T / 1000);
    gl.uniform1f(U.u_front, front);
    gl.uniform1f(U.u_oth, oth);
    const c0 = mixc(mood.bg, mood.accent2, 0.42),
      c1 = mixc(mood.accent2, mood.text, 0.45);
    gl.uniform3fv(U.u_c0, c0);
    gl.uniform3fv(U.u_c1, c1);
    gl.uniform3fv(U.u_ac, mood.accent);
    gl.uniform3fv(U.u_ac2, mood.accent2);
    gl.uniform1f(U.u_pxu, (gl.drawingBufferHeight * 0.5) / Math.tan(0.41));
    gl.uniform1f(U.u_cell, CELL_WORLD * 1.12);
    gl.uniform1f(U.u_near, sm(clamp01((3.7 - eye[2]) / 1.9)));
    const sh = shock.t0 && !state.reduce ? (now - shock.t0) / 1000 : -1;
    gl.uniform3f(U.u_shock, shock.x, shock.y, sh >= 0 && sh < 5.2 ? sh : -1);
    gl.uniform4fv(U.u_shard, SHARDS);
    gl.uniform2f(
      U.u_lean,
      mouse.lx + (state.reduce ? 0 : Math.sin(now / 2600) * 0.1),
      mouse.ly + (state.reduce ? 0 : Math.cos(now / 3300) * 0.07),
    ); // it breathes a little even when the cursor is still

    const aP = gl.getAttribLocation(pp, 'a_pos'),
      aC = gl.getAttribLocation(pp, 'a_col'),
      aR = gl.getAttribLocation(pp, 'a_rnd'),
      aG = gl.getAttribLocation(pp, 'a_rgb');
    // the disc rushes at the camera, grows past the edges of the screen and goes through, and only then does the word turn
    const rush = clamp01(act / 0.24),
      discDim = 1 - sm(clamp01((act - 0.17) / 0.05));
    const drawSet = (st, pass) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, st.buf);
      gl.enableVertexAttribArray(aP);
      gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 40, 0);
      gl.enableVertexAttribArray(aC);
      gl.vertexAttribPointer(aC, 3, gl.FLOAT, false, 40, 12);
      gl.enableVertexAttribArray(aR);
      gl.vertexAttribPointer(aR, 1, gl.FLOAT, false, 40, 24);
      gl.enableVertexAttribArray(aG);
      gl.vertexAttribPointer(aG, 3, gl.FLOAT, false, 40, 28);
      gl.uniform1f(U.u_kind, st.kind);
      gl.uniform1f(U.u_pass, pass);
      const flat = st.kind === 1 ? mood.accent2 : mood.muted;
      gl.uniform3fv(U.u_flat, flat);
      gl.uniform1f(U.u_ps, (st.kind === 0 ? 4.6 : st.kind === 1 ? 7 : 7) * unit);
      gl.uniform1f(U.u_zoff, st.kind === 0 || st.kind === 4 ? 4.1 * rush * rush * rush : 0);
      gl.uniform1f(U.u_dim, st.kind === 0 || st.kind === 4 ? discDim : 1);
      // only the loose grain (0) and dust (3) thin out: they are in random order. The word, disc and floor always draw whole.
      gl.drawArrays(gl.POINTS, 0, st.kind === 0 || st.kind === 3 ? Math.floor(st.n * q) : st.n);
    };
    const byKind = (k) => sets.filter((st) => st.kind === k);
    if (oth > 0.005) for (const st of byKind(1).concat(byKind(3))) drawSet(st, 1); // floor and dust
    if (discDim > 0.005) for (const st of byKind(4).concat(byKind(0))) drawSet(st, 0.5); // the whole disc (pass 0.5 draws every shard)
    // the tear pass: the scene is drawn again to the canvas with rows pushed sideways around the pointer
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pprog);
    gl.bindBuffer(gl.ARRAY_BUFFER, postBuf);
    const pa = gl.getAttribLocation(pprog, 'a');
    gl.enableVertexAttribArray(pa);
    gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fboTex);
    gl.uniform1i(PU.u_scene, 0);
    gl.uniform2f(PU.u_res, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(PU.u_cur, (mouse.x + 1) / 2, (mouse.y + 1) / 2);
    gl.uniform1f(PU.u_amp, 0); // the rows no longer tear: the pointer opens a gap in the letters and moves the disc's points instead
    gl.uniform1f(PU.u_time, T / 1000);
    gl.uniform3fv(PU.u_hi, mood.text);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(pa);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (meter) meter.textContent = `${gov.fps} fps  ·  detail ${Math.round(gov.q * 100)}%\ncamera z ${e[2].toFixed(1)}`;
  }

  /* ------------------------------------------------------------ the header switches */
  new MutationObserver(() => {
    if (state.reduce) finish(false);
  }).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  new MutationObserver(applyPalette).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* ------------------------------------------------------------ start */
  const load = (src) =>
    new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('load ' + src));
      i.src = src;
    });
  // the cracking scene plays every time the main page opens: a first visit, a reload, coming back from another page, or
  // pressing Back. (It used to play once a session; the owner wants the page to always start from the break.)
  const wanted = () => true;
  // a page restored from the back button keeps its old state, so it is loaded again to start from the break
  addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
  });
  const plain = () => {
    root.dataset.home = 'flat';
    body.dataset.curtain = 'done';
    cv.style.background = '';
  };
  async function start() {
    if (!hasGL) {
      plain();
      return;
    }
    const intro = !state.reduce && wanted();
    if (intro) cv.style.background = '#0c061c';
    else body.dataset.curtain = 'done';
    size();
    applyPalette();
    try {
      const t0 = performance.now();
      initMetal();
      performance.measure('home:metal', { start: t0 });
    } catch (err) {
      console.error(err);
    }
    try {
      const t1 = performance.now();
      initGL();
      performance.measure('home:gl', { start: t1 });
    } catch (err) {
      console.error(err);
      hasGL = false;
      plain();
      return;
    }
    requestAnimationFrame(loop);
    try {
      const disc = await load('/assets/home/disc.png');
      // Each step is followed by a short break, so on a slow phone the page can paint and answer a touch between them instead
      // of freezing for half a second (measured: one 471 ms task at 6x CPU). The render loop waits for `ready` before drawing.
      let tt = performance.now();
      const mark = (n) => (performance.measure('home:' + n, { start: tt }), (tt = performance.now()));
      buildWorld();
      mark('world');
      await breath();
      await buildWord();
      mark('word');
      await breath();
      await buildHero(disc);
      mark('hero');
      await breath();
      buildKeys();
      startP2();
      mark('p2');
      ready = true;
      if (!intro) {
        body.dataset.curtain = 'done';
        front = 5000;
      } else play();
    } catch (err) {
      console.error(err);
      finish(false);
    }
  }
  function plainWord() {
    const box = document.getElementById('word'),
      x = document.createElement('canvas').getContext('2d');
    x.font = '400 100px Commune, Impact, sans-serif';
    const m = x.measureText('P4INZ'),
      w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
      h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" focusable="false"><text x="${m.actualBoundingBoxLeft}" y="${m.actualBoundingBoxAscent}" font-family="Commune, Impact, sans-serif" font-size="100">P4INZ</text></svg>`;
  }
  if (root.dataset.home === '3d') start();
  else {
    body.dataset.curtain = 'done';
    document.fonts.load('400 100px Commune').then(plainWord, plainWord);
  }
})();
