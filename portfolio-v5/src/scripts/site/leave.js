/* A small notice before a link leaves the site: where it goes, and a way back. Our own window, never the browser's
   (rule 1). It is a line drawn between this site and the place you are going, like a connection on the Kanvaz board.
   Links with a modifier key, a download, or an address on this site go straight through. */
(() => {
  const root = document.documentElement;
  const NAMES = [
    [/(^|\.)github\.com$/, 'GitHub'],
    [/(^|\.)discord\.(gg|com)$/, 'Discord'],
    [/(^|\.)linkedin\.com$/, 'LinkedIn'],
    [/(^|\.)instagram\.com$/, 'Instagram'],
    [/(^|\.)artstation\.com$/, 'ArtStation'],
    [/(^|\.)docs\.google\.com$/, 'Google Forms'],
    [/(^|\.)github\.io$/, 'GitHub Pages'],
    [/(^|\.)itch\.io$/, 'itch.io'],
    [/(^|\.)upi\.me$/, 'UPI'],
  ];
  const nameOf = (host) => (NAMES.find(([re]) => re.test(host)) || [, host.replace(/^www\./, '')])[1];
  const seen = () => {
    try {
      return JSON.parse(sessionStorage.getItem('p4inz-left') || '[]');
    } catch (e) {
      return [];
    }
  };
  const remember = (host) => {
    try {
      sessionStorage.setItem('p4inz-left', JSON.stringify([...new Set([...seen(), host])]));
    } catch (e) {
      /* storage blocked: it asks every time */
    }
  };

  let box = null,
    back = null;
  const close = () => {
    if (!box) return;
    box.remove();
    box = null;
    back?.focus?.({ preventScroll: true });
  };
  function open(a) {
    const u = new URL(a.href),
      name = nameOf(u.hostname);
    back = document.activeElement;
    box = document.createElement('div');
    box.className = 'leave';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'leave-h');
    box.innerHTML =
      `<div class="leave-card">` +
      `<p id="leave-h" class="leave-h">You are leaving this site</p>` +
      `<div class="leave-map" aria-hidden="true"><span class="leave-node">P4INZ</span>` +
      `<svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5H100" pathLength="1"/></svg>` +
      `<span class="leave-node to">${name}</span></div>` +
      `<p class="leave-url"></p>` +
      `<div class="leave-go"><a class="act solid" data-go href="${a.href}" target="_blank" rel="noopener noreferrer">Go to ${name}</a>` +
      `<button type="button" class="act" data-stay>Stay here</button></div>` +
      `</div>`;
    box.querySelector('.leave-url').textContent = u.host + (u.pathname.length > 1 ? u.pathname : '');
    document.body.append(box);
    requestAnimationFrame(() => box && box.setAttribute('data-in', ''));
    const go = box.querySelector('[data-go]'),
      stay = box.querySelector('[data-stay]');
    go.addEventListener('click', () => {
      remember(u.hostname);
      setTimeout(close, 60);
    });
    stay.addEventListener('click', close);
    box.addEventListener('pointerdown', (e) => {
      if (e.target === box) close(); // the dimmed ground is a way out too
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      } else if (e.key === 'Tab') {
        // the notice holds the focus until it is answered
        const list = [go, stay],
          i = list.indexOf(document.activeElement);
        e.preventDefault();
        list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus();
      }
    });
    go.focus({ preventScroll: true });
  }
  addEventListener(
    'click',
    (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href]');
      if (!a || box || a.hasAttribute('download') || a.dataset.noleave !== undefined || a.closest('.leave')) return;
      let u;
      try {
        u = new URL(a.href, location.href);
      } catch (err) {
        return;
      }
      if (!/^https?:$/.test(u.protocol) || u.origin === location.origin) return;
      if (seen().includes(u.hostname)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      open(a);
    },
    true,
  );
  root.dataset.leave = 'ready';
})();
