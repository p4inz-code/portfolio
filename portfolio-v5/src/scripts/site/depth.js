/* The big 3D on the 3D page is made solid: fifteen copies of the glyph stacked in depth, darker toward the back, turning
   to face the pointer. With no pointer (a touch screen) it sways slowly by itself. With motion off it stands still. */
import { skipper } from './calm.js';

(() => {
  const num = document.querySelector('.d-num');
  if (!num) return;
  const text = num.textContent.trim();
  const still = () => document.documentElement.dataset.motion === 'off';
  const stage = document.createElement('span');
  stage.className = 'd-stage';
  const DEPTH = 15;
  for (let i = 0; i < DEPTH; i++) {
    const layer = document.createElement('span');
    layer.className = 'd-layer';
    layer.textContent = text;
    layer.style.setProperty('--k', String(i));
    stage.append(layer);
  }
  num.textContent = '';
  num.append(stage);
  num.classList.add('solid');
  const area = document.querySelector('.d-head') || num;
  let aimX = 0.5,
    aimY = 0.5,
    softX = 0.5, // the aim, eased first, so a quick pointer jump does not start the turn at full speed
    softY = 0.5,
    near = 0,
    rx = -8,
    ry = 18,
    last = 0,
    raf = 0;
  area.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      const r = num.getBoundingClientRect();
      aimX = Math.min(1.4, Math.max(-0.4, (e.clientX - r.left) / r.width));
      aimY = Math.min(1.4, Math.max(-0.4, (e.clientY - r.top) / r.height));
      near = 1;
      wake();
    },
    { passive: true },
  );
  area.addEventListener('pointerleave', () => ((near = 0), wake()));
  const calm = skipper();
  const frame = (now) => {
    raf = 0;
    if (!still() && !document.hidden && calm(now)) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const sway = still() ? 0 : Math.sin(now / 2600) * 9;
    softX += (aimX - softX) * (1 - Math.exp(-dt * 7));
    softY += (aimY - softY) * (1 - Math.exp(-dt * 7));
    const wantY = near ? (softX - 0.5) * 70 : 18 + sway,
      wantX = near ? (0.5 - softY) * 36 - 6 : -8 + (still() ? 0 : Math.cos(now / 3100) * 3);
    const ease = 1 - Math.exp(-dt * 5);
    ry += (wantY - ry) * ease;
    rx += (wantX - rx) * ease;
    stage.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    if (!still() && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const wake = () => (raf ||= requestAnimationFrame(frame));
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(wake).observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  wake();
})();
