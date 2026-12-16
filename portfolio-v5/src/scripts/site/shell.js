/* What every page shares: the theme and motion switches, the phone menu, short notes, and the still
   metal background. Light first, dark to switch to. No libraries. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const keep = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
      /* private window: the switch still works */
    }
  };

  /* ------------------------------------------------------------ the two switches */
  const show = (b, on) => {
    if (!b) return;
    b.setAttribute('aria-checked', String(on));
    b.querySelector('b').textContent = on ? 'On' : 'Off';
  };
  const theme = $('theme'),
    motion = $('motion');
  const dark = () => root.dataset.theme === 'dark';
  show(theme, dark());
  show(motion, root.dataset.motion !== 'off');
  theme?.addEventListener('click', () => {
    const next = dark() ? 'light' : 'dark';
    root.dataset.theme = next;
    keep('nb-theme', next);
    show(theme, next === 'dark');
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#1A0C3A' : '#F9F2D8');
  });
  motion?.addEventListener('click', () => {
    const on = root.dataset.motion === 'off';
    root.dataset.motion = on ? 'on' : 'off';
    keep('nb-still', on ? '0' : '1');
    show(motion, on);
  });

  /* ------------------------------------------------------------ the metal: one still frame of the sheet from the main page */
  const cv = $('metal');
  const gl = cv && !$('gl') ? cv.getContext('webgl', { antialias: false }) : null;
  if (gl) {
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }'));
    gl.attachShader(
      p,
      sh(
        gl.FRAGMENT_SHADER,
        `precision mediump float;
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
      }`,
      ),
    );
    gl.linkProgram(p);
    gl.useProgram(p);
    const U = {};
    for (const k of ['u_res', 'u_bg', 'u_body', 'u_hi', 'u_sp']) U[k] = gl.getUniformLocation(p, k);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const metal = () => {
      const w = Math.max(2, Math.round(innerWidth * 0.6)),
        h = Math.max(2, Math.round(innerHeight * 0.6));
      cv.width = w;
      cv.height = h;
      gl.viewport(0, 0, w, h);
      const cs = getComputedStyle(root),
        c = (k) => hex(cs.getPropertyValue('--' + k).trim());
      const bg = c('bg'),
        a2 = c('accent2');
      gl.uniform2f(U.u_res, w, h);
      gl.uniform3fv(U.u_bg, bg);
      gl.uniform3fv(U.u_body, mix(bg, a2, dark() ? 0.3 : 0.1));
      gl.uniform3fv(U.u_hi, mix(c('text'), a2, dark() ? 0.35 : 0.5));
      gl.uniform3fv(U.u_sp, c('accent'));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let t = 0;
    addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(metal, 120);
    });
    new MutationObserver(metal).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    metal();
  }

  /* ------------------------------------------------------------ the desktop menu: a thin line marks the page you are on */
  const nav = document.querySelector('.top nav'),
    here = nav?.querySelector('[aria-current=page]');
  if (nav) {
    const ink = document.createElement('span');
    ink.className = 'ink';
    nav.appendChild(ink);
    const to = (a, animate = true) => {
      if (!a) return (ink.style.width = '0');
      if (!animate) ink.style.transition = 'none';
      ink.style.width = a.offsetWidth - 20 + 'px';
      ink.style.setProperty('--x', a.offsetLeft + 10 + 'px');
      if (!animate) {
        void ink.offsetWidth;
        ink.style.transition = '';
      }
    };
    // arriving from another page, the line starts where it was and slides to this page
    let from = null;
    try {
      from = JSON.parse(sessionStorage.getItem('nb-ink'));
    } catch (e) {
      /* storage blocked: it just appears */
    }
    const links = [...nav.querySelectorAll('a')],
      start = from && links[from.i];
    document.fonts.ready.then(() => {
      if (start && start !== here) {
        to(start, false);
        requestAnimationFrame(() => requestAnimationFrame(() => to(here)));
      } else to(here, false);
    });
    nav.addEventListener('pointerover', (e) => {
      const a = e.target.closest('a');
      if (a) to(a);
    });
    nav.addEventListener('focusin', (e) => to(e.target.closest('a')));
    nav.addEventListener('pointerleave', () => to(here));
    nav.addEventListener('focusout', () => to(here));
    addEventListener('resize', () => to(here, false));
    addEventListener('pagehide', () => {
      try {
        sessionStorage.setItem('nb-ink', JSON.stringify({ i: links.indexOf(here) }));
      } catch (e) {
        /* nothing to keep */
      }
    });
  }

  /* ------------------------------------------------------------ phone menu: it opens like the cover cracking */
  const menu = $('menu'),
    sheet = $('sheet');
  if (menu && sheet) {
    let closing = 0;
    const open = (on, back = true) => {
      clearTimeout(closing);
      menu.setAttribute('aria-expanded', String(on));
      menu.textContent = on ? 'Close' : 'Menu';
      if (on) {
        sheet.hidden = false;
        void sheet.offsetWidth; // so the shards start from where they are before they move
        sheet.classList.add('on');
        sheet.querySelector('a').focus({ preventScroll: true });
      } else {
        sheet.classList.remove('on');
        closing = setTimeout(() => (sheet.hidden = true), document.documentElement.dataset.motion === 'off' ? 0 : 420);
        if (back) menu.focus();
      }
    };
    menu.addEventListener('click', () => open(!sheet.classList.contains('on')));
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sheet.classList.contains('on')) open(false);
    });
    addEventListener('pointerdown', (e) => {
      if (sheet.classList.contains('on') && !sheet.contains(e.target) && !menu.contains(e.target)) open(false, false);
    });
    sheet.addEventListener('click', (e) => {
      if (e.target.closest('a')) open(false, false);
    });
  }

  let timer = 0;
  window.say = (text) => {
    const l = $('live');
    if (!l) return;
    clearTimeout(timer);
    l.textContent = text;
    timer = setTimeout(() => {
      l.textContent = '';
    }, 3200);
  };
})();
