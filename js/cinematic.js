'use strict';
let cine = false;

function menuMotion(dt) {
  for (let i = 0; i < nViews; i++) {
    const r = racers[i];
    r.d += FX.menuSpeed * dt * (i === 0 ? 1 : 1.05);
    if (r.d > L - FX.menuWrap) r.d = 0;
    r.pd = r.d;
    r.x = Math.sin(animT * 0.9 + i * 2) * 0.9;
    r.px = r.x;
    r.y = 0;
    r.py = 0;
  }
}

function updateRacerView(i, a, dt, fakeSpeed) {
  const r = racers[i];
  const m = r.model;
  const d = r.pd + (r.d - r.pd) * a;
  const x = r.px + (r.x - r.px) * a;
  const y = r.py + (r.y - r.py) * a;
  const spd = fakeSpeed > 0 ? fakeSpeed : r.speed;
  m.group.position.set(r.trackX + x, y, -d);
  m.shadow.position.set(r.trackX + x, 0.03, -d);
  const ss = Math.max(0.35, 1 - y * 0.2) * m.group.scale.x;
  m.shadow.scale.set(ss, 1, ss);

  r.phase += spd * dt * P.cadence;
  const grounded = y <= 0.001;
  const ratio = Math.min(spd / P.speed, 1.6);
  const s = grounded && r.stunT <= 0 ? Math.sin(r.phase) * P.swing * ratio : 0.6;
  m.legL.rotation.x = s;
  m.legR.rotation.x = -s;
  m.armL.rotation.x = -s * 0.9;
  m.armR.rotation.x = s * 0.9;
  r.fall += ((r.stunT > 0 ? 1 : 0) - r.fall) * Math.min(1, P.fallRate * dt);
  m.rig.rotation.x = -r.fall * 1.3 - ratio * 0.1;

  const cam = cams[i];
  if (cine) {
    const ang = animT * 0.4 + i * 1.7;
    cam.position.set(r.trackX + x + Math.sin(ang) * 3.2, 1.2 + Math.sin(animT * 0.6) * 0.35, -d + 4.2 + Math.cos(ang) * 0.6);
    cam.lookAt(r.trackX + x, 1.3, -d - 2);
  } else {
    const tx = r.trackX + x * CAM.lateral;
    let sx = 0, sy = 0;
    if (r.shake > 0) {
      r.shake = Math.max(0, r.shake - dt * FX.shakeDecay);
      const amp = FX.shake * r.shake;
      sx = Math.sin(animT * 83 + i) * amp;
      sy = Math.cos(animT * 71 + i) * amp;
    }
    cam.position.set(tx + sx, CAM.height + y * 0.4 + sy, -d + CAM.back);
    cam.lookAt(tx, 1.2 + y * 0.3, -d - CAM.look);
  }

  const boostK = clamp((spd - P.speed) / (P.speed * (P.boostMul - 1)), 0, 1);
  r.fov += (CAM.fovBase + CAM.fovBoost * boostK - r.fov) * Math.min(1, CAM.fovRate * dt);
  const f = r.fov * camFovScale[i];
  if (Math.abs(f - camApplied[i]) > 0.02) {
    camApplied[i] = f;
    cam.fov = f;
    cam.updateProjectionMatrix();
  }
}

function updateGhostView() {
  let show = false;
  if (ghostData && RACE_SCREEN[screen] && sel.mode !== MODE_2P) {
    const t = phase >= 1 ? raceT : 0;
    if (ghostAt(t)) {
      show = true;
      const gm = ghostModel;
      const tx = racers[0].trackX;
      gm.group.position.set(tx + gD * 0 + gX, gY, -gD);
      const sp = 14;
      ghostModel.legL.rotation.x = Math.sin(animT * 9) * 0.8;
      ghostModel.legR.rotation.x = -Math.sin(animT * 9) * 0.8;
      ghostModel.armL.rotation.x = -Math.sin(animT * 9) * 0.7;
      ghostModel.armR.rotation.x = Math.sin(animT * 9) * 0.7;
      if (sp < 0) show = false;
    }
  }
  ghostModel.group.visible = show;
}
