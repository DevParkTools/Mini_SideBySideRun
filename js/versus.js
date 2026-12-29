'use strict';
const NET_MS = 60;
const netFoe = { d: 0, x: 0, y: 0, sp: 0, lane: 1, on: false };
let versusSaved = null, versusTimer = 0, versusDoneAt = 0, versusCombo = 0;

function netStep(r, dt) {
  const q = netFoe;
  if (!r.done) q.d += q.sp * dt;
  r.d += q.sp * dt + (q.d - r.d) * Math.min(1, dt * 8);
  r.speed = q.sp;
  r.x += (q.x - r.x) * Math.min(1, dt * 14);
  r.y += (q.y - r.y) * Math.min(1, dt * 22);
  if (r.stunT > 0) r.stunT -= dt;
  if (r.boostT > 0) r.boostT -= dt;
  if (r.done) return;
  while (r.ptr < itemCount && itemD[r.ptr] < r.d - 0.4) {
    const j = r.ptr++;
    const t = itemType[j];
    if ((t === COIN || t === BOOST) && itemLane[j] === q.lane && !r.used[j]) {
      r.used[j] = 1;
      hideItem(r.idx, j);
    }
  }
}

function versusSend() {
  const r = racers[0];
  Versus.match.send({ d: r.d, x: r.x, y: r.y, s: r.speed, l: r.targetLane, b: r.boostT > 0 ? 1 : 0, u: r.stunT > 0 ? 1 : 0 });
}

function versusTick() {
  const m = Versus.match, r = racers[0];
  if (!m || !m.live) return;
  if (m.mode !== 'ai') versusSend();
  if (r.done && !versusDoneAt) {
    versusDoneAt = r.finishT;
    m.send({ f: r.finishT });
  }
  const c = Math.floor(r.combo / 5);
  if (c > versusCombo) {
    if (m.mode === 'ai') racers[1].mudT = 1.1;
    else m.attack(1);
    callout(0, '당근 투척');
  }
  versusCombo = c;
}

function versusResult() {
  const m = Versus.match, a = racers[0], b = racers[1];
  if (!m || !m.host) return;
  const g = a.finishT - b.finishT;
  m.result(Math.abs(g) < 0.005 ? null : g < 0);
}

function versusStop() {
  clearInterval(versusTimer);
  Snd.music(false, null);
}

Versus.setup({
  game: 'Mini_SideBySideRun', title: '토끼 대 토끼', desc: '같은 코스를 나란히 달려 먼저 들어오면 이깁니다. 5콤보마다 상대에게 당근을 던져 느려지게 합니다.',
  rule: 'custom', time: 0,
  theme: { accent: '#ffdf3f', accentInk: '#2a1520', bg: '#fff', ink: '#2a1520', line: '#2a1520', font: 'Title,system-ui,sans-serif' },
  onPrepare: (m) => {
    if (!versusSaved) versusSaved = { slot, sel, rival: quickRival, seed: CO[QUICK_INDEX].seed };
    clearInterval(versusTimer);
    slot = newSlot();
    slot.bonus = 1;
    sel = slot.sel;
    sel.mode = MODE_AI;
    sel.course = QUICK_INDEX;
    sel.diff = m.level;
    sel.ghost = 0;
    CO[QUICK_INDEX].seed = m.seed % 100000;
    quickRival = m.mode === 'ai' ? RV[m.seed % RV.length] : { name: '상대 토끼', custom: true, diff: 0, color: '#8fc7ff', hat: '#cfe6ff|rabbit' };
    setScreen('title');
    startRace();
    versusDoneAt = 0;
    versusCombo = 0;
    netFoe.d = netFoe.x = netFoe.y = netFoe.sp = 0;
    netFoe.lane = 1;
    netFoe.on = m.mode !== 'ai';
    if (netFoe.on) racers[1].isAI = false;
  },
  onStart: () => {
    phaseT = 0;
    versusTimer = setInterval(versusTick, NET_MS);
  },
  onAttack: () => {
    racers[0].mudT = 1.1;
    Versus.splat('🥕', 5);
    Snd.hit();
  },
  onData: (d) => {
    const r = racers[1];
    if (typeof d.f === 'number') {
      r.done = true;
      r.finishT = d.f;
      return;
    }
    if (r.done) {
      netFoe.sp = d.s;
      return;
    }
    netFoe.d = d.d;
    netFoe.x = d.x;
    netFoe.y = d.y;
    netFoe.sp = d.s;
    netFoe.lane = d.l;
    if (d.b) r.boostT = 0.3;
    if (d.u && r.stunT <= 0) r.stunT = 0.3;
  },
  onEnd: versusStop,
  onExit: () => {
    versusStop();
    netFoe.on = false;
    CO[QUICK_INDEX].seed = versusSaved.seed;
    slot = versusSaved.slot;
    sel = versusSaved.sel;
    quickRival = versusSaved.rival;
    versusSaved = null;
    setScreen('title');
  }
});
Versus.button('vsRun', '⚔️ 친구랑 달리기', $('quickBtn'));
Versus.rotateTitle($('title'));
Versus.rotateButton('ghost', $('pRestartBtn'));
