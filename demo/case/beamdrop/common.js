/* The prototype bar: switch between the three directions, and light or dark. Light first. */
(() => {
  'use strict';
  const here = document.body.dataset.proto;
  const pages = [['a', 'tube.html', 'tube'], ['b', 'flags.html', 'flags'], ['c', 'tag.html', 'bag tag']];
  document.body.insertAdjacentHTML('afterbegin', `
    <a class="skip" href="#content">Skip to the written content</a>
    <header class="pbar">
      <a class="home" href="../../pages/work.html">P4INZ</a>
      <nav aria-label="Prototype">${pages.map(([id, file, name]) => `<a href="${file}"${id === here ? ' aria-current="page"' : ''}>${id.toUpperCase()}<span class="long">&nbsp;${name}</span></a>`).join('')}</nav>
      <button type="button" id="theme" role="switch" aria-checked="false"><span>Dark</span><i aria-hidden="true"></i><b>Off</b></button>
    </header>`);
  const sw = document.getElementById('theme');
  const read = () => { try { return sessionStorage.getItem('p4inz-theme'); } catch (e) { return null; } };
  const apply = (dark) => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    sw.setAttribute('aria-checked', String(dark)); sw.querySelector('b').textContent = dark ? 'On' : 'Off';
  };
  apply(read() === 'dark');
  sw.addEventListener('click', () => {
    const dark = sw.getAttribute('aria-checked') !== 'true';
    try { sessionStorage.setItem('p4inz-theme', dark ? 'dark' : 'light'); } catch (e) { /* private window */ }
    apply(dark);
  });
})();
