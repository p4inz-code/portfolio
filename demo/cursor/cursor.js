/* The site's own pointer: the Shard. The browser draws these images itself, so it never lags.
   Proportions follow the Windows pointers (straight left edge, 45 degree right edge, tip is
   the hot spot). The bevel is flat cut faces lit from the top left, no gradients. */
(() => {
  /* shades run from the face that catches the light to the face turned away */
  const themes = {
    light: {
      main: { face: '#6B42C1', shades: ['#B99AF5', '#8A63DA', '#46258F', '#2A1360'], rim: '#FFF8E6' },
      chip: { face: '#FBCB2F', shades: ['#FFEFAE', '#FFDB62', '#D59A0C', '#9C6D05'], rim: '#180D32' },
    },
    dark: {
      main: { face: '#FBCB2F', shades: ['#FFF4C6', '#FFE07A', '#D2990F', '#946705'], rim: '#140A2B' },
      chip: { face: '#A27BE6', shades: ['#E3D2FF', '#C19FE9', '#6E48BC', '#482A8A'], rim: '#140A2B' },
    },
  };
  const at = (pts) => 'M' + pts.map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`).join('L') + 'Z';

  /* for a shape drawn clockwise: each edge's inward direction */
  const inward = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy); return [-dy / n, dx / n]; };
  /* the same shape pulled in by d on every side */
  const inset = (pts, d) => pts.map((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    const u = inward(a, p), v = inward(p, b);
    const k = d / Math.max(.25, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
  });

  /* one blurred copy of the outline, down and to the right: a plain drop shadow */
  const shadow = (d) => `<path transform="translate(1.6 2)" d="${d}" fill="#08020F" opacity=".36" filter="url(#b)"/>`;
  const BLUR = '<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".9"/></filter>';

  function cut(pts, c, depth) {
    const outer = at(pts), inner = inset(pts, depth);
    const faces = pts.map((p, i) => {
      const j = (i + 1) % pts.length, n = inward(p, pts[j]);
      const light = (n[0] + n[1]) * .707;                 // how squarely the face looks at the top left
      const shade = c.shades[light > .5 ? 0 : light > -.2 ? 1 : light > -.8 ? 2 : 3];
      return `<path d="${at([p, pts[j], inner[j], inner[i]])}" fill="${shade}"/>`;
    }).join('');
    return `<path d="${outer}" fill="${c.rim}" stroke="${c.rim}" stroke-width="1.8" stroke-miterlimit="6"/>${faces}<path d="${at(inner)}" fill="${c.face}"/>`;
  }
  /* shadows first, then every piece, so one piece never shades over another's face */
  const draw = (pieces) => pieces.map((p) => shadow(at(p.pts))).join('') + pieces.map((p) => cut(p.pts, p.colour, p.depth)).join('');

  const ARROW = [[5, 3], [21, 19], [12, 19], [5, 26]];
  const CHIP = [[16.5, 21.5], [25.5, 23], [19.5, 29]];
  const BEAM = [[10.5, 4.5], [16, 6], [21.5, 4.5], [21.5, 8.5], [18.2, 9.4], [18.2, 22.6], [21.5, 23.5], [21.5, 27.5], [16, 26], [10.5, 27.5], [10.5, 23.5], [13.8, 22.6], [13.8, 9.4], [10.5, 8.5]];
  const LEFT = (x) => [[x, 16], [x + 8, 9.5], [x + 6.5, 16], [x + 8, 22.5]];
  const RIGHT = (x) => [[x, 16], [x - 8, 22.5], [x - 6.5, 16], [x - 8, 9.5]];

  /* each state: [pieces, hot spot x, hot spot y, system fallback] */
  const states = {
    point: (t) => [[{ pts: ARROW, colour: t.main, depth: 2.2 }], 5, 3, 'auto'],
    link: (t) => [[{ pts: ARROW, colour: t.main, depth: 2.2 }, { pts: CHIP, colour: t.chip, depth: 1.3 }], 5, 3, 'pointer'],
    text: (t) => [[{ pts: BEAM, colour: t.main, depth: 1.2 }], 16, 16, 'text'],
    grab: (t) => [[{ pts: LEFT(3), colour: t.main, depth: 1.4 }, { pts: RIGHT(29), colour: t.main, depth: 1.4 }], 16, 16, 'grab'],
    held: (t) => [[{ pts: LEFT(7), colour: t.main, depth: 1.4 }, { pts: RIGHT(25), colour: t.main, depth: 1.4 }], 16, 16, 'grabbing'],
  };

  const svg = (state, theme, size = 32) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">${BLUR}${draw(states[state](themes[theme])[0])}</svg>`;
  const url = (state, theme, size) => `url("data:image/svg+xml,${encodeURIComponent(svg(state, theme, size))}")`;

  let style;
  function apply(theme) {
    if (!style) { style = document.createElement('style'); document.head.append(style); }
    if (!themes[theme]) { style.textContent = ''; return; }          // the system pointer
    const rule = (selector, state) => {
      const [, x, y, fallback] = states[state](themes[theme]);
      const tail = `${x} ${y}, ${fallback}`;
      /* the second line swaps in a double size drawing on sharp screens, where it is supported */
      return `${selector} { cursor: ${url(state, theme, 32)} ${tail}; cursor: image-set(${url(state, theme, 32)} 1x, ${url(state, theme, 64)} 2x) ${tail}; }`;
    };
    style.textContent = `@media (hover: hover) and (pointer: fine) {
      ${rule(':root, :root body', 'point')}
      ${rule(':root a[href], :root button, :root [role="button"], :root summary, :root label', 'link')}
      ${rule(':root input, :root textarea, :root [contenteditable="true"]', 'text')}
      ${rule(':root [data-grab]', 'grab')}
      ${rule(':root [data-grab]:active', 'held')}
    }
    @media (forced-colors: active) { :root, :root * { cursor: revert !important; } }`;
  }

  window.siteCursor = { states, svg, apply };
})();
