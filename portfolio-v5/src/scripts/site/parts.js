/* The parts that are not pages: live cells behind the page, a side rail, and windows
   for chat, search, contact and the privacy counter. No libraries. */
import { CONTACT } from '../../data/site.ts';
import { pointerSkin } from './cursor.js';
import { stride } from './calm.js';

(() => {
  'use strict';
  const root = document.documentElement;
  const data = JSON.parse(document.getElementById('site-data').textContent);
  const EMAIL = CONTACT.email;
  const LINKS = [
    ['email', 'Email', 'mailto:' + EMAIL],
    ['code', 'GitHub', CONTACT.github],
    ['art', 'ArtStation', CONTACT.artstation],
    ['in', 'LinkedIn', CONTACT.linkedin],
    ['voice', 'Nexus beta on Discord', CONTACT.discordInvite],
    ['photo', 'Instagram', CONTACT.instagram],
  ];
  const store = (k, v) => {
    try {
      if (v === undefined) return sessionStorage.getItem(k);
      sessionStorage.setItem(k, v);
    } catch (e) {
      /* private window */
    }
    return null;
  };
  const phone = matchMedia('(max-width: 700px)'); // tablets keep the side rail, in both directions
  const ownField = root.dataset.home === '3d'; // the walkthrough draws its own cells
  const $ = (s, el = document) => el.querySelector(s);
  const h = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstChild;
  };

  /* motion is switched in the header (shell.js); everything here follows it */
  let motion = root.dataset.motion !== 'off';
  new MutationObserver(() => {
    motion = root.dataset.motion !== 'off';
  }).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  const setMotion = () => document.getElementById('motion')?.click();

  let colours = {};
  const readColours = () => {
    const cs = getComputedStyle(root);
    for (const k of ['text', 'bg', 'accent', 'accent2'])
      colours[k] = cs.getPropertyValue('--' + k).trim() || colours[k];
  };
  new MutationObserver(readColours).observe(root, { attributes: true, attributeFilter: ['style', 'data-theme'] });
  readColours();

  /* ------------------------------------------------------------ line icons, drawn for this site, one weight */
  const ICONS = {
    chat: 'M4 5h16v11H11l-4 4v-4H4z',
    search: 'M10.5 4.5a6 6 0 1 0 0 12a6 6 0 1 0 0-12M15 15l5 5',
    contact: 'M12 4.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M5 20c1-4 4-6 7-6s6 2 7 6',
    email: 'M3 6h18v12H3zM3 7l9 7 9-7',
    code: 'M7 4a2 2 0 1 0 0 4a2 2 0 1 0 0-4M7 16a2 2 0 1 0 0 4a2 2 0 1 0 0-4M17 6a2 2 0 1 0 0 4a2 2 0 1 0 0-4M7 8v8M17 10c0 4-5 3-10 6',
    in: 'M6 10v9M6 5.5v1M11 19v-9M11 13c1.5-4 8-4 8 1v5',
    voice: 'M5 14v-2a7 7 0 0 1 14 0v2M5 13h3v5H5zM16 13h3v5h-3zM17 18c0 2-2 2-4 2',
    photo: 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7',
    link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
    pointer: 'M6 3v17l5-5h8z',
  };
  /* the apps the rail links to wear their own marks (Simple Icons, CC0); actions use the line icons */
  const BRANDS = {
    art: 'M0 17.723l2.027 3.505h.001a2.424 2.424 0 0 0 2.164 1.333h13.457l-2.792-4.838H0zm24 .025c0-.484-.143-.935-.388-1.314L15.728 2.728a2.424 2.424 0 0 0-2.142-1.289H9.419L21.598 22.54l1.92-3.325c.378-.637.482-.919.482-1.467zm-11.129-3.462L7.428 4.858l-5.444 9.428h10.887z',
    code: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
    in: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
    voice:
      'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z',
    photo:
      'M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z',
  };
  const icon = (name) =>
    BRANDS[name]
      ? `<svg class="brand" viewBox="0 0 24 24" aria-hidden="true"><path d="${BRANDS[name]}"/></svg>`
      : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

  /* ------------------------------------------------------------ live cells: a sparse field that drifts, falls and leans from the cursor */
  const pointer = { x: -999, y: -999, t: performance.now() };
  addEventListener(
    'pointermove',
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.t = performance.now();
    },
    { passive: true },
  );
  addEventListener('keydown', () => {
    pointer.t = performance.now();
  });
  let field = null,
    cells = [],
    drops = [];
  if (!ownField) {
    field = h('<canvas id="field" aria-hidden="true"></canvas>');
    const metal = document.getElementById('metal');
    if (metal) metal.after(field);
    else document.body.prepend(field);
  }
  const seedField = () => {
    if (!field) return;
    field.width = innerWidth;
    field.height = innerHeight;
    const n = Math.round((innerWidth * innerHeight) / 12000);
    cells = Array.from({ length: n }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      s: 2 + Math.floor(Math.random() * 3),
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      p: Math.random() * 6.3,
    }));
    drops = Array.from({ length: Math.round(innerWidth / 170) }, () => ({
      x: Math.floor((Math.random() * innerWidth) / 8) * 8,
      y: Math.random() * innerHeight,
      v: 18 + Math.random() * 34,
      n: 5 + Math.floor(Math.random() * 9),
    }));
  };
  addEventListener('resize', () => {
    seedField();
    drawField(0);
  });
  function drawField(dt) {
    if (!field) return;
    const g = field.getContext('2d'),
      W = field.width,
      H = field.height,
      t = performance.now() / 1000;
    const dark = lum(colours.bg) < 0.3,
      base = dark ? 0.3 : 0.2;
    g.clearRect(0, 0, W, H);
    g.fillStyle = colours.accent2;
    for (const d of drops) {
      d.y += d.v * dt;
      if (d.y - d.n * 9 > H) {
        d.y = -10;
        d.x = Math.floor((Math.random() * W) / 8) * 8;
      }
      for (let i = 0; i < d.n; i++) {
        g.globalAlpha = base * (1 - i / d.n) * 0.9;
        g.fillRect(d.x, Math.round((d.y - i * 9) / 3) * 3, 4, 4);
      }
    }
    for (const c of cells) {
      c.x = (c.x + c.vx * dt + W) % W;
      c.y = (c.y + c.vy * dt + H) % H;
      let x = c.x,
        y = c.y,
        a = base * (0.6 + 0.4 * Math.sin(t * 1.3 + c.p)),
        s = c.s;
      const dx = x - pointer.x,
        dy = y - pointer.y,
        r = Math.hypot(dx, dy);
      if (motion && r < 150) {
        const k = 1 - r / 150;
        x += (dx / (r || 1)) * k * 22;
        y += (dy / (r || 1)) * k * 22;
        a = base + k * 0.5;
        s += Math.round(k * 2);
      }
      g.globalAlpha = a;
      g.fillRect(Math.round(x), Math.round(y), s, s);
    }
    g.globalAlpha = 1;
  }
  function lum(hex) {
    const m = /^#?([0-9a-f]{6})/i.exec(hex || '');
    if (!m) {
      const v = (hex || '').match(/\d+/g);
      return v ? (+v[0] * 0.21 + +v[1] * 0.72 + +v[2] * 0.07) / 255 : 1;
    }
    const n = parseInt(m[1], 16);
    return ((n >> 16) * 0.21 + ((n >> 8) & 255) * 0.72 + (n & 255) * 0.07) / 255;
  }

  /* cells fly from a button to where a window will be */
  function assemble(from, to) {
    if (!motion || !from || phone.matches) return 0; // phones: just appear
    const cv = h('<canvas class="cellfly" aria-hidden="true"></canvas>');
    document.body.appendChild(cv);
    cv.width = innerWidth;
    cv.height = innerHeight;
    const g = cv.getContext('2d'),
      sx = from.left + from.width / 2,
      sy = from.top + from.height / 2,
      T = 460,
      t0 = performance.now();
    const bits = Array.from({ length: 220 }, (_, i) => {
      const edge = i % 3 === 0,
        u = Math.random(),
        v = Math.random();
      return {
        x: to.left + (edge ? (u < 0.5 ? Math.round(u * 2) : u) : u) * to.width,
        y: to.top + (edge && u >= 0.5 ? Math.round(v) : v) * to.height,
        d: Math.random() * 0.3,
        s: 3 + (i % 3),
      };
    });
    (function step() {
      const k = (performance.now() - t0) / T;
      g.clearRect(0, 0, cv.width, cv.height);
      g.fillStyle = colours.accent2;
      for (const b of bits) {
        const p = Math.min(1, Math.max(0, (k - b.d) / 0.6)),
          e = 1 - (1 - p) ** 3;
        g.globalAlpha = k > 0.8 ? Math.max(0, 1 - (k - 0.8) * 4) : 0.85;
        g.fillRect(Math.round((sx + (b.x - sx) * e) / 3) * 3, Math.round((sy + (b.y - sy) * e) / 3) * 3, b.s, b.s);
      }
      if (k < 1.05) requestAnimationFrame(step);
      else cv.remove();
    })();
    setTimeout(() => cv.remove(), 1200); // in case frames stop coming
    return T;
  }

  /* ------------------------------------------------------------ windows */
  const wins = {},
    order = [];
  let z = 40;
  const front = (w) => {
    w.el.style.zIndex = ++z;
    order.splice(order.indexOf(w), order.includes(w) ? 1 : 0);
    order.push(w);
  };
  const mark = (id, state) =>
    document.querySelectorAll(`[data-open="${id}"]`).forEach((b) => {
      b.dataset.state = state;
      b.setAttribute('aria-label', b.dataset.name + (state === 'min' ? ', minimised' : ''));
      b.setAttribute('aria-expanded', String(state === 'open'));
    });
  function makeWin(id, title, place) {
    const el = h(`<section class="win ${id}" role="dialog" aria-labelledby="${id}-t" hidden>
      <header><button type="button" class="move" id="${id}-t">${title}</button>
        <button type="button" class="wbtn min" aria-label="Minimise"><i></i></button>
        <button type="button" class="wbtn x" aria-label="Close"><i></i></button></header>
      <div class="body"></div></section>`);
    document.body.appendChild(el);
    const w = { id, el, body: $('.body', el), x: 0, y: 0, opener: null, built: false };
    const move = (x, y) => {
      el.style.transform = '';
      const r = el.getBoundingClientRect();
      w.x = Math.max(-r.left, Math.min(innerWidth - r.right, x));
      w.y = Math.max(-r.top + 8, Math.min(innerHeight - r.top - 60, y));
      el.style.transform = `translate(${w.x}px, ${w.y}px)`;
    };
    const head = $('header', el);
    head.addEventListener('pointerdown', (e) => {
      if (phone.matches || e.target.closest('.wbtn')) return;
      const ox = e.clientX - w.x,
        oy = e.clientY - w.y;
      head.setPointerCapture(e.pointerId);
      const drag = (ev) => move(ev.clientX - ox, ev.clientY - oy);
      head.addEventListener('pointermove', drag);
      head.addEventListener('pointerup', () => head.removeEventListener('pointermove', drag), { once: true });
    });
    $('.move', el).setAttribute('aria-description', 'Drag, or use the arrow keys, to move this window');
    $('.move', el).addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (d) {
        e.preventDefault();
        move(w.x + d[0], w.y + d[1]);
      }
    });
    el.addEventListener('pointerdown', () => front(w));
    el.addEventListener('focusin', () => front(w));
    w.close = (state = '') => {
      if (el.hidden) {
        mark(id, state);
        return;
      }
      const had = el.contains(document.activeElement);
      el.hidden = true;
      mark(id, state);
      if (order.includes(w)) order.splice(order.indexOf(w), 1);
      if (had && w.opener && w.opener.isConnected) w.opener.focus();
    };
    w.open = (opener) => {
      w.opener = opener || w.opener;
      if (phone.matches) for (const o of Object.values(wins)) if (o !== w) o.close();
      const fresh = el.hidden;
      // unseen before it is ever shown: otherwise it paints once, fades out and fades back in behind the arriving cells
      if (fresh) el.classList.add('arriving');
      el.hidden = false;
      front(w);
      mark(id, 'open');
      if (!w.built) {
        w.built = true;
        place(w);
      }
      if (fresh) {
        if (!phone.matches && !el.style.left) position(w);
        const t = assemble(opener && opener.getBoundingClientRect(), el.getBoundingClientRect());
        setTimeout(() => el.classList.remove('arriving'), t * 0.55); // at once when nothing flies in
      }
      (w.first ? w.first() : $('.move', el)).focus({ preventScroll: true });
    };
    $('.x', el).addEventListener('click', () => w.close());
    $('.min', el).addEventListener('click', () => w.close('min'));
    wins[id] = w;
    return w;
  }
  function position(w) {
    const r = w.el.getBoundingClientRect(),
      top = railTop() + 16;
    const right = innerWidth - (rail.offsetWidth + 84) - r.width; // leaves the rail clear
    const at = {
      chat: [right, innerHeight - r.height - 20],
      search: [(innerWidth - r.width) / 2, top + 16],
      contact: [right, top],
      count: [right, innerHeight - r.height - 20],
    }[w.id];
    w.el.style.left = Math.max(8, at[0]) + 'px';
    w.el.style.top = Math.max(top, at[1]) + 'px';
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && order.length) {
      e.preventDefault();
      order[order.length - 1].close();
      return;
    }
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
    if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      toggle('search', control('search'));
    }
  });
  /* the control for a window that is on screen now: the rail on desktop, the bottom bar on phones */
  const control = (id) => [...document.querySelectorAll(`[data-open="${id}"]`)].find((b) => b.offsetParent);
  const toggle = (id, opener) => {
    const w = wins[id];
    if (w.el.hidden) w.open(opener);
    else w.close();
  };

  const live = h('<p class="sr" role="status"></p>');
  document.body.appendChild(live);
  const say = (t) => {
    live.textContent = '';
    setTimeout(() => {
      live.textContent = t;
    }, 30);
  };
  const copy = (text, done) =>
    navigator.clipboard.writeText(text).then(
      () => say(done),
      () => say('Could not copy: ' + text),
    );

  /* ------------------------------------------------------------ chat: the live site's own answer engine */
  const linked = (text) =>
    text
      .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
      .replace(
        /https?:\/\/[^\s)]+[^\s).,]/g,
        (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u.replace(/^https?:\/\//, '')}</a>`,
      )
      .replace(
        /(^|[\s(])\/(contact|resume|services|support|status|privacy|terms|work|about|3d)\b(\/[a-z0-9-]+)?\/?/g,
        (m, a, p, sub = '') => `${a}<a href="/${p}${sub}/">/${p}${sub}</a>`,
      );
  const shape = (answer) => {
    let out = '',
      list = false;
    for (const line of answer.split('\n')) {
      if (line.startsWith('- ')) {
        out += (list ? '' : '<ul>') + `<li>${linked(line.slice(2))}</li>`;
        list = true;
      } else {
        out += (list ? '</ul>' : '') + (line ? `<p>${linked(line)}</p>` : '');
        list = false;
      }
    }
    return out + (list ? '</ul>' : '');
  };
  function decode(el) {
    // text settles out of code, left to right
    if (!motion) return;
    const nodes = [],
      walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) nodes.push([walk.currentNode, walk.currentNode.textContent]);
    const total = nodes.reduce((n, [, t]) => n + t.length, 0),
      t0 = performance.now(),
      glyphs = '01<>/_#+=';
    const done = () =>
      nodes.forEach(([n, t]) => {
        n.textContent = t;
      });
    (function step() {
      let shown = ((performance.now() - t0) / 520) * total;
      for (const [n, t] of nodes) {
        n.textContent = [...t]
          .map((c, i) =>
            i < shown || c === ' ' ? c : i < shown + 14 ? glyphs[Math.floor(Math.random() * glyphs.length)] : ' ',
          )
          .join('');
        shown -= t.length;
      }
      if (shown < 0 || nodes.some(([n, t]) => n.textContent !== t)) requestAnimationFrame(step);
    })();
    setTimeout(done, 900);
  }
  const FALLBACK = "I don't have that right now. The contact form reaches Atharva directly: /contact";
  const RATE_LIMITED =
    "That's a lot of questions in a short time, give it a few minutes, or reach out through the contact form: /contact";
  const OFFLINE = 'You look offline right now. Reconnect and ask again, or use the contact form: /contact';
  async function fetchAnswer(payload) {
    if (navigator.onLine === false) return { text: OFFLINE };
    const ctrl = new AbortController(),
      timer = setTimeout(() => ctrl.abort(), 15000); // a hung call must not leave it thinking forever
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      const d = await res.json().catch(() => ({ ok: false }));
      if (d && d.ok && d.answer)
        return {
          text: d.answer,
          topic: d.topic,
          id: d.id,
          src: d.source,
          followups: Array.isArray(d.followups) ? d.followups.filter((q) => typeof q === 'string') : [],
        };
      if (d && d.reason === 'rate_limited') return { text: RATE_LIMITED };
    } catch (e) {
      if (navigator.onLine === false) return { text: OFFLINE };
    } finally {
      clearTimeout(timer);
    }
    return { text: FALLBACK };
  }
  makeWin('chat', 'Ask', (w) => {
    w.body.innerHTML = `<div class="log" tabindex="0" aria-label="Conversation"></div><div class="chips"></div>
      <form class="ask"><input aria-label="Your question" placeholder="Your question" autocomplete="off" enterkeyhint="send" maxlength="500"><button type="submit" class="wbtn">Send</button></form>
      <p class="fine"><button type="button">Clear the conversation</button></p>`;
    const log = $('.log', w.body),
      chips = $('.chips', w.body),
      input = $('input', w.body);
    const kept = (() => {
      try {
        return JSON.parse(store('p4inz-chat') || '[]');
      } catch (e) {
        return [];
      }
    })();
    let talk = Array.isArray(kept) ? kept.filter((m) => m && typeof m.t === 'string') : [],
      busy = false;
    const save = () => store('p4inz-chat', JSON.stringify(talk.slice(-24)));
    w.first = () => (phone.matches ? $('.move', w.el) : input);
    // who wrote an answer: a note written for this site, an AI model, or nobody (no note on file)
    const wrote = (src, id) =>
      src === 'faq'
        ? `From the site's notes${id ? ` (${id})` : ''}. Written for this site; the facts are read from its data.`
        : src === 'ai' || src === 'cache'
          ? 'Written by an AI model from the site notes. Atharva has not checked this answer.'
          : src === 'fallback'
            ? 'No note on file for this question.'
            : '';
    const line = (who, text, fresh, by = '') => {
      const el = h(`<div class="msg ${who}"></div>`);
      if (who === 'you') el.textContent = text;
      else el.innerHTML = shape(text);
      log.appendChild(el);
      if (fresh && who === 'bot') decode(el);
      if (who === 'bot' && by) {
        const note = h('<small class="by"></small>');
        note.textContent = by;
        el.appendChild(note);
      }
      log.scrollTop = who === 'bot' ? el.offsetTop - log.offsetTop - 30 : log.scrollHeight;
    };
    const suggest = (list) => {
      chips.innerHTML = '';
      list.slice(0, 3).forEach((q) => {
        const b = h('<button type="button" class="opt"></button>');
        b.textContent = q;
        b.onclick = () => ask(q);
        chips.appendChild(b);
      });
    };
    async function ask(q) {
      if (busy) return;
      busy = true;
      // what was said before travels with the question, so "and its license?" has something to lean on
      const bots = talk.filter((m) => m.w === 'bot'),
        history = [];
      for (let k = talk.length - 1; k >= 1 && history.length < 2; k--)
        if (talk[k].w === 'bot' && talk[k - 1].w === 'you')
          history.unshift({ q: talk[k - 1].t.slice(0, 200), a: talk[k].t.slice(0, 400) });
      const payload = { question: q };
      const topic = bots.at(-1)?.topic,
        seen = bots
          .filter((m) => m.id)
          .slice(-6)
          .map((m) => m.id);
      if (topic) payload.context = topic;
      if (seen.length) payload.seen = seen;
      if (history.length) payload.history = history;
      talk.push({ w: 'you', t: q });
      save();
      line('you', q);
      chips.innerHTML = '';
      input.value = '';
      const wait = h('<div class="think" aria-hidden="true"><i></i><i></i><i></i></div>');
      log.appendChild(wait);
      log.scrollTop = log.scrollHeight;
      const [a] = await Promise.all([fetchAnswer(payload), new Promise((r) => setTimeout(r, motion ? 380 : 0))]);
      wait.remove();
      line('bot', a.text, true, wrote(a.src, a.id));
      say(a.text.replace(/^- /gm, ''));
      talk.push({ w: 'bot', t: a.text, topic: a.topic, id: a.id, src: a.src });
      save();
      suggest([...(a.followups || []), ...data.suggestions].filter((s, i, all) => s !== q && all.indexOf(s) === i));
      busy = false;
    }
    $('form', w.body).addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value.trim()) ask(input.value.trim());
    });
    const hello = () => {
      line('bot', 'Ask about any project.');
      suggest(data.suggestions);
    };
    $('.fine button', w.body).addEventListener('click', () => {
      if (busy) return;
      talk = [];
      save();
      log.innerHTML = '';
      hello();
      say('Conversation cleared.');
    });
    if (talk.length) {
      talk.forEach((m) => line(m.w, m.t, false, m.w === 'bot' ? wrote(m.src, m.id) : ''));
      suggest(data.suggestions);
    } else hello();
  });

  /* ------------------------------------------------------------ search and jump */
  makeWin('search', 'Go to', (w) => {
    w.body.innerHTML = `<input role="combobox" aria-expanded="true" aria-controls="results" aria-label="Search pages, projects and actions" placeholder="kanvaz, resume, email" autocomplete="off" spellcheck="false">
      <ul class="results" id="results" role="listbox" aria-label="Results"></ul>`;
    const input = $('input', w.body),
      list = $('ul', w.body);
    let all = [],
      shown = [],
      cur = 0;
    w.first = () => input;
    const go = (url) => () => {
      location.href = url;
    };
    const open = (url) => () => {
      window.open(url, '_blank', 'noopener');
    };
    const build = () => {
      const page = (name, path, words = '') => ({ g: 'Pages', name, sub: '', words, run: go(path) });
      all = [
        page('Home', '/', 'main'),
        page('Work', '/work/', 'projects library'),
        page('3D and VFX', '/3d/', 'render'),
        page('Studio Suite', '/3d/studio-suite/', '3d blender room gaming server'),
        page('Website objects', '/3d/website-objects/', '3d blender models objects turntables'),
        page('About', '/about/', 'who'),
        page('Resume', '/resume/', 'cv hire'),
        page('Contact', '/contact/', 'message'),
        page('Services', '/services/', 'freelance price'),
        page('Status', '/status/', 'changelog version'),
        page('Support', '/support/', 'donate coffee upi'),
        page('Privacy', '/privacy/'),
        page('Terms', '/terms/'),
        page('Accessibility', '/accessibility/', 'a11y wcag'),
        page('Editorial policy', '/editorial/'),
        ...data.projects.map((p) => ({ g: 'Projects', name: p.name, sub: p.tagline, words: p.slug, run: go(p.url) })),
        {
          g: 'Actions',
          name: 'Copy email address',
          sub: EMAIL,
          words: 'mail contact',
          run: () => {
            copy(EMAIL, 'Email address copied.');
            w.close();
          },
        },
        {
          g: 'Actions',
          name: 'Download resume PDF',
          sub: '',
          words: 'cv',
          run: open('/resume/Atharva_Patil_Resume.pdf'),
        },
        {
          g: 'Actions',
          name: 'Switch light or dark',
          sub: '',
          words: 'theme',
          run: () => {
            $('#theme')?.click();
          },
        },
        { g: 'Actions', name: 'Motion on or off', sub: '', words: 'animation pause', run: () => setMotion() },
        {
          g: 'Actions',
          name: 'Open the chat',
          sub: '',
          words: 'ask',
          run: () => {
            w.close();
            wins.chat.open(control('chat'));
          },
        },
        ...LINKS.map(([, name, url]) => ({
          g: 'Elsewhere',
          name,
          sub: url.replace(/^(https:\/\/(www\.)?|mailto:)/, ''),
          words: 'link',
          run: open(url),
        })),
      ];
      filter();
    };
    const select = (i) => {
      cur = shown.length ? (i + shown.length) % shown.length : 0;
      list.querySelectorAll('[role=option]').forEach((o, n) => o.setAttribute('aria-selected', String(n === cur)));
      const o = list.querySelector('[aria-selected=true]');
      if (o) {
        input.setAttribute('aria-activedescendant', o.id);
        o.scrollIntoView({ block: 'nearest' });
      } else input.removeAttribute('aria-activedescendant');
    };
    const filter = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      shown = all.filter((c) => words.every((x) => `${c.name} ${c.sub} ${c.words} ${c.g}`.toLowerCase().includes(x)));
      let group = '';
      list.innerHTML =
        shown
          .map((c, i) => {
            const head = c.g === group ? '' : `<li role="presentation">${(group = c.g)}</li>`;
            return `${head}<li role="option" id="opt${i}" data-i="${i}"><span>${c.name}</span><small>${c.sub}</small></li>`;
          })
          .join('') || '<li role="presentation">Nothing matches. Try "work" or "resume".</li>';
      select(0);
    };
    input.addEventListener('input', filter);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        select(cur + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        select(cur - 1);
      } else if (e.key === 'Enter' && shown[cur]) {
        e.preventDefault();
        shown[cur].run();
      }
    });
    list.addEventListener('click', (e) => {
      const o = e.target.closest('[role=option]');
      if (o) shown[+o.dataset.i].run();
    });
    list.addEventListener('pointermove', (e) => {
      const o = e.target.closest('[role=option]');
      if (o) select(+o.dataset.i);
    });
    build();
  });

  /* ------------------------------------------------------------ contact */
  makeWin('contact', 'Contact', (w) => {
    w.body.innerHTML = `<ul class="ways2">
      <li><span>Email<br><small>${EMAIL}</small></span><button type="button" class="opt" data-copy="${EMAIL}">Copy</button></li>
      <li><span>Discord<br><small>p4inz</small></span><button type="button" class="opt" data-copy="p4inz">Copy</button></li>
      ${LINKS.slice(1)
        .map(
          ([, name, url]) =>
            `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a><small>${name === 'Instagram' ? 'studio account' : ''}</small></li>`,
        )
        .join('')}
      <li><a href="/contact/">Write a message</a><small>replies in 1 to 2 days</small></li></ul>`;
    w.body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-copy]');
      if (b) {
        copy(b.dataset.copy, 'Copied.');
        b.textContent = 'Copied';
        setTimeout(() => {
          b.textContent = 'Copy';
        }, 1600);
      }
    });
  });

  /* ------------------------------------------------------------ privacy counter: measured in this browser, sent nowhere */
  const TRACKERS =
    /google-analytics|googletagmanager|doubleclick|facebook\.(net|com)|hotjar|mixpanel|segment\.(io|com)|sentry\.io|fullstory|clarity\.ms|amplitude|intercom|hs-analytics/;
  let shift = 0;
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) shift += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) {
    /* not measured here */
  }
  const measure = () => {
    const out = performance
      .getEntriesByType('resource')
      .map((r) => new URL(r.name, location.href))
      .filter((u) => /^https?:/.test(u.protocol) && u.host !== location.host);
    const nav = performance.getEntriesByType('navigation')[0];
    return {
      out: out.length,
      trackers: out.filter((u) => TRACKERS.test(u.hostname)).length,
      cookies: document.cookie ? document.cookie.split(';').length : 0,
      load: nav && nav.loadEventEnd ? (nav.loadEventEnd / 1000).toFixed(2) + ' s' : 'not yet',
      shift: shift.toFixed(3),
    };
  };
  makeWin('count', 'Privacy', (w) => {
    w.body.innerHTML = '<dl></dl><p class="fine"><span>Measured in your browser.</span></p>';
    const draw = () => {
      const m = measure();
      $('dl', w.body).innerHTML = [
        ['Requests to other sites', m.out],
        ['Known trackers', m.trackers],
        ['Cookies', m.cookies],
        ['Page load', m.load],
        ['Layout shift', m.shift],
      ]
        .map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
        .join('');
    };
    draw();
    setInterval(() => {
      if (!w.el.hidden) draw();
    }, 1500);
  });

  /* ------------------------------------------------------------ the side rail: a thread that bends to the cursor, or a word index */
  const railTop = () => {
    const head = $('.top') || $('header.bar') || $('.bar');
    return head ? Math.round(Math.max(0, head.getBoundingClientRect().bottom)) : 0;
  };
  const item = (attrs, ic, word, name) =>
    `class="ri" ${attrs} aria-label="${name}" data-hint="${name}">${icon(ic)}<span class="w" aria-hidden="true">${word}</span>`;
  const opener = (id, name, ic, word) =>
    `<button type="button" ${item(`data-open="${id}" data-name="${name}" aria-expanded="false"`, ic, word, name)}</button>`;
  const WORDS = { email: 'mail', code: 'github', art: 'artstation', in: 'linkedin', voice: 'discord', photo: 'insta' };
  const rail = h(`<aside class="pdock" aria-label="Tools and links">
    <svg class="thread" aria-hidden="true"><path/></svg>
    ${opener('chat', 'Ask about the work', 'chat', 'ask')}${opener('search', 'Search, Ctrl K', 'search', 'search')}${opener('contact', 'Contact', 'contact', 'contact')}<span class="gap" aria-hidden="true"></span>
    ${LINKS.map(([ic, name, url]) => `<a ${item(`href="${url}" target="_blank" rel="noopener noreferrer"`, ic, WORDS[ic], name)}</a>`).join('')}
    <button type="button" id="copylink" ${item('', 'link', 'copy link', "Copy this page's link")}</button>
    <button type="button" id="pointersw" ${item(`aria-pressed="${pointerSkin.on()}"`, 'pointer', 'pointer', 'Site pointer')}</button><span class="gap" aria-hidden="true"></span>
    <button type="button" class="ri count-b" data-open="count" data-name="Privacy counter" aria-label="Privacy counter" aria-expanded="false" data-hint="Privacy counter"><b><span id="outn">0</span><small>out</small></b></button>
  </aside>`);
  document.body.appendChild(rail);
  document.body.classList.toggle('has-dock', !ownField);

  const hint = h('<span class="hint" aria-hidden="true" hidden></span>');
  document.body.appendChild(hint);
  const showHint = (el) => {
    if (!el || !el.dataset.hint) return;
    const r = el.getBoundingClientRect();
    hint.textContent = el.dataset.hint;
    hint.style.top = r.top + r.height / 2 + 'px';
    hint.hidden = false;
  };
  rail.addEventListener('pointerover', (e) => showHint(e.target.closest('.ri')));
  rail.addEventListener('focusin', (e) => showHint(e.target.closest('.ri')));
  rail.addEventListener('pointerout', () => {
    hint.hidden = true;
  });
  rail.addEventListener('focusout', () => {
    hint.hidden = true;
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) toggle(b.dataset.open, b);
  });
  const swatch = $('#pointersw');
  const sayPointer = () => {
    swatch.dataset.hint = pointerSkin.on() ? 'Site pointer: on' : 'Site pointer: off';
    swatch.setAttribute('aria-pressed', String(pointerSkin.on()));
  };
  swatch.addEventListener('click', () => {
    pointerSkin.set(!pointerSkin.on());
    sayPointer();
    showHint(swatch);
  });
  sayPointer();
  $('#copylink').addEventListener('click', () => {
    copy(location.href, "This page's link is copied.");
    $('#copylink').dataset.hint = 'Copied';
    showHint($('#copylink'));
    setTimeout(() => {
      $('#copylink').dataset.hint = "Copy this page's link";
    }, 1600);
  });

  const bar = $('.taskbar');
  if (bar) {
    bar.insertAdjacentHTML(
      'beforeend',
      ['chat:Chat', 'search:Search', 'contact:Contact']
        .map((x) => {
          const [id, name] = x.split(':');
          return `<button type="button" data-open="${id}" data-name="${name}" aria-expanded="false">${name}</button>`;
        })
        .join(''),
    );
    $('.sheet#sheet')?.insertAdjacentHTML(
      'beforeend',
      `<div class="elsewhere">${LINKS.map(([, name, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join('')}<button type="button" data-open="count" data-name="Privacy counter">Privacy counter</button></div>`,
    );
  }
  setTimeout(() => {
    $('#outn').textContent = measure().out;
  }, 1200);

  /* the thread is a string: it leans toward a cursor that comes near and springs back */
  const thread = $('.thread path', rail),
    items = [...rail.querySelectorAll('.ri, .gap')];
  let amp = 0,
    ampV = 0,
    bendY = 300,
    drawnAt = '';
  function bend(dt) {
    if (phone.matches) return;
    const r = rail.getBoundingClientRect(),
      mid = r.left + r.width / 2;
    const near = motion ? Math.max(0, 1 - Math.abs(pointer.x - mid) / 170) : 0;
    const want = near * 22 * (pointer.x > mid ? -1 : 1);
    if (near > 0) bendY += (pointer.y - r.top - bendY) * Math.min(1, dt * 14);
    ampV += ((-want - amp) * 90 - ampV * 11) * dt;
    amp += ampV * dt;
    const at = (y) => amp * Math.exp(-(((y - bendY) / 90) ** 2));
    const key = [Math.round(amp * 4), Math.round(bendY / 3), r.height].join();
    if (key === drawnAt) return;
    drawnAt = key;
    let d = '';
    const holes = items.filter((it) => it.classList.contains('ri')).map((it) => it.offsetTop + it.offsetHeight / 2);
    let pen = false; // the thread stops short of each icon, so no box is needed behind it
    for (let y = 14; y <= r.height - 14; y += 3) {
      if (holes.some((c) => Math.abs(y - c) < 17)) {
        pen = false;
        continue;
      }
      d += `${pen ? 'L' : 'M'}${(30 + at(y)).toFixed(1)} ${y}`;
      pen = true;
    }
    thread.setAttribute('d', d);
    for (const it of items) it.style.transform = `translateX(${at(it.offsetTop + it.offsetHeight / 2).toFixed(1)}px)`;
  }

  /* ------------------------------------------------------------ one clock for everything, about 30 frames a second */
  let last = 0,
    drawn = false;
  seedField();
  function tick(now) {
    requestAnimationFrame(tick);
    if (now - last < 30 * stride(now) || document.hidden) return; // about 30 frames a second, fewer when nobody is here
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const top = railTop() + 'px';
    if (root.style.getPropertyValue('--dock-top') !== top) root.style.setProperty('--dock-top', top);
    const lively = motion && !phone.matches;
    if (lively || !drawn) {
      drawField(lively ? dt : 0);
      drawn = true;
    }
    bend(dt);
  }
  root.style.setProperty('--dock-top', railTop() + 'px');
  drawField(0);
  bend(0.016);
  requestAnimationFrame(tick);
  new MutationObserver(() => {
    drawn = false;
  }).observe(root, { attributes: true, attributeFilter: ['style', 'data-theme'] });

  // the structured data tells search engines the site can be searched with ?q=
  const asked = new URLSearchParams(location.search).get('q');
  if (asked) {
    wins.search.open();
    const box = $('input', wins.search.el);
    box.value = asked;
    box.dispatchEvent(new Event('input'));
  }
})();
