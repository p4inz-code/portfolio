/* The site's own cursor. The browser draws these images itself, so the pointer never lags
   behind the mouse. Only the small spark on click is animated by us. */
(() => {
  const themes = {
    light: { fill: '#552F9F', edge: '#F9F2D8', chip: '#FBCB2F', ink: '#180D32' },
    dark: { fill: '#FBCB2F', edge: '#180D32', chip: '#C19FE9', ink: '#F2EBD5' },
  };
  const p = (d, c, fill = c.fill, edge = c.edge, w = 3) =>
    `<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="miter" paint-order="stroke"/>`;
  const line = (d, colour, w) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}"/>`;
  const dot = (x, y, r, fill, edge) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="3" paint-order="stroke"/>`;

  const sliver = (c) => p('M3 3L21 10L12.5 12L9 22Z', c, c.fill, c.edge, 2);
  const needleBody = (c) => p('M3 3L20 15L26 23L23 26L15 20Z', c) + line('M20.5 20.5L23.5 23', c.edge, 1.6);
  const toes = (c, y = 0) => dot(7.5, 13 + y, 3.4, c.fill, c.edge) + dot(16, 7 + y, 3.8, c.fill, c.edge) + dot(24.5, 13 + y, 3.4, c.fill, c.edge);
  const pad = (c) => p('M9 23C9 14 23 14 23 23C23 29 18.5 26 16 28C13.5 26 9 29 9 23Z', c);
  const beam = (c) => p('M10 4H14L16 7L18 4H22V8L18 9V23L22 24V28H18L16 25L14 28H10V24L14 23V9L10 8Z', c);

  /* each state: [drawing, hot spot x, hot spot y, system fallback] */
  const sets = {
    shard: {
      label: 'Shard',
      point: (c) => [sliver(c), 3, 3, 'auto'],
      link: (c) => [sliver(c) + p('M15 15L22 14L18 21Z', c, c.chip, c.ink, 1), 3, 3, 'pointer'],
      text: (c) => [p('M12 6L16 7.5L20 6V8L17 9V23L20 24V26L16 24.5L12 26V24L15 23V9L12 8Z', c, c.fill, c.edge, 2), 16, 16, 'text'],
      grab: (c) => [p('M5 16L12 11L11 21Z', c, c.fill, c.edge, 2) + p('M27 16L20 11L21 21Z', c, c.fill, c.edge, 2), 16, 16, 'grab'],
      held: (c) => [p('M10 16L15 12L14.5 20Z', c, c.fill, c.edge, 2) + p('M22 16L17 12L17.5 20Z', c, c.fill, c.edge, 2), 16, 16, 'grabbing'],
    },
    needle: {
      label: 'Needle',
      point: (c) => [needleBody(c), 3, 3, 'auto'],
      link: (c) => [line('M22 22C31 20 31 31 22 29C15 27 12 23 4 28', c.ink, 4) + line('M22 22C31 20 31 31 22 29C15 27 12 23 4 28', c.chip, 2) + needleBody(c), 3, 3, 'pointer'],
      text: (c) => [p('M11 4H21V7H18V25H21V28H11V25H14V7H11Z', c) + dot(16, 16, 2.6, c.chip, c.ink), 16, 16, 'text'],
      grab: (c) => [p('M4 14L13 9V12L8 16L13 20V23L4 18Z', c) + p('M28 14L19 9V12L24 16L19 20V23L28 18Z', c), 16, 16, 'grab'],
      held: (c) => [p('M8 14L15 10V13L12 16L15 19V22L8 18Z', c) + p('M24 14L17 10V13L20 16L17 19V22L24 18Z', c), 16, 16, 'grabbing'],
    },
    paw: {
      label: 'Paw',
      point: (c) => [toes(c) + pad(c), 16, 3, 'auto'],
      link: (c) => [toes(c) + pad(c) + [[7.5, 13], [16, 7], [24.5, 13]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${c.chip}"/>`).join('') + `<ellipse cx="16" cy="22" rx="4" ry="3" fill="${c.chip}"/>`, 16, 3, 'pointer'],
      text: (c) => [beam(c), 16, 16, 'text'],
      grab: (c) => [toes(c) + pad(c) + line('M7.5 9V4M16 3V0M24.5 9V4', c.ink, 2), 16, 16, 'grab'],
      held: (c) => [toes(c, 4) + pad(c), 16, 16, 'grabbing'],
    },
  };

  const svg = (name, state, theme, size = 32) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">${sets[name][state](themes[theme])[0]}</svg>`;
  const value = (name, state, theme) => {
    const [, x, y, fallback] = sets[name][state](themes[theme]);
    return `url("data:image/svg+xml,${encodeURIComponent(svg(name, state, theme))}") ${x} ${y}, ${fallback}`;
  };

  let style;
  function apply(name, theme) {
    if (!style) { style = document.createElement('style'); document.head.append(style); }
    if (!sets[name]) { style.textContent = ''; return; }                 // the system pointer
    const c = (s) => value(name, s, theme);
    style.textContent = `@media (hover: hover) and (pointer: fine) {
      :root, :root body { cursor: ${c('point')}; }
      :root a[href], :root button, :root [role="button"], :root summary, :root label { cursor: ${c('link')}; }
      :root input, :root textarea, :root [contenteditable="true"] { cursor: ${c('text')}; }
      :root [data-grab] { cursor: ${c('grab')}; }
      :root [data-grab]:active { cursor: ${c('held')}; }
    }
    @media (forced-colors: active) { :root, :root * { cursor: revert !important; } }`;
  }

  /* four small chips fly out from a mouse click; nothing runs while you are not clicking */
  function spark(x, y, theme) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off') return;
    const c = themes[theme];
    for (let i = 0; i < 4; i++) {
      const bit = document.createElement('i'), a = i * 1.571 + .8, far = 14 + (i % 2) * 6;
      bit.setAttribute('aria-hidden', 'true');
      bit.style.cssText = `position:fixed;left:${x - 2}px;top:${y - 2}px;width:4px;height:4px;background:${i % 2 ? c.chip : c.fill};pointer-events:none;z-index:999;`;
      document.body.append(bit);
      bit.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far}px) rotate(90deg) scale(.2)`, opacity: 0 }],
        { duration: 260, easing: 'steps(8, end)' }).onfinish = () => bit.remove();
    }
  }

  window.siteCursor = { sets, svg, value, apply, spark };
})();
