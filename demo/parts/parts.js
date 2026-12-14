/* The parts that are not pages, shared by every preview page: live cells behind the page, a side rail,
   Kany the pixel cat, and windows for chat, search, contact and the privacy counter. No libraries, no network. */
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
  const phone = matchMedia('(max-width: 700px)');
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

  /* ------------------------------------------------------------ pixel icons, 11 by 11 */
  const ICONS = {
    chat: ['...........', '###########', '#.........#', '#.#..#..#.#', '#.........#', '###########', '..##.......', '..#........'],
    search: ['..####.....', '.#....#....', '.#....#....', '.#....#....', '.#....#....', '..####.....', '......##...', '.......##..', '........##.'],
    contact: ['....###....', '...#...#...', '...#...#...', '....###....', '...........', '..#######..', '.#.......#.', '.#.......#.'],
    email: ['###########', '##.......##', '#.#.....#.#', '#..#...#..#', '#...###...#', '#.........#', '###########'],
    code: ['...........', '...#...#...', '..#.....#..', '.#.......#.', '#.........#', '.#.......#.', '..#.....#..', '...#...#...'],
    in: ['##.........', '##.........', '...........', '##.##.###..', '##.###...#.', '##.##....#.', '##.##....#.', '##.##....#.'],
    voice: ['...#####...', '..#.....#..', '.#.......#.', '###.....###', '###.....###', '###.....###', '........#..', '.....###...'],
    photo: ['###########', '#.......#.#', '#...###...#', '#..#...#..#', '#..#...#..#', '#...###...#', '#.........#', '###########'],
    link: ['......####.', '.....#...#.', '........#.#', '....#..#..#', '...#..#..#.', '#..#..#....', '#.#........', '.#...#.....', '.####......'],
    sound: ['.....#.....', '....##..#..', '..####...#.', '..####.#.#.', '..####...#.', '....##..#..', '.....#.....'],
  };
  const icon = (name) => `<svg viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true"><path d="${
    ICONS[name].flatMap((row, y) => [...row].map((c, x) => c === '#' ? `M${x} ${y + Math.floor((11 - ICONS[name].length) / 2)}h1v1h-1z` : '')).join('')}"/></svg>`;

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
    if (!motion || !from) return 0;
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
    const right = innerWidth - 112 - r.width;              // leaves the rail and the cat's ledge clear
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

  /* ------------------------------------------------------------ rail, hints and the phone bar */
  const railTop = () => { const head = $('.top') || $('header.bar') || $('.bar'); return head ? Math.round(Math.max(0, head.getBoundingClientRect().bottom)) : 0; };
  const opener = (id, name, ic) => `<button type="button" class="ri" data-open="${id}" data-name="${name}" aria-label="${name}" aria-expanded="false" data-hint="${name}">${icon(ic)}</button>`;
  const rail = h(`<aside class="pdock" aria-label="Tools and links">
    ${opener('chat', 'Ask about the work', 'chat')}${opener('search', 'Search, Ctrl K', 'search')}${opener('contact', 'Contact', 'contact')}<span class="gap" aria-hidden="true"></span>
    ${LINKS.map(([ic, name, url]) => `<a class="ri" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${name}" data-hint="${name}">${icon(ic)}</a>`).join('')}
    <button type="button" class="ri" id="copylink" aria-label="Copy this page's link" data-hint="Copy this page's link">${icon('link')}</button><span class="gap" aria-hidden="true"></span>
    <button type="button" class="ri" id="sound" role="switch" aria-checked="true" aria-label="Sound" data-hint="">${icon('sound')}</button>
    <button type="button" class="ri" data-open="count" data-name="Privacy counter" aria-label="Privacy counter" aria-expanded="false" data-hint="Privacy counter"><b><span id="outn">0</span><small>out</small></b></button>
  </aside>`);
  document.body.appendChild(rail);
  document.body.classList.toggle('has-dock', !ownField);

  const hint = h('<span class="hint" aria-hidden="true" hidden></span>'); document.body.appendChild(hint);
  const showHint = (el) => { if (!el || !el.dataset.hint) return; const r = el.getBoundingClientRect(); hint.textContent = el.dataset.hint; hint.style.top = r.top + r.height / 2 + 'px'; hint.hidden = false; };
  rail.addEventListener('pointerover', (e) => showHint(e.target.closest('.ri')));
  rail.addEventListener('focusin', (e) => showHint(e.target.closest('.ri')));
  rail.addEventListener('pointerout', () => { hint.hidden = true; });
  rail.addEventListener('focusout', () => { hint.hidden = true; });
  rail.addEventListener('click', (e) => { const b = e.target.closest('.ri'); if (b) cat.goTo(b); });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) toggle(b.dataset.open, b); });
  $('#copylink').addEventListener('click', () => { copy(location.href, "This page's link is copied."); $('#copylink').dataset.hint = 'Copied'; showHint($('#copylink')); setTimeout(() => { $('#copylink').dataset.hint = "Copy this page's link"; }, 1600); });

  /* the sound switch is remembered; there are no sound files until the owner picks them */
  const soundBtn = $('#sound');
  const setSound = (on) => { soundBtn.setAttribute('aria-checked', String(on)); soundBtn.dataset.hint = `Sound ${on ? 'on' : 'off'}. No sounds chosen yet`; store('p4inz-sound', on ? 'on' : 'off'); };
  soundBtn.addEventListener('click', () => { setSound(soundBtn.getAttribute('aria-checked') !== 'true'); showHint(soundBtn); });
  setSound(store('p4inz-sound') !== 'off');

  const bar = $('.taskbar');
  if (bar) {
    bar.insertAdjacentHTML('beforeend', ['chat:Chat', 'search:Search', 'contact:Contact'].map((x) => { const [id, name] = x.split(':'); return `<button type="button" data-open="${id}" data-name="${name}" aria-expanded="false">${name}</button>`; }).join(''));
    $('#sheet')?.insertAdjacentHTML('beforeend', `<div class="elsewhere">${LINKS.map(([, name, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join('')}<button type="button" data-open="count" data-name="Privacy counter">Privacy counter</button></div>`);
  }
  setTimeout(() => { $('#outn').textContent = measure().out; }, 1200);

  /* ------------------------------------------------------------ Kany: a pixel cat that lives on the rail */
  const CAT = {
    sit: ['..#......#....', '..##....##....', '..#l#..#l#....', '..########....', '.##########...', '.#ee####ee#...', '.#ee####ee#...', '.####nn####...', '..########....', '...######.....', '..########....', '.##########...', '.##########.#.', '.##########.#.', '.###.##.###.#.', '.##..##..#####'],
    climb: ['..#......#....', '..##....##....', '..########....', '.##########...', '##########....', '##.######.....', '...######.....', '...######.##..', '..########.##.', '..########....', '..########....', '..##....##....', '..##....##....', '......##......', '......##......', '.......##.....'],
    sleep: ['..............', '..............', '..............', '..............', '..............', '..............', '..............', '..............', '..............', '....#...#.....', '...###.###....', '..########....', '.###########..', '##--####--###.', '#############.', '.###########..'],
  };
  const mirror = (rows) => rows.map((r) => [...r.slice(0, 12)].reverse().join('') + r.slice(12));
  const climbB = mirror(CAT.climb);
  const cat = (() => {
    const el = h('<button type="button" class="cat" aria-label="Pet Kany, the cat"><canvas width="42" height="48" aria-hidden="true"></canvas></button>');
    const ledge = h('<span class="ledge off" aria-hidden="true"></span>');
    document.body.append(ledge, el);
    const g = $('canvas', el).getContext('2d');
    let y = innerHeight - 24, target = null, blinkAt = 2000, hop = 0, sparks = [], key = '';
    const spot = () => {                                       // where Kany sits: beside a control, or at the foot of the rail
      if (phone.matches) return innerHeight - 60;
      if (target && target.isConnected && rail.contains(target)) return target.getBoundingClientRect().bottom - 2;
      return innerHeight - 18;
    };
    const place = (x, top) => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(top)}px)`; };
    function frame(now, dt) {
      const goal = spot(), moving = !phone.matches && motion && Math.abs(goal - y) > 2;
      y = moving ? y + Math.sign(goal - y) * Math.min(Math.abs(goal - y), 260 * dt) : goal;
      const idle = now - pointer.t > 22000;
      const pose = moving ? 'climb' : (idle && motion ? 'sleep' : 'sit');
      const step = moving ? Math.floor(y / 14) % 2 : 0;
      const blink = motion && now > blinkAt && pose === 'sit';
      if (now > blinkAt + 130) blinkAt = now + 2400 + Math.random() * 3600;
      const small = phone.matches;
      el.hidden = small && (order.length > 0 || $('#sheet')?.hidden === false);   // never in the way of an open sheet
      const rx = small ? innerWidth - 36 : rail.getBoundingClientRect().left - (moving ? 26 : 40);
      const lift = hop > now ? Math.sin((hop - now) / 260 * Math.PI) * 10 : 0;
      place(rx, y - (small ? 32 : 48) - lift);
      ledge.classList.toggle('off', moving || phone.matches);
      ledge.style.left = rail.getBoundingClientRect().left - 40 + 'px'; ledge.style.top = Math.round(goal) + 'px';
      const look = [Math.max(0, Math.min(1, Math.round((pointer.x - rx - 18) / 300 + .5))), Math.max(0, Math.min(1, Math.round((pointer.y - y + 30) / 300 + .5)))];
      const tail = motion && pose === 'sit' && (now % 4200) < 600 ? 1 : 0;
      const k = [pose, step, blink, look, tail, colours.text, Math.floor(now / 500) % 3, sparks.length].join();
      if (k === key && !sparks.length) return;
      key = k;
      g.clearRect(0, 0, 42, 48);
      const rows = pose === 'climb' ? (step ? climbB : CAT.climb) : CAT[pose];
      rows.forEach((row, j) => [...row].forEach((c, i) => {
        if (c === '.') return;
        let x = i;
        if (tail && j >= 12 && j < 15 && i === 12) x = 13;
        g.fillStyle = c === 'e' ? (blink ? colours.text : colours.accent) : c === 'n' || c === 'l' || c === '-' ? colours.accent2 : colours.text;
        g.fillRect(x * 3, j * 3, 3, 3);
        if (blink && c === 'e' && j === 6) { g.fillStyle = colours.accent2; g.fillRect(x * 3, j * 3, 3, 1); }
      }));
      if (pose === 'sit' && !blink) { g.fillStyle = colours.bg; for (const eye of [2, 8]) g.fillRect((eye + look[0]) * 3, (5 + look[1]) * 3, 3, 3); }
      if (pose === 'sleep') { g.fillStyle = colours.accent2; const z = Math.floor(now / 500) % 3; for (let i = 0; i <= z; i++) g.fillRect(30 + i * 4, 22 - i * 7, 3, 3); }
      sparks = sparks.filter((s) => s.life > 0);
      for (const s of sparks) { s.x += s.vx; s.y += s.vy; s.life--; g.fillStyle = colours.accent; g.fillRect(s.x, s.y, 3, 3); }
    }
    el.addEventListener('click', () => {
      pointer.t = performance.now();
      if (motion) { hop = performance.now() + 260; sparks = Array.from({ length: 8 }, () => ({ x: 18, y: 14, vx: (Math.random() - .5) * 2.4, vy: -Math.random() * 1.6, life: 14 })); }
      say('Kany purrs.'); key = '';
    });
    return { frame, goTo: (control) => { if (control && rail.contains(control)) { target = control; pointer.t = performance.now(); } } };
  })();

  /* ------------------------------------------------------------ one clock for everything, about 30 frames a second */
  let last = 0, drawn = false;
  seedField();
  function tick(now) {
    requestAnimationFrame(tick);
    if (now - last < 32 || document.hidden) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    root.style.setProperty('--dock-top', railTop() + 'px');
    if (motion || !drawn) { drawField(motion ? dt : 0); drawn = true; }
    cat.frame(now, dt);
  }
  root.style.setProperty('--dock-top', railTop() + 'px');
  drawField(0); cat.frame(performance.now(), 0);
  requestAnimationFrame(tick);
  new MutationObserver(() => { drawn = false; }).observe(root, { attributes: true, attributeFilter: ['style', 'data-theme'] });
})();
