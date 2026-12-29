'use strict';
const cams = [];
const camFovScale = [1, 1];
const camApplied = [0, 0];
for (let i = 0; i < 2; i++) cams.push(new THREE.PerspectiveCamera(CAM.fovBase, 1, RC.near, RC.far));

const itemD = new Float32Array(G.maxItems);
const itemLane = new Uint8Array(G.maxItems);
const itemType = new Uint8Array(G.maxItems);
const itemSlot = new Uint16Array(G.maxItems);
const typeCount = new Uint16Array(NT);
let itemCount = 0;
let L = 0;
let nViews = 2;

const wallD = new Float32Array(3);
const barD = new Float32Array(3);
const bonus = new Float32Array(3);

function makeRacer(idx) {
  return {
    idx, model: createRunner(false), trackX: 0, stat: { speed: 1, accel: 1, jump: 1, boost: 1 },
    d: 0, pd: 0, x: 0, px: 0, y: 0, py: 0, vy: 0, speed: 0,
    targetLane: 1, stunT: 0, graceT: 0, boostT: 0, mudT: 0, jumpBuf: 0,
    done: false, finishT: 0, est: false, ptr: 0, used: new Uint8Array(G.maxItems),
    isAI: false, ai: null, speedMul: 1, aiT: 0, aiBlindT: 0,
    phase: 0, fall: 0, fov: CAM.fovBase, hits: 0, boosts: 0, coins: 0, shake: 0,
    splitIdx: 0, splits: new Float32Array(G.splits), name: '', rewound: 0, combo: 0, maxCombo: 0
  };
}
const racers = [makeRacer(0), makeRacer(1)];
const ghostModel = createRunner(true);
ghostModel.group.visible = false;

function trackXFor(p) {
  return nViews === 1 ? 0 : (p === 0 ? -G.gap / 2 : G.gap / 2);
}

function applyTheme(c) {
  scene.fog.color.set(c.fog);
  const g = skyCtx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, c.skyTop);
  g.addColorStop(1, c.skyBottom);
  skyCtx.fillStyle = g;
  skyCtx.fillRect(0, 0, 2, 128);
  skyTex.needsUpdate = true;
  groundMat.color.set(c.track);
  farMat.color.set(c.far);
  treeMat.color.set(c.tree);
  bldMat.color.set(c.bld);
  postMat.color.set(c.post);
}

function pushItem(d, lane, type) {
  if (itemCount >= G.maxItems) return;
  itemD[itemCount] = d;
  itemLane[itemCount] = lane;
  itemType[itemCount] = type;
  itemCount++;
}

function generateItems(c) {
  const rnd = mulberry32(c.seed);
  itemCount = 0;
  for (let d = G.firstRow; d < c.len - G.endMargin; d += c.row) {
    if (rnd() <= c.density) {
      const k = rnd();
      const free = (rnd() * 3) | 0;
      if (k < c.pBoost) {
        pushItem(d, (rnd() * 3) | 0, BOOST);
      } else if (k < c.pBoost + c.pPad) {
        pushItem(d, (rnd() * 3) | 0, PAD);
      } else if (k < c.pBoost + c.pPad + c.pWall) {
        if (rnd() < c.pWall2) {
          for (let l = 0; l < 3; l++) if (l !== free) pushItem(d, l, WALL);
          if (rnd() < 0.45) pushItem(d, free, BOOST);
        } else {
          const l = (free + 1 + ((rnd() * 2) | 0)) % 3;
          pushItem(d, l, WALL);
          if (rnd() < 0.3) pushItem(d, free, BOOST);
        }
      } else {
        let n = 1;
        if (rnd() < c.pBar2) n = 2;
        if (n === 2 && rnd() < c.pBar3) n = 3;
        const start = (rnd() * 3) | 0;
        for (let i = 0; i < n; i++) pushItem(d, (start + i) % 3, BARRIER);
      }
    }
    const mid = d + c.row * 0.5;
    const coinLane = (rnd() * 3) | 0;
    if (rnd() < c.pCoin) {
      const half = (IT.coinRun - 1) * IT.coinSpacing * 0.5;
      for (let i = 0; i < IT.coinRun; i++) pushItem(mid - half + i * IT.coinSpacing, coinLane, COIN);
    }
    if (rnd() < c.pMud) pushItem(mid, (coinLane + 1 + ((rnd() * 2) | 0)) % 3, MUD);
  }
  for (let i = 1; i < itemCount; i++) {
    const d = itemD[i], l = itemLane[i], t = itemType[i];
    let j = i - 1;
    while (j >= 0 && itemD[j] > d) {
      itemD[j + 1] = itemD[j];
      itemLane[j + 1] = itemLane[j];
      itemType[j + 1] = itemType[j];
      j--;
    }
    itemD[j + 1] = d;
    itemLane[j + 1] = l;
    itemType[j + 1] = t;
  }
  typeCount.fill(0);
  for (let i = 0; i < itemCount; i++) itemSlot[i] = typeCount[itemType[i]]++;
}

function placeItem(p, j) {
  const t = itemType[j];
  dum.position.set(trackXFor(p) + (itemLane[j] - 1) * G.laneWidth, itemY[t], -itemD[j]);
  dum.rotation.set(0, t === BOOST ? j * 0.9 : 0, 0);
  dum.scale.set(1, 1, 1);
  dum.updateMatrix();
  itemMeshes[t].setMatrixAt(p * typeCount[t] + itemSlot[j], dum.matrix);
}

function placeItems() {
  for (let t = 0; t < NT; t++) itemMeshes[t].count = typeCount[t] * nViews;
  for (let p = 0; p < nViews; p++) for (let j = 0; j < itemCount; j++) placeItem(p, j);
  for (let t = 0; t < NT; t++) itemMeshes[t].instanceMatrix.needsUpdate = true;
}

function setItemsVisible(v) {
  for (let t = 0; t < NT; t++) itemMeshes[t].visible = v;
}

function placeScenery(c) {
  const rnd = mulberry32(c.seed + 7);
  const S = CONFIG.scenery;
  const span = L + 120;
  const half = (nViews === 2 ? G.gap / 2 : 0) + G.ground / 2;
  for (let k = 0; k < S.trees; k++) {
    const side = k % 2 ? -1 : 1;
    const s = 0.8 + rnd() * 1.4;
    dum.position.set(side * (half + 2.5 + rnd() * 7), 1.5 * s, -(-30 + (k / S.trees) * span + rnd() * 6));
    dum.rotation.set(0, 0, 0);
    dum.scale.set(s, s, s);
    dum.updateMatrix();
    treeMesh.setMatrixAt(k, dum.matrix);
  }
  treeMesh.count = S.trees;
  treeMesh.instanceMatrix.needsUpdate = true;
  for (let k = 0; k < S.buildings; k++) {
    const side = k % 2 ? -1 : 1;
    const w = 3 + rnd() * 3, h = 4 + rnd() * 12, dd = 3 + rnd() * 3;
    dum.position.set(side * (half + 14 + rnd() * 12), h / 2, -(-30 + (k / S.buildings) * span + rnd() * 10));
    dum.rotation.set(0, 0, 0);
    dum.scale.set(w, h, dd);
    dum.updateMatrix();
    bldMesh.setMatrixAt(k, dum.matrix);
  }
  bldMesh.count = S.buildings;
  bldMesh.instanceMatrix.needsUpdate = true;
  let pc = 0;
  if (nViews === 2) {
    for (let z = -20; z < L + 30 && pc < S.maxPosts; z += S.postGap) {
      dum.position.set(0, 0.75, -z);
      dum.rotation.set(0, 0, 0);
      dum.scale.set(1, 1, 1);
      dum.updateMatrix();
      postMesh.setMatrixAt(pc++, dum.matrix);
    }
  }
  postMesh.count = pc;
  postMesh.instanceMatrix.needsUpdate = true;
  dum.scale.set(1, 1, 1);
  medianMesh.visible = nViews === 2;
  medianMesh.scale.set(1, 1, L + G.behind + G.ahead);
  medianMesh.position.set(0, 0.25, -(L + G.ahead - G.behind) / 2);
}

function placeGround() {
  const len = L + G.behind + G.ahead;
  groundTex.repeat.set(1, len / G.texLen);
  for (let p = 0; p < 2; p++) {
    const gm = groundMeshes[p];
    gm.visible = p < nViews;
    gm.scale.set(1, 1, len);
    gm.position.set(trackXFor(p), 0, -(L + G.ahead - G.behind) / 2);
    finishGroups[p].visible = p < nViews;
    finishGroups[p].position.set(trackXFor(p), 0, -L);
    startLines[p].visible = p < nViews;
    startLines[p].position.set(trackXFor(p), 0.02, 0);
  }
  farMesh.scale.set(1, 1, len + 200);
  farMesh.position.set(0, -0.06, -(L + G.ahead - G.behind) / 2);
}

function buildCourse(ci) {
  const c = CO[ci];
  L = c.len;
  applyTheme(c);
  Look.course(ci, c);
  generateItems(c);
  placeItems();
  placeScenery(c);
  placeGround();
}

function hideItem(p, j) {
  const t = itemType[j];
  const m = itemMeshes[t];
  m.setMatrixAt(p * typeCount[t] + itemSlot[j], ZERO);
  m.instanceMatrix.needsUpdate = true;
}

function resetRacer(r, idx, isAI, ai, color, hat, scale, name, stats) {
  r.idx = idx;
  r.trackX = trackXFor(idx);
  r.d = r.pd = 0;
  r.x = r.px = 0;
  r.y = r.py = 0;
  r.vy = 0;
  r.speed = 0;
  r.targetLane = 1;
  r.stunT = r.graceT = r.boostT = r.mudT = r.jumpBuf = 0;
  r.done = false;
  r.finishT = 0;
  r.est = false;
  r.ptr = 0;
  r.used.fill(0);
  r.isAI = isAI;
  r.ai = ai;
  r.speedMul = ai ? ai.speedMul : 1;
  r.aiT = 0.3;
  r.aiBlindT = 0;
  r.phase = 0;
  r.fall = 0;
  r.fov = CAM.fovBase;
  r.hits = 0;
  r.boosts = 0;
  r.coins = 0;
  r.shake = 0;
  r.rewound = 0;
  r.combo = 0;
  r.maxCombo = 0;
  r.splitIdx = 0;
  r.splits.fill(0);
  r.stat.speed = stats.speed;
  r.stat.accel = stats.accel;
  r.stat.jump = stats.jump;
  r.stat.boost = stats.boost;
  r.name = name;
  const m = r.model;
  m.group.visible = idx < nViews;
  m.shadow.visible = idx < nViews;
  m.rig.rotation.x = 0;
  m.bodyMat.color.set(color);
  m.hatMat.color.set(toneOf(hat));
  m.setKind(kindOf(hat));
  m.group.scale.setScalar(scale);
}

function currentAI() {
  return sel.course === BOSS_INDEX ? AIC.boss : AIC.levels[sel.diff];
}

function setupRacers() {
  const me = CH[sel.char];
  const sk = me.skins[slot ? slot.skin[sel.char] : 0];
  resetRacer(racers[0], 0, false, null, sk.color, sk.hat, 1, sel.mode === MODE_2P ? 'P1 ' + me.name : me.name, sel.mode === MODE_2P ? ONE : me);
  const oc = (sel.char + 1) % CH.length;
  const osk = CH[oc].skins[0];
  if (sel.mode === MODE_AI) {
    const ai = currentAI();
    if (sel.course === QUICK_INDEX) {
      if (!quickRival) quickRival = RV[0];
      resetRacer(racers[1], 1, true, ai, quickRival.color, quickRival.hat, 1, quickRival.name, ONE);
    } else if (ai.scale) resetRacer(racers[1], 1, true, ai, ai.color, ai.hat, ai.scale, ai.name, ONE);
    else resetRacer(racers[1], 1, true, ai, osk.color, osk.hat, 1, CH[oc].name, ONE);
  } else {
    resetRacer(racers[1], 1, false, null, osk.color, osk.hat, 1, 'P2 ' + CH[oc].name, ONE);
  }
}
