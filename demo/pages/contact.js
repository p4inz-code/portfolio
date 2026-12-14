/* Contact preview: our own drop down lists (rule 1), our own field messages, copy buttons and a local clock. */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);

  /* ------------------------------------------------------------ drop down list: button plus listbox, keyboard as in the ARIA pattern */
  const picks = {};
  document.querySelectorAll('[data-pick]').forEach((box) => {
    const id = box.dataset.pick, options = box.dataset.options.split('|');
    box.innerHTML = `<span class="lab" id="${id}-l">${box.dataset.label}</span><div class="pick">
      <button type="button" id="${id}-b" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${id}-l ${id}-v"><span id="${id}-v">Choose one</span><i aria-hidden="true"></i></button>
      <ul id="${id}-list" role="listbox" tabindex="-1" aria-labelledby="${id}-l" hidden>${options.map((o, i) => `<li role="option" id="${id}-${i}" aria-selected="false">${o}</li>`).join('')}</ul></div>`;
    const btn = box.querySelector('button'), list = box.querySelector('ul'), items = [...list.children], value = box.querySelector(`#${id}-v`);
    let cur = 0, chosen = -1;
    const mark = (i) => { cur = (i + items.length) % items.length; items.forEach((li, n) => li.classList.toggle('cur', n === cur)); list.setAttribute('aria-activedescendant', items[cur].id); items[cur].scrollIntoView({ block: 'nearest' }); };
    const open = (on, back = true) => { list.hidden = !on; btn.setAttribute('aria-expanded', String(on)); if (on) { list.focus(); mark(chosen < 0 ? 0 : chosen); } else if (back) btn.focus(); };
    const set = (i) => { chosen = i; items.forEach((li, n) => li.setAttribute('aria-selected', String(n === i))); value.textContent = options[i]; };
    btn.addEventListener('click', () => open(list.hidden));
    btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); } });
    list.addEventListener('keydown', (e) => {
      const moves = { ArrowDown: cur + 1, ArrowUp: cur - 1, Home: 0, End: items.length - 1 };
      if (e.key in moves) { e.preventDefault(); mark(moves[e.key]); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(cur); open(false); }
      else if (e.key === 'Escape') { e.preventDefault(); open(false); }
      else if (e.key === 'Tab') open(false, false);
    });
    list.addEventListener('pointermove', (e) => { const li = e.target.closest('li'); if (li) mark(items.indexOf(li)); });
    list.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) { set(items.indexOf(li)); open(false); } });
    addEventListener('pointerdown', (e) => { if (!list.hidden && !box.contains(e.target)) open(false, false); });
    picks[id] = { choose: (text) => set(options.indexOf(text)) };
  });

  document.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { picks.service.choose(b.dataset.s); window.say(`Service set to ${b.dataset.s}.`); }));

  /* ------------------------------------------------------------ checks on send, in our own words */
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const rules = [
      ['name', (v) => v, 'Please write your name.'],
      ['email', (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please write an email address I can reply to.'],
      ['msg', (v) => v, 'Please write a message.'],
    ];
    let first = null;
    for (const [id, ok, text] of rules) {
      const field = $('#' + id), good = !!ok(field.value.trim());
      field.setAttribute('aria-invalid', String(!good));
      $(`#${id}-e`).textContent = good ? '' : text;
      if (!good && !first) first = field;
    }
    if (first) first.focus(); else window.say('All filled in. This preview does not send anything.');
  });

  /* ------------------------------------------------------------ copy and clock */
  const copy = (button, text) => $(button).addEventListener('click', () => {
    navigator.clipboard.writeText(text).then(() => window.say(`Copied ${text}.`), () => window.say(`Could not copy. The address is ${text}.`));
  });
  copy('#copy', $('#mail').textContent);
  copy('#copyd', 'p4inz');
  const tick = () => { $('#clock').textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()); };
  tick(); setInterval(tick, 20000);
})();
