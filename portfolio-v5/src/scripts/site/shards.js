/* Pieces of the broken disc adrift behind the Support page. Real 3D: each is a thick triangular chip with its own
   face colour, lit from one side, turning slowly at its own depth. They lean with the pointer and rise with the scroll.
   Drawn at the screen's own resolution, stopped when the tab is hidden, held still when motion is off. */
import { skipper } from './calm.js';

const canvas = document.getElementById('shards');
const gl = canvas?.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
if (gl) start();

function start() {
  const root = document.documentElement;
  const VS = `attribute vec3 p; attribute vec3 n; attribute vec4 seed; attribute float tone;
    uniform float t; uniform float aspect; uniform vec2 lean; uniform float rise;
    varying float vLight; varying float vTone; varying float vDepth;
    mat3 turn(vec3 a, float w) {
      float s = sin(w), c = cos(w), o = 1.0 - c;
      return mat3(o*a.x*a.x+c, o*a.x*a.y+a.z*s, o*a.z*a.x-a.y*s,
                  o*a.x*a.y-a.z*s, o*a.y*a.y+c, o*a.y*a.z+a.x*s,
                  o*a.z*a.x+a.y*s, o*a.y*a.z-a.x*s, o*a.z*a.z+c);
    }
    void main() {
      float depth = 2.6 + seed.z * 7.0;
      vec3 axis = normalize(vec3(fract(seed.w*7.1)-0.5, fract(seed.w*3.3)-0.5, fract(seed.w*5.7)-0.5) + 0.001);
      mat3 r = turn(axis, seed.w * 6.28 + t * (0.12 + fract(seed.w*11.0) * 0.22));
      float size = 0.16 + fract(seed.w*13.0) * 0.3;
      vec3 home = vec3(seed.x * aspect * depth * 0.62, (mod(seed.y + rise * (0.2 + 1.6 / depth) + t * 0.008 + 1.0, 2.0) - 1.0) * depth * 0.72, -depth);
      vec3 pos = r * (p * size) + home + vec3(lean * (1.4 / depth), 0.0);
      vec3 nn = r * n;
      vLight = max(dot(normalize(nn), normalize(vec3(-0.5, 0.7, 0.6))), 0.0);
      vTone = tone; vDepth = depth;
      float f = 2.2;
      gl_Position = vec4(pos.x * f / aspect, pos.y * f, -pos.z - 0.2, -pos.z);
    }`;
  const FS = `precision mediump float; uniform vec3 a; uniform vec3 b; uniform vec3 edge; uniform float fade;
    varying float vLight; varying float vTone; varying float vDepth;
    void main() {
      vec3 c = mix(a, b, vTone) * (0.42 + 0.72 * vLight) + edge * pow(vLight, 8.0) * 0.5;
      float alpha = fade * clamp(1.25 - vDepth * 0.11, 0.18, 0.95);
      gl_FragColor = vec4(c * alpha, alpha);
    }`;
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  // each chip: an uneven triangle with thickness, so it has two faces and three sides
  const data = [];
  let k = 7;
  const rnd = () => {
    k = (k * 16807) % 2147483647;
    return k / 2147483647;
  };
  const COUNT = 46;
  for (let i = 0; i < COUNT; i++) {
    const seed = [rnd() * 2 - 1, rnd() * 2 - 1, i / COUNT, rnd()];
    const tone = rnd() < 0.16 ? 1 : rnd() * 0.35;
    const tri = [0, 1, 2].map((j) => {
      const at = (j / 3) * Math.PI * 2 + rnd() * 1.1;
      const len = 0.6 + rnd() * 0.7;
      return [Math.cos(at) * len, Math.sin(at) * len];
    });
    const z = 0.1 + rnd() * 0.12;
    const push = (p, n) => data.push(...p, ...n, ...seed, tone);
    tri.forEach((v) => push([v[0], v[1], z], [0, 0, 1]));
    [0, 2, 1].forEach((j) => push([tri[j][0], tri[j][1], -z], [0, 0, -1]));
    for (let e = 0; e < 3; e++) {
      const u = tri[e],
        v = tri[(e + 1) % 3];
      const n = [v[1] - u[1], u[0] - v[0], 0];
      [
        [u, z],
        [v, z],
        [v, -z],
        [u, z],
        [v, -z],
        [u, -z],
      ].forEach(([q, d]) => push([q[0], q[1], d], n));
    }
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  const STRIDE = 11 * 4;
  [
    ['p', 3, 0],
    ['n', 3, 3],
    ['seed', 4, 6],
    ['tone', 1, 10],
  ].forEach(([name, size, at]) => {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE, at * 4);
  });
  const u = Object.fromEntries(
    ['t', 'aspect', 'lean', 'rise', 'a', 'b', 'edge', 'fade'].map((n) => [n, gl.getUniformLocation(program, n)]),
  );
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const colours = () => {
    const css = getComputedStyle(root);
    const dark = root.dataset.theme === 'dark';
    gl.uniform3fv(u.a, hex(dark ? '#c19fe9' : '#6a3fd0'));
    gl.uniform3fv(u.b, hex(css.getPropertyValue('--accent').trim() || '#552f9f'));
    gl.uniform3fv(u.edge, hex('#fff8e6'));
    gl.uniform1f(u.fade, (dark ? 0.82 : 0.5) * (innerWidth < 1100 ? 0.42 : 1)); // fainter on phones and tablets, where text covers the whole width
  };
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u.aspect, canvas.width / canvas.height);
  };
  const lean = [0, 0],
    aim = [0, 0];
  addEventListener(
    'pointermove',
    (e) => {
      aim[0] = e.clientX / innerWidth - 0.5;
      aim[1] = 0.5 - e.clientY / innerHeight;
    },
    { passive: true },
  );
  let raf = 0,
    clock = 0,
    last = 0;
  const calm = skipper();
  const draw = (now) => {
    raf = 0;
    const still = root.dataset.motion === 'off';
    if (!still && !document.hidden && calm(now)) {
      raf = requestAnimationFrame(draw);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!still) clock += dt;
    lean[0] += (aim[0] - lean[0]) * Math.min(1, dt * 3);
    lean[1] += (aim[1] - lean[1]) * Math.min(1, dt * 3);
    gl.uniform1f(u.t, clock);
    gl.uniform2f(u.lean, lean[0], lean[1]);
    gl.uniform1f(u.rise, still ? 0 : scrollY / innerHeight / 3);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, data.length / 11);
    if (!still && !document.hidden) raf = requestAnimationFrame(draw);
  };
  const wake = () => (raf ||= requestAnimationFrame(draw));
  size();
  colours();
  wake();
  addEventListener('resize', () => {
    size();
    colours();
    wake();
  });
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(() => {
    colours();
    wake();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
}
