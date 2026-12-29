'use strict';
function pauseGame() {
  if (screen === 'play') setScreen('pause');
}

function resumeGame() {
  if (screen !== 'pause') return;
  last = -1;
  acc = 0;
  setScreen('play');
  lockScreen();
}

function act(p, a) {
  if (screen !== 'play' || phase !== 1) return;
  const r = racers[p];
  if (!r || r.isAI || r.done || p >= nViews) return;
  if (!firstInputDone && slot && p === 0) {
    firstInputDone = true;
    slot.bonus = 1;
    slot.gold += R.firstInput;
    SaveSys.commit();
    callout(0, T.firstBonus);
    Snd.star();
  }
  if (a === 0) {
    if (r.targetLane > 0) r.targetLane--;
  } else if (a === 1) {
    if (r.targetLane < 2) r.targetLane++;
  } else {
    r.jumpBuf = P.jumpBuffer;
  }
}

const KEYS = {
  KeyA: { p: 0, a: 0 }, KeyD: { p: 0, a: 1 }, KeyW: { p: 0, a: 2 }, Space: { p: 0, a: 2 },
  ArrowLeft: { p: 1, a: 0 }, ArrowRight: { p: 1, a: 1 }, ArrowUp: { p: 1, a: 2 }, Enter: { p: 1, a: 2 }, NumpadEnter: { p: 1, a: 2 }
};
const fsEl = document.documentElement;
const fsSupported = !!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen);

function toggleFullscreen() {
  if (!fsSupported) return;
  const p = document.fullscreenElement || document.webkitFullscreenElement
    ? (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen())
    : (fsEl.requestFullscreen ? fsEl.requestFullscreen() : fsEl.webkitRequestFullscreen());
  if (p && p.catch) p.catch(noop);
}

function goBack() {
  if (screen === 'play') pauseGame();
  else if (screen === 'pause') resumeGame();
  else if (screen === 'menu') enterSlots();
  else if (screen === 'char' || screen === 'ach') { setScreen('menu'); refreshMenu(); }
  else if (screen === 'slots' || screen === 'rival') setScreen('title');
}

window.addEventListener('keydown', (e) => {
  Snd.unlock();
  if (e.target && e.target.tagName === 'INPUT') {
    if (e.code === 'Enter') {
      if (e.target.id === 'rivalName') $('rivalGo').click();
      e.target.blur();
    }
    return;
  }
  if (e.code === 'Escape') { goBack(); return; }
  if (e.code === 'KeyF') {
    if (!e.repeat) toggleFullscreen();
    return;
  }
  if (e.code === 'KeyP' && !e.repeat) {
    if (screen === 'play') pauseGame();
    else if (screen === 'pause') resumeGame();
    return;
  }
  if (e.code === 'KeyR' && !e.repeat) {
    requestRewind();
    return;
  }
  if (screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
    startQuick();
    return;
  }
  const k = KEYS[e.code];
  if (!k || screen !== 'play') return;
  e.preventDefault();
  if (e.repeat) return;
  act(sel.mode === MODE_2P ? k.p : 0, k.a);
}, { passive: false });

window.addEventListener('keyup', (e) => {
  if (KEYS[e.code] && screen === 'play') e.preventDefault();
}, { passive: false });

window.addEventListener('pointerdown', () => Snd.unlock(), { capture: true });

const drags = new Map();
function viewAt(x, y) {
  for (let i = 0; i < nViews; i++) {
    const v = vp[i];
    if (x >= v.x && x < v.x + v.w && y >= v.y && y < v.y + v.h) return i;
  }
  return -1;
}
function tapAct(i, x) {
  const f = (x - vp[i].x) / vp[i].w;
  act(sel.mode === MODE_2P ? i : 0, f < CONFIG.touch.left ? 0 : f > CONFIG.touch.right ? 1 : 2);
}
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (screen !== 'play') return;
  const i = viewAt(e.offsetX, e.offsetY);
  if (i < 0) return;
  if (root.move === 1 || e.pointerType === 'mouse') {
    tapAct(i, e.offsetX);
    return;
  }
  drags.set(e.pointerId, { i, x: e.clientX, y: e.clientY, tap: e.offsetX, used: false });
}, { passive: false });
canvas.addEventListener('pointermove', (e) => {
  const d = drags.get(e.pointerId);
  if (!d) return;
  const dx = e.clientX - d.x, dy = e.clientY - d.y, ax = Math.abs(dx), ay = Math.abs(dy);
  if (Math.max(ax, ay) < (d.used ? 46 : 22) / root.swipe) return;
  d.x = e.clientX;
  d.y = e.clientY;
  d.used = true;
  const p = sel.mode === MODE_2P ? d.i : 0;
  if (ax > ay) act(p, dx < 0 ? 0 : 1);
  else if (dy < 0) act(p, 2);
});
canvas.addEventListener('pointerup', (e) => {
  const d = drags.get(e.pointerId);
  if (!d) return;
  drags.delete(e.pointerId);
  if (!d.used) tapAct(d.i, d.tap);
});
canvas.addEventListener('pointercancel', (e) => drags.delete(e.pointerId));

canvas.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('gesturechange', (e) => e.preventDefault());
document.addEventListener('selectstart', (e) => { if (!(e.target && e.target.tagName === 'INPUT')) e.preventDefault(); });
document.addEventListener('dblclick', (e) => e.preventDefault());
stage.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
stage.addEventListener('touchstart', (e) => { if (e.cancelable && !(e.target.closest && e.target.closest('button'))) e.preventDefault(); }, { passive: false });

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseGame();
    if (Snd.ctx) Snd.ctx.suspend().catch(noop);
  } else {
    last = -1;
    if (Snd.ctx && !Snd.muted) Snd.ctx.resume().catch(noop);
    if (screen === 'play') lockScreen();
  }
});
window.addEventListener('blur', pauseGame);
window.addEventListener('pagehide', pauseGame);

function aiDecide(r) {
  const d = r.d, look = r.ai.look;
  wallD.fill(1e9);
  barD.fill(1e9);
  bonus.fill(0);
  for (let j = r.ptr; j < itemCount && itemD[j] < d + look; j++) {
    if (r.used[j]) continue;
    const l = itemLane[j], dist = itemD[j] - d;
    if (dist < 0) continue;
    const t = itemType[j];
    if (t === WALL) { if (dist < wallD[l]) wallD[l] = dist; }
    else if (t === BARRIER) { if (dist < barD[l]) barD[l] = dist; }
    else if (t === MUD) { if (dist < barD[l]) barD[l] = dist; }
    else if (dist > 3) bonus[l] += t === BOOST ? 4 : t === COIN ? 0.6 : 1;
  }
  let best = r.targetLane, bs = -1e9;
  for (let l = 0; l < 3; l++) {
    let s = -Math.abs(l - r.targetLane) * 1.2 + bonus[l];
    if (wallD[l] < look) s -= 60;
    if (barD[l] < look) s -= 2.5;
    if (s > bs) { bs = s; best = l; }
  }
  r.targetLane = best;
}
