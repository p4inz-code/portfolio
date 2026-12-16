/* The Painz Browser case study: the palette bar. A palette chosen here is remembered; with none chosen, the page follows
   the site's light and dark switch (Bone in light, Fracture in dark). */
(() => {
  const page = document.getElementById('pz');
  if (!page) return;
  const buttons = [...page.querySelectorAll('.pz-bar button')];
  const KEY = 'pz-palette';
  const set = (id, remember = true) => {
    if (id) page.dataset.pal = id;
    else delete page.dataset.pal;
    buttons.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.pal === (id || followed()))));
    if (remember) {
      try {
        id ? localStorage.setItem(KEY, id) : localStorage.removeItem(KEY);
      } catch (e) {
        /* storage blocked: the choice lasts until the page is left */
      }
    }
  };
  const followed = () => (document.documentElement.dataset.theme === 'dark' ? 'painz' : 'paper');
  buttons.forEach((b) => b.addEventListener('click', () => set(b.dataset.pal)));
  // arrow keys move along the bar, as in any radio group
  page.querySelector('.pz-bar').addEventListener('keydown', (e) => {
    const i = buttons.indexOf(document.activeElement);
    if (i < 0 || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const n = buttons[(i + (e.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length];
    n.focus();
    set(n.dataset.pal);
  });
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch (e) {
    /* storage blocked */
  }
  set(saved && buttons.some((b) => b.dataset.pal === saved) ? saved : null, false);
  // with no palette chosen, follow the site's theme switch
  new MutationObserver(() => !page.dataset.pal && set(null, false)).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
})();
