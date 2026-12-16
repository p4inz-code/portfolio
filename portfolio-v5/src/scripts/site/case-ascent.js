/* The Project Ascent case study: a tower of ledges that builds itself, a new one each time, as the levels re-roll. */
(() => {
  const cv = document.getElementById('as-tower'),
    btn = document.getElementById('as-roll');
  if (!cv) return;
  const g = cv.getContext('2d'),
    W = cv.width,
    H = cv.height;
  let token = 0;
  const css = (n) => getComputedStyle(document.querySelector('.as')).getPropertyValue(n).trim();
  const rand = (seed) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  function sky(dark) {
    // the sky, drawn in hard bands, a moon and a skyline of blocks
    const bands = dark ? ['#0e0b1f', '#17132e', '#201a44', '#2a1f55'] : ['#cfb98f', '#d8c39b', '#e1cfa8', '#e9dcc0'];
    bands.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, (i * H) / bands.length, W, H / bands.length + 1);
    });
    g.fillStyle = dark ? '#c9b8ff' : '#f4ead2';
    g.fillRect(248, 20, 22, 22);
    g.fillStyle = dark ? '#201a44' : '#d8c39b';
    g.fillRect(256, 26, 6, 6);
    const r = rand(7);
    g.fillStyle = dark ? '#120e28' : '#bba57c';
    for (let x = 0; x < W; x += 10) g.fillRect(x, H - 18 - Math.floor(r() * 30), 10, 60);
  }
  async function build() {
    const mine = ++token,
      dark = document.documentElement.dataset.theme === 'dark',
      accent = css('--aacc') || '#b5471b',
      ink = css('--aline') || '#2a1d12',
      still = document.documentElement.dataset.motion === 'off',
      r = rand((Date.now() & 0xffff) + 1);
    // ledges from the ground up, each reachable from the one below
    const ledges = [];
    let x = 150,
      y = H - 14;
    for (let i = 0; i < 13; i++) {
      const w = 28 + Math.floor(r() * 30);
      ledges.push([x - w / 2, y, w]);
      x = Math.max(40, Math.min(W - 40, x + (r() - 0.5) * 120));
      y -= 10;
    }
    sky(dark);
    for (let i = 0; i < ledges.length; i++) {
      if (mine !== token) return;
      const [lx, ly, lw] = ledges[i];
      g.fillStyle = ink;
      g.fillRect(Math.round(lx), ly, lw, 5);
      g.fillStyle = accent;
      g.fillRect(Math.round(lx), ly, lw, 2);
      if (!still) await new Promise((res) => setTimeout(res, 95));
    }
    // the climber on the top ledge
    const [tx, ty, tw] = ledges[ledges.length - 1];
    g.fillStyle = ink;
    g.fillRect(Math.round(tx + tw / 2) - 3, ty - 12, 6, 12);
    g.fillStyle = accent;
    g.fillRect(Math.round(tx + tw / 2) - 2, ty - 10, 4, 3);
  }
  btn.addEventListener('click', build);
  document.fonts.ready.then(build);
  new MutationObserver(build).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
