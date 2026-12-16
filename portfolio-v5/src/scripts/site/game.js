/* Signal Runner, the page not found game, with the live site's rules and feel: jump the blocks, duck under the
   coins to take them. Redrawn in square cells, with the studio's broken disc as the runner.
   Nothing moves until you start it. */
(() => {
  'use strict';
  const host = document.getElementById('game');
  if (!host) return;
  host.innerHTML = `<p class="g-label">While you're here: keep the connection alive</p>
    <canvas tabindex="0" role="img" aria-label="Signal Runner, a small game. Space or tap to jump. Arrow down to duck."></canvas>
    <div class="g-row"><button type="button" class="opt" data-g="jump">Jump</button><button type="button" class="opt" data-g="duck">Duck</button><p role="status">Space or tap to jump, hold down arrow or swipe down to duck.</p></div>`;
  const cv = host.querySelector('canvas'),
    hint = host.querySelector('[role=status]');
  const g = cv.getContext('2d');
  const W = 640,
    H = 220,
    GROUND = 168,
    GRAV = 0.62,
    JUMP = -11.2,
    STAND = 26,
    DUCK = 15;
  const START = 3.6,
    MAX = 14,
    ACCEL = 0.0034;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * dpr;
  cv.height = H * dpr;
  g.scale(dpr, dpr);
  const disc = new Image();
  disc.src = '/assets/home/disc-cut.webp';
  let col = {};
  const colours = () => {
    const cs = getComputedStyle(document.documentElement);
    for (const k of ['text', 'muted', 'accent', 'accent2', 'bg']) col[k] = cs.getPropertyValue('--' + k).trim();
    draw();
  };
  const read = () => {
    try {
      return +localStorage.getItem('nb-404-best') || 0;
    } catch (e) {
      return 0;
    }
  };
  let best = read(),
    speed,
    t,
    dist,
    coins,
    obstacles,
    bits,
    next,
    running = false,
    over = false,
    duckHeld = false,
    raf = 0,
    last = 0;
  const p = { x: 50, y: GROUND, vy: 0, air: false, h: STAND };
  const stars = Array.from({ length: 46 }, () => ({
    x: Math.random() * W,
    y: Math.random() * (GROUND - 20),
    v: 0.1 + Math.random() * 0.35,
    s: Math.random() < 0.7 ? 2 : 3,
  }));

  function reset() {
    speed = START;
    t = 0;
    dist = 0;
    coins = 0;
    obstacles = [];
    bits = [];
    next = 60;
    p.y = GROUND;
    p.vy = 0;
    p.air = false;
    p.h = STAND;
    over = false;
    running = true;
    hint.textContent = 'Running.';
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(loop);
  }
  const burst = (x, y, c, n) => {
    for (let i = 0; i < n; i++)
      bits.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 3.4,
        vy: -Math.random() * 3 - 0.5,
        life: 18 + Math.random() * 10,
        c,
      });
  };
  function jump() {
    if (!running) {
      reset();
      return;
    }
    if (!p.air && !duckHeld) {
      p.vy = JUMP;
      p.air = true;
      burst(p.x + 8, p.y, col.accent2, 5);
    }
  }
  function step() {
    t++;
    dist += speed;
    if (speed < MAX) speed += ACCEL;
    p.vy += GRAV;
    p.y += p.vy;
    if (p.y >= GROUND) {
      p.y = GROUND;
      p.vy = 0;
      p.air = false;
    }
    p.h = duckHeld && !p.air ? DUCK : STAND;
    if (t >= next) {
      if (Math.random() < 0.62)
        obstacles.push({
          coin: false,
          x: W + 10,
          w: 6 * (2 + Math.floor(Math.random() * 2)),
          h: 6 * (2 + Math.floor(Math.random() * 3)),
        });
      else obstacles.push({ coin: true, x: W + 10, w: 18, h: 18, y: GROUND - STAND - 17 + Math.random() * 5 });
      next = t + 46 - Math.min(speed * 2.6, 30) + (2 + Math.random() * 4) * 6.5;
    }
    for (const o of obstacles) o.x -= speed;
    for (const s of stars) {
      s.x -= s.v * speed * 0.5;
      if (s.x < 0) s.x += W;
    }
    for (const b of bits) {
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.15;
      b.life--;
    }
    bits = bits.filter((b) => b.life > 0);
    for (const o of obstacles) {
      const oy = o.coin ? o.y : GROUND - o.h;
      if (!(p.x + 4 < o.x + o.w - 2 && p.x + STAND - 6 > o.x && p.y - p.h + 2 < oy + o.h - 2 && p.y - 2 > oy)) continue;
      if (o.coin) {
        o.gone = true;
        coins++;
        burst(o.x + 9, oy + 9, col.accent, 8);
        continue;
      }
      running = false;
      over = true;
      burst(p.x + 13, p.y - 12, col.accent, 16);
      const m = Math.floor(dist / 10);
      if (m > best) {
        best = m;
        try {
          localStorage.setItem('nb-404-best', String(best));
        } catch (e) {
          /* private window */
        }
      }
      hint.textContent = `Connection lost at ${m} m. Space or tap to retry.`;
    }
    obstacles = obstacles.filter((o) => o.x > -30 && !o.gone);
  }
  function draw() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = col.accent2;
    g.globalAlpha = 0.45;
    for (const s of stars) g.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
    g.globalAlpha = 1;
    g.fillStyle = col.muted;
    for (let x = -((dist || 0) % 12); x < W; x += 12) g.fillRect(x, GROUND + 2, 8, 2);
    if (disc.complete && disc.naturalWidth) {
      g.save();
      g.translate(p.x + STAND / 2, p.y - p.h / 2);
      g.scale(1, p.h / STAND);
      g.rotate((dist || 0) / 22);
      g.drawImage(disc, -STAND / 2, -STAND / 2, STAND, STAND);
      g.restore();
    }
    for (const o of obstacles || []) {
      if (o.coin) {
        g.fillStyle = col.accent;
        const bob = Math.round(Math.sin((t + o.x) * 0.1) * 2);
        for (const [cx, cy] of [
          [1, 0],
          [0, 1],
          [1, 1],
          [2, 1],
          [1, 2],
        ])
          g.fillRect(o.x + cx * 6, o.y + cy * 6 + bob, 5, 5);
      } else {
        g.fillStyle = col.text;
        for (let x = 0; x < o.w; x += 6) for (let y = 6; y <= o.h; y += 6) g.fillRect(o.x + x, GROUND - y, 5, 5);
      }
    }
    for (const b of bits || []) {
      g.fillStyle = b.c;
      g.globalAlpha = Math.max(0, b.life / 24);
      g.fillRect(b.x, b.y, 4, 4);
    }
    g.globalAlpha = 1;
    g.font = "13px 'Fliege Mono', monospace";
    g.textAlign = 'right';
    g.fillStyle = col.muted;
    g.fillText(`${Math.floor((dist || 0) / 10)} m   coins ${coins || 0}   best ${best} m`, W - 6, 20);
    if (over) {
      g.textAlign = 'center';
      g.fillStyle = col.text;
      g.font = "34px 'Commune', Impact, sans-serif";
      g.fillText('Connection lost', W / 2, 92);
    }
  }
  function loop(now) {
    raf = 0;
    let n = Math.min(3, Math.round((now - last) / 16.67));
    last = n ? now : last; // same speed on any screen
    while (n-- > 0 && running) step();
    draw();
    if (running || bits.length) {
      if (!running)
        for (const b of bits) {
          b.x += b.vx;
          b.y += b.vy;
          b.life--;
        }
      bits = bits.filter((b) => b.life > 0);
      raf = requestAnimationFrame(loop);
    }
  }

  const setDuck = (on) => {
    duckHeld = on;
  };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    cv.focus();
    jump();
  });
  let y0 = 0;
  cv.addEventListener(
    'touchstart',
    (e) => {
      y0 = e.touches[0].clientY;
    },
    { passive: true },
  );
  cv.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches[0].clientY - y0 > 24) setDuck(true);
    },
    { passive: true },
  );
  cv.addEventListener('touchend', () => setDuck(false));
  host.querySelector('[data-g=jump]').addEventListener('click', jump);
  const d = host.querySelector('[data-g=duck]');
  for (const [ev, on] of [
    ['pointerdown', true],
    ['pointerup', false],
    ['pointerleave', false],
  ])
    d.addEventListener(ev, () => setDuck(on));
  d.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') setDuck(true);
  });
  d.addEventListener('keyup', () => setDuck(false));
  addEventListener('keydown', (e) => {
    // only when nothing else wants the key
    if (document.activeElement !== cv && document.activeElement !== document.body) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      jump();
    }
    if (e.code === 'ArrowDown' && running) {
      e.preventDefault();
      setDuck(true);
    }
  });
  addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown') setDuck(false);
  });
  new MutationObserver(colours).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['style', 'data-theme'],
  });
  disc.onload = () => draw();
  colours();
})();
