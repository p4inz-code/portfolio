/* The motion graphics kit for every page except the main one (standard S5). Its language is straight edges: a title set
   in masked lines that rise, a rule that draws itself under it and above each section, and a shutter of vertical slats
   that closes over the old page and opens on the next. It never uses the circle or the turning card of the main page.
   Motion off, or a browser that asks for less motion, skips all of it and the page simply shows. */
(() => {
  const root = document.documentElement;
  const off = () => root.dataset.motion === 'off';
  const home = document.body.dataset.page === 'home';
  /* Frame rate comes first. A device that can hold 60 frames a second gets the full shutter. One that cannot (few processor
     cores, or a slow first thirty frames) gets a lighter one: three slats, shorter moves. Either way the whole change of page
     takes about half a second. */
  let avg = 16;
  (() => {
    let last = 0,
      n = 0,
      sum = 0;
    const f = (t) => {
      if (last) {
        sum += t - last;
        n++;
      }
      last = t;
      if (n < 30) requestAnimationFrame(f);
      else avg = sum / n;
    };
    requestAnimationFrame(f);
  })();
  const lite = () => (navigator.hardwareConcurrency || 8) <= 4 || avg > 22;
  const slatCount = () => (lite() ? 3 : matchMedia('(max-width: 700px)').matches ? 5 : 7);

  /* ------------------------------------------------------------ the shutter between pages */
  const slats = () => {
    const wrap = document.createElement('div');
    wrap.className = 'mg-shutter';
    wrap.setAttribute('aria-hidden', 'true');
    const SLATS = slatCount();
    wrap.dataset.lite = String(lite());
    wrap.style.setProperty('--n', String(SLATS - 1));
    for (let i = 0; i < SLATS; i++) wrap.append(Object.assign(document.createElement('i'), { style: `--i:${i}` }));
    document.body.append(wrap);
    return wrap;
  };
  let leaving = false;
  addEventListener('pageshow', (e) => {
    document.querySelectorAll('.mg-shutter').forEach((n) => n.remove()); // back from the history: no stuck cover
    if (e.persisted) leaving = false;
  });
  /* Arriving: the cover stays shut only until the fonts are in (at most a third of a second), then opens quickly, the slats
     following one another from the last to the first. Waiting for the whole page to load held the cover for over a second. */
  const settled = () =>
    new Promise((res) => {
      const go = () => requestAnimationFrame(() => requestAnimationFrame(res));
      const cap = setTimeout(go, 320);
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
        clearTimeout(cap);
        go();
      }, go);
    });
  try {
    if (sessionStorage.getItem('p4inz-shutter') === '1') {
      sessionStorage.removeItem('p4inz-shutter');
      if (!off()) {
        const w = slats();
        w.dataset.state = 'covered';
        settled().then(() => {
          w.dataset.state = 'open';
          document.documentElement.classList.add('mg-open');
          setTimeout(() => w.remove(), 700);
        });
      }
    }
  } catch (e) {
    /* storage blocked: pages just change */
  }
  /* a page on this site is fetched when the pointer rests on its link, so it is ready by the time the cover shuts */
  const fetched = new Set();
  addEventListener(
    'pointerover',
    (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || a.target || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname || /\.[a-z0-9]+$/i.test(u.pathname)) return;
      if (fetched.has(u.pathname)) return;
      fetched.add(u.pathname);
      document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: u.pathname }));
    },
    { passive: true },
  );
  addEventListener('click', (e) => {
    if (off() || leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    const a = e.target.closest?.('a[href]');
    if (!a || a.target || a.hasAttribute('download') || a.dataset.nomg !== undefined) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    if (/\.(pdf|zip|png|webp|jpg|mp4|webm|txt|xml)$/i.test(u.pathname)) return;
    e.preventDefault();
    leaving = true;
    try {
      sessionStorage.setItem('p4inz-shutter', '1');
    } catch (err) {
      /* storage blocked */
    }
    const w = slats();
    requestAnimationFrame(() => requestAnimationFrame(() => (w.dataset.state = 'covered')));
    // go when the last slat has landed, not on a guess: nothing is cut in the middle of its move
    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      location.href = u.href;
    };
    w.lastElementChild.addEventListener('transitionend', go, { once: true });
    setTimeout(go, 600);
  });

  if (home) return;

  /* ------------------------------------------------------------ the title, in masked lines */
  const h1 = document.querySelector('main h1');
  const ready = () => root.classList.remove('mg-pre');
  if (h1 && !off()) {
    const words = [];
    const walk = (n) => {
      [...n.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) return frag.append(t);
            const w = document.createElement('span'),
              s = document.createElement('span');
            w.className = 'mg-w';
            s.textContent = t;
            w.append(s);
            words.push(s);
            frag.append(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && !c.classList.contains('mg-w')) walk(c);
      });
    };
    walk(h1);
    words.forEach((s, i) => s.style.setProperty('--d', `${Math.min(i, 12) * 55}ms`));
    h1.classList.add('mg-title');
    ready();
    // wait for the shutter to open if there is one, so the title is seen arriving
    const delay = document.querySelector('.mg-shutter') ? 240 : 60; // the title rises as the cover opens, one move overlapping the next
    setTimeout(() => requestAnimationFrame(() => h1.classList.add('mg-in')), delay);
  } else ready();
  setTimeout(ready, 1200); // a failsafe: the title is never left hidden

  /* ------------------------------------------------------------ a rule that draws itself above each section heading */
  if (!off() && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (list) =>
        list.forEach((q) => {
          if (q.isIntersecting) {
            q.target.classList.add('mg-in');
            io.unobserve(q.target);
          }
        }),
      { rootMargin: '0px 0px -12% 0px' },
    );
    document.querySelectorAll('main h2').forEach((h) => {
      if (h.closest('[aria-hidden="true"]') || getComputedStyle(h, '::before').content !== 'none') return;
      h.classList.add('mg-rule');
      io.observe(h);
    });
  }
})();
