/* The Kanvaz case study: the release ruler, the feature explorer and the picture viewer. The page works without this; it
   adds the ruler's readout and the pinning of features to releases. */
(() => {
  const root = document.getElementById('kz');
  if (!root) return;
  const $ = (id) => document.getElementById(id);
  const { releases, pins } = JSON.parse($('kz-data').textContent);
  const shots = JSON.parse($('kz-shots').textContent);
  const html = document.documentElement;
  const motionOn = () => html.dataset.motion !== 'off';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmt = (d) => {
    const [y, m, n] = d.split('-').map(Number);
    return `${n} ${MONTHS[m - 1]} ${y}`;
  };

  /* ---- the ruler */
  const ticks = [...$('kz-ticks').querySelectorAll('.tick')],
    head = $('kz-head'),
    readout = $('kz-readout');
  let at = releases.length - 1;
  function show(i, hover) {
    const [date, tag, url] = releases[i];
    readout.innerHTML =
      '<strong></strong><span></span><span></span><a target="_blank" rel="noopener noreferrer">Open this release on GitHub</a>';
    readout.querySelector('strong').textContent = tag;
    readout.children[1].textContent = fmt(date);
    readout.children[2].textContent = `release ${i + 1} of ${releases.length}`;
    readout.querySelector('a').href = url;
    if (hover) return;
    ticks.forEach((t, k) => t.setAttribute('aria-current', String(k === i)));
    const t = ticks[i];
    head.style.translate = `${t.offsetLeft + t.offsetWidth / 2 - 1}px 0`;
  }
  ticks.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('pointerenter', () => show(i, true));
    t.addEventListener('focus', () => show(i, true));
  });
  $('kz-ticks').addEventListener('pointerleave', () => show(at));
  addEventListener('resize', () => show(at));

  /* ---- the contact sheet: each picture settles into place, and a click opens the viewer */
  const cells = [...$('kz-cells').querySelectorAll('.cell')];
  if (motionOn() && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('settle');
            seen.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    cells.forEach((c) => seen.observe(c));
  }
  const viewer = $('kz-viewer');
  let vi = 0,
    from = null;
  function draw(i, trigger) {
    vi = (i + shots.length) % shots.length;
    const s = shots[vi],
      m = $('kz-media');
    m.textContent = '';
    const el = s.video ? document.createElement('video') : document.createElement('img');
    if (s.video) {
      el.src = s.video;
      el.poster = s.src;
      el.controls = el.autoplay = el.muted = el.loop = el.playsInline = true;
    } else {
      el.src = s.src;
      el.alt = s.alt;
    }
    m.appendChild(el);
    if (trigger && motionOn()) {
      const r = trigger.querySelector('.pic').getBoundingClientRect();
      el.style.setProperty('--t', r.top + 'px');
      el.style.setProperty('--l', r.left + 'px');
      el.style.setProperty('--r', innerWidth - r.right + 'px');
      el.style.setProperty('--b', innerHeight - r.bottom + 'px');
      viewer.classList.remove('open');
      requestAnimationFrame(() => requestAnimationFrame(() => viewer.classList.add('open')));
    } else viewer.classList.add('open');
    $('kz-cap').textContent =
      `${String(vi + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}   ${s.label}, ${s.note}`;
  }
  function open(i, trigger) {
    from = trigger;
    viewer.hidden = false;
    draw(i, trigger);
    $('kz-close').focus();
  }
  function close() {
    viewer.hidden = true;
    viewer.classList.remove('open');
    $('kz-media').textContent = '';
    from?.focus({ preventScroll: true });
  }
  cells.forEach((c) => c.addEventListener('click', () => open(+c.dataset.i, c)));
  $('kz-close').addEventListener('click', close);
  $('kz-prev').addEventListener('click', () => draw(vi - 1));
  $('kz-next').addEventListener('click', () => draw(vi + 1));
  viewer.addEventListener('click', (e) => e.target === viewer && close());
  addEventListener('keydown', (e) => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') draw(vi + 1);
    if (e.key === 'ArrowLeft') draw(vi - 1);
  });

  /* ---- what is inside: choosing a feature moves the ruler to the release that brought it */
  const items = [...$('kz-list').querySelectorAll('.item')],
    panels = [...$('kz-spec').querySelectorAll('article')];
  function choose(i, fromRuler) {
    items.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    panels.forEach((a, k) => (a.hidden = k !== i));
    const spec = $('kz-spec');
    if (motionOn()) {
      spec.classList.remove('settle');
      void spec.offsetWidth;
      spec.classList.add('settle');
    }
    if (pins[i] >= 0 && !fromRuler) {
      at = pins[i];
      show(at);
    }
  }
  function pick(i) {
    at = i;
    show(i);
    const f = pins.indexOf(i);
    if (f >= 0) choose(f, true);
  }
  items.forEach((b, i) => b.addEventListener('click', () => choose(i)));
  document.fonts.ready.then(() => show(at));
  show(at);
})();
