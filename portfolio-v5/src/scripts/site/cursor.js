/* The site's own pointer: the Shard, a cut piece of the broken disc. The browser draws these images itself, so it
   never lags. It is drawn at the size of an ordinary pointer (32 px) with two faces, one thin cream rim and a dark
   edge, so it reads on any background. Over anything you can press, the faces change colour. The tip is the hot spot.
   A switch in the side rail turns it off; the choice is kept under nb-pointer. */
export const pointerSkin = (() => {
  const RIM = '#FFF8E6',
    EDGE = '#120828';
  const themes = {
    light: { lit: '#7C4DD8', dark: '#4B22A0', hot: '#FBCB2F', hotDark: '#D29A0A' },
    dark: { lit: '#FFD84A', dark: '#D99A00', hot: '#B68CFF', hotDark: '#7444C6' },
  };
  const at = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';
  const face = (pts, fill) => `<path d="${at(pts)}" fill="${fill}"/>`;
  /* a soft offset copy, the dark edge, the faces, then the cream rim on top */
  const piece = (outline, faces) =>
    `<path d="${at(outline)}" transform="translate(1 1.5)" fill="${EDGE}" opacity=".22"/>` +
    `<path d="${at(outline)}" fill="none" stroke="${EDGE}" stroke-width="3" stroke-linejoin="round"/>` +
    faces +
    `<path d="${at(outline)}" fill="none" stroke="${RIM}" stroke-width="1.2" stroke-linejoin="round"/>`;

  const TIP = [3, 2],
    RIGHT = [24, 20],
    NOTCH = [14.5, 20.5],
    FOOT = [8.5, 28];
  const arrow = (lit, dark) =>
    piece([TIP, RIGHT, NOTCH, FOOT], face([TIP, NOTCH, FOOT], lit) + face([TIP, RIGHT, NOTCH], dark));
  const beam = (c) => {
    const outline = [
      [10, 4],
      [16, 6],
      [22, 4],
      [22, 8],
      [18.2, 9],
      [18.2, 23],
      [22, 24],
      [22, 28],
      [16, 26],
      [10, 28],
      [10, 24],
      [13.8, 23],
      [13.8, 9],
      [10, 8],
    ];
    return piece(outline, face(outline, c.lit));
  };
  const side = (x, d, c) => {
    // one wedge of the pair used to pick things up
    const o = [
      [x, 16],
      [x + 9 * d, 8.5],
      [x + 7 * d, 16],
      [x + 9 * d, 23.5],
    ];
    return piece(o, face([o[0], o[1], o[2]], c.lit) + face([o[0], o[2], o[3]], c.dark));
  };
  /* each state: [drawing, hot spot x, hot spot y, system fallback] */
  const states = {
    point: [(c) => arrow(c.lit, c.dark), 3, 2, 'auto'],
    link: [(c) => arrow(c.hot, c.hotDark), 3, 2, 'pointer'],
    text: [beam, 16, 16, 'text'],
    grab: [(c) => side(3, 1, c) + side(29, -1, c), 16, 16, 'grab'],
    held: [(c) => side(7, 1, c) + side(25, -1, c), 16, 16, 'grabbing'],
  };

  const svg = (state, theme, size) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">${states[state][0](themes[theme])}</svg>`;
  const url = (state, theme, size) => `url("data:image/svg+xml,${encodeURIComponent(svg(state, theme, size))}")`;

  const root = document.documentElement;
  const sharp = CSS.supports('cursor', 'image-set(url("a.png") 1x) 0 0, auto');
  const value = (state, theme) => {
    const [, x, y, fallback] = states[state];
    const image = sharp ? `image-set(${url(state, theme, 32)} 1x, ${url(state, theme, 64)} 2x)` : url(state, theme, 32);
    return `${image} ${x} ${y}, ${fallback}`;
  };

  let on = true;
  try {
    on = localStorage.getItem('nb-pointer') !== '0';
  } catch (e) {
    /* storage blocked */
  }
  const style = document.createElement('style');

  /* :root:root outranks the page's own cursor rules, so one list here covers every control */
  const forAll = (list) => list.map((s) => `:root:root ${s}`).join(', ');
  function apply() {
    if (!on) {
      style.textContent = '';
      return;
    }
    const theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    style.textContent = `@media (hover: hover) and (pointer: fine) {
      :root, :root body { cursor: ${value('point', theme)}; }
      ${forAll(['a[href]', 'button:not(:disabled)', '[role="button"]', '[role="option"]', 'summary', 'label', '.pick li', '.lib-stage.over #lib-gl', '#lib-cloud.over'])} { cursor: ${value('link', theme)}; }
      ${forAll(['input', 'textarea', '[contenteditable="true"]'])} { cursor: ${value('text', theme)}; }
      ${forAll(['.movable .card .grab'])} { cursor: ${value('grab', theme)}; }
      ${forAll(['.movable .card.held .grab'])} { cursor: ${value('held', theme)}; }
      @media (min-width: 901px) { ${forAll(['.win > header'])} { cursor: ${value('grab', theme)}; } ${forAll(['.win > header:active'])} { cursor: ${value('held', theme)}; } }
    }
    @media (forced-colors: active) { :root, :root * { cursor: revert !important; } }`;
  }

  document.head.append(style);
  apply();
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  return {
    on: () => on,
    svg, // for checking the drawings
    set(next) {
      on = next;
      try {
        localStorage.setItem('nb-pointer', next ? '1' : '0');
      } catch (e) {
        /* storage blocked */
      }
      apply();
    },
  };
})();
