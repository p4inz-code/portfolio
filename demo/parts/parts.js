/* The parts that are not pages, shared by every preview page: live cells behind the page, a side rail,
   Kany the cat, and windows for chat, search, contact and the privacy counter. No libraries, no network. */
(() => {
  'use strict';
  const root = document.documentElement;
  const HERE = document.currentScript.src.replace(/parts\.js.*$/, '');
  const PAGES = HERE + '../pages/';
  const LIVE = 'https://atharvapatil.tech';
  const EMAIL = 'atharva.patil.cg@gmail.com';
  const LINKS = [
    ['email', 'Email', 'mailto:' + EMAIL], ['code', 'GitHub', 'https://github.com/p4inz-code'],
    ['in', 'LinkedIn', 'https://www.linkedin.com/in/p4inz'], ['voice', 'Nexus beta on Discord', 'https://discord.gg/8UKt8s5FbW'],
    ['photo', 'Instagram', 'https://instagram.com/atharva.patil.cg'],
  ];
  const store = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { /* private window */ } return null; };
  const phone = matchMedia('(max-width: 700px), (max-width: 900px) and (orientation: portrait)');   // upright tablets too
  const ownField = !!document.getElementById('gl');          // the main page draws its own cells
  const $ = (s, el = document) => el.querySelector(s);
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

  /* ------------------------------------------------------------ motion: one switch for everything that moves by itself */
  let motion = store('p4inz-motion') ? store('p4inz-motion') === 'on' : !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setMotion = (on) => {
    motion = on; root.dataset.motion = on ? 'on' : 'off'; store('p4inz-motion', on ? 'on' : 'off');
    const b = $('.motionsw'); if (b) { b.setAttribute('aria-checked', String(on)); $('b', b).textContent = on ? 'On' : 'Off'; }
  };
  const theme = $('#theme');
  if (theme && theme.closest('.top')) {
    const b = h('<button type="button" class="motionsw" role="switch"><span>Motion</span><i aria-hidden="true"></i><b></b></button>');
    b.setAttribute('aria-label', 'Motion');
    theme.before(b); b.addEventListener('click', () => setMotion(!motion));
  }
  setMotion(motion);
  const own = document.getElementById('motion');             // the main page has its own switch: follow it
  if (own) new MutationObserver(() => setMotion(own.getAttribute('aria-checked') === 'true')).observe(own, { attributes: true });

  let colours = {};
  const readColours = () => { const cs = getComputedStyle(root); for (const k of ['text', 'bg', 'accent', 'accent2']) colours[k] = cs.getPropertyValue('--' + k).trim() || colours[k]; };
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
    sound: 'M4 10h3l5-4v12l-5-4H4zM15 9c1.6 1.6 1.6 4.4 0 6M17.5 6.5c3.2 3 3.2 8 0 11',
  };
  /* the apps the rail links to wear their own marks (Simple Icons, CC0); actions use the line icons */
  const BRANDS = {"code": "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12", "in": "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z", "voice": "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z", "photo": "M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"};
  const icon = (name) => (BRANDS[name] ? `<svg class="brand" viewBox="0 0 24 24" aria-hidden="true"><path d="${BRANDS[name]}"/></svg>` : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`);

  /* ------------------------------------------------------------ live cells: a sparse field that drifts, falls and leans from the cursor */
  const pointer = { x: -999, y: -999, t: performance.now() };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = performance.now(); }, { passive: true });
  addEventListener('keydown', () => { pointer.t = performance.now(); });
  let field = null, cells = [], drops = [];
  if (!ownField) {
    field = h('<canvas id="field" aria-hidden="true"></canvas>');
    const metal = document.getElementById('metal'); if (metal) metal.after(field); else document.body.prepend(field);
  }
  const seedField = () => {
    if (!field) return;
    field.width = innerWidth; field.height = innerHeight;
    const n = Math.round(innerWidth * innerHeight / 12000);
    cells = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: 2 + Math.floor(Math.random() * 3), vx: (Math.random() - .5) * 6, vy: (Math.random() - .5) * 6, p: Math.random() * 6.3 }));
    drops = Array.from({ length: Math.round(innerWidth / 170) }, () => ({ x: Math.floor(Math.random() * innerWidth / 8) * 8, y: Math.random() * innerHeight, v: 18 + Math.random() * 34, n: 5 + Math.floor(Math.random() * 9) }));
  };
  addEventListener('resize', () => { seedField(); drawField(0); });
  function drawField(dt) {
    if (!field) return;
    const g = field.getContext('2d'), W = field.width, H = field.height, t = performance.now() / 1000;
    const dark = lum(colours.bg) < .3, base = dark ? .3 : .2;
    g.clearRect(0, 0, W, H);
    g.fillStyle = colours.accent2;
    for (const d of drops) {
      d.y += d.v * dt; if (d.y - d.n * 9 > H) { d.y = -10; d.x = Math.floor(Math.random() * W / 8) * 8; }
      for (let i = 0; i < d.n; i++) { g.globalAlpha = base * (1 - i / d.n) * .9; g.fillRect(d.x, Math.round((d.y - i * 9) / 3) * 3, 4, 4); }
    }
    for (const c of cells) {
      c.x = (c.x + c.vx * dt + W) % W; c.y = (c.y + c.vy * dt + H) % H;
      let x = c.x, y = c.y, a = base * (.6 + .4 * Math.sin(t * 1.3 + c.p)), s = c.s;
      const dx = x - pointer.x, dy = y - pointer.y, r = Math.hypot(dx, dy);
      if (motion && r < 150) {
        const k = 1 - r / 150; x += dx / (r || 1) * k * 22; y += dy / (r || 1) * k * 22; a = base + k * .5; s += Math.round(k * 2);
      }
      g.globalAlpha = a; g.fillRect(Math.round(x), Math.round(y), s, s);
    }
    g.globalAlpha = 1;
  }
  function lum(hex) { const m = /^#?([0-9a-f]{6})/i.exec(hex || ''); if (!m) { const v = (hex || '').match(/\d+/g); return v ? (+v[0] * .21 + +v[1] * .72 + +v[2] * .07) / 255 : 1; } const n = parseInt(m[1], 16); return ((n >> 16) * .21 + ((n >> 8) & 255) * .72 + (n & 255) * .07) / 255; }

  /* cells fly from a button to where a window will be */
  function assemble(from, to) {
    if (!motion || !from || phone.matches) return 0;   // phones: just appear
    const cv = h('<canvas class="cellfly" aria-hidden="true"></canvas>'); document.body.appendChild(cv);
    cv.width = innerWidth; cv.height = innerHeight;
    const g = cv.getContext('2d'), sx = from.left + from.width / 2, sy = from.top + from.height / 2, T = 460, t0 = performance.now();
    const bits = Array.from({ length: 220 }, (_, i) => {
      const edge = i % 3 === 0, u = Math.random(), v = Math.random();
      return { x: to.left + (edge ? (u < .5 ? Math.round(u * 2) : u) : u) * to.width, y: to.top + (edge && u >= .5 ? Math.round(v) : v) * to.height, d: Math.random() * .3, s: 3 + (i % 3) };
    });
    (function step() {
      const k = (performance.now() - t0) / T;
      g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = colours.accent2;
      for (const b of bits) {
        const p = Math.min(1, Math.max(0, (k - b.d) / .6)), e = 1 - (1 - p) ** 3;
        g.globalAlpha = k > .8 ? Math.max(0, 1 - (k - .8) * 4) : .85;
        g.fillRect(Math.round((sx + (b.x - sx) * e) / 3) * 3, Math.round((sy + (b.y - sy) * e) / 3) * 3, b.s, b.s);
      }
      if (k < 1.05) requestAnimationFrame(step); else cv.remove();
    })();
    setTimeout(() => cv.remove(), 1200);                      // in case frames stop coming
    return T;
  }

  /* ------------------------------------------------------------ windows */
  const wins = {}, order = [];
  let z = 40;
  const front = (w) => { w.el.style.zIndex = ++z; order.splice(order.indexOf(w), order.includes(w) ? 1 : 0); order.push(w); };
  const mark = (id, state) => document.querySelectorAll(`[data-open="${id}"]`).forEach((b) => {
    b.dataset.state = state; b.setAttribute('aria-label', b.dataset.name + (state === 'min' ? ', minimised' : ''));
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
      el.style.transform = ''; const r = el.getBoundingClientRect();
      w.x = Math.max(-r.left, Math.min(innerWidth - r.right, x)); w.y = Math.max(-r.top + 8, Math.min(innerHeight - r.top - 60, y));
      el.style.transform = `translate(${w.x}px, ${w.y}px)`;
    };
    const head = $('header', el);
    head.addEventListener('pointerdown', (e) => {
      if (phone.matches || e.target.closest('.wbtn')) return;
      const ox = e.clientX - w.x, oy = e.clientY - w.y; head.setPointerCapture(e.pointerId);
      const drag = (ev) => move(ev.clientX - ox, ev.clientY - oy);
      head.addEventListener('pointermove', drag);
      head.addEventListener('pointerup', () => head.removeEventListener('pointermove', drag), { once: true });
    });
    $('.move', el).setAttribute('aria-description', 'Drag, or use the arrow keys, to move this window');
    $('.move', el).addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (d) { e.preventDefault(); move(w.x + d[0], w.y + d[1]); }
    });
    el.addEventListener('pointerdown', () => front(w));
    el.addEventListener('focusin', () => front(w));
    w.close = (state = '') => {
      if (el.hidden) { mark(id, state); return; }
      const had = el.contains(document.activeElement);
      el.hidden = true; mark(id, state); if (order.includes(w)) order.splice(order.indexOf(w), 1);
      if (had && w.opener && w.opener.isConnected) w.opener.focus();
    };
    w.open = (opener) => {
      w.opener = opener || w.opener;
      if (phone.matches) for (const o of Object.values(wins)) if (o !== w) o.close();
      const fresh = el.hidden;
      el.hidden = false; front(w); mark(id, 'open');
      if (!w.built) { w.built = true; place(w); }
      if (fresh) {
        if (!phone.matches && !el.style.left) position(w);
        const t = assemble(opener && opener.getBoundingClientRect(), el.getBoundingClientRect());
        if (t) { el.classList.add('arriving'); setTimeout(() => el.classList.remove('arriving'), t * .55); }
      }
      (w.first ? w.first() : $('.move', el)).focus({ preventScroll: true });
      cat.goTo(opener);
    };
    $('.x', el).addEventListener('click', () => w.close());
    $('.min', el).addEventListener('click', () => w.close('min'));
    wins[id] = w;
    return w;
  }
  function position(w) {
    const r = w.el.getBoundingClientRect(), top = railTop() + 16;
    const right = innerWidth - (rail.offsetWidth + 84) - r.width;   // leaves the rail and the cat clear
    const at = { chat: [right, innerHeight - r.height - 20], search: [(innerWidth - r.width) / 2, top + 16], contact: [right, top], count: [right, innerHeight - r.height - 20] }[w.id];
    w.el.style.left = Math.max(8, at[0]) + 'px'; w.el.style.top = Math.max(top, at[1]) + 'px';
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && order.length) { e.preventDefault(); order[order.length - 1].close(); return; }
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
    if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); toggle('search', control('search')); }
  });
  /* the control for a window that is on screen now: the rail on desktop, the bottom bar on phones */
  const control = (id) => [...document.querySelectorAll(`[data-open="${id}"]`)].find((b) => b.offsetParent);
  const toggle = (id, opener) => { const w = wins[id]; if (w.el.hidden) w.open(opener); else w.close(); };

  const live = h('<p class="sr" role="status"></p>'); document.body.appendChild(live);
  const say = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); };
  const copy = (text, done) => navigator.clipboard.writeText(text).then(() => say(done), () => say('Could not copy: ' + text));

  /* ------------------------------------------------------------ chat: the live site's own answer engine */
  const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const linked = (text) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
    .replace(/https?:\/\/[^\s)]+[^\s).,]/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u.replace(/^https?:\/\//, '')}</a>`)
    .replace(/(^|[\s(])\/(contact|resume|services|support|status|privacy|terms|work|about|3d)\b\/?/g, (m, a, p) => `${a}<a href="${PAGES}${p}.html">/${p}</a>`);
  const shape = (answer) => {
    let out = '', list = false;
    for (const line of answer.split('\n')) {
      if (line.startsWith('- ')) { out += (list ? '' : '<ul>') + `<li>${linked(line.slice(2))}</li>`; list = true; }
      else { out += (list ? '</ul>' : '') + (line ? `<p>${linked(line)}</p>` : ''); list = false; }
    }
    return out + (list ? '</ul>' : '');
  };
  function decode(el) {                                        // text settles out of code, left to right
    if (!motion) return;
    const nodes = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) nodes.push([walk.currentNode, walk.currentNode.textContent]);
    const total = nodes.reduce((n, [, t]) => n + t.length, 0), t0 = performance.now(), glyphs = '01<>/_#+=';
    const done = () => nodes.forEach(([n, t]) => { n.textContent = t; });
    (function step() {
      let shown = (performance.now() - t0) / 520 * total;
      for (const [n, t] of nodes) { n.textContent = [...t].map((c, i) => (i < shown || c === ' ') ? c : (i < shown + 14 ? glyphs[Math.floor(Math.random() * glyphs.length)] : ' ')).join(''); shown -= t.length; }
      if (shown < 0 || nodes.some(([n, t]) => n.textContent !== t)) requestAnimationFrame(step);
    })();
    setTimeout(done, 900);
  }
  makeWin('chat', 'Ask', (w) => {
    w.body.innerHTML = `<div class="log" tabindex="0" aria-label="Conversation"></div><div class="chips"></div>
      <form class="ask"><input aria-label="Your question" placeholder="Your question" autocomplete="off" enterkeyhint="send" maxlength="500"><button type="submit" class="wbtn">Send</button></form>
      <p class="fine"><button type="button">Clear the conversation</button></p>`;
    const log = $('.log', w.body), chips = $('.chips', w.body), input = $('input', w.body);
    let talk = JSON.parse(store('p4inz-chat') || '[]'), context = null, seen = [];
    w.first = () => (phone.matches ? $('.move', w.el) : input);
    const line = (who, text, fresh) => {
      const el = h(`<div class="msg ${who}"></div>`);
      if (who === 'you') el.textContent = text; else el.innerHTML = shape(text);
      log.appendChild(el); if (fresh && who === 'bot') decode(el);
      log.scrollTop = who === 'bot' ? el.offsetTop - log.offsetTop - 30 : log.scrollHeight;
    };
    const suggest = (list) => { chips.innerHTML = ''; list.slice(0, 3).forEach((q) => { const b = h('<button type="button" class="opt"></button>'); b.textContent = q; b.onclick = () => ask(q); chips.appendChild(b); }); };
    const ready = () => (window.ANSWERS ? Promise.resolve() : load(HERE + 'answers.js'));
    async function ask(q) {
      line('you', q); chips.innerHTML = ''; input.value = '';
      const wait = h('<div class="think" aria-hidden="true"><i></i><i></i><i></i></div>'); log.appendChild(wait); log.scrollTop = log.scrollHeight;
      try { await ready(); } catch (e) { wait.remove(); line('bot', 'The chat could not load. The contact page still works: /contact'); return; }
      await new Promise((r) => setTimeout(r, motion ? 380 : 0));
      const a = window.ANSWERS.ask(q, context, seen);
      context = a.topic || context; if (a.id) seen = [...seen, a.id].slice(-8);
      wait.remove(); line('bot', a.answer, true); say(a.answer.replace(/^- /gm, ''));
      talk = [...talk, ['you', q], ['bot', a.answer]].slice(-24); store('p4inz-chat', JSON.stringify(talk));
      suggest([...a.followups, ...window.ANSWERS.suggestions].filter((s, i, all) => s !== q && all.indexOf(s) === i));
    }
    $('form', w.body).addEventListener('submit', (e) => { e.preventDefault(); if (input.value.trim()) ask(input.value.trim()); });
    const hello = () => { line('bot', 'Ask about any project.'); ready().then(() => suggest(window.ANSWERS.suggestions)); };
    $('.fine button', w.body).addEventListener('click', () => { talk = []; context = null; seen = []; store('p4inz-chat', '[]'); log.innerHTML = ''; hello(); say('Conversation cleared.'); });
    if (talk.length) { talk.forEach(([who, text]) => line(who, text)); ready().then(() => suggest(window.ANSWERS.suggestions)); } else hello();
  });

  /* ------------------------------------------------------------ search and jump */
  makeWin('search', 'Go to', (w) => {
    w.body.innerHTML = `<input role="combobox" aria-expanded="true" aria-controls="results" aria-label="Search pages, projects and actions" placeholder="kanvaz, resume, email" autocomplete="off" spellcheck="false">
      <ul class="results" id="results" role="listbox" aria-label="Results"></ul>`;
    const input = $('input', w.body), list = $('ul', w.body);
    let all = [], shown = [], cur = 0;
    w.first = () => input;
    const go = (url) => () => { location.href = url; };
    const open = (url) => () => { window.open(url, '_blank', 'noopener'); };
    const build = () => {
      const page = (name, file, words = '') => ({ g: 'Pages', name, sub: '', words, run: go(PAGES + file) });
      all = [
        { g: 'Pages', name: 'Home', sub: '', words: 'main', run: go(HERE + '../03/') }, page('Work', 'work.html', 'projects'), page('3D and VFX', '3d.html', 'render'),
        page('About', 'about.html', 'who'), page('Resume', 'resume.html', 'cv hire'), page('Contact', 'contact.html', 'message'), page('Services', 'services.html', 'freelance price'),
        page('Status', 'status.html', 'changelog version'), page('Support', 'support.html', 'donate coffee upi'), page('Privacy', 'privacy.html'), page('Terms', 'terms.html'),
        page('Accessibility', 'accessibility.html', 'a11y wcag'), page('Editorial policy', 'editorial.html'),
        ...(window.SITE?.projects || []).map((p) => ({ g: 'Projects', name: p.name, sub: p.tagline, words: p.slug, run: go(p.pageUrl) })),
        { g: 'Actions', name: 'Copy email address', sub: EMAIL, words: 'mail contact', run: () => { copy(EMAIL, 'Email address copied.'); w.close(); } },
        { g: 'Actions', name: 'Download resume PDF', sub: '', words: 'cv', run: open(HERE + '../../portfolio-v5/public/resume/Atharva_Patil_Resume.pdf') },
        { g: 'Actions', name: 'Switch light or dark', sub: '', words: 'theme', run: () => { $('#theme')?.click(); } },
        { g: 'Actions', name: 'Motion on or off', sub: '', words: 'animation pause', run: () => setMotion(!motion) },
        { g: 'Actions', name: 'Open the chat', sub: '', words: 'ask', run: () => { w.close(); wins.chat.open(control('chat')); } },
        ...LINKS.map(([, name, url]) => ({ g: 'Elsewhere', name, sub: url.replace(/^(https:\/\/(www\.)?|mailto:)/, ''), words: 'link', run: open(url) })),
      ];
      filter();
    };
    const select = (i) => {
      cur = shown.length ? (i + shown.length) % shown.length : 0;
      list.querySelectorAll('[role=option]').forEach((o, n) => o.setAttribute('aria-selected', String(n === cur)));
      const o = list.querySelector('[aria-selected=true]');
      if (o) { input.setAttribute('aria-activedescendant', o.id); o.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
    };
    const filter = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      shown = all.filter((c) => words.every((x) => `${c.name} ${c.sub} ${c.words} ${c.g}`.toLowerCase().includes(x)));
      let group = '';
      list.innerHTML = shown.map((c, i) => {
        const head = c.g === group ? '' : `<li role="presentation">${group = c.g}</li>`;
        return `${head}<li role="option" id="opt${i}" data-i="${i}"><span>${c.name}</span><small>${c.sub}</small></li>`;
      }).join('') || '<li role="presentation">Nothing matches. Try "work" or "resume".</li>';
      select(0);
    };
    input.addEventListener('input', filter);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); select(cur + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); select(cur - 1); }
      else if (e.key === 'Enter' && shown[cur]) { e.preventDefault(); shown[cur].run(); }
    });
    list.addEventListener('click', (e) => { const o = e.target.closest('[role=option]'); if (o) shown[+o.dataset.i].run(); });
    list.addEventListener('pointermove', (e) => { const o = e.target.closest('[role=option]'); if (o) select(+o.dataset.i); });
    (window.SITE ? Promise.resolve() : load(PAGES + 'data.js').catch(() => {})).then(build);
  });

  /* ------------------------------------------------------------ contact */
  makeWin('contact', 'Contact', (w) => {
    w.body.innerHTML = `<ul class="ways2">
      <li><span>Email<br><small>${EMAIL}</small></span><button type="button" class="opt" data-copy="${EMAIL}">Copy</button></li>
      <li><span>Discord<br><small>p4inz</small></span><button type="button" class="opt" data-copy="p4inz">Copy</button></li>
      ${LINKS.slice(1).map(([, name, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a><small>${name === 'Instagram' ? 'last resort' : ''}</small></li>`).join('')}
      <li><a href="${PAGES}contact.html">Write a message</a><small>replies in 1 to 2 days</small></li></ul>`;
    w.body.addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (b) { copy(b.dataset.copy, 'Copied.'); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1600); } });
  });

  /* ------------------------------------------------------------ privacy counter: measured in this browser, sent nowhere */
  const TRACKERS = /google-analytics|googletagmanager|doubleclick|facebook\.(net|com)|hotjar|mixpanel|segment\.(io|com)|sentry\.io|fullstory|clarity\.ms|amplitude|intercom|hs-analytics/;
  let shift = 0;
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) shift += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { /* not measured here */ }
  const measure = () => {
    const out = performance.getEntriesByType('resource').map((r) => new URL(r.name, location.href)).filter((u) => /^https?:/.test(u.protocol) && u.host !== location.host);
    const nav = performance.getEntriesByType('navigation')[0];
    return { out: out.length, trackers: out.filter((u) => TRACKERS.test(u.hostname)).length, cookies: document.cookie ? document.cookie.split(';').length : 0,
      load: nav && nav.loadEventEnd ? (nav.loadEventEnd / 1000).toFixed(2) + ' s' : 'not yet', shift: shift.toFixed(3) };
  };
  makeWin('count', 'Privacy', (w) => {
    w.body.innerHTML = '<dl></dl><p class="fine"><span>Measured in your browser.</span></p>';
    const draw = () => { const m = measure(); $('dl', w.body).innerHTML = [['Requests to other sites', m.out], ['Known trackers', m.trackers], ['Cookies', m.cookies], ['Page load', m.load], ['Layout shift', m.shift]].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join(''); };
    draw(); setInterval(() => { if (!w.el.hidden) draw(); }, 1500);
  });

  /* ------------------------------------------------------------ the side rail: a thread that bends to the cursor, or a word index */
  const choose = (key, list) => {
    const asked = new URLSearchParams(location.search).get(key);
    const kept = (() => { try { return localStorage.getItem('p4inz-' + key); } catch (e) { return null; } })();
    const v = list.includes(asked) ? asked : (list.includes(kept) ? kept : list[0]);
    try { localStorage.setItem('p4inz-' + key, v); } catch (e) { /* private window */ }
    return v;
  };
  const railStyle = choose('rail', ['thread', 'index']), catStyle = choose('cat', ['ink', 'void']);
  root.dataset.rail = railStyle;
  const railTop = () => { const head = $('.top') || $('header.bar') || $('.bar'); return head ? Math.round(Math.max(0, head.getBoundingClientRect().bottom)) : 0; };
  const item = (attrs, ic, word, name) => `class="ri" ${attrs} aria-label="${name}" data-hint="${name}">${icon(ic)}<span class="w" aria-hidden="true">${word}</span>`;
  const opener = (id, name, ic, word) => `<button type="button" ${item(`data-open="${id}" data-name="${name}" aria-expanded="false"`, ic, word, name)}</button>`;
  const WORDS = { email: 'mail', code: 'github', in: 'linkedin', voice: 'discord', photo: 'insta' };
  const rail = h(`<aside class="pdock" aria-label="Tools and links">
    <svg class="thread" aria-hidden="true"><path/></svg>
    ${opener('chat', 'Ask about the work', 'chat', 'ask')}${opener('search', 'Search, Ctrl K', 'search', 'search')}${opener('contact', 'Contact', 'contact', 'contact')}<span class="gap" aria-hidden="true"></span>
    ${LINKS.map(([ic, name, url]) => `<a ${item(`href="${url}" target="_blank" rel="noopener noreferrer"`, ic, WORDS[ic], name)}</a>`).join('')}
    <button type="button" id="copylink" ${item('', 'link', 'copy link', "Copy this page's link")}</button><span class="gap" aria-hidden="true"></span>
    <button type="button" id="sound" role="switch" aria-checked="true" ${item('', 'sound', 'sound', 'Sound')}</button>
    <button type="button" class="ri count-b" data-open="count" data-name="Privacy counter" aria-label="Privacy counter" aria-expanded="false" data-hint="Privacy counter"><b><span id="outn">0</span><small>out</small></b></button>
  </aside>`);
  document.body.appendChild(rail);
  document.body.classList.toggle('has-dock', !ownField);

  const hint = h('<span class="hint" aria-hidden="true" hidden></span>'); document.body.appendChild(hint);
  const showHint = (el) => { if (!el || !el.dataset.hint || railStyle === 'index') return; const r = el.getBoundingClientRect(); hint.textContent = el.dataset.hint; hint.style.top = r.top + r.height / 2 + 'px'; hint.hidden = false; };
  let follow = 0;
  rail.addEventListener('pointerover', (e) => { const b = e.target.closest('.ri'); showHint(b); clearTimeout(follow); if (b) follow = setTimeout(() => cat.goTo(b), 140); });
  rail.addEventListener('focusin', (e) => { const b = e.target.closest('.ri'); showHint(b); cat.goTo(b); });
  rail.addEventListener('pointerout', () => { hint.hidden = true; });
  rail.addEventListener('focusout', () => { hint.hidden = true; });
  rail.addEventListener('click', (e) => { const b = e.target.closest('.ri'); if (b) cat.tap(b); });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) toggle(b.dataset.open, b); });
  $('#copylink').addEventListener('click', () => { copy(location.href, "This page's link is copied."); $('#copylink').dataset.hint = 'Copied'; showHint($('#copylink')); setTimeout(() => { $('#copylink').dataset.hint = "Copy this page's link"; }, 1600); });

  const soundBtn = $('#sound');
  const soundOn = () => soundBtn.getAttribute('aria-checked') === 'true';
  const setSound = (on) => { soundBtn.setAttribute('aria-checked', String(on)); soundBtn.dataset.hint = `Sound ${on ? 'on' : 'off'}`; store('p4inz-sound', on ? 'on' : 'off'); };
  soundBtn.addEventListener('click', () => { setSound(!soundOn()); showHint(soundBtn); });
  setSound(store('p4inz-sound') !== 'off');

  const bar = $('.taskbar');
  if (bar) {
    bar.insertAdjacentHTML('beforeend', ['chat:Chat', 'search:Search', 'contact:Contact'].map((x) => { const [id, name] = x.split(':'); return `<button type="button" data-open="${id}" data-name="${name}" aria-expanded="false">${name}</button>`; }).join(''));
    $('#sheet')?.insertAdjacentHTML('beforeend', `<div class="elsewhere">${LINKS.map(([, name, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join('')}<button type="button" data-open="count" data-name="Privacy counter">Privacy counter</button></div>`);
  }
  setTimeout(() => { $('#outn').textContent = measure().out; }, 1200);

  /* the thread is a string: it leans toward a cursor that comes near and springs back */
  const thread = $('.thread path', rail), items = [...rail.querySelectorAll('.ri, .gap')];
  let amp = 0, ampV = 0, bendY = 300, drawnAt = '';
  function bend(dt) {
    if (railStyle !== 'thread' || phone.matches) return;
    const r = rail.getBoundingClientRect(), mid = r.left + r.width / 2;
    const near = motion ? Math.max(0, 1 - Math.abs(pointer.x - mid) / 170) : 0;
    const want = near * 22 * (pointer.x > mid ? -1 : 1);
    if (near > 0) bendY += (pointer.y - r.top - bendY) * Math.min(1, dt * 14);
    ampV += ((-want - amp) * 90 - ampV * 11) * dt; amp += ampV * dt;
    const at = (y) => amp * Math.exp(-(((y - bendY) / 90) ** 2));
    const key = [Math.round(amp * 4), Math.round(bendY / 3), r.height].join();
    if (key === drawnAt) return;
    drawnAt = key;
    let d = '';
    const holes = items.filter((it) => it.classList.contains('ri')).map((it) => it.offsetTop + it.offsetHeight / 2);
    let pen = false;                                        // the thread stops short of each icon, so no box is needed behind it
    for (let y = 14; y <= r.height - 14; y += 3) {
      if (holes.some((c) => Math.abs(y - c) < 17)) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${(30 + at(y)).toFixed(1)} ${y}`; pen = true;
    }
    thread.setAttribute('d', d);
    for (const it of items) it.style.transform = `translateX(${at(it.offsetTop + it.offsetHeight / 2).toFixed(1)}px)`;
  }

  /* ------------------------------------------------------------ Kany: a cat that lives on the rail */
  const cat = (() => {
    const el = h('<button type="button" class="cat" aria-label="Pet Kany, the cat"><canvas width="220" height="240" aria-hidden="true"></canvas><span class="hit"></span></button>');
    const ledge = h('<span class="ledge off" aria-hidden="true"></span>');
    const mew = h('<span class="mew" aria-hidden="true" hidden>mew</span>');
    document.body.append(ledge, el, mew);
    const g = $('canvas', el).getContext('2d');
    const tag = new Image(); tag.src = HERE + '../phone/disc-cut.webp';              // the studio's broken disc, on the collar
    const P2 = (d) => new Path2D(d);
    const SHAPE = {                                                                // drawn in a 110 by 120 box
      body: P2('M33 110C23 88 34 68 55 68C76 68 87 88 77 110C70 117 40 117 33 110Z'),
      head: P2('M55 18C77 18 89 32 89 46C89 50 88 54 93 58C89 59 86 60 85 60C86 63 88 65 90 67C80 73 68 75 55 75C42 75 30 73 20 67C22 65 24 63 25 60C24 60 21 59 17 58C22 54 21 50 21 46C21 32 33 18 55 18Z'),
      earL: P2('M25 39C20 24 21 10 25 6C29 3 44 13 51 22C40 25 31 31 25 39Z'),
      earR: P2('M85 39C90 24 89 10 85 6C81 3 66 13 59 22C70 25 79 31 85 39Z'),
      innerL: P2('M28 31C25 22 25 14 27 12C30 11 37 16 43 22C37 23 32 27 28 31Z'),
      innerR: P2('M82 31C85 22 85 14 83 12C80 11 73 16 67 22C73 23 78 27 82 31Z'),
    };
    const EYES = [[41, 46], [69, 46]];
    const look = [0, 0], want = [0, 0];
    let y = innerHeight - 30, target = null, blinkAt = 1800, happyUntil = 0, pawAt = -9999, twitchAt = 4000, velocity = 0, meows = 0, wokeAt = -9999, slept = false;
    /* the site's own colours: ink violet or cream for the fur, saffron for the eyes and collar */
    const palette = () => (lum(colours.bg) < .3
      ? { fur: '#F2EBD5', chest: '#FFFFFF', inner: '#C19FE9', iris: '#FBCB2F', pupil: '#180D32', line: '#F2EBD5', mark: '#C19FE9', nose: '#9B6BE0', lid: '#3A276C' }
      : { fur: '#241350', chest: '#F9F2D8', inner: '#A985E8', iris: '#FBCB2F', pupil: '#180D32', line: '#241350', mark: '#7444C6', nose: '#B79AEC', lid: '#F9F2D8' });

    let dust = null;                                                               // the particle cat: the same shapes, filled with drifting points
    const sow = () => {
      const c = document.createElement('canvas').getContext('2d'), tail = P2('M74 108C100 112 106 88 92 74');
      c.lineWidth = 11; c.lineCap = 'round';
      dust = [];
      while (dust.length < 1200) {
        const x = 12 + Math.random() * 96, yy = 3 + Math.random() * 114;
        const inTail = c.isPointInStroke(tail, x, yy);
        if (inTail || [SHAPE.head, SHAPE.body, SHAPE.earL, SHAPE.earR].some((p) => c.isPointInPath(p, x, yy))) dust.push({ x, y: yy, p: Math.random() * 6.3, r: .5 + Math.random(), tail: inTail, lag: Math.random() });
      }
    };

    function eyes(C, st) {
      for (const [cx, cy] of EYES) {
        if (st.closed) {
          g.strokeStyle = catStyle === 'void' ? C.inner : C.chest; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath();
          if (st.happy) { g.moveTo(cx - 8, cy + 3); g.quadraticCurveTo(cx, cy - 7, cx + 8, cy + 3); } else { g.moveTo(cx - 8, cy); g.quadraticCurveTo(cx, cy + 6, cx + 8, cy); }
          g.stroke(); continue;
        }
        const ry = 10.5 * (1 - st.blink);
        if (ry < 2) { g.strokeStyle = C.chest; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx - 8, cy); g.quadraticCurveTo(cx, cy + 3, cx + 8, cy); g.stroke(); continue; }
        g.fillStyle = C.iris; g.beginPath(); g.ellipse(cx, cy, 9.2, ry, 0, 0, 7); g.fill();
        g.save(); g.beginPath(); g.ellipse(cx, cy, 9.2, ry, 0, 0, 7); g.clip();
        g.fillStyle = C.pupil; g.beginPath(); g.ellipse(cx + look[0] * 3.2, cy + look[1] * 3, st.wide ? 6.2 : 3.4, st.wide ? 8 : 8.6, 0, 0, 7); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(cx + look[0] * 2 - 3, cy - 3.8 + look[1] * 2, 2.7, 0, 7); g.fill();
        g.beginPath(); g.arc(cx + look[0] * 2 + 3, cy + 3.6 + look[1] * 2, 1.2, 0, 7); g.fill();
        g.restore();
      }
    }
    function face(C) {
      g.fillStyle = C.nose; g.beginPath(); g.moveTo(51.5, 57); g.quadraticCurveTo(55, 55.5, 58.5, 57); g.quadraticCurveTo(56.5, 61.5, 55, 61.5); g.quadraticCurveTo(53.5, 61.5, 51.5, 57); g.fill();
      g.strokeStyle = C.chest; g.lineWidth = 1.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(55, 61.5); g.quadraticCurveTo(52, 67, 48, 63.5); g.moveTo(55, 61.5); g.quadraticCurveTo(58, 67, 62, 63.5); g.stroke();
      g.fillStyle = C.inner; g.globalAlpha = .45;
      for (const cx of [30, 80]) { g.beginPath(); g.ellipse(cx, 60, 5, 3, 0, 0, 7); g.fill(); }
      g.globalAlpha = .7; g.strokeStyle = C.line; g.lineWidth = .9;
      for (const [a, b, cx, cy] of [[27, 58, 3, 54], [27, 62, 4, 64], [83, 58, 107, 54], [83, 62, 106, 64]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + cx) / 2, (b + cy) / 2 - 2.5, cx, cy); g.stroke(); }
      g.globalAlpha = 1;
    }
    function ear(shape, inner, C, px, angle) {
      g.save(); g.translate(px, 30); g.rotate(angle); g.translate(-px, -30);
      g.fillStyle = C.fur; g.fill(shape); g.fillStyle = C.inner; g.fill(inner); g.restore();
    }
    function collar(C) {
      g.strokeStyle = C.iris; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(37, 73); g.quadraticCurveTo(55, 83, 73, 73); g.stroke();
      g.fillStyle = C.iris; g.beginPath(); g.arc(55, 85, 8.2, 0, 7); g.fill();
      if (tag.complete && tag.naturalWidth) { g.save(); g.beginPath(); g.arc(55, 85, 6.6, 0, 7); g.clip(); g.drawImage(tag, 48.4, 78.4, 13.2, 13.2); g.restore(); }
    }
    function paw(C, x, yy) {
      g.fillStyle = C.chest; g.beginPath(); g.ellipse(x, yy, 9.5, 6.2, 0, 0, 7); g.fill();
      g.strokeStyle = C.fur; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 3, yy + 1); g.lineTo(x - 3, yy + 5); g.moveTo(x + 2.5, yy + 1); g.lineTo(x + 2.5, yy + 5); g.stroke();
    }
    function draw(now, st) {
      const C = palette();
      g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 110, 120);
      const sway = motion ? Math.sin(now / (st.happy ? 120 : 640)) * (st.happy ? 9 : 5) : 0;
      const tilt = st.closed ? 0 : look[0] * .1;
      const breathe = motion ? Math.sin(now / 950) * .014 : 0;
      if (catStyle === 'void') {
        if (!dust) sow();
        for (const p of dust) {
          const d = motion ? 1.3 : 0;
          let x = p.x + Math.sin(now / 700 + p.p) * d, yy = p.y + Math.cos(now / 900 + p.p * 1.7) * d;
          if (p.tail) x += sway * Math.max(0, (108 - p.y) / 34);
          yy += velocity * p.lag * .05;
          if (st.burst > 0) { x += (p.x - 55) * st.burst * p.lag * .5; yy += (p.y - 60) * st.burst * p.lag * .5; }
          const tw = motion && Math.sin(now / 240 + p.p * 9) > .93;
          g.fillStyle = tw ? C.iris : (p.lag > .5 ? C.mark : C.fur);
          g.globalAlpha = .5 + p.lag * .5; g.beginPath(); g.arc(x, yy, tw ? p.r * 1.5 : p.r, 0, 7); g.fill();
        }
        g.globalAlpha = 1; eyes(C, st); collar(C);
        return;
      }
      g.lineCap = 'round';
      const tip = [92 + sway * 1.4, st.happy ? 66 : 74];                            // the tail curls up beside them
      g.strokeStyle = C.fur; g.lineWidth = 11; g.beginPath(); g.moveTo(72, 108); g.bezierCurveTo(100, 114, 105 + sway, 92, tip[0], tip[1]); g.stroke();
      g.strokeStyle = C.chest; g.lineWidth = 8; g.beginPath(); g.moveTo(tip[0], tip[1]); g.lineTo(tip[0] - 2, tip[1] - 2); g.stroke();
      g.save(); g.translate(55, 112); g.scale(1 - breathe, 1 + breathe); g.translate(-55, -112);
      g.fillStyle = C.fur; g.fill(SHAPE.body);
      g.fillStyle = C.chest; g.beginPath(); g.moveTo(55, 72); g.bezierCurveTo(70, 80, 66, 104, 55, 108); g.bezierCurveTo(44, 104, 40, 80, 55, 72); g.fill();
      g.restore();
      paw(C, 43, 112);
      const tap = Math.sin(Math.min(1, Math.max(0, (now - pawAt) / 440)) * Math.PI);   // the paw reaches out to the control
      if (tap > .05) { g.strokeStyle = C.fur; g.lineWidth = 9; g.beginPath(); g.moveTo(66, 96); g.quadraticCurveTo(72 + tap * 14, 98 - tap * 14, 67 + tap * 30, 112 - tap * 44); g.stroke(); }
      paw(C, 67 + tap * 30, 112 - tap * 44);
      g.save(); g.translate(55, 66); g.rotate(tilt); g.translate(-55, -66);
      const flick = motion && now > twitchAt && now < twitchAt + 170 ? .17 : 0;
      ear(SHAPE.earL, SHAPE.innerL, C, 34, -flick + (st.closed ? -.1 : 0));
      ear(SHAPE.earR, SHAPE.innerR, C, 76, st.closed ? .1 : 0);
      g.fillStyle = C.fur; g.fill(SHAPE.head);
      g.strokeStyle = C.mark; g.lineWidth = 2; g.beginPath(); g.moveTo(55, 21); g.lineTo(54, 31); g.moveTo(47.5, 23); g.lineTo(49.5, 29.5); g.moveTo(62.5, 23); g.lineTo(60, 30); g.stroke();   // three cracks, like the disc
      eyes(C, st); face(C);
      g.restore();
      collar(C);
    }

    const spot = () => {
      if (phone.matches) return innerHeight - 56;
      if (target && target.isConnected && rail.contains(target)) { const r = target.getBoundingClientRect(); return r.top + r.height / 2 + 28; }
      return innerHeight - 10;
    };
    function frame(now, dt) {
      const small = phone.matches;
      el.hidden = small && (order.length > 0 || $('#sheet')?.hidden === false);       // never in the way of an open sheet
      const goal = spot(), gap = goal - y;
      const moving = !small && motion && Math.abs(gap) > 1.5;
      const before = y;
      y = moving ? y + gap * Math.min(1, dt * 7) : goal;
      velocity = dt ? (y - before) / dt / 4 : 0;
      const idle = motion && now - pointer.t > 24000;
      if (slept && !idle) wokeAt = now;                                              // a little stretch on waking
      slept = idle;
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .4;
      want[0] = motion ? Math.max(-1, Math.min(1, (pointer.x - cx) / 220)) : 0;
      want[1] = motion ? Math.max(-1, Math.min(1, (pointer.y - cy) / 220)) : 0;
      look[0] += (want[0] - look[0]) * Math.min(1, dt * 12); look[1] += (want[1] - look[1]) * Math.min(1, dt * 12);
      if (now > blinkAt + 200) blinkAt = now + 2200 + Math.random() * 3800;
      if (now > twitchAt + 170) twitchAt = now + 3000 + Math.random() * 6000;
      const blink = motion && now > blinkAt && now < blinkAt + 200 ? Math.sin((now - blinkAt) / 200 * Math.PI) : 0;
      const happy = now < happyUntil;
      const near = Math.hypot(pointer.x - cx, pointer.y - cy) < 100;
      const w = el.offsetWidth || 100, hgt = el.offsetHeight || 109;
      const x = small ? innerWidth - w - 4 : rail.getBoundingClientRect().left - w + (railStyle === 'thread' ? 10 : 2);
      const hop = moving ? Math.min(16, Math.abs(gap) * .14) : 0;
      const stretch = now - wokeAt < 700 ? Math.sin((now - wokeAt) / 700 * Math.PI) * .1 : 0;
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y - hgt - hop)}px) scale(${1 - stretch / 2}, ${1 + stretch})`;
      ledge.classList.toggle('off', moving || small || railStyle !== 'thread');
      ledge.style.left = x + 16 + 'px'; ledge.style.top = Math.round(goal) + 'px';
      draw(now, { blink, happy, closed: happy || idle, wide: near, burst: happy ? Math.max(0, (happyUntil - now - 900) / 500) : 0 });
      if (idle) { g.fillStyle = palette().mark; g.font = "600 12px 'Fliege Mono', monospace"; const z = Math.floor(now / 600) % 3; for (let i = 0; i <= z; i++) g.fillText('z', 90 + i * 6, 24 - i * 9); }
    }
    el.addEventListener('click', () => {
      pointer.t = performance.now(); happyUntil = performance.now() + 1400;
      const r = el.getBoundingClientRect();
      mew.style.left = r.left + 4 + 'px'; mew.style.top = r.top - 4 + 'px'; mew.hidden = false;
      mew.classList.remove('up'); void mew.offsetWidth; mew.classList.add('up');
      setTimeout(() => { mew.hidden = true; }, 1200);
      if (soundOn()) { const a = new Audio(HERE + 'sounds/' + (meows++ % 2 ? 'cat_mewpurr.wav' : 'cat_softmew.wav')); a.volume = .4; a.play().catch(() => {}); }
      say('Kany meows.');
    });
    return {
      frame,
      goTo: (control) => { if (control && rail.contains(control)) { target = control; pointer.t = performance.now(); } },
      tap: (control) => { if (control && rail.contains(control)) { target = control; pointer.t = performance.now(); setTimeout(() => { pawAt = performance.now(); }, motion ? 260 : 0); } },
    };
  })();

  /* ------------------------------------------------------------ one clock for everything, about 30 frames a second */
  let last = 0, drawn = false, odd = false;
  seedField();
  function tick(now) {
    requestAnimationFrame(tick);
    if (now - last < 30 || document.hidden) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const top = railTop() + 'px'; if (root.style.getPropertyValue('--dock-top') !== top) root.style.setProperty('--dock-top', top);
    const lively = motion && !phone.matches;
    if (lively || !drawn) { drawField(lively ? dt : 0); drawn = true; }
    if (phone.matches) { odd = !odd; if (odd) return; }
    cat.frame(now, phone.matches ? dt * 2 : dt); bend(dt);
  }
  root.style.setProperty('--dock-top', railTop() + 'px');
  drawField(0); cat.frame(performance.now(), 0); bend(.016);
  requestAnimationFrame(tick);
  new MutationObserver(() => { drawn = false; }).observe(root, { attributes: true, attributeFilter: ['style', 'data-theme'] });
})();
