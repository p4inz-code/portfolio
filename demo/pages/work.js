/* The Work library. Each project is a curved screen, drawn once on a canvas; scrolling moves through them.
   Phones and reduced motion get the same screens as a plain shelf list. */
(() => {
  'use strict';
  const root = document.documentElement;
  const all = [...window.LIBRARY.projects,
    { name: '3D and VFX', shelf: '3D and VFX', status: 'Soon', line: 'Renders, lighting studies and short motion. Landing soon.', url: '3d.html', picture: null, platforms: [] }];
  const $ = (id) => document.getElementById(id);
  const lib = $('lib'), run = $('run'), screens = $('screens'), index = $('index'), cap = $('cap'), filters = $('filters');
  const narrow = matchMedia('(max-width: 900px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let list = all, show = 'All', flat = false, current = -1, shown = [], p = 0, tiltX = 0, tiltY = 0;

  const colour = (k) => getComputedStyle(root).getPropertyValue('--' + k).trim();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const images = new Map();
  const picture = (src) => {
    if (!images.has(src)) images.set(src, new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }));
    return images.get(src);
  };

  /* draw the flat face, then bend it: each thin column is a little taller toward the middle */
  const W = 1120, H = 700, PAD = 34;
  async function face(item) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = colour('s1'); g.fillRect(0, 0, W, H);
    const img = item.picture ? await picture(item.picture) : null;
    if (img) {
      g.fillStyle = '#0D0A14'; g.fillRect(0, 0, W, H);
      const k = Math.min(W / img.naturalWidth, H / img.naturalHeight);
      const w = img.naturalWidth * k, h = img.naturalHeight * k;
      g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    } else {                                                  // no capture yet: a cover made of the name itself
      g.fillStyle = colour('text'); g.fillRect(0, 0, W, H);
      g.fillStyle = colour('bg'); g.textBaseline = 'alphabetic';
      let size = 300; g.font = `400 ${size}px Commune, Impact, sans-serif`;
      while (g.measureText(item.name).width > W - 120 && size > 80) g.font = `400 ${size -= 10}px Commune, Impact, sans-serif`;
      const mark = item.icon ? await picture(item.icon) : null;       // the app's own icon on its cover
      if (mark) g.drawImage(mark, W - 260, 64, 190, 190);
      g.fillText(item.name, 60, H / 2 + size * .26 + (mark ? 60 : 0));
      g.font = "400 30px 'Fliege Mono', monospace";
      g.fillText(item.shelf, 60, 76);
      g.fillText('No capture yet', 60, H - 52);
      g.fillStyle = colour('accent2'); g.fillRect(W - 92, H - 78, 26, 26);
    }
    return c;
  }
  async function screen(item) {
    const src = await face(item);
    const c = document.createElement('canvas'); c.width = W; c.height = H + PAD * 2;
    const g = c.getContext('2d'), step = 4;
    for (let x = 0; x < W; x += step) {
      const u = (x + step / 2) / W * 2 - 1, bow = PAD * (1 - u * u);
      g.drawImage(src, x, 0, step, H, x, PAD - bow, step + .6, H + bow * 2);
    }
    return c;
  }

  const facts = (x) => [`<span class="st" data-s="${x.status}"><i aria-hidden="true"></i>${x.status}</span>`,
    x.version && `<span>${esc(x.version)}${x.date ? `, ${new Date(x.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</span>`,
    x.platforms && x.platforms.length && `<span>${esc(x.platforms.join(', '))}</span>`, x.license && `<span>${esc(x.license)}</span>`].filter(Boolean).join('');
  const badge = (x, size) => (x.icon ? `<img class="appi" src="${x.icon}" alt="" width="${size}" height="${size}">` : `<span class="appi none" style="width:${size}px;height:${size}px"></span>`);
  const links = (x) => `<a class="act" href="${esc(x.url)}">Open ${esc(x.name)}</a>${x.repo && x.repo !== x.url ? `<a class="act" href="${esc(x.repo)}">Source</a>` : ''}`;
  const shelves = () => [...new Set(list.map((x) => x.shelf))];

  function buildIndex() {
    let n = 0;
    index.innerHTML = shelves().map((s) => `<h2>${s}</h2>` + list.filter((x) => x.shelf === s).map((x) => {
      const i = list.indexOf(x); n++;
      return `<button type="button" data-i="${i}">${badge(x, 22)}<span>${esc(x.name)}</span><small>${x.status}</small></button>`;
    }).join('')).join('');
  }
  function caption(i) {
    const x = list[i]; if (!x) { cap.innerHTML = '<p>Nothing has that status.</p>'; return; }
    cap.innerHTML = `<div><h2>${x.icon ? badge(x, 52) : ''}${esc(x.name)}</h2><p>${esc(x.line)}</p><p class="facts">${facts(x)}</p></div><div class="go">${links(x)}</div>`;
    index.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', String(+b.dataset.i === i)));
    const b = index.querySelector('[aria-current=true]');
    if (b) { const top = b.offsetTop - index.clientHeight / 2; index.scrollTo({ top, behavior: 'smooth' }); }
  }

  /* ------------------------------------------------------------ the fly-through */
  const STEP = () => Math.round(innerHeight * .62);
  async function buildStage() {
    screens.innerHTML = '';
    shown = list.map((x, i) => {
      const a = document.createElement('a'); a.className = 'screen'; a.href = x.url; a.tabIndex = -1; screens.appendChild(a);
      return { a, x, i, ready: false };
    });
    run.style.height = `${Math.max(0, list.length - 1) * STEP() + innerHeight - 64}px`;
    current = -1; onScroll();
  }
  function place() {
    for (const s of shown) {
      const d = s.i - p, far = Math.abs(d);
      if (far > 2) { s.a.style.visibility = 'hidden'; continue; }
      s.a.style.visibility = '';
      if (!s.ready) { s.ready = true; screen(s.x).then((c) => { s.a.replaceChildren(c); }); }
      const lean = far < .5 ? 1 - far * 2 : 0;
      s.a.style.transform = `translate(-50%, -50%) translateY(${d * 92}%) translateZ(${-far * 260}px) rotateX(${d * -34 + tiltX * lean}deg) rotateY(${tiltY * lean}deg)`;
      s.a.style.opacity = String(Math.max(0, 1 - Math.max(0, far - .9) * 1.1));
      s.a.style.zIndex = String(100 - Math.round(far * 10));
      s.a.style.pointerEvents = far < .5 ? 'auto' : 'none';
    }
  }
  function onScroll() {
    if (flat) return;
    const top = run.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(root).getPropertyValue('--top')) || 64);
    p = Math.max(0, Math.min(list.length - 1, (scrollY - top) / STEP()));
    const now = Math.round(p);
    if (now !== current) { current = now; caption(now); }
    place();
  }
  const goTo = (i) => {
    const top = run.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(root).getPropertyValue('--top')) || 64);
    scrollTo({ top: top + i * STEP(), behavior: calm.matches || root.dataset.motion === 'off' ? 'instant' : 'smooth' });
  };

  /* ------------------------------------------------------------ the shelf list */
  function buildShelves() {
    run.querySelectorAll('.shelf').forEach((e) => e.remove());
    for (const s of shelves()) {
      const items = list.filter((x) => x.shelf === s);
      const box = document.createElement('section'); box.className = 'shelf';
      box.innerHTML = `<h2>${s}</h2><ul>${items.map((x) => `<li><div class="pic"></div><h3>${x.icon ? badge(x, 30) : ''}${esc(x.name)}</h3><p>${esc(x.line)}</p><p class="facts">${facts(x)}</p><div class="go">${links(x)}</div></li>`).join('')}</ul>`;
      run.appendChild(box);
      box.querySelectorAll('.pic').forEach((el, i) => screen(items[i]).then((c) => { c.setAttribute('aria-hidden', 'true'); el.replaceChildren(c); }));
    }
  }

  function build() {
    list = show === 'All' ? all : all.filter((x) => x.status === show);
    flat = narrow.matches || calm.matches || root.dataset.motion === 'off';
    lib.classList.toggle('flat', flat);
    run.querySelectorAll('.shelf').forEach((e) => e.remove());
    if (flat) { screens.innerHTML = ''; shown = []; run.style.height = 'auto'; buildShelves(); } else { buildIndex(); buildStage(); }
  }

  const count = (s) => (s === 'All' ? all.length : all.filter((x) => x.status === s).length);
  filters.innerHTML = ['All', 'Ready', 'Beta', 'Building', 'Paused', 'Soon'].map((s) => `<button type="button" data-f="${s}" aria-pressed="${s === 'All'}">${s} ${count(s)}</button>`).join('');
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    show = b.dataset.f; filters.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    build(); if (!flat) goTo(0); window.say(`${count(show)} projects shown.`);
  });
  index.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) goTo(+b.dataset.i); });
  addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  addEventListener('pointermove', (e) => {
    if (flat || root.dataset.motion === 'off') return;
    tiltY = (e.clientX / innerWidth - .5) * 9; tiltX = -(e.clientY / innerHeight - .5) * 6;
    requestAnimationFrame(place);
  }, { passive: true });
  let timer = 0;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(build, 150); });
  new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(build, 60); }).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  document.getElementById('theme').addEventListener('click', () => { clearTimeout(timer); timer = setTimeout(build, 60); });   // screens are redrawn in the new colours
  document.fonts.load('400 100px Commune').then(build, build);
})();
