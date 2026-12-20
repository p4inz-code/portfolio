/* The reading ruler on the long text pages: a tick scale beside the contents. A saffron mark slides to the section you
   are reading, and a line along the ruler fills as you read down the page. Only where the contents sit beside the text. */
(() => {
  const toc = document.querySelector('.doc .toc');
  const article = document.querySelector('.doc article');
  const heads = [...document.querySelectorAll('.doc article h2[id]')];
  if (!toc || !article || !heads.length) return;
  const links = [...toc.querySelectorAll('a')];
  const fill = document.createElement('span'),
    mark = document.createElement('span');
  fill.className = 'toc-fill';
  mark.className = 'toc-mark';
  [fill, mark].forEach((n) => n.setAttribute('aria-hidden', 'true'));
  toc.append(fill, mark);
  const beside = matchMedia('(min-width: 901px)');
  let raf = 0,
    now = -1;
  const update = () => {
    raf = 0;
    if (!beside.matches) return;
    const line = innerHeight * 0.32;
    let at = 0;
    heads.forEach((h, k) => {
      if (h.getBoundingClientRect().top <= line) at = k;
    });
    const box = article.getBoundingClientRect(),
      read = Math.min(1, Math.max(0, (line - box.top) / Math.max(1, box.height - innerHeight * 0.2)));
    fill.style.transform = `scaleY(${read.toFixed(4)})`;
    if (at !== now) {
      now = at;
      links.forEach((a, k) =>
        k === at ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'),
      );
      const a = links[at];
      if (a) mark.style.transform = `translateY(${a.offsetTop + a.offsetHeight / 2 - 5}px)`;
    }
  };
  const ask = () => (raf ||= requestAnimationFrame(update));
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => ((now = -1), ask()));
  update();
})();
