// 自适应分辨率和主循环
// Scale only the 3D buffer; the HUD and pointer coordinates stay independent.
const widths = [704, 832, 960, 1088, 1280];
let tier = 2,
  ceiling = 4,
  samples = 0,
  span = 0,
  slow = 0,
  settle = 0,
  resizePending = true;
window.addEventListener('resize', () => {
  resizePending = true;
});
function scaleWorld(dt) {
  if (resizePending) {
    resizePending = false;
    const pixels = document.querySelector('main').clientWidth * devicePixelRatio;
    ceiling = pixels <= 980 ? 2 : pixels <= 1120 ? 3 : 4;
    tier = ceiling;
    const w = round(cl(pixels, 1120, 1600) / 16) * 16;
    if (ui.canvas.width !== w) {
      ui.canvas.width = w;
      ui.canvas.height = (w * 9) / 16;
      ui.setTransform(w / 1280, 0, 0, w / 1280, 0, 0);
    }
    stillKey = '';
    samples = span = slow = 0;
    settle = 0.45;
  } else if (!paused && (mode === 'ready' || mode === 'play' || mode === 'bridge')) {
    if (settle > 0) {
      settle -= dt;
      return;
    }
    if (dt > 0 && dt < 0.095) {
      span += dt;
      samples++;
      if (dt > 0.025) slow++;
    }
    if (span < 1.25) return;
    // Hysteresis avoids reallocating on single frames or repeatedly testing
    // a resolution that already exceeded the frame budget this window size.
    if (tier > 0 && (samples / span < 52 || slow > samples * 0.18)) {
      tier -= tier === 4 && samples / span < 46 ? 2 : 1;
      settle = 0.55;
    }
    samples = span = slow = 0;
  }
  const target = widths[tier];
  if (renderer.domElement.width !== target) renderer.setSize(target, (target * 9) / 16, false);
}
let stillKey = '';
function frame(now) {
  requestAnimationFrame(frame);
  let dt = cl((now - last) / 1000, 0, 0.1);
  last = now;
  if (document.hidden) return;
  scaleWorld(dt);
  if (mode === 'draft') {
    age += dt;
    if (cardPick >= 0) {
      cardTime += dt;
      if (cardTime > 0.5) {
        const q = smooth((cardTime - 0.5) / 0.58);
        road += dt * q * 4;
        t += dt * q * 0.5;
        gait += dt * q * 9;
        if (!fromRace) cx = 0.92 * smooth((cardTime - 0.5) / 0.58);
      }
      if (cardTime >= 1.08) applyCard();
    }
  } else if (!paused && mode !== 'collection') step(dt);
  sound();
  const key =
    paused || (mode === 'draft' && age > 0.55 && cardPick < 0) || mode === 'collection'
      ? [paused, mode, focus, book.skin, muted, innerWidth, innerHeight].join('|')
      : '';
  if (key && key === stillKey) return;
  stillKey = key;
  renderWorld();
  hud();
}
requestAnimationFrame(frame);
