/* Phone layout preview: ?v=a|b|c picks the first screen, ?t=dark|light the theme. No libraries. */
(() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  const v = ['a', 'b', 'c'].includes(q.get('v')) ? q.get('v') : 'a';
  const $ = (s) => document.querySelector(s);
  document.body.dataset.v = v;

  /* theme: the chosen palette, Violet and Saffron */
  const pal = window.PALETTES.find((p) => p.id === 'violetsaffron');
  const sw = $('#theme');
  function theme(dark) {
    const c = dark ? pal.dark : pal.light;
    for (const k of ['bg', 's1', 's2', 'text', 'muted', 'faint', 'accent', 'accent2']) document.documentElement.style.setProperty('--' + k, c[k]);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = c.bg;
    sw.setAttribute('aria-checked', String(dark)); sw.querySelector('b').textContent = dark ? 'On' : 'Off';
  }
  theme(q.get('t') === 'dark');   // light first
  sw.addEventListener('click', () => theme(sw.getAttribute('aria-checked') !== 'true'));

  /* the word as vector text, its box cut tight to the letters, so it fills the space exactly */
  const FONT = "400 100px Commune, Impact, sans-serif";
  function box(text) {
    const x = document.createElement('canvas').getContext('2d'); x.font = FONT;
    const m = x.measureText(text);
    return { left: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent };
  }
  const text = (t, x, y) => `<text x="${x}" y="${y}" font-family="Commune, Impact, sans-serif" font-size="100">${t}</text>`;
  function word() {
    let html = '';
    if (v === 'a') {
      const lines = ['P4', 'INZ'].map((t) => ({ t, b: box(t) })), w = Math.max(...lines.map((l) => l.b.w));
      html = lines.map(({ t, b }) => `<svg viewBox="0 0 ${w} ${b.h}" preserveAspectRatio="xMinYMin meet" focusable="false">${text(t, b.left, b.a)}</svg>`).join('');
    } else {
      const b = box('P4INZ');
      html = `<svg viewBox="0 0 ${b.w} ${b.h}" focusable="false">${text('P4INZ', b.left, b.a)}</svg>`;
    }
    $('#word').innerHTML = html;
  }
  document.fonts.load(FONT).then(word, word);

  /* the five featured projects, with the taglines and captures the live site already uses */
  const BASE = '../../portfolio-v5/public/assets/';
  const WORK = [
    ['Kanvaz', 'Your references, connected.', 'kanvaz/kanvaz-showcase-dark.webp', ''],
    ['Pursue OS', 'One operating system for the investigation workflow.', 'banners/pursue-os.webp', 'Repository card.'],
    ['Project Ascent', 'A climber, a rotten tower, and levels that re-roll every time you die.', 'ascent/ascent-01-title.webp', ''],
    ['Painz Browser', 'A browser that keeps quiet.', 'painz-browser/painz-hero.webp', 'Prototype capture, not a built browser.'],
    ['MINK', 'A programming language that compiles to one native Windows .exe.', 'banners/mink.webp', 'Project banner.'],
  ];
  $('#list').innerHTML = WORK.map(([name, line, img, note], i) =>
    `<li><a href="#content"><img src="${BASE + img}" alt="" loading="lazy"><h3><span>${String(i + 1).padStart(2, '0')}</span>${name}</h3><p>${line}</p>${note ? `<small>${note}</small>` : ''}</a></li>`).join('');

  /* menu: our own panel above the taskbar */
  const menu = $('#menu'), sheet = $('#sheet'), live = $('#live');
  function open(on, returnFocus = true) {
    sheet.hidden = !on; menu.setAttribute('aria-expanded', String(on)); menu.textContent = on ? 'Close' : 'Menu';
    if (on) sheet.querySelector('a').focus(); else if (returnFocus) menu.focus();
  }
  menu.addEventListener('click', () => open(sheet.hidden));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) open(false, false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) open(false); });
  addEventListener('pointerdown', (e) => { if (!sheet.hidden && !sheet.contains(e.target) && !menu.contains(e.target)) open(false, false); });

  let timer = 0;
  document.querySelectorAll('[data-later]').forEach((b) => b.addEventListener('click', () => {
    clearTimeout(timer); live.textContent = `${b.dataset.later} is not part of this preview.`;
    timer = setTimeout(() => { live.textContent = ''; }, 2500);
  }));
})();
