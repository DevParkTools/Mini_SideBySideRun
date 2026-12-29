'use strict';
function aiThink(r, dt) {
  const ai = r.ai;
  if (r.aiBlindT > 0) {
    r.aiBlindT -= dt;
    return;
  }
  r.aiT -= dt;
  if (r.aiT <= 0) {
    r.aiT = ai.decision;
    if (ai.mistake > 0 && Math.random() < ai.mistake) {
      r.aiBlindT = ai.blind;
      return;
    }
    aiDecide(r);
  }
  aiJump(r);
}

function bumpCombo(r) {
  r.combo++;
  if (r.combo > r.maxCombo) r.maxCombo = r.combo;
  if (!r.isAI && r.combo % 5 === 0) {
    callout(r.idx, 'COMBO x' + r.combo);
    emit(r.trackX + r.x, 1.6, -r.d, 12, 1, 0.9, 0.3, 5);
    Snd.star();
    buzz(25);
  }
}

function hitItems(r) {
  const d = r.d;
  let i = r.ptr;
  while (i < itemCount && itemD[i] < d - P.ptrMargin) i++;
  r.ptr = i;
  const wx = r.trackX + r.x, wz = -d;
  for (let j = i; j < itemCount && itemD[j] <= d + P.ptrMargin; j++) {
    const t = itemType[j];
    const dz = itemD[j] - d, zn = IT.zone[t];
    if (dz > zn || dz < -zn) continue;
    if (r.used[j]) continue;
    const ix = (itemLane[j] - 1) * G.laneWidth;
    if (Math.abs(ix - r.x) > P.hitX) continue;
    if (t === BOOST) {
      r.used[j] = 1;
      hideItem(r.idx, j);
      r.boostT = P.boostSec * r.stat.boost;
      r.boosts++;
      bumpCombo(r);
      emit(wx, 1, wz, 14, 0.5, 0.95, 1, 5);
      callout(r.idx, pick(T.boost));
      if (!r.isAI) Snd.boost();
    } else if (t === COIN) {
      r.used[j] = 1;
      hideItem(r.idx, j);
      r.coins++;
      bumpCombo(r);
      emit(wx, 1, wz, 5, 1, 0.82, 0.25, 3);
      if (!r.isAI) Snd.coin();
    } else if (t === PAD) {
      if (r.y < 0.4) {
        r.used[j] = 1;
        r.vy = P.padVel;
        r.speed += P.padBoost;
        emit(wx, 0.2, wz, 10, 0.4, 1, 0.5, 4);
        callout(r.idx, pick(T.pad));
        if (!r.isAI) Snd.pad();
      }
    } else if (t === MUD) {
      if (r.y < 0.3) r.mudT = IT.mudHold;
    } else if (r.graceT <= 0) {
      const limit = t === BARRIER ? IT.barrierH : IT.wallH;
      if (r.y < limit - 0.05) {
        r.used[j] = 1;
        r.stunT = P.stunSec;
        r.graceT = P.graceSec;
        r.speed *= P.hitSpeedKeep;
        r.hits++;
        r.combo = 0;
        r.shake = 1;
        if (!r.isAI) buzz(60);
        emit(wx, 0.8, wz, 12, 0.9, 0.9, 0.95, 5);
        callout(r.idx, pick(T.hit));
        if (!r.isAI) {
          Snd.hit();
          if (r.idx === 0 && sel.mode !== MODE_2P && !Versus.on && rwUsed < AD.maxPerRace && !r.done) {
            rwOfferT = AD.offerSec;
            huds[0].rw.classList.add('on');
          }
        }
      }
    }
  }
}

function stepRacer(r, dt) {
  r.pd = r.d;
  r.px = r.x;
  r.py = r.y;
  if (Versus.on && netFoe.on && r.idx === 1) {
    netStep(r, dt);
    return;
  }
  if (r.isAI && !r.done) aiThink(r, dt);

  let target;
  if (r.done) {
    target = r.d < L + G.runout ? P.speed * P.runoutMul : 0;
  } else {
    target = P.speed * r.speedMul * r.stat.speed;
    if (r.isAI && r.ai.rubber) {
      const gap = racers[0].d - r.d;
      target *= 1 + clamp(gap / AIC.rubberRange, -1, 1) * AIC.rubberMax;
    }
    if (r.boostT > 0) target *= P.boostMul;
    if (r.stunT > 0) target *= P.stunMul;
    if (r.mudT > 0) target *= IT.mudMul;
  }
  if (r.speed < target) r.speed = Math.min(target, r.speed + P.accel * r.stat.accel * dt);
  else r.speed = Math.max(target, r.speed - P.brake * dt);

  r.d += r.speed * dt;
  r.x += ((r.targetLane - 1) * G.laneWidth - r.x) * LANE_K;

  if (r.jumpBuf > 0) {
    r.jumpBuf -= dt;
    if (r.y <= 0 && r.stunT <= 0 && !r.done) {
      r.vy = P.jumpVel * r.stat.jump;
      r.jumpBuf = 0;
      if (!r.isAI) {
        callout(r.idx, pick(T.jump));
        Snd.jump();
      }
    }
  }
  if (r.y > 0 || r.vy > 0) {
    r.vy -= P.gravity * dt;
    r.y += r.vy * dt;
    if (r.y <= 0) {
      r.y = 0;
      r.vy = 0;
    }
  }
  if (r.stunT > 0) r.stunT -= dt;
  if (r.graceT > 0) r.graceT -= dt;
  if (r.boostT > 0) r.boostT -= dt;
  if (r.mudT > 0) r.mudT -= dt;

  if (!r.done) {
    hitItems(r);
    while (r.splitIdx < G.splits && r.d >= (L * (r.splitIdx + 1)) / G.splits) {
      r.splits[r.splitIdx++] = raceT;
    }
    if (r.d >= L) {
      r.done = true;
      r.finishT = raceT - (r.d - L) / Math.max(r.speed, 1);
      emit(r.trackX + r.x, 1.5, -L, 28, Math.random(), Math.random(), 1, 9);
    }
  }
}

function updateCountdown() {
  const n = Math.ceil(phaseT);
  if (n !== cdLast && phaseT > 0) {
    cdLast = n;
    cdEl.textContent = String(n);
    cdEl.classList.add('on');
    Snd.count(n);
  }
}

function updateTimeScale() {
  let target = 1;
  if (phase === 1 && nViews === 2 && !Versus.on) {
    const a = racers[0], b = racers[1];
    const front = Math.max(a.d, b.d);
    if (!(a.done && b.done) && front > L - FX.slowDist) {
      const gap = Math.abs(Math.min(a.d, L + 3) - Math.min(b.d, L + 3));
      if (gap < FX.slowGap) target = FX.slowScale;
    }
  }
  timeScale += (target - timeScale) * FX.slowRate;
}

function simStep(dt) {
  if (phase === 0) {
    if (Versus.held) return;
    phaseT -= dt;
    for (let i = 0; i < nViews; i++) {
      racers[i].pd = racers[i].d;
      racers[i].px = racers[i].x;
      racers[i].py = racers[i].y;
    }
    if (phaseT <= 0) {
      phase = 1;
      raceT = 0;
      goT = G.goShow;
      cdEl.textContent = T.go;
      cdEl.classList.add('on');
      Snd.go();
    } else {
      updateCountdown();
    }
    return;
  }
  if (goT > 0) {
    goT -= dt;
    if (goT <= 0) {
      cdEl.classList.remove('on');
      $('cdLine').classList.remove('on');
      setZones(false);
    }
  }
  raceT += dt;
  let allDone = true, anyDone = false;
  const r0 = racers[0];
  const wasDone = r0.done;
  for (let i = 0; i < nViews; i++) {
    stepRacer(racers[i], dt);
    if (racers[i].done) anyDone = true;
    else allDone = false;
  }
  if (!wasDone) {
    recordHistory(r0, dt);
    recAcc += dt;
    const iv = 1 / GH.rate;
    while (recAcc >= iv) {
      recAcc -= iv;
      writeRec(r0.d, r0.x, r0.y);
    }
    if (r0.done) writeRec(L, r0.x, 0);
  }
  if (phase === 1 && nViews === 2 && sel.mode === MODE_AI && sel.course === QUICK_INDEX && !r0.done && !racers[1].done && raceT > 2) {
    const ah = r0.d > racers[1].d ? 1 : 0;
    if (lastAhead >= 0 && ah !== lastAhead) callout(0, ah ? '추월 성공' : '추월당했다');
    lastAhead = ah;
  }
  if (rwOfferT > 0) {
    rwOfferT -= dt;
    if (rwOfferT <= 0) huds[0].rw.classList.remove('on');
  }
  if (phase === 1) {
    if (anyDone) endT += dt;
    if (allDone || endT > G.finishWait) {
      for (let i = 0; i < nViews; i++) {
        const r = racers[i];
        if (!r.done) {
          r.est = true;
          r.finishT = raceT + (L - r.d) / Math.max(r.speed, P.speed * 0.5);
        }
      }
      phase = 2;
      resultT = G.resultDelay;
      huds[0].rw.classList.remove('on');
    }
  } else if (phase === 2) {
    resultT -= dt;
    if (resultT <= 0 && !resultShown) {
      resultShown = true;
      if (Versus.on) versusResult();
      else showResult();
    }
  }
}
