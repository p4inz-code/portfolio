/* Contact: our own drop down lists and field messages, copy buttons, a local clock, and the send to /api/contact
   with the mail app as the way out when the server cannot take it. */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const say = (t) => window.say?.(t);
  const form = $('#form'),
    status = $('#status'),
    send = $('.send');

  /* ------------------------------------------------------------ drop down list: button plus listbox, keyboard as in the ARIA pattern */
  const picks = {};
  document.querySelectorAll('[data-pick]').forEach((box) => {
    const btn = box.querySelector('button'),
      list = box.querySelector('ul'),
      items = [...list.children],
      value = btn.querySelector('span');
    let cur = 0,
      chosen = -1;
    const mark = (i) => {
      cur = (i + items.length) % items.length;
      items.forEach((li, n) => li.classList.toggle('cur', n === cur));
      list.setAttribute('aria-activedescendant', items[cur].id);
      items[cur].scrollIntoView({ block: 'nearest' });
    };
    const open = (on, back = true) => {
      list.hidden = !on;
      btn.setAttribute('aria-expanded', String(on));
      if (on) {
        list.focus();
        mark(chosen < 0 ? 0 : chosen);
      } else if (back) btn.focus();
    };
    const set = (i) => {
      chosen = i;
      items.forEach((li, n) => li.setAttribute('aria-selected', String(n === i)));
      value.textContent = i < 0 ? 'Choose one' : items[i].textContent;
    };
    btn.addEventListener('click', () => open(list.hidden));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        open(true);
      }
    });
    list.addEventListener('keydown', (e) => {
      const moves = { ArrowDown: cur + 1, ArrowUp: cur - 1, Home: 0, End: items.length - 1 };
      if (e.key in moves) {
        e.preventDefault();
        mark(moves[e.key]);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        set(cur);
        open(false);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        open(false);
      } else if (e.key === 'Tab') open(false, false);
    });
    list.addEventListener('pointermove', (e) => {
      const li = e.target.closest('li');
      if (li) mark(items.indexOf(li));
    });
    list.addEventListener('click', (e) => {
      const li = e.target.closest('li');
      if (li) {
        set(items.indexOf(li));
        open(false);
      }
    });
    addEventListener('pointerdown', (e) => {
      if (!list.hidden && !box.contains(e.target)) open(false, false);
    });
    picks[box.dataset.pick] = {
      choose: (v) => set(items.findIndex((li) => li.dataset.value === v)),
      value: () => (chosen < 0 ? '' : items[chosen].dataset.value),
      clear: () => set(-1),
    };
  });

  document.querySelectorAll('[data-s]').forEach((b) =>
    b.addEventListener('click', () => {
      picks.service.choose(b.dataset.s);
      const msg = $('#msg');
      if (!msg.value.trim()) msg.value = b.dataset.line;
      msg.focus();
      msg.setSelectionRange(msg.value.length, msg.value.length);
      say(`Service set to ${b.dataset.s}.`);
    }),
  );

  /* ------------------------------------------------------------ send */
  let token = '',
    busy = false;
  window.onTurnstileToken = (t) => {
    token = t;
  };
  const address = () => document.querySelector('[data-copy]').dataset.copy;

  function byMail(f) {
    const subject = 'Project inquiry, ' + f.name;
    const body = [
      `from:     ${f.name} <${f.email}>`,
      `service:  ${f.service || '(not specified)'}`,
      `budget:   ${f.budget || '(not specified)'}`,
      '',
      '--',
      '',
      f.message,
    ].join('\n');
    location.href = `mailto:${address()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'The server could not take it, so your mail app should open with the message ready.';
    setTimeout(() => {
      // still here and in front: no mail app took the link
      if (document.visibilityState !== 'visible' || !document.hasFocus()) return;
      $('#fallback-body').value = `To: ${address()}\nSubject: ${subject}\n\n${body}`;
      $('#fallback').hidden = false;
    }, 1400);
  }

  /* The ruler: five cells that fill as the message gets ready (name, email, what for, budget, message). The count is also
     written in words, so the state is never only a fill. A sent message is stamped on the plate. */
  const cells = [...document.querySelectorAll('#meter i')],
    meterText = $('#meter-t');
  const progress = () => {
    const done = [
      $('#name').value.trim().length >= 2,
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test($('#email').value.trim()),
      !!picks.service.value(),
      !!picks.budget.value(),
      $('#msg').value.trim().length >= 10,
    ];
    const n = done.filter(Boolean).length;
    cells.forEach((c, i) => c.classList.toggle('on', done[i]));
    meterText.textContent = n === 5 ? 'All filled in. Ready to send.' : `${n} of 5 filled in`;
    form.querySelector('.sent-stamp')?.remove();
  };
  let queued = 0;
  ['input', 'click', 'keyup', 'change'].forEach((t) =>
    form.addEventListener(t, () => (queued ||= requestAnimationFrame(() => ((queued = 0), progress())))),
  );
  const stamp = () => {
    const s = document.createElement('div');
    s.className = 'sent-stamp';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = 'Sent';
    form.append(s);
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const rules = [
      ['name', (v) => v, 'Please write your name.'],
      [
        'email',
        (v) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v),
        'Please write an email address I can reply to.',
      ],
      ['msg', (v) => v, 'Please write a message.'],
    ];
    let first = null;
    for (const [id, ok, text] of rules) {
      const field = $('#' + id),
        good = !!ok(field.value.trim());
      field.setAttribute('aria-invalid', String(!good));
      $(`#${id}-e`).textContent = good ? '' : text;
      if (!good && !first) first = field;
    }
    if (first) {
      first.focus();
      return;
    }
    const f = {
      name: $('#name').value.trim(),
      email: $('#email').value.trim(),
      message: $('#msg').value.trim(),
      service: picks.service.value(),
      budget: picks.budget.value(),
      turnstileToken: token,
      hp: $('#website').value,
    };
    busy = true;
    send.disabled = true;
    send.textContent = 'Sending';
    $('#fallback').hidden = true;
    status.textContent = 'Sending your message.';
    let data = null;
    try {
      data = await (
        await fetch('/api/contact', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(f),
        })
      ).json();
    } catch (err) {
      data = null;
    }
    busy = false;
    send.disabled = false;
    send.textContent = 'Send message';
    window.turnstile?.reset();
    token = '';
    if (data && data.ok) {
      status.textContent = 'Sent. I read every message myself and reply within 1 to 2 days.';
      form.reset();
      picks.service.clear();
      picks.budget.clear();
      progress();
      stamp();
    } else byMail(f);
  });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  /* ------------------------------------------------------------ copy and clock */
  const copy = (text) =>
    navigator.clipboard.writeText(text).then(
      () => say('Copied.'),
      () => say(`Could not copy: ${text}`),
    );
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy)));
  $('#fallback-copy').addEventListener('click', () => copy($('#fallback-body').value));
  const tick = () => {
    $('#clock').textContent = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata',
    }).format(new Date());
  };
  tick();
  setInterval(tick, 20000);
})();
