/* The Mission OS case study: the installer's seven screens, walked through one at a time. It says only what is known: the
   order of the screens, and that the hardening runs after the visible flow. */
(() => {
  const root = document.getElementById('mo-inst');
  if (!root) return;
  const tabs = [...root.querySelectorAll('button')],
    note = document.getElementById('mo-note'),
    last = tabs.length - 1;
  const select = (i) => {
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.parentElement.classList.toggle('past', k < i);
    });
    const name = tabs[i].textContent.trim();
    note.textContent =
      i === last
        ? `Screen ${i + 1} of ${tabs.length}: ${name}. After the visible flow, a post-install step applies the hardening and enables the Rust system services, so there is no script to run after first boot.`
        : `Screen ${i + 1} of ${tabs.length}: ${name}. Built on Calamares, the installer framework several major Linux distributions use.`;
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => select(i)));
  root.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0 || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const n = (i + (e.key === 'ArrowRight' ? 1 : last)) % tabs.length;
    tabs[n].focus();
    select(n);
  });
  select(0);
})();
