/* The Work library. One curved screen at a time, right of centre; scrolling brings the next one in tilted from the
   bottom right and sends the last one off toward the top left, with a water ripple across them as they move.
   Opening a screen flies into it, into a room: three screens on the wall and two benches. Raw WebGL, no libraries. */
import { hasObjects, startObjects } from './feature-objects.js';
import { skipper } from './calm.js';

(() => {
  'use strict';
  const root = document.documentElement;
  // Open /work/?debug to measure a real scroll on a real machine: frame gaps while moving, long frames and picture
  // uploads, with a button that copies the report. Nothing is sent anywhere.
  const debug = location.search.includes('debug') ? recorder() : null;
  let sharp = 1.5; // the highest pixel density the Work screens are drawn at; above this a move costs frames
  let refresh = 16.7, // the screen's own frame time in ms, learned from the fastest frames
    badRuns = 0; // how many windows of 24 frames in a row were slow
  const CLEAN = true; // every screen arrives whole, along one 3D path, instead of in pieces
  // How a screen follows the wheel. The goal moves with the push, is eased (time constant TAU), and a spring (natural
  // frequency OMEGA, critically damped) follows that, so the picture trails the hand by a fraction of a second, starts
  // gently and lands without overshoot. Numbers are re-measured with tools/frame-tests/work-steps.mjs.
  const TAU = 0.24;
  const OMEGA = 3.8;
  const NOTCH_SCREENS = 0.3; // a wheel notch moves this much of a screen at once; the push then settles on a screen
  const LEAD = 1; // the goal never runs further than this many screens ahead of the picture
  const slow = [];
  function recorder() {
    const gaps = [],
      slow = [];
    let uploads = 0,
      fastest = 0,
      was = null;
    const trace = []; // every frame: time and screen position, for the frame by frame test
    window.__trace = trace;
    const box = document.createElement('button');
    box.type = 'button';
    box.style.cssText =
      'position:fixed;right:12px;bottom:12px;z-index:90;padding:10px 12px;white-space:pre;text-align:left;background:#120828;color:#f2ebd5;border:1px solid #fbcb2f;font:12px/1.4 ui-monospace,monospace';
    const report = () => {
      const sorted = [...gaps].sort((x, y) => x - y),
        pick = (q) =>
          sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))].toFixed(1) : '0';
      return [
        `frames ${gaps.length}  median ${pick(0.5)} ms  95% ${pick(0.95)} ms  worst ${pick(1)} ms`,
        `over 20 ms: ${gaps.filter((g) => g > 20).length}  over 33 ms: ${gaps.filter((g) => g > 33).length}  uploads: ${uploads}`,
        `screen ${innerWidth}x${innerHeight} @${devicePixelRatio}`,
        `fastest ${fastest.toFixed(1)} screens/s`,
        ...slow.slice(-8),
      ].join('\n');
    };
    const show = () => (box.textContent = `${report()}\n[click to copy]`);
    box.addEventListener('click', () => navigator.clipboard?.writeText(report()));
    setInterval(show, 500);
    addEventListener('DOMContentLoaded', () => document.body.append(box));
    if (document.body) document.body.append(box);
    return {
      upload: () => uploads++,
      frame(gap, at, time) {
        if (gap > 250) return; // the page was idle, this is not a slow frame
        if (was !== null && gap > 4) fastest = Math.max(fastest, (Math.abs(at - was) * 1000) / gap);
        was = at;
        trace.push([time, at]); // the browser's own frame time, so the speeds are not blurred by when the script ran
        if (trace.length > 6000) trace.shift();
        gaps.push(gap);
        if (gaps.length > 3000) gaps.shift();
        if (gap > 25) slow.push(`${gap.toFixed(0)} ms at card ${at.toFixed(2)}`);
      },
    };
  }
  const $ = (id) => document.getElementById(id);
  const all = JSON.parse($('library').textContent);
  const run = $('run'),
    stage = $('stage'),
    cv = $('lib-gl'),
    index = $('index'),
    cap = $('cap'),
    room = $('room'),
    filters = $('filters');
  const narrow = matchMedia('(max-width: 900px)');
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const say = (t) => window.say?.(t);

  let list = all,
    show = 'All',
    flat = false;
  let p = 0,
    pf = 0, // the goal after it has been eased
    target = 0,
    current = -1,
    vel = 0;
  let mode = 'lib',
    t = 0,
    roomItem = null,
    opener = null;
  const mouse = { x: 0, y: 0, lx: 0, ly: 0, moved: -9999, over: false, px: -999, py: -999 };

  /* ------------------------------------------------------------ matrices, column major */
  const mul = (a, b) => {
    const o = new Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  };
  const persp = (fov, asp, n, f) => {
    const k = 1 / Math.tan(fov / 2);
    return [k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
  };
  const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
  const scale = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
  const rx = (a) => [1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1];
  const ry = (a) => [Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1];
  const rz = (a) => [Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const chain = (...m) => m.reduce(mul);

  /* ------------------------------------------------------------ programs */
  const gl = cv.getContext('webgl', { antialias: true, alpha: false });
  let S, B, SU, BU, grid, gridN, cube;
  const compile = (vs, fs) => {
    const mk = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    return pr;
  };
  const uniforms = (pr, names) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(pr, n)]));
  function initGL() {
    // the screen: a picture tube. It bulges toward the eye and its edges bow outward.
    S = compile(
      `attribute vec2 a_uv; uniform mat4 u_mvp; uniform vec2 u_size; uniform float u_bulge; varying vec2 v_uv;
      void main() {
        vec2 n = vec2(a_uv.x * 2.0 - 1.0, 1.0 - a_uv.y * 2.0);
        vec3 p = vec3(n.x * u_size.x * 0.5 * (1.0 + 0.04 * u_bulge * (1.0 - n.y * n.y)),
                      n.y * u_size.y * 0.5 * (1.0 + 0.085 * u_bulge * (1.0 - n.x * n.x)),
                      u_bulge * u_size.x * 0.07 * (1.0 - 0.6 * n.x * n.x - 0.4 * n.y * n.y));
        v_uv = a_uv; gl_Position = u_mvp * vec4(p, 1.0);
      }`,
      `#ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      uniform sampler2D u_tex; uniform float u_amp; uniform float u_band; uniform float u_time; uniform float u_dim;
      uniform float u_scene; uniform float u_prog; uniform vec2 u_dir; uniform vec3 u_accent; varying vec2 v_uv;
      float h1(float n) { return fract(sin(n * 91.7 + 13.1) * 43758.5453); }
      vec3 T(vec2 q) { return texture2D(u_tex, q).rgb; }
      bool inside(vec2 q) { return q.x >= 0.0 && q.x <= 1.0 && q.y >= 0.0 && q.y <= 1.0; }
      float eo(float t) { t = clamp(t, 0.0, 1.0); return 1.0 - pow(1.0 - t, 3.0); }
      float eio(float t) { t = clamp(t, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
      void main() {
        vec2 uv = v_uv;
        float band = exp(-pow((uv.y - u_band) / 0.16, 2.0));
        float wave = (sin(uv.y * 21.0 + u_time * 4.2) * 0.016 + sin(uv.y * 47.0 - u_time * 6.1) * 0.006) * (0.35 + 0.65 * band);
        uv.x += wave * u_amp;
        uv.y += sin(uv.x * 13.0 + u_time * 3.4) * 0.009 * u_amp * band;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;
        float split = 0.004 * u_amp * band;
        vec3 c = vec3(texture2D(u_tex, uv + vec2(split, 0.0)).r, texture2D(u_tex, uv).g, texture2D(u_tex, uv - vec2(split, 0.0)).b);
        float k = u_prog; vec2 dv = normalize(u_dir + vec2(0.0001, 0.0001));
        if (u_scene > 0.5 && k < 0.999) {
          // a scene: how this project arrives. It is a pure function of k, so it runs forward, backward and under a scrub.
          if (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) > smoothstep(0.0, 0.1, k)) discard;
          int sc = int(u_scene + 0.5); bool hit = false; vec3 acc = u_accent; vec2 q;
          if (sc == 1) {                                                         // board: six pieces drop in one after another
            for (int t = 0; t < 6; t++) {
              float ti = mod(float(t), 3.0), tj = floor(float(t) / 3.0), lp = eo((k - (ti + tj * 3.0) * 0.09) / 0.5);
              if (lp <= 0.0) continue;
              q = uv - dv * (1.0 - lp) * 1.5;
              vec2 lo = vec2(ti / 3.0, tj / 2.0);
              if (q.x >= lo.x && q.x <= lo.x + 0.3334 && q.y >= lo.y && q.y <= lo.y + 0.5001) { c = T(q); hit = true; }
            }
          } else if (sc == 2) {                                                  // beam: a bar of light carries the picture in
            float ext = 0.5 * (abs(dv.x) + abs(dv.y)), s = dot(uv - 0.5, dv) / ext, f = 1.0 - 2.0 * eio(k);
            hit = s >= f; c = T(uv);
            c += acc * 0.35 * exp(-max(s - f, 0.0) * 9.0) * float(hit);
            if (abs(s - f) < 0.014) { c = vec3(1.0); hit = true; }
          } else if (sc == 3) {                                                  // compile: a frame is drawn, then rows print in twelve hard steps
            float st = floor(k * 12.0) / 12.0, de = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
            if (uv.y <= st) { c = T(uv); hit = true; }
            if (de < 0.005) { c = vec3(0.92); hit = true; }
            if (abs(uv.y - st - 1.0 / 12.0) < 0.003 && uv.y > st) { c = acc; hit = true; }
          } else if (sc == 4) {                                                  // pixels: coarse blocks resolve in steps
            float n = 2.0 * exp2(floor(k * 7.0));
            q = k > 0.93 ? uv : (floor(uv * vec2(n * 1.6, n)) + 0.5) / vec2(n * 1.6, n); c = T(q); hit = true;
          } else if (sc == 5) {                                                  // fracture: shards from the arrival side turn and lock
            vec2 gr = vec2(4.0, 3.0), cell = floor(uv * gr);
            for (int dj = -1; dj <= 1; dj++) for (int di = -1; di <= 1; di++) {
              vec2 id = cell + vec2(float(di), float(dj));
              if (id.x < 0.0 || id.y < 0.0 || id.x >= gr.x || id.y >= gr.y) continue;
              for (int tr = 0; tr < 2; tr++) {
                float seed = id.x * 17.0 + id.y * 5.0 + float(tr) * 3.0, lp = eo((k - h1(seed) * 0.4) / 0.55);
                if (lp <= 0.0) continue;
                vec2 off = (dv * 0.9 + vec2(h1(seed + 1.0) - 0.5, h1(seed + 2.0) - 0.5) * 0.7) * (1.0 - lp);
                float ang = (h1(seed + 3.0) - 0.5) * 1.3 * (1.0 - lp), cs = cos(ang), sn = sin(ang);
                vec2 cen = (id + 0.5) / gr, r = uv - off - cen;
                q = vec2(cs * r.x - sn * r.y, sn * r.x + cs * r.y) + cen;
                vec2 lo = q * gr - id;
                if (lo.x >= 0.0 && lo.x <= 1.0 && lo.y >= 0.0 && lo.y <= 1.0 && ((tr == 0) == (lo.x + lo.y <= 1.0))) { c = T(q); hit = true; }
              }
            }
          } else if (sc == 6) {                                                  // vault: two halves close, the seam flashes, a lock dial turns
            float e = eio(k), D = (1.0 - e) * 0.62;
            if (uv.x < 0.5) { q = vec2(uv.x + D, uv.y); if (q.x >= 0.0 && q.x <= 0.5) { c = T(q); hit = true; } }
            else { q = vec2(uv.x - D, uv.y); if (q.x >= 0.5 && q.x <= 1.0) { c = T(q); hit = true; } }
            float fl = smoothstep(0.8, 0.88, k) * (1.0 - smoothstep(0.92, 1.0, k)); vec2 p = (uv - 0.5) * vec2(1.6, 1.0), pr = vec2(cos(k * 9.0), sin(k * 9.0));
            if (hit && abs(uv.x - 0.5) < 0.0035 * fl * 2.0) c = acc;
            if (fl > 0.0 && abs(length(p) - 0.085) < 0.005) { c = acc; hit = true; }
            if (fl > 0.0 && length(p) < 0.085 && abs(p.x * pr.y - p.y * pr.x) < 0.004 && dot(p, pr) > 0.0) { c = acc; hit = true; }
          } else if (sc == 7) {                                                  // boot: the picture rises line by line from the bottom
            float st = floor(eio(k) * 16.0) / 16.0;
            if (1.0 - uv.y <= st) { c = T(uv) * (0.85 + 0.15 * sin(uv.y * 600.0)); hit = true; }
            if (abs((1.0 - uv.y) - st - 1.0 / 16.0) < 0.004 && (1.0 - uv.y) > st) { c = acc; hit = true; }
          } else if (sc == 8) {                                                  // evidence thread: four threads pull tight, the picture unfolds from the middle pin
            float e = eo(k); q = (uv - 0.5) / max(e, 0.03) + 0.5;
            if (inside(q)) { c = T(q); hit = true; }
            for (int i = 0; i < 4; i++) {
              vec2 corner = vec2(mod(float(i), 2.0), floor(float(i) / 2.0)), ab = corner - 0.5, ap = uv - 0.5;
              float tt = clamp(dot(ap, ab) / dot(ab, ab), 0.0, 1.0), dd = length(ap - ab * tt);
              if (dd < 0.003 && tt <= clamp(k * 3.0, 0.0, 1.0) && k < 0.96) { c = acc; hit = true; }
            }
          } else if (sc == 9) {                                                  // film: a strip with sprocket holes runs across and stops on the frame
            float e = eo(k), f = smoothstep(0.76, 1.0, k), fx = uv.x + (1.0 - e) * 1.6 * (dv.x >= 0.0 ? 1.0 : -1.0);
            vec3 strip = vec3(0.035, 0.03, 0.05); hit = true;
            if (uv.y > 0.2 && uv.y < 0.8) { float lc = fract(fx / 0.39) * 0.39; if (lc < 0.36) strip = T(vec2(lc / 0.36, (uv.y - 0.2) / 0.6)); }
            if ((abs(uv.y - 0.16) < 0.018 || abs(uv.y - 0.84) < 0.018) && fract(fx * 30.0) < 0.5) strip = vec3(0.8);
            if (uv.y < 0.14 || uv.y > 0.86) strip = vec3(0.035, 0.03, 0.05);
            c = mix(strip, T(uv), f);
          } else if (sc == 10) {                                                 // iris: an aperture of eight blades opens
            vec2 p = (uv - 0.5) * vec2(1.6, 1.0); float oct = max(max(abs(p.x), abs(p.y)), (abs(p.x) + abs(p.y)) * 0.7071), r = eio(k) * 1.0;
            if (oct <= r) { c = T(uv); hit = true; }
            if (abs(oct - r) < 0.008 && k < 0.97) { c = acc; hit = true; }
          } else if (sc == 11) {                                                 // repair: ten strips slide in, alternating sides
            float bn = floor(uv.y * 10.0), lp = eo((k - bn * 0.05) / 0.5), sg = mod(bn, 2.0) < 1.0 ? 1.0 : -1.0;
            q = uv - vec2(sg * (1.0 - lp) * 0.7, 0.0); if (lp > 0.0 && q.x >= 0.0 && q.x <= 1.0) { c = T(q); hit = true; }
          } else if (sc == 12) {                                                 // curtain: eight panels, each with its slice of the picture
            float col = floor(uv.x * 8.0), ord = dv.x < 0.0 ? 7.0 - col : col, lp = eo((k - ord * 0.07) / 0.5);
            float sg = abs(dv.y) > 0.3 ? sign(dv.y) : (mod(col, 2.0) < 1.0 ? 1.0 : -1.0);
            q = vec2(uv.x, uv.y - sg * (1.0 - lp) * 1.05); if (lp > 0.0 && q.y >= 0.0 && q.y <= 1.0) { c = T(q); hit = true; }
          } else if (sc == 13) {                                                 // prism: red, green and blue copies slide together
            float e = eio(k), m = 0.0; vec3 sm = vec3(0.0);
            q = uv - vec2(-0.09, -0.05) * (1.0 - e); if (inside(q)) { sm.r = T(q).r; m += 1.0; }
            q = uv - vec2(0.06, -0.02) * (1.0 - e); if (inside(q)) { sm.g = T(q).g; m += 1.0; }
            q = uv - vec2(0.02, 0.07) * (1.0 - e); if (inside(q)) { sm.b = T(q).b; m += 1.0; }
            hit = m > 0.0; c = sm;
          } else if (sc == 14) {                                                 // cross: two halves cut on the diagonal meet from opposite corners
            float e = eio(k); vec2 qa = uv - vec2(-0.7, -0.7) * (1.0 - e), qb = uv - vec2(0.7, 0.7) * (1.0 - e);
            if (inside(qa) && qa.x + qa.y <= 1.0) { c = T(qa); hit = true; }
            else if (inside(qb) && qb.x + qb.y > 1.0) { c = T(qb); hit = true; }
            if (hit && abs(uv.x + uv.y - 1.0) < 0.007 && k > 0.85 && k < 0.99) c = acc;
          } else if (sc == 16) {                                                 // glint: a point drops, ripples spread, the widest uncovers the picture
            vec2 p = (uv - 0.5) * vec2(1.6, 1.0); float r = length(p), rr = eo(k) * 1.15;
            if (r <= rr) { c = T(uv); hit = true; }
            for (int i = 1; i <= 3; i++) { float ri = rr - 0.085 * float(i); if (ri > 0.0 && abs(r - ri) < 0.004 && k < 0.97) { c = acc; hit = true; } }
            if (k < 0.6 && min(abs(p.x), abs(p.y)) < 0.004 && max(abs(p.x), abs(p.y)) < 0.14 * sin(k * 5.2)) { c = vec3(1.0); hit = true; }
          } else { hit = true; }
          if (!hit) discard;
        }
        c *= 0.965 + 0.035 * sin(v_uv.y * 900.0);
        vec2 e = min(v_uv, 1.0 - v_uv);
        c *= 0.82 + 0.18 * smoothstep(0.0, 0.09, min(e.x, e.y));
        if (e.x < 0.006 || e.y < 0.009) c = vec3(0.07, 0.05, 0.11);
        gl_FragColor = vec4(c * u_dim, 1.0);
      }`,
    );
    // the room: flat lit boxes, a tiled floor, darkness further from the screens
    B = compile(
      `attribute vec3 a_pos; attribute vec3 a_nrm; uniform mat4 u_vp; uniform mat4 u_model; varying vec3 v_w; varying vec3 v_n;
      void main() { vec4 w = u_model * vec4(a_pos, 1.0); v_w = w.xyz; v_n = normalize(mat3(u_model[0].xyz, u_model[1].xyz, u_model[2].xyz) * a_nrm); gl_Position = u_vp * w; }`,
      `precision mediump float; uniform vec3 u_col; uniform float u_tile; uniform float u_dim; varying vec3 v_w; varying vec3 v_n;
      void main() {
        float lamp = max(0.0, dot(v_n, normalize(vec3(0.0, 1.0, -2.6) - v_w)));
        float near = exp(-length(v_w - vec3(0.0, 0.2, -3.6)) * 0.22);
        vec3 c = u_col * (0.45 + 0.75 * lamp * near + 0.55 * near);
        if (u_tile > 0.5) {
          vec2 g = abs(fract(v_w.xz * 0.9) - 0.5);
          c *= max(g.x, g.y) > 0.485 ? 0.55 : 1.0;
          c += vec3(0.18, 0.12, 0.30) * exp(-pow(v_w.x / 1.5, 2.0)) * exp(-pow((v_w.z + 2.6) / 1.4, 2.0));
        }
        gl_FragColor = vec4(c * u_dim, 1.0);
      }`,
    );
    SU = uniforms(S, [
      'u_mvp',
      'u_size',
      'u_bulge',
      'u_tex',
      'u_amp',
      'u_band',
      'u_time',
      'u_dim',
      'u_scene',
      'u_prog',
      'u_dir',
      'u_accent',
    ]);
    BU = uniforms(B, ['u_vp', 'u_model', 'u_col', 'u_tile', 'u_dim']);
    const g = [],
      NX = 32,
      NY = 20;
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++)
        for (const [a, b] of [
          [0, 0],
          [0, 1],
          [1, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ])
          g.push((i + a) / NX, (j + b) / NY);
    grid = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, grid);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW);
    gridN = g.length / 2;
    const c = [];
    for (const [n, u, v] of [
      [
        [0, 0, 1],
        [1, 0, 0],
        [0, 1, 0],
      ],
      [
        [0, 0, -1],
        [-1, 0, 0],
        [0, 1, 0],
      ],
      [
        [1, 0, 0],
        [0, 0, -1],
        [0, 1, 0],
      ],
      [
        [-1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
      [
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, -1],
      ],
      [
        [0, -1, 0],
        [1, 0, 0],
        [0, 0, 1],
      ],
    ]) {
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1],
      ])
        c.push(...n.map((k, i) => (k + u[i] * a + v[i] * b) * 0.5), ...n);
    }
    cube = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cube);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(c), gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
  }

  /* ------------------------------------------------------------ what is on each screen, drawn once on a canvas */
  const W = 1024,
    H = 640;
  const read = (k) =>
    getComputedStyle(root)
      .getPropertyValue('--' + k)
      .trim();
  let themeKey = null,
    palette = {};
  const colour = (k) => {
    const t = document.documentElement.dataset.theme || '';
    if (t !== themeKey) {
      themeKey = t;
      palette = {};
    }
    return (palette[k] ??= read(k));
  };
  const images = new Map();
  const picture = (src) => {
    if (!images.has(src))
      images.set(
        src,
        new Promise((ok) => {
          const i = new Image();
          i.onerror = () => ok(null);
          i.src = src;
          // decode on a worker thread now, so drawing it later never stops the page to do it
          (i.decode ? i.decode() : new Promise((done) => (i.onload = done))).then(
            () => ok(i),
            () => ok(i.complete && i.naturalWidth ? i : null),
          );
        }),
      );
    return images.get(src);
  };
  const fit = (g, text, max, width) => {
    let size = max;
    do {
      g.font = `400 ${size}px Commune, Impact, sans-serif`;
      size -= 8;
    } while (g.measureText(text).width > width && size > 60);
  };
  const wrap = (g, text, x, y, width, step) => {
    let line = '';
    for (const word of text.split(' ')) {
      if (line && g.measureText(`${line} ${word}`).width > width) {
        g.fillText(line, x, y);
        y += step;
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    g.fillText(line, x, y);
    return y;
  };
  async function face(x, kind) {
    const c = document.createElement('canvas');
    // a little denser on large screens. Every picture has to be sent to the graphics card, so bigger is slower to move
    const k = Math.min(1.25, Math.max(1, (innerWidth * Math.min(devicePixelRatio || 1, 2)) / 1700));
    c.width = Math.round(W * k);
    c.height = Math.round(H * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    g.imageSmoothingQuality = 'high';
    const ink = '#180D32',
      cream = '#F9F2D8',
      violet = '#7444C6';
    const img = kind === 'main' && x.picture ? await picture(x.picture) : null;
    if (img) {
      g.fillStyle = '#0D0A14';
      g.fillRect(0, 0, W, H);
      if (img.naturalWidth / img.naturalHeight > 1.9) {
        // a very wide banner is shown whole
        const s = W / img.naturalWidth;
        g.drawImage(img, 0, (H - img.naturalHeight * s) / 2, W, img.naturalHeight * s);
      } else {
        const k = Math.max(W / img.naturalWidth, H / img.naturalHeight),
          w = img.naturalWidth * k,
          h = img.naturalHeight * k;
        g.drawImage(img, (W - w) / 2, 0, w, h);
      }
      return c;
    }
    const mark = x.icon ? await picture(x.icon) : null;
    if (kind === 'facts') {
      g.fillStyle = cream;
      g.fillRect(0, 0, W, H);
      g.fillStyle = ink;
      fit(g, x.status, 190, W - 120);
      g.fillText(x.status, 60, 230);
      g.font = "400 40px 'Fliege Mono', monospace";
      let y = 320;
      for (const line of [
        x.version && `${x.version}${x.date ? `, ${x.date}` : ''}`,
        x.platforms.join(', '),
        x.license,
      ].filter(Boolean))
        y = wrap(g, line, 60, y, W - 120, 52) + 66;
      g.fillStyle = violet;
      g.fillRect(W - 96, H - 92, 32, 32);
      return c;
    }
    g.fillStyle = kind === 'name' ? violet : ink;
    g.fillRect(0, 0, W, H);
    g.fillStyle = cream;
    g.textBaseline = 'alphabetic';
    g.font = "400 34px 'Fliege Mono', monospace";
    g.fillText(x.shelf, 60, 80);
    if (mark) g.drawImage(mark, W - 240, 60, 170, 170);
    fit(g, x.name, 280, W - 120);
    g.fillText(x.name, 60, 400);
    g.font = "400 38px 'Fliege Mono', monospace";
    wrap(g, x.line, 60, 480, W - 120, 52);
    return c;
  }
  const textures = new Map(),
    uploads = [];
  // one picture goes to the graphics card per frame, so a move never pays for two at once
  function upload() {
    const job = uploads.shift();
    if (!job) return false;
    const { key, entry, src } = job;
    if (textures.get(key) === entry) {
      // still wanted: the theme has not changed while it was being drawn
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); // the card's own layout, no converting
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      entry.tex = tex;
      debug?.upload();
    }
    src.close();
    return true;
  }
  function texture(x, kind = 'main') {
    const key = `${x.slug}:${kind}`;
    let entry = textures.get(key);
    if (entry) return entry.tex;
    entry = { tex: null };
    textures.set(key, entry);
    face(x, kind)
      .then((drawn) => createImageBitmap(drawn)) // decoded and converted off the main thread
      .then((src) => {
        uploads.push({ key, entry, src });
        wake();
      });
    return null;
  }

  /* ------------------------------------------------------------ the way in: a dotted WORK types itself, then opens into a
     cloud of every project as a disc. Scrolling flies through it to the first screen; a disc opens its screen. */
  const cloud = $('lib-cloud'),
    ink = cloud.getContext('2d');
  let dots = [],
    discs = [],
    born = 0,
    under = -1;
  function makeWord() {
    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 300;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = '400 290px Commune, Impact, sans-serif';
    g.letterSpacing = '26px';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('WORK', 450, 160);
    const d = g.getImageData(0, 0, 900, 300).data;
    dots = [];
    for (let y = 4; y < 300; y += 10)
      for (let x = 4; x < 900; x += 10) if (d[(y * 900 + x) * 4 + 3] > 128) dots.push([x - 450, y - 150]);
  }
  function makeDiscs() {
    discs = list.map((x, i) => {
      const y = 1 - (2 * (i + 0.5)) / list.length,
        r = Math.sqrt(1 - y * y),
        th = i * 2.39996;
      const disc = { at: [Math.cos(th) * r, y * 0.82, Math.sin(th) * r], size: x.picture ? 1.25 : 0.9, img: null, i };
      const src = x.picture || x.icon;
      if (src)
        picture(src).then((img) => {
          disc.img = img;
          disc.whole = !x.picture;
          wake();
        });
      return disc;
    });
  }
  // a disc's picture is clipped round and scaled once into a small canvas; every frame after that is one drawImage
  const SPR = 256;
  let fontsDone = false;
  document.fonts?.ready.then(() => {
    fontsDone = true;
    wake();
  });
  function sprite(d, fill, ink2) {
    const key = `${themeKey}${d.img ? 'i' : 'n'}${fontsDone}`;
    if (d.sprite && d.spriteKey === key) return d.sprite;
    const c = d.sprite || document.createElement('canvas');
    c.width = c.height = SPR;
    const x = c.getContext('2d');
    x.clearRect(0, 0, SPR, SPR);
    x.beginPath();
    x.arc(SPR / 2, SPR / 2, SPR / 2, 0, 7);
    x.fillStyle = d.img && !d.whole ? fill : ink2;
    x.fill();
    x.clip();
    const img = d.img;
    if (img) {
      const nw = img.naturalWidth || 1,
        nh = img.naturalHeight || 1,
        k = d.whole ? (SPR * 0.65) / Math.max(nw, nh) : SPR / Math.min(nw, nh);
      x.drawImage(img, SPR / 2 - (nw * k) / 2, SPR / 2 - (nh * k) / 2, nw * k, nh * k);
    } else {
      x.fillStyle = fill;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = `400 ${SPR * 0.55}px Commune, Impact, sans-serif`;
      x.fillText(list[d.i].name[0].toUpperCase(), SPR / 2, SPR / 2 + SPR * 0.04);
    }
    d.sprite = c;
    d.spriteKey = key;
    return c;
  }
  let spin = 0,
    spinAt = 0,
    spinSpeed = 1;
  const grown = [];
  function drawCloud(now) {
    const dpr = Math.min(devicePixelRatio || 1, 2),
      w = view.w,
      h = view.h;
    if (cloud.width !== Math.round(w * dpr) || cloud.height !== Math.round(h * dpr)) {
      cloud.width = Math.round(w * dpr);
      cloud.height = Math.round(h * dpr);
    }
    ink.setTransform(dpr, 0, 0, dpr, 0, 0);
    ink.clearRect(0, 0, w, h);
    const out = clamp(p + 1, 0, 1);
    cloud.style.pointerEvents = out < 0.3 ? 'auto' : 'none';
    stage.classList.toggle('in-cloud', p < -0.4);
    if (out >= 1) return;
    if (!born) born = now;
    const age = (now - born) / 1000,
      typed = clamp(age / 0.8, 0, 1),
      burst = ease(clamp((age - 0.85) / 1.1, 0, 1));
    const left = index.offsetLeft + index.offsetWidth + 16,
      mx = left + (w - left) / 2,
      my = h / 2 + 10;
    const R = Math.min((w - left) * 0.46, h * 0.5),
      eye = R * 2.8;
    const dtc = spinAt ? Math.min(0.05, (now - spinAt) / 1000) : 0;
    spinAt = now;
    spinSpeed += ((under >= 0 ? 0.15 : 1) - spinSpeed) * Math.min(1, dtc * 3.5);
    spin += dtc * spinSpeed * 0.09;
    const turn = spin + mouse.lx * 0.55,
      lean = mouse.ly * 0.3;
    const ct = Math.cos(turn),
      st = Math.sin(turn),
      cl = Math.cos(lean),
      sl = Math.sin(lean);
    const seen = discs
      .map((d) => {
        const spread = R * burst * (1 + out * out * 3.2),
          ax = d.at[0] * spread,
          ay = d.at[1] * spread,
          az = d.at[2] * spread;
        const x = ax * ct + az * st,
          z0 = -ax * st + az * ct,
          y = ay * cl - z0 * sl,
          z = ay * sl + z0 * cl;
        if (z > eye * 0.85) return null;
        const k = eye / (eye - z);
        return {
          d,
          z,
          x: mx + x * k,
          y: my - y * k,
          r: 30 * d.size * k * burst * (1 + out * 0.5),
          a: (1 - out) * burst * clamp(0.6 + (z / R) * 0.5, 0.25, 1),
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.z - b.z);
    const colourInk = colour('text'),
      colourBg = colour('bg'),
      mark = colour('accent2');
    const word = () => {
      const k = (Math.min((w - left) * 0.7, 760) / 900) * (1 + out * 1.8);
      ink.globalAlpha = (1 - out) * (1 - burst * 0.12);
      ink.fillStyle = colourInk;
      const rr = 4.1 * k * (1 - out * 0.6);
      ink.beginPath();
      for (const [x, y] of dots) {
        if ((x + 450) / 900 > typed) continue;
        ink.moveTo(mx + x * k + rr, my + y * k);
        ink.arc(mx + x * k, my + y * k, rr, 0, 7);
      }
      ink.fill();
    };
    under = -1;
    for (const s2 of seen) if (out < 0.3 && Math.hypot(mouse.px - s2.x, mouse.py - s2.y) < s2.r) under = s2.d.i;
    let worded = false;
    for (const s2 of seen) {
      if (!worded && s2.z > 0) {
        word();
        worded = true;
      }
      const on = s2.d.i === under,
        gi = s2.d.i;
      grown[gi] = (grown[gi] || 0) + ((on ? 1 : 0) - (grown[gi] || 0)) * Math.min(1, (dtc || 0.016) * 9);
      const r = s2.r * (1 + 0.16 * grown[gi]);
      ink.globalAlpha = on ? 1 : s2.a;
      ink.drawImage(sprite(s2.d, colourBg, colourInk), s2.x - r, s2.y - r, r * 2, r * 2);
      ink.globalAlpha = on ? 1 : s2.a;
      ink.strokeStyle = on ? mark : colourInk;
      ink.lineWidth = on ? 3 : 1;
      ink.beginPath();
      ink.arc(s2.x, s2.y, r, 0, 7);
      ink.stroke();
    }
    if (!worded) word();
    const hit = seen.find((s2) => s2.d.i === under);
    if (hit) {
      // the name, on a plate beside the disc
      const name = list[under].name;
      ink.globalAlpha = 1;
      ink.font = "14px 'Fliege Mono', monospace";
      ink.textAlign = 'left';
      ink.textBaseline = 'middle';
      const tw = ink.measureText(name).width,
        x = Math.min(hit.x + hit.r + 10, w - tw - 30);
      ink.fillStyle = colourInk;
      ink.fillRect(x, hit.y - 17, tw + 22, 34);
      ink.fillStyle = colourBg;
      ink.fillText(name, x + 11, hit.y + 1);
    }
    cloud.classList.toggle('over', under >= 0);
    ink.globalAlpha = 1;
  }

  /* ------------------------------------------------------------ layout of the library view, in pixels then world units */
  const FOV = 0.7,
    D = 5;
  let view = { w: 1, h: 1, halfW: 1, halfH: 1, sw: 1, sh: 1, cx: 0, cy: 0 };
  function measure() {
    const dpr = Math.min(devicePixelRatio || 1, sharp), // full density until frames say otherwise
      w = stage.clientWidth || 1,
      h = stage.clientHeight || 1;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const halfH = D * Math.tan(FOV / 2),
      halfW = (halfH * w) / h,
      px = (2 * halfH) / h;
    const left = index.offsetLeft + index.offsetWidth + 16,
      free = w - left - 16;
    const swPx = Math.min(free * 0.9, (h - 220) * 1.6, Math.max(1200, w * 0.46)); // wider screens get a wider picture
    view = {
      w,
      h,
      halfW,
      halfH,
      sw: swPx * px,
      sh: (swPx / 1.6) * px,
      cx: (left + free / 2 - w / 2) * px,
      cy: 12 * px,
    };
    wake();
  }

  /* Which side a screen comes from is never fixed. A sideways scroll says it outright; otherwise the screen comes
     from the side the cursor is on; with the cursor in the middle it is picked at random, never the same twice. */
  const way = new Map(); // screen number to its [x, y] direction
  let lastAngle = 1,
    sideways = 0,
    sidewaysAt = 0;
  function pickWay(forward) {
    let x, y;
    if (sideways && performance.now() - sidewaysAt < 400) {
      x = sideways;
      y = (Math.random() - 0.5) * 0.5;
    } else if (performance.now() - mouse.moved < 4000 && Math.hypot(mouse.x, mouse.y) > 0.3) {
      x = mouse.x;
      y = mouse.y;
    } else {
      lastAngle += 1.6 + Math.random() * 3;
      x = Math.cos(lastAngle);
      y = Math.sin(lastAngle);
    }
    const l = Math.hypot(x, y) || 1,
      k = forward ? 1 : -1; // going back, the earlier screen comes from that side
    return [(x / l) * k, (y / l) * k];
  }
  // one move pans both screens the same way: the new one in from a side, the old one out the other
  function setWay(from, to) {
    if (from === to) return;
    const w = pickWay(to > from);
    for (let i = Math.min(from, to); i <= Math.max(from, to); i++) way.set(i, w);
  }

  /* Where the screen at distance d from the current one stands. The flow is vertical, like the reference: the next screen
     rises from below and the last one leaves upward and back into the distance. Nothing travels left, so no screen ever
     passes under the project names. `way` now only chooses how far to the right a screen leans while it moves. */
  const place = (d, i, travel = 1) => {
    const [wx, wy] = way.get(i) || [1, 0],
      a = Math.abs(d),
      t = travel < 1 ? 0.5 : 1,
      lean = 0.2 + 0.35 * Math.min(1, Math.abs(wx)), // a fifth to a half of the half width, to the right, at one screen away
      k = clamp(d, -1.5, 1.5) * t;
    return {
      x: view.cx + a * travel * lean * view.halfW * (d > 0 ? 1 : 0.4) * (wx < 0 ? 0.7 : 1),
      // next below, last above; 1.7 half heights is clear of the window with room to spare
      y: view.cy - d * travel * view.halfH * 1.7,
      z: -Math.pow(a, 1.5) * 1.5 * t,
      // the one rising from below tips its top away and turns toward the middle; the one leaving tips forward as it goes
      rx: k * 0.34 + wy * k * 0.03,
      ry: -k * 0.22 * (d > 0 ? 1 : 0.4),
      rz: k * 0.025,
    };
  };

  /* Every project arrives its own way. A scene is a pure function of how far the screen is from the current one, so it
     plays forward, backward and under a scrub, and there is no separate timeline to stall. The scenes live in the shader. */
  const SCENE = {
    board: 1,
    beam: 2,
    ink: 3,
    pixel: 4,
    shards: 5,
    vault: 6,
    boot: 7,
    thread: 8,
    film: 9,
    iris: 10,
    type: 11,
    curtain: 12,
    prism: 13,
    cross: 14,
    rope: 15,
    glint: 16,
  };
  const OWN = {
    kanvaz: 'rope',
    beamdrop: 'glint',
    mink: 'ink',
    ascent: 'pixel',
    'painz-browser': 'boot',
    nexus: 'vault',
    outlinedesk: 'board',
    'mission-os': 'boot',
    'pursue-os': 'thread',
    kinoz: 'film',
    'repose-vault': 'curtain',
    textrepairo: 'type',
    velvetglass: 'curtain',
    skyprism: 'prism',
    crossport: 'cross',
    ropework: 'rope',
    glint: 'glint',
  };
  const SPARE = [
    'curtain',
    'iris',
    'cross',
    'pixel',
    'beam',
    'board',
    'prism',
    'shards',
    'film',
    'vault',
    'boot',
    'type',
    'glint',
    'ink',
  ];
  const sceneOf = (i) => {
    if (CLEAN) return 0;
    const slug = list[i]?.slug;
    if (OWN[slug]) return SCENE[OWN[slug]];
    const n = (i * 5 + 3) % SPARE.length;
    return SCENE[SPARE[OWN[list[i - 1]?.slug] === SPARE[n] ? (n + 1) % SPARE.length : n]];
  };
  const rgb = () => {
    const h = colour('accent2').replace('#', '');
    return (palette.rgb ??= [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16) / 255));
  };

  function drawScreen(vp, model, tex, size, bulge, amp, band, dim, now, sc) {
    if (!tex) return;
    gl.useProgram(S);
    gl.bindBuffer(gl.ARRAY_BUFFER, grid);
    const a = gl.getAttribLocation(S, 'a_uv');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(SU.u_mvp, false, new Float32Array(mul(vp, model)));
    gl.uniform2f(SU.u_size, size[0], size[1]);
    gl.uniform1f(SU.u_bulge, bulge);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(SU.u_tex, 0);
    gl.uniform1f(SU.u_amp, amp);
    gl.uniform1f(SU.u_band, band);
    gl.uniform1f(SU.u_time, now / 1000);
    gl.uniform1f(SU.u_dim, dim);
    gl.uniform1f(SU.u_scene, sc ? sc[0] : 0);
    gl.uniform1f(SU.u_prog, sc ? sc[1] : 1);
    gl.uniform2f(SU.u_dir, sc ? sc[2] : 0, sc ? sc[3] : 0);
    gl.uniform3fv(SU.u_accent, rgb());
    gl.drawArrays(gl.TRIANGLES, 0, gridN);
    gl.disableVertexAttribArray(a);
  }
  function box(model, col, tile, dim) {
    gl.uniformMatrix4fv(BU.u_model, false, new Float32Array(model));
    gl.uniform3fv(BU.u_col, col);
    gl.uniform1f(BU.u_tile, tile);
    gl.uniform1f(BU.u_dim, dim);
    gl.drawArrays(gl.TRIANGLES, 0, 36);
  }
  function clear(hex) {
    const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(v[0], v[1], v[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }

  function drawLibrary(now, fly) {
    clear(colour('bg'));
    const vp = mul(persp(FOV, view.w / view.h, 0.1, 40), move(0, 0, -D));
    const ripple = clamp(Math.abs(vel) * 0.14, 0, 1); // a little bend while it moves, never a wobble
    const band = 0.5 + Math.sin(p * Math.PI + now / 2600) * 0.34;
    for (let i = list.length - 1; i >= 0; i--) {
      if (p < -0.8) break; // still in the cloud
      const d = i - p;
      if (Math.abs(d) > 1.6) {
        if (Math.abs(d) < 3.5) texture(list[i]);
        continue;
      }
      const own = fly === 0 ? sceneOf(i) : 0;
      if (own && Math.abs(d) >= 1) {
        if (Math.abs(d) < 3.5) texture(list[i]);
        continue; // out of sight until its scene begins
      }
      const k = own ? 1 - Math.abs(d) : 1,
        q = place(d, i, own ? 0.3 : 1),
        here = i === current;
      let size = [view.sw, view.sh],
        amp = ripple,
        dim = 1 - clamp(Math.abs(d), 0, 1) * 0.45,
        bulge = 1;
      if (fly > 0) {
        // into the screen: it comes forward and flattens
        if (!here) dim = 1 - fly;
        else {
          const full = Math.max((2 * view.halfH * view.w) / view.h / view.sw, (2 * view.halfH) / view.sh) * 1.04,
            k = 1 + (full - 1) * fly;
          q.x *= 1 - fly;
          q.y *= 1 - fly;
          size = [view.sw * k, view.sh * k];
          bulge = 1 - fly;
          amp = Math.max(amp, Math.sin(fly * Math.PI));
          dim = 1 - Math.max(0, fly - 0.75) * 3.6;
        }
      }
      if (dim <= 0.02) continue;
      const near = fly === 0 ? Math.max(0, 1 - Math.abs(d)) : 0; // the tilt and ripple follow the screen's distance, never switch screens
      const over = hov * near,
        bnd = band + (hovBand - band) * clamp(over / 0.16, 0, 1);
      const [wx, wy] = way.get(i) || [0.35, -0.94];
      let model;
      if (own === SCENE.rope) {
        // hangs from a rope and swings in from above, a damped pendulum
        const e = ease(k),
          len = view.sh * 1.15,
          swing = 0.42 * Math.pow(1 - e, 1.3) * Math.sin(e * 17);
        model = chain(
          move(q.x, q.y + len + (1 - e) * view.sh * 1.7, q.z),
          rz(q.rz + swing),
          move(0, -len, 0),
          ry(q.ry + mouse.lx * 0.06 * near),
          rx(q.rx - mouse.ly * 0.05 * near),
        );
      } else
        model = chain(
          move(q.x, q.y, q.z),
          rz(q.rz),
          ry(q.ry + mouse.lx * 0.06 * near),
          rx(q.rx - mouse.ly * 0.05 * near),
        );
      drawScreen(
        vp,
        model,
        texture(list[i]),
        size,
        bulge,
        Math.max(amp, over),
        bnd,
        dim,
        now,
        own && own !== SCENE.rope ? [own, k, wx, -wy] : null,
      );
    }
  }

  function drawRoom(now, open) {
    // open: 0 right at the wall, 1 stood back in the room
    clear('#0E0919');
    const x = roomItem,
      k = ease(open),
      asp = view.w / view.h;
    const eye = [mouse.lx * 0.4, 0.1 + mouse.ly * 0.12, -1.3 + 5.0 * k];
    const at = [mouse.lx * 0.1, 0.1 - 0.55 * k, -4];
    let zx = eye[0] - at[0],
      zy = eye[1] - at[1],
      zz = eye[2] - at[2];
    const l = Math.hypot(zx, zy, zz);
    zx /= l;
    zy /= l;
    zz /= l;
    let ax = zz,
      az = -zx;
    const al = Math.hypot(ax, az);
    ax /= al;
    az /= al;
    const ux = zy * az,
      uy = zz * ax - zx * az,
      uz = -zy * ax;
    const look = [
      ax,
      ux,
      zx,
      0,
      0,
      uy,
      zy,
      0,
      az,
      uz,
      zz,
      0,
      -(ax * eye[0] + az * eye[2]),
      -(ux * eye[0] + uy * eye[1] + uz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1,
    ];
    const vp = mul(persp(asp < 1.5 ? 0.98 : 0.86, asp, 0.1, 40), look);
    const dim = clamp(open * 2.2, 0, 1);
    gl.useProgram(B);
    gl.bindBuffer(gl.ARRAY_BUFFER, cube);
    const aP = gl.getAttribLocation(B, 'a_pos'),
      aN = gl.getAttribLocation(B, 'a_nrm');
    gl.enableVertexAttribArray(aP);
    gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(aN);
    gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(BU.u_vp, false, new Float32Array(vp));
    const wall = [0.13, 0.11, 0.18],
      floor = [0.17, 0.15, 0.22],
      beam = [0.09, 0.08, 0.13],
      seat = [0.2, 0.18, 0.25];
    box(chain(move(0, -1.66, -1), scale(13, 0.1, 9)), floor, 1, dim);
    box(chain(move(0, 0.5, -4.3), scale(13, 4.4, 0.1)), wall, 0, dim);
    for (const s of [-1, 1]) {
      box(chain(move(s * 5.2, 0.5, -1), scale(0.1, 4.4, 9)), wall, 0, dim);
      box(chain(move(s * 2.5, 2.25, -1), scale(0.22, 0.26, 9)), beam, 0, dim);
      // a bench: a long seat on two feet, turned toward the wall
      const bench = chain(move(s * 2.25, -1.3, -0.55), ry(s * 0.42));
      box(chain(bench, scale(0.55, 0.2, 2.0)), seat, 0, dim);
      box(chain(bench, move(0, 0.11, 0), scale(0.5, 0.03, 1.94)), [0.34, 0.3, 0.44], 0, dim);
      for (const f of [-0.75, 0.75]) box(chain(bench, move(0, -0.2, f), scale(0.45, 0.24, 0.16)), beam, 0, dim);
    }
    for (const z of [-3.6, -2.1, -0.6, 0.9]) box(chain(move(0, 2.32, z), scale(10.4, 0.2, 0.18)), beam, 0, dim);
    // the frames, then the three screens in them
    const walls = [
      [0, 0.35, -4.14, 0, 2.9, 'main'],
      [-3.35, 0.35, -3.66, 0.4, 2.35, 'name'],
      [3.35, 0.35, -3.66, -0.4, 2.35, 'facts'],
    ];
    for (const [px, py, pz, turn, width] of walls)
      box(
        chain(move(px, py, pz - 0.05), ry(turn), scale(width + 0.14, width / 1.6 + 0.14, 0.08)),
        [0.05, 0.04, 0.08],
        0,
        1,
      );
    gl.disableVertexAttribArray(aP);
    gl.disableVertexAttribArray(aN);
    for (const [px, py, pz, turn, width, kind] of walls)
      drawScreen(
        vp,
        chain(move(px, py, pz + 0.02), ry(turn)),
        texture(x, kind),
        [width, width / 1.6],
        0.25,
        1 - clamp(open * 1.6, 0, 1),
        0.5,
        1,
        now,
      );
  }

  /* ------------------------------------------------------------ one loop, resting when nothing moves */
  let raf = 0,
    last = 0,
    until = 0,
    inFrame = false,
    hov = 0,
    hovBand = 0.5;
  // the frame clock is only reset when the loop was asleep; resetting it from inside a frame made time run unevenly
  function wake(ms = 700) {
    until = Math.max(until, performance.now() + ms);
    if (!raf && !flat) {
      if (!inFrame) last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function frame(now) {
    raf = 0;
    inFrame = true;
    try {
      tick(now);
    } finally {
      inFrame = false;
    }
  }
  const calm = skipper();
  function tick(now) {
    if (flat) return;
    // at rest, with only the cloud or the rope breathing and nobody touching the page, every second frame is drawn (calm.js)
    if (mode === 'lib' && p === target && vel === 0 && !debug && calm(now)) {
      raf = requestAnimationFrame(frame);
      return;
    }
    debug?.frame(now - last, p, last);
    // Smoothness comes before sharpness, but only when slowness is real and lasting. The first frame after a pause, or one odd
    // frame, is not slowness (counting them made the picture drop to a lower density on a machine that was running a perfect
    // 60 frames a second, with a visible resize mid move). The verdict is the median of a window of 24 moving frames against the
    // screen's own refresh interval, and it takes three bad windows in a row before the picture is drawn one step lower.
    const gap = now - last;
    if (Math.abs(vel) > 0.05 && gap < 80) {
      slow.push(gap);
      if (slow.length >= 24) {
        const sorted = [...slow].sort((x, y) => x - y),
          med = sorted[12];
        refresh = Math.min(refresh, Math.max(4, sorted[2])); // the fastest frames are the screen's own rate
        slow.length = 0;
        // slow when the typical frame is late, or when many frames are (one in six or more is a stutter you can see)
        const late = sorted.filter((g) => g > refresh * 1.5).length;
        badRuns = med > Math.max(11, refresh * 1.2) || late >= 4 ? badRuns + 1 : 0;
        if (debug)
          (window.__notes ||= []).push(
            `median ${med.toFixed(1)} refresh ${refresh.toFixed(1)} bad ${badRuns} sharp ${sharp}`,
          );
        if (badRuns >= 3 && sharp > 1) {
          badRuns = 0;
          sharp = Math.max(1, sharp - 0.25);
          measure();
        }
      }
    }
    if (upload()) wake(60);
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    pf += (target - pf) * (1 - Math.exp(-dt / TAU));
    const k = OMEGA * OMEGA,
      c = 2 * OMEGA;
    for (let left = dt; left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      vel = clamp(vel + (k * (pf - p) - c * vel) * h, -9, 9);
      p += vel * h;
    }
    if (Math.abs(target - p) < 0.0004 && Math.abs(vel) < 0.004 && Math.abs(target - pf) < 0.0004) {
      p = pf = target;
      vel = 0;
    }
    const want = mouse.over && mode === 'lib' && now - mouse.moved < 700 ? 0.16 : 0;
    hov += (want - hov) * Math.min(1, dt * 5);
    if (!want && hov < 0.002) hov = 0;
    hovBand += (0.5 - mouse.y * 0.4 - hovBand) * Math.min(1, dt * 7);
    mouse.lx += (mouse.x - mouse.lx) * Math.min(1, dt * 5);
    mouse.ly += (mouse.y - mouse.ly) * Math.min(1, dt * 5);
    const nearest = clamp(Math.round(p), 0, list.length - 1);
    const travelling = mode === 'lib' && (Math.abs(target - p) > 0.03 || Math.abs(vel) > 0.02);
    if (travelling !== stage.classList.contains('moving')) stage.classList.toggle('moving', travelling);
    if (mode === 'lib' && ropeFrame(dt, now)) wake(120);
    if (mode === 'lib') drawCloud(now);
    if (mode === 'lib' && p < -0.001) wake(200); // the cloud keeps turning while it is on screen
    if (nearest !== current && mode === 'lib') {
      current = nearest;
      caption();
    }
    if (mode === 'enter') {
      t = Math.min(2, t + dt / 0.75);
      if (t < 1) drawLibrary(now, ease(t));
      else drawRoom(now, t - 1);
      if (t >= 2) {
        mode = 'room';
        room.hidden = false;
        room.querySelector('h2').focus({ preventScroll: true });
      }
    } else if (mode === 'leave') {
      t = Math.max(0, t - dt / 0.6);
      if (t < 1) drawLibrary(now, ease(t));
      else drawRoom(now, t - 1);
      if (t <= 0) {
        mode = 'lib';
        stage.classList.remove('in-room');
        opener?.focus({ preventScroll: true });
      }
    } else if (mode === 'room') drawRoom(now, 1);
    else drawLibrary(now, 0);
    if (mode === 'enter' || mode === 'leave') wake();
    if (!raf && (now < until || p !== target || vel !== 0 || hov !== 0)) raf = requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------ the list, the caption, the room's words */
  const facts = (x) =>
    [
      `<span class="st" data-s="${x.status}"><i aria-hidden="true"></i>${x.status}</span>`,
      x.version && `<span>${esc(x.version)}${x.date ? `, ${x.date}` : ''}</span>`,
      x.platforms.length && `<span>${esc(x.platforms.join(', '))}</span>`,
      x.license && `<span>${esc(x.license)}</span>`,
    ]
      .filter(Boolean)
      .join('');
  /* The project list is a rope: every name hangs from one line, the one in focus swings out and grows, the names around it
     follow a beat later, and a fast move sends a wave down the rope. It is driven by the library's own scroll position, so
     it is always in step with the screens. Hovering a name pulls it out and shows the project's own picture. */
  // boxes are measured once after a scroll or resize and reused, so pointer and wheel events never force a layout
  const boxes = {};
  const rect = (key, el) => (boxes[key] ??= el.getBoundingClientRect());
  const forget = () => Object.keys(boxes).forEach((k) => delete boxes[k]);
  addEventListener('scroll', forget, { passive: true });
  addEventListener('resize', forget);
  const rope = {
    rows: [],
    knots: [],
    line: null,
    x: new Float32Array(0),
    vx: new Float32Array(0),
    hv: new Float32Array(0),
    hot: -1,
    mx: 0,
    my: 0,
    peekAt: -2,
    peek: null,
    size: { H: 1, W: 1 },
    H: 1,
    W: 1,
    on: -1,
  };
  const ROPE_ROW = 44,
    ROPE_FOCUS = 2.2,
    ROPE_LEAN = 30;
  const NS = 'http://www.w3.org/2000/svg';
  function buildIndex() {
    index.innerHTML = '<h2 class="sr">Selected work</h2>';
    rope.line = document.createElementNS(NS, 'svg');
    rope.line.setAttribute('class', 'rope-line');
    rope.line.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    rope.line.appendChild(path);
    rope.rows = list.map((x, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rope-row';
      b.dataset.i = i;
      b.innerHTML = `<span>${esc(x.name)}</span><small>${esc(x.status)}</small>`;
      index.appendChild(b);
      return b;
    });
    rope.knots = list.map(() => rope.line.appendChild(document.createElementNS(NS, 'circle')));
    index.appendChild(rope.line);
    const rail = document.createElement('div');
    rail.className = 'rope-rail';
    rail.setAttribute('aria-hidden', 'true');
    index.appendChild(rail);
    const n = list.length;
    rope.x = new Float32Array(n);
    rope.vx = new Float32Array(n);
    rope.hv = new Float32Array(n);
    rope.hot = -1;
    rope.on = -1;
    if (!rope.peek) {
      rope.peek = document.createElement('div');
      rope.peek.className = 'lib-peek';
      rope.peek.setAttribute('aria-hidden', 'true');
      stage.appendChild(rope.peek);
    }
  }
  const ropeGauss = (d) => Math.exp(-((d / ROPE_FOCUS) ** 2));
  // the rope's size is measured when it changes, never inside the frame, so a frame never forces a layout
  new ResizeObserver(() => {
    rope.size.H = index.clientHeight || 1;
    rope.size.W = index.clientWidth || 1;
  }).observe(index);
  function ropeFrame(dt, now) {
    const n = list.length;
    if (!n || !rope.rows.length) return false;
    const { H, W } = rope.size;
    rope.H = H;
    rope.W = W;
    const off = clamp(p, 0, n - 1),
      { x, vx, hv, hot } = rope;
    let energy = Math.abs(vel);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const d = i - off,
        aim =
          ropeGauss(d) * ROPE_LEAN + (hot >= 0 ? (i === hot ? 14 : -7 * Math.max(0, 1 - Math.abs(i - hot) / 3)) : 0),
        a = i ? x[i - 1] : aim,
        b = i < n - 1 ? x[i + 1] : aim;
      vx[i] -= vel * dt * 34 * ropeGauss(d); // a fast move sends a wave down the rope
      for (let left = dt; left > 0; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        vx[i] += (180 * (aim - x[i]) + 90 * ((a + b) / 2 - x[i]) - 16 * vx[i]) * h;
        x[i] += vx[i] * h;
      }
      hv[i] += ((i === hot ? 1 : 0) - hv[i]) * Math.min(1, dt * 11);
      energy += Math.abs(vx[i]) * 0.01 + Math.abs(hv[i] - (i === hot ? 1 : 0)) * 0.5;
      const g = ropeGauss(d),
        y = rope.H / 2 + ROPE_ROW * (d + 0.5 * Math.tanh(d * 1.1)),
        el = rope.rows[i],
        seen = y > -40 && y < rope.H + 40;
      if (seen !== el._seen) {
        el._seen = seen;
        el.style.visibility = seen ? 'visible' : 'hidden';
      }
      if (seen) {
        el.style.transform = `translate3d(${(x[i] * 0.9 + 12 * hv[i]).toFixed(1)}px, ${(y - 15).toFixed(1)}px, 0) scale(${(1 + 0.38 * g + 0.08 * hv[i]).toFixed(3)})`;
        el.style.opacity = (0.3 + 0.7 * Math.pow(g, 0.5)).toFixed(3);
        el.style.setProperty('--u', hv[i].toFixed(3));
      }
      pts.push([rope.W - 20 - x[i] * 0.45 - g * 4, y]);
    }
    const f = Math.round(off);
    if (f !== rope.on) {
      rope.knots[rope.on]?.removeAttribute('class');
      rope.knots[f]?.setAttribute('class', 'on');
      rope.on = f;
    }
    let dpath = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < n - 1; i++)
      dpath += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${((pts[i][0] + pts[i + 1][0]) / 2).toFixed(1)} ${((pts[i][1] + pts[i + 1][1]) / 2).toFixed(1)}`;
    rope.line.firstChild.setAttribute('d', dpath);
    pts.forEach((q, i) => {
      const k = rope.knots[i];
      k.setAttribute('cx', q[0].toFixed(1));
      k.setAttribute('cy', q[1].toFixed(1));
      k.setAttribute('r', (2 + 3.6 * ropeGauss(i - off) + 3 * hv[i]).toFixed(1));
    });
    // the peek: the project's own picture follows the pointer
    const pk = rope.peek;
    if (hot !== rope.peekAt) {
      rope.peekAt = hot;
      if (hot >= 0) {
        const x2 = list[hot],
          src = x2.picture || x2.icon;
        pk.innerHTML = `${src ? `<img alt="" src="${esc(src)}" class="${x2.picture ? '' : 'ic'}">` : `<span class="ini">${esc(x2.name[0])}</span>`}<p>${esc(x2.line)}</p>`;
      }
    }
    pk._o = (pk._o || 0) + ((hot >= 0 ? 1 : 0) - (pk._o || 0)) * Math.min(1, dt * 12);
    pk._x = (pk._x ?? rope.mx) + (rope.mx + 22 - (pk._x ?? rope.mx)) * Math.min(1, dt * 14);
    pk._y = (pk._y ?? rope.my) + (rope.my + 10 - (pk._y ?? rope.my)) * Math.min(1, dt * 14);
    pk.style.clipPath = `inset(0 ${(100 - pk._o * 100).toFixed(1)}% 0 0)`;
    pk.style.transform = `translate3d(${pk._x.toFixed(1)}px, ${pk._y.toFixed(1)}px, 0)`;
    return energy > 0.02 || hot >= 0 || pk._o > 0.01;
  }
  index.addEventListener('pointermove', (e) => {
    const r = rect('stage', stage);
    rope.mx = e.clientX - r.left;
    rope.my = e.clientY - r.top;
    const row = e.target.closest('.rope-row');
    rope.hot = e.target.closest('.rope-rail') ? -1 : row ? +row.dataset.i : -1;
    wake(400);
  });
  index.addEventListener('pointerleave', () => {
    rope.hot = -1;
    wake(400);
  });
  // slide a finger or the mouse along the right edge to jump
  let scrub = false;
  const scrubTo = (e) => {
    const r = rect('index', index),
      i = clamp(Math.round(((e.clientY - r.top) / r.height) * (list.length - 1)), 0, list.length - 1);
    if (i !== Math.round(target)) {
      setWay(current, i);
      goTo(i, true);
    }
  };
  index.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.rope-rail')) return;
    scrub = true;
    index.setPointerCapture(e.pointerId);
    scrubTo(e);
  });
  index.addEventListener('pointermove', (e) => scrub && scrubTo(e));
  index.addEventListener('pointerup', () => (scrub = false));
  index.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = clamp(Math.round(target) + d, 0, list.length - 1);
    setWay(current, i);
    goTo(i);
    index.querySelectorAll('button')[i]?.focus({ preventScroll: true });
  });
  let shown = -1;
  function caption() {
    const x = list[current];
    if (!x) {
      cap.innerHTML = '<p>Nothing has that status.</p>';
      return;
    }
    cap.innerHTML = `<h2>${x.icon ? `<img class="appi" src="${x.icon}" alt="" width="34" height="34">` : ''}${esc(x.name)}</h2><p>${esc(x.line)}</p><p class="facts">${facts(x)}</p>
      <div class="go"><button type="button" class="act solid" data-enter>Look closer</button>${x.url ? `<a class="act" href="${x.url}">Open ${esc(x.name)}</a>` : ''}</div>`;
    rope.rows[shown]?.setAttribute('aria-current', 'false');
    rope.rows[current]?.setAttribute('aria-current', 'true');
    shown = current;
    cap.classList.remove('turn');
    requestAnimationFrame(() => cap.classList.add('turn')); // the next frame restarts the animation, no layout is forced now
  }
  function fillRoom(x) {
    const mates = list.filter((y) => y.shelf === x.shelf);
    const row = mates.length > 1 ? mates : list;
    room.innerHTML = `<canvas class="room-objs" aria-hidden="true"></canvas><button type="button" class="act room-back" data-back>Back to the library</button>
      <div class="room-low"><div class="room-text"><h2 tabindex="-1">${esc(x.name)}</h2><p>${esc(x.line)}</p>
        <ul>${[x.status, x.version, x.platforms.join(', '), x.license]
          .filter(Boolean)
          .map((v) => `<li>${esc(v)}</li>`)
          .join('')}</ul>
        <div class="room-go">${x.url ? `<a class="act solid" href="${x.url}">Open ${esc(x.name)}</a>` : ''}${x.page && x.page !== x.url ? `<a class="act" href="${x.page}">About ${esc(x.name)}</a>` : ''}${x.repo ? `<a class="act" href="${x.repo}">Source</a>` : ''}</div></div>
      <div class="thumbs" role="group" aria-label="More from this shelf">${row.map((y) => `<button type="button" data-slug="${y.slug}" aria-label="${esc(y.name)}" aria-current="${y === x}">${y.picture ? `<img src="${y.picture}" alt="" loading="lazy">` : esc(y.name)}</button>`).join('')}</div></div>`;
    const oc = room.querySelector('.room-objs');
    if (oc && hasObjects(x.slug) && !matchMedia('(max-width: 700px)').matches) startObjects(oc, x.slug);
  }
  function enter(i, from) {
    if (mode !== 'lib' || !list[i]) return;
    roomItem = list[i];
    current = i;
    target = p = pf = i;
    vel = 0;
    opener = from || cap.querySelector('[data-enter]');
    for (const kind of ['main', 'name', 'facts']) texture(roomItem, kind);
    fillRoom(roomItem);
    stage.classList.add('in-room');
    mode = 'enter';
    t = 0;
    history.pushState({ room: roomItem.slug }, '', `#${roomItem.slug}`);
    say(`Inside the room for ${roomItem.name}.`);
    wake();
  }
  function leave() {
    if (mode !== 'room' && mode !== 'enter') return;
    room.hidden = true;
    t = mode === 'room' ? 2 : t;
    mode = 'leave';
    goTo(current, true);
    wake(1200);
  }
  addEventListener('popstate', () => leave());
  const back = () => (history.state?.room ? history.back() : leave());
  room.addEventListener('click', (e) => {
    if (e.target.closest('[data-back]')) {
      back();
      return;
    }
    const b = e.target.closest('[data-slug]');
    if (!b) return;
    const i = list.findIndex((x) => x.slug === b.dataset.slug);
    roomItem = list[i];
    current = i;
    target = p = i;
    caption();
    fillRoom(roomItem);
    room.querySelector('[aria-current=true]').focus();
    history.replaceState({ room: roomItem.slug }, '', `#${roomItem.slug}`);
    say(roomItem.name);
    wake();
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (mode === 'room' || mode === 'enter') && !document.querySelector('.win:not([hidden])'))
      back();
  });

  /* ------------------------------------------------------------ scrolling and the pointer */
  // The screens follow the wheel or the trackpad as it moves, the way the reference does: the push itself moves the goal, a
  // little at a time, and the eased spring below carries the picture after it. When the push stops, the goal comes to rest on
  // a screen, one screen on from where it began if it was pushed that way at all. Nothing waits for a notch and nothing jumps.
  const step = () => Math.round(innerHeight * 0.62);
  let topAt = null; // where the library starts on the page; measured once, again after a resize or a rebuild
  const top = () =>
    (topAt ??=
      run.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(root).getPropertyValue('--top')) || 64));
  addEventListener('resize', () => (topAt = null));
  addEventListener('load', () => (topAt = null));
  let snap = 0;
  const lead = { from: null }; // where the push that is moving the goal began
  // the page's own scroll position follows the goal, so the scroll bar, the keys and a later push all agree with it
  function syncScroll() {
    const y = top() + (target + 1) * step();
    if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' });
  }
  // the goal moves to `next`, and a screen that is about to come in decides which side it comes from while the pair is still out of the way
  function flow(next) {
    const was = target;
    if (next === was) return;
    target = next;
    if (was <= -0.9 && target > was) way.set(0, pickWay(true));
    const a = target > was ? Math.floor(was + 0.02) : Math.ceil(was - 0.02),
      b = target > was ? Math.ceil(target) : Math.floor(target);
    if (Math.abs(b - a) >= 1 && Math.abs(was - Math.round(was)) < 0.08)
      setWay(clamp(a, 0, list.length - 1), clamp(b, 0, list.length - 1));
    wake();
  }
  // come to rest on a screen, not between two
  function settle(wait) {
    clearTimeout(snap);
    snap = setTimeout(rest, wait);
  }
  function rest() {
    if (flat || mode !== 'lib') return;
    const from = lead.from;
    lead.from = null;
    let land = Math.round(target);
    if (from !== null && Math.abs(target - from) > 0.05) {
      // a push that went anywhere carries on to the next screen that way, and a long one to the screen it was heading for
      const sign = Math.sign(target - from);
      land = clamp(
        Math.round(from) + sign * Math.max(1, Math.round(Math.abs(target - from) + 0.2)),
        -1,
        list.length - 1,
      );
    }
    if (land === target) return;
    if (Math.abs(land - Math.round(target)) >= 1) setWay(Math.round(target), land);
    flow(land);
    syncScroll();
    wake(1400);
  }
  function onScroll() {
    if (flat || mode !== 'lib') return;
    const at = clamp((scrollY - top()) / step() - 1, -1, list.length - 1);
    if (Math.abs(at - target) < 0.003) return; // the echo of a move made here
    flow(at);
    if (scrollY > top() && scrollY < top() + list.length * step()) settle(200);
  }
  function goTo(i) {
    target = clamp(i, -1, list.length - 1);
    syncScroll();
    wake(1400);
  }
  addEventListener('scroll', onScroll, { passive: true });
  index.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) {
      setWay(current, +b.dataset.i);
      goTo(+b.dataset.i);
    }
  });
  // A wheel notch moves the goal a third of a screen, and a trackpad moves it by the distance it was pushed. The goal never
  // runs more than LEAD screens ahead of the picture, so a hard spin carries the picture along instead of racing ahead of it.
  // A sideways push does the same and brings the screen from that side. At either end, and over the list, the page scrolls as usual.
  addEventListener(
    'wheel',
    (e) => {
      if (flat || mode !== 'lib' || e.ctrlKey || e.target.closest('.lib-index, .win, .pick')) return;
      const across = Math.abs(e.deltaX) > Math.abs(e.deltaY),
        d = (across ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 400 : 1);
      const r = rect('run', run),
        pinned = r.top <= 66 && r.bottom >= innerHeight - 2;
      if (!pinned || Math.abs(d) < 2) return;
      const sign = Math.sign(d),
        last = list.length - 1;
      if ((sign < 0 && target <= -1) || (sign > 0 && target >= last)) return;
      e.preventDefault();
      const now = performance.now(),
        // a wheel notch is 100 device pixels (or a multiple of 20); on a display scaled to 150% the page is told 66.7
        size = Math.abs(d),
        px = size * (devicePixelRatio || 1),
        notch = e.deltaMode !== 0 || (px >= 99 && Math.abs(px / 20 - Math.round(px / 20)) < 0.06),
        move = notch ? sign * NOTCH_SCREENS * Math.max(1, Math.round(px / 100)) : d / step();
      if (lead.from === null || (Math.sign(target - lead.from) && Math.sign(target - lead.from) !== sign))
        lead.from = target;
      if (across) {
        sideways = sign;
        sidewaysAt = now;
      }
      flow(clamp(target + move, Math.max(-1, p - LEAD), Math.min(last, p + LEAD)));
      settle(notch ? 380 : 110);
    },
    { passive: false },
  );
  cap.addEventListener('click', (e) => {
    const b = e.target.closest('[data-enter]');
    if (b) enter(current, b);
  });
  stage.addEventListener(
    'pointermove',
    (e) => {
      const r = rect('cv', cv);
      mouse.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      mouse.y = clamp(1 - ((e.clientY - r.top) / r.height) * 2, -1, 1);
      mouse.moved = performance.now();
      const px = ((e.clientX - r.left - r.width / 2) * 2 * view.halfH) / view.h,
        py = (-(e.clientY - r.top - r.height / 2) * 2 * view.halfH) / view.h;
      mouse.px = e.clientX - r.left;
      mouse.py = e.clientY - r.top;
      mouse.over =
        (e.target === cv || e.target === cloud) &&
        p > -0.4 &&
        mode === 'lib' &&
        Math.abs(px - view.cx) < view.sw / 2 &&
        Math.abs(py - view.cy) < view.sh / 2;
      stage.classList.toggle('over', mouse.over);
      wake();
    },
    { passive: true },
  );
  cv.addEventListener('click', () => {
    if (mouse.over) enter(current);
  });
  cloud.addEventListener('click', () => {
    if (under >= 0) {
      const i = under;
      setWay(current, i);
      way.set(i, way.get(i) || pickWay(true));
      goTo(i);
      say(list[i].name);
    }
  });

  /* ------------------------------------------------------------ filters, and the two layouts */
  function filterShelves() {
    document.querySelectorAll('.shelf').forEach((s) => {
      let any = false;
      s.querySelectorAll('li[data-status]').forEach((li) => {
        li.hidden = show !== 'All' && li.dataset.status !== show;
        any ||= !li.hidden;
      });
      s.hidden = !any;
    });
  }
  function build() {
    topAt = null;
    flat = !gl || narrow.matches || root.dataset.motion === 'off';
    root.dataset.lib = flat ? 'flat' : '3d';
    way.clear();
    list = show === 'All' ? all : all.filter((x) => x.status === show);
    // in the walkthrough the filters sit on the stage, so the screen has the whole window
    (flat ? document.querySelector('.lib-head') : stage).appendChild(filters);
    filterShelves();
    if (mode !== 'lib') {
      mode = 'lib';
      room.hidden = true;
      stage.classList.remove('in-room');
    }
    if (flat) {
      run.style.height = '';
      return;
    }
    run.style.height = `${list.length * step() + innerHeight - 64}px`;
    buildIndex();
    measure();
    makeDiscs();
    born = 0;
    current = -1;
    onScroll();
    p = pf = target;
    wake(1500);
    warmGL();
    warmScenes();
    prewarm();
  }
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    show = b.dataset.f;
    filters.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    build();
    if (!flat && list.length) goTo(0, true);
    say(`${list.length} projects shown.`);
  });
  let warm = 0;
  // The first real draw makes the graphics driver compile its shaders, which can stall one frame. Do it once, in a single
  // hidden pixel, before anyone is waiting for the first screen.
  function warmGL() {
    if (!gl || !list.length) return;
    const keep = { p, room: roomItem };
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, 1, 1);
    p = 0;
    roomItem = list[0];
    drawLibrary(performance.now(), 0);
    drawRoom(performance.now(), 1);
    p = keep.p;
    roomItem = keep.room;
    gl.disable(gl.SCISSOR_TEST);
  }
  // Each arrival scene is a branch of the screen shader, and a driver may only get to it the first time it is drawn. Draw
  // every scene once into a hidden pixel as soon as the page is built, on a blank one-pixel picture, so it never waits
  // for a real one and the first move is not the one that pays.
  let scenesWarm = false;
  function warmScenes() {
    if (scenesWarm || !gl || !list.length) return;
    scenesWarm = true;
    const blank = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, blank);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, 1, 1);
    const vp = mul(persp(FOV, view.w / view.h, 0.1, 40), move(0, 0, -D));
    for (let sc = 1; sc <= 16; sc++)
      drawScreen(vp, move(0, 0, 0), blank, [view.sw, view.sh], 1, 0, 0.5, 1, performance.now(), [sc, 0.5, 0.3, 0.3]);
    gl.disable(gl.SCISSOR_TEST);
    gl.deleteTexture(blank);
  }
  function prewarm(i = 0) {
    clearTimeout(warm);
    if (flat || i >= list.length) return;
    warm = setTimeout(() => {
      if (mode === 'lib' && vel === 0) {
        texture(list[i]);
        prewarm(i + 1);
      } else prewarm(i);
    }, 90);
  }

  let timer = 0;
  const rebuild = () => {
    clearTimeout(timer);
    timer = setTimeout(build, 120);
  };
  addEventListener('resize', rebuild);
  new MutationObserver(rebuild).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  new MutationObserver(() => {
    if (!gl) return;
    textures.forEach((e) => e.tex && gl.deleteTexture(e.tex));
    textures.clear();
    wake();
    prewarm();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  if (gl) {
    try {
      initGL();
    } catch (err) {
      console.error(err);
      root.dataset.lib = 'flat';
      return;
    }
  }
  document.fonts.load('400 100px Commune').then(() => {
    makeWord();
    build();
    const wanted = list.findIndex((x) => x.slug === location.hash.slice(1)); // a link straight to one project
    if (wanted >= 0 && !flat) goTo(wanted, true);
  });
})();
