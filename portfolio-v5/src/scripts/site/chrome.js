/* The parts the browser would otherwise draw for us, drawn our way: the page's scroll bar and the right-click menu.
   Only for a mouse. Touch screens keep their own, which already float and vanish. Text fields keep the browser's menu,
   because a page cannot paste for you. */
const root = document.documentElement;

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  scrollBar();
  contextMenu();
}

function scrollBar() {
  const bar = document.createElement('div');
  bar.className = 'bar';
  bar.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('i');
  bar.append(thumb);
  document.body.append(bar);
  root.classList.add('own-bar');

  let raf = 0,
    max = 0,
    travel = 0,
    drag = null;
  const measure = () => {
    max = root.scrollHeight - innerHeight;
    bar.hidden = max < 2;
    const size = Math.max(48, (innerHeight / root.scrollHeight) * bar.clientHeight);
    thumb.style.height = `${size}px`;
    travel = bar.clientHeight - size;
    paint();
  };
  const paint = () => {
    raf = 0;
    thumb.style.transform = `translateY(${max > 0 ? (scrollY / max) * travel : 0}px)`;
  };
  addEventListener('scroll', () => (raf ||= requestAnimationFrame(paint)), { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);

  bar.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const top = thumb.getBoundingClientRect().top;
    if (e.target === thumb) {
      drag = { y: e.clientY, from: scrollY };
      bar.setPointerCapture(e.pointerId);
      bar.classList.add('held');
    } else scrollBy({ top: (e.clientY < top ? -1 : 1) * innerHeight * 0.9, behavior: 'smooth' });
  });
  bar.addEventListener('pointermove', (e) => {
    if (drag && travel > 0) scrollTo(0, drag.from + ((e.clientY - drag.y) / travel) * max);
  });
  const drop = () => {
    drag = null;
    bar.classList.remove('held');
  };
  bar.addEventListener('pointerup', drop);
  bar.addEventListener('pointercancel', drop);
}

function contextMenu() {
  const menu = document.createElement('div');
  menu.className = 'ctx';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', 'Page menu');
  menu.hidden = true;
  document.body.append(menu);
  let opener = null;

  const close = (back = false) => {
    if (menu.hidden) return;
    menu.hidden = true;
    if (back) opener?.focus?.({ preventScroll: true });
  };
  const copy = (text) => navigator.clipboard?.writeText(text).catch(() => {});
  const items = (target) => {
    const list = [],
      link = target.closest('a[href]'),
      picked = String(getSelection()).trim();
    if (link) {
      list.push(['Open in a new tab', () => window.open(link.href, '_blank', 'noopener')]);
      list.push(['Copy link', () => copy(link.href)]);
    }
    if (picked) list.push(['Copy text', () => copy(picked)]);
    if (history.length > 1) list.push(['Go back', () => history.back()]);
    list.push(['Copy this page', () => copy(location.href)]);
    list.push([
      root.dataset.theme === 'dark' ? 'Light theme' : 'Dark theme',
      () => document.querySelector('.themesw')?.click(),
    ]);
    if (scrollY > innerHeight) list.push(['Back to the top', () => scrollTo({ top: 0, behavior: 'smooth' })]);
    return list;
  };

  addEventListener('contextmenu', (e) => {
    // Shift with the right button still gives the browser's own menu, and so do text fields
    if (e.shiftKey || e.target.closest('input, textarea, [contenteditable="true"]')) return;
    e.preventDefault();
    opener = document.activeElement;
    menu.replaceChildren(
      ...items(e.target).map(([label, run]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'menuitem');
        b.textContent = label;
        b.addEventListener('click', () => {
          close(true);
          run();
        });
        return b;
      }),
    );
    menu.hidden = false;
    const { offsetWidth: w, offsetHeight: h } = menu;
    menu.style.left = `${Math.max(8, Math.min(e.clientX, innerWidth - w - 8))}px`;
    menu.style.top = `${Math.max(8, Math.min(e.clientY, innerHeight - h - 8))}px`;
    menu.firstElementChild?.focus({ preventScroll: true });
  });
  menu.addEventListener('keydown', (e) => {
    const all = [...menu.children],
      at = all.indexOf(document.activeElement);
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      all[(at + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus();
    }
  });
  addEventListener('pointerdown', (e) => !menu.contains(e.target) && close());
  addEventListener('blur', () => close());
  addEventListener('scroll', () => close(), { passive: true });
  addEventListener('resize', () => close());
}
