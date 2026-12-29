'use strict';
function updateHud() {
  for (let i = 0; i < nViews; i++) {
    const r = racers[i], h = huds[i];
    const kmh = (r.speed * 3.6) | 0;
    if (kmh !== h.kmh) {
      h.kmh = kmh;
      h.speed.textContent = kmh + ' km/h';
    }
    const pct = clamp(((r.d / L) * 100) | 0, 0, 100);
    if (pct !== h.pct) {
      h.pct = pct;
      h.fill.style.transform = 'scaleX(' + pct / 100 + ')';
    }
    const ck = r.coins * 1000 + r.combo;
    if (ck !== h.cn) {
      h.cn = ck;
      h.coin.innerHTML = (r.coins > 0 ? ic('coin') + r.coins : '') + (r.combo >= 3 ? '<span class="cb">' + ic('flame') + r.combo + '</span>' : '');
    }
    const bk = clamp((r.speed - P.speed * 1.08) / (P.speed * 0.3), 0, 1);
    const slv = Math.round(bk * 10);
    if (slv !== h.slv) {
      h.slv = slv;
      h.sl.style.opacity = slv / 14;
    }
    if (nViews === 2) {
      const rank = racers[1 - i].d > r.d ? 1 : 0;
      if (rank !== h.rank) {
        h.rank = rank;
        h.pos.textContent = T.rank[rank];
      }
    } else if (h.rank !== 2) {
      h.rank = 2;
      h.pos.textContent = '';
    }
  }
}

let fpsAcc = 0, fpsN = 0, perfWarm = RC.warmup, perfCool = 0, highHold = 0, lastUpAt = -999, perfClock = 0;

function perfReset() {
  fpsAcc = 0;
  fpsN = 0;
  perfWarm = RC.warmup;
}

function perfSample(dt) {
  perfClock += dt;
  if (perfWarm > 0) {
    perfWarm -= dt;
    return;
  }
  if (perfCool > 0) perfCool -= dt;
  fpsAcc += dt;
  fpsN++;
  if (fpsN < RC.sampleFrames) return;
  const avg = fpsAcc / fpsN;
  const span = fpsAcc;
  fpsAcc = 0;
  fpsN = 0;
  if (avg > 1 / RC.lowFps && pixelRatio > RC.prMin && perfCool <= 0) {
    if (perfClock - lastUpAt < RC.upFailWindow) prCeil = Math.max(RC.prMin, pixelRatio - RC.prStep);
    pixelRatio = Math.max(RC.prMin, pixelRatio - RC.prStep);
    perfCool = RC.downCooldown;
    highHold = 0;
    applyPixelRatio();
  } else if (avg < 1 / RC.highFps && pixelRatio < prCeil - 0.001) {
    highHold += span;
    if (highHold > RC.upHold) {
      highHold = 0;
      lastUpAt = perfClock;
      pixelRatio = Math.min(prCeil, pixelRatio + RC.prStep);
      applyPixelRatio();
    }
  } else {
    highHold = 0;
  }
}

function render(alpha, dt) {
  animT += dt;
  cine = !!CINE[screen];
  const inRace = !!RACE_SCREEN[screen];
  if (!inRace) menuMotion(dt);
  const fake = inRace ? 0 : 8;
  for (let i = 0; i < nViews; i++) updateRacerView(i, alpha, dt, fake);
  updateGhostView();
  updateParticles(dt);
  if (inRace && ++hudTick >= RC.hudEvery) {
    hudTick = 0;
    updateHud();
  }
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, W, H);
  renderer.clear();
  renderer.setScissorTest(true);
  for (let i = 0; i < nViews; i++) {
    const v = vp[i];
    const y = H - v.y - v.h;
    renderer.setViewport(v.x, y, v.w, v.h);
    renderer.setScissor(v.x, y, v.w, v.h);
    renderer.render(scene, cams[i]);
  }
}

function frame(now) {
  rafId = requestAnimationFrame(frame);
  try {
    if (last < 0) last = now;
    let dt = (now - last) / 1000;
    last = now;
    if (dt > CONFIG.sim.maxFrameDt) dt = CONFIG.sim.maxFrameDt;
    if (needsLayout) {
      needsLayout = false;
      layout();
    }
    if (screen === 'play') {
      updateTimeScale();
      acc += dt * timeScale;
      let steps = 0;
      while (acc >= STEP && steps < CONFIG.sim.maxSteps) {
        simStep(STEP);
        acc -= STEP;
        steps++;
      }
      if (steps === CONFIG.sim.maxSteps) acc = 0;
    }
    render(screen === 'play' ? acc / STEP : 1, dt);
    perfSample(dt);
  } catch (err) {
    showError(err);
  }
}
