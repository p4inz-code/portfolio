/* The shell every preview page shares: header, theme switch, phone taskbar and the still metal background.
   Light first, dark to switch to. Violet and Saffron. No libraries. */
(() => {
  'use strict';
  const root = document.documentElement;
  const PARTS = new URL('../parts/', document.currentScript.src).href;   // rail, cat, chat, search, contact
  const pal = window.PALETTES.find((p) => p.id === 'violetsaffron');
  const here = document.body.dataset.page;
  const MENU = [
    ['work', 'Work', 'work.html'],
    ['3d', '3D and VFX', '3d.html'],
    ['about', 'About and Resume', 'about.html'],
    ['status', 'Status', 'status.html'],
    ['contact', 'Contact', 'contact.html'],
  ];
  const links = MENU.map(([id, name, href]) => `<a href="${href}"${id === here ? ' aria-current="page"' : ''}>${name}</a>`).join('');

  const MORE = [['services', 'Services'], ['resume', 'Resume'], ['support', 'Support'], ['privacy', 'Privacy'], ['terms', 'Terms'],
    ['accessibility', 'Accessibility'], ['editorial', 'Editorial policy']]
    .map(([id, name]) => `<a href="${id}.html"${id === here ? ' aria-current="page"' : ''}>${name}</a>`).join('');

  document.body.insertAdjacentHTML('afterbegin', `
    <canvas id="metal" aria-hidden="true"></canvas>
    <a class="skip" href="#content">Skip to the written content</a>
    <header class="top">
      <a class="mark" href="../03/">P4INZ</a>
      <nav aria-label="Main">${links}</nav>
      <button type="button" class="themesw" id="theme" role="switch" aria-checked="false"><span>Dark</span><i aria-hidden="true"></i><b>Off</b></button>
    </header>`);
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="foot"><nav aria-label="More">${MORE}</nav><p>P4inz Interactive Labs, Navi Mumbai</p></footer>
    <div class="sheet" id="sheet" hidden><nav aria-label="Main, phone">${links}</nav></div>
    <div class="taskbar"><button type="button" id="menu" aria-expanded="false" aria-controls="sheet">Menu</button></div>
    <p id="live" class="note" role="status"></p>`);

  /* ------------------------------------------------------------ theme */
  const sw = document.getElementById('theme');
  const store = (v) => { try { if (v === undefined) return sessionStorage.getItem('p4inz-theme'); sessionStorage.setItem('p4inz-theme', v); } catch (e) { return null; } return null; };
  let dark = store() === 'dark';
  function theme() {
    const c = dark ? pal.dark : pal.light;
    for (const k of ['bg', 's1', 's2', 'text', 'muted', 'faint', 'accent', 'accent2']) root.style.setProperty('--' + k, c[k]);
    root.style.colorScheme = dark ? 'dark' : 'light';
    sw.setAttribute('aria-checked', String(dark)); sw.querySelector('b').textContent = dark ? 'On' : 'Off';
    metal();
  }
  sw.addEventListener('click', () => { dark = !dark; store(dark ? 'dark' : 'light'); theme(); });

  /* ------------------------------------------------------------ the metal: one still frame of the sheet from the main page */
  const cv = document.getElementById('metal');
  const gl = cv.getContext('webgl', { antialias: false });
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  let U = null;
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision mediump float;
      uniform vec2 u_res; uniform vec3 u_bg; uniform vec3 u_body; uniform vec3 u_hi; uniform vec3 u_sp;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * n(p); p *= 2.03; a *= 0.5; } return v; }
      void main() {
        vec2 p = gl_FragCoord.xy / u_res;
        float broad = fbm(vec2(p.x * 1.5, p.y * 0.9)), brush = fbm(vec2(p.x * 3.0, p.y * 140.0));
        float band = exp(-pow((p.x * 0.75 + p.y * 0.55 - 0.42) / 0.2, 2.0));
        vec3 col = mix(u_bg, u_body, smoothstep(0.25, 0.85, broad) * 0.85);
        col = mix(col, u_hi, band * 0.16 * (0.7 + brush * 0.5));
        col += u_sp * band * band * 0.04 * brush;
        col *= 0.975 + 0.05 * brush;
        col += (h(gl_FragCoord.xy) - 0.5) * 0.03;
        gl_FragColor = vec4(col, 1.0);
      }`));
    gl.linkProgram(p); gl.useProgram(p);
    U = {}; for (const k of ['u_res', 'u_bg', 'u_body', 'u_hi', 'u_sp']) U[k] = gl.getUniformLocation(p, k);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  }
  function metal() {
    if (!U) return;
    const w = Math.max(2, Math.round(innerWidth * 0.6)), h = Math.max(2, Math.round(innerHeight * 0.6));
    cv.width = w; cv.height = h; gl.viewport(0, 0, w, h);
    const c = dark ? pal.dark : pal.light, bg = hex(c.bg), a2 = hex(c.accent2);
    gl.uniform2f(U.u_res, w, h); gl.uniform3fv(U.u_bg, bg);
    gl.uniform3fv(U.u_body, mix(bg, a2, dark ? 0.3 : 0.1));
    gl.uniform3fv(U.u_hi, mix(hex(c.text), a2, dark ? 0.35 : 0.5));
    gl.uniform3fv(U.u_sp, hex(c.accent));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(metal, 120); });

  /* ------------------------------------------------------------ phone menu */
  const menu = document.getElementById('menu'), sheet = document.getElementById('sheet');
  function open(on, back = true) {
    sheet.hidden = !on; menu.setAttribute('aria-expanded', String(on)); menu.textContent = on ? 'Close' : 'Menu';
    if (on) sheet.querySelector('a').focus(); else if (back) menu.focus();
  }
  menu.addEventListener('click', () => open(sheet.hidden));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) open(false); });
  addEventListener('pointerdown', (e) => { if (!sheet.hidden && !sheet.contains(e.target) && !menu.contains(e.target)) open(false, false); });

  let noteTimer = 0;
  window.say = (text) => { const l = document.getElementById('live'); clearTimeout(noteTimer); l.textContent = text; noteTimer = setTimeout(() => { l.textContent = ''; }, 3200); };
  /* real captures only: GitHub's automatic repo cards are not pictures of the product */
  window.PICTURES = {
    kanvaz: 'kanvaz/kanvaz-showcase-dark.webp', 'kanvaz-mini': 'kanvaz-mini/kanvaz-mini-board.webp', 
    ascent: 'ascent/ascent-01-title.webp', 'painz-browser': 'painz-browser/painz-hero.webp', nexus: 'nexus/nexus-v11-01-card.webp',
    veris: 'banners/veris.webp', obscura: 'banners/obscura.webp', 
    mink: 'banners/mink.webp', outlinedesk: 'outlinedesk/outlinedesk-graph.webp',
  };
  window.ASSETS = '../../portfolio-v5/public/assets/';
  theme();
  document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${PARTS}parts.css">`);
  document.body.appendChild(Object.assign(document.createElement('script'), { src: PARTS + 'parts.js' }));
})();
