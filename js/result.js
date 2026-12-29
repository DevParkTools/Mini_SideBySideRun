'use strict';
const gapCv = $('gap');
const gapCtx = gapCv.getContext('2d');
function drawGap(a, b) {
  const w = gapCv.width, h = gapCv.height;
  gapCtx.clearRect(0, 0, w, h);
  let m = 0.5;
  const n = G.splits;
  for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(b.splits[i] - a.splits[i]));
  const mid = h / 2;
  gapCtx.strokeStyle = 'rgba(255,255,255,0.3)';
  gapCtx.lineWidth = 2;
  gapCtx.beginPath();
  gapCtx.moveTo(0, mid);
  gapCtx.lineTo(w, mid);
  gapCtx.stroke();
  gapCtx.beginPath();
  gapCtx.moveTo(0, mid);
  for (let i = 0; i < n; i++) {
    const x = ((i + 1) / n) * w;
    const v = (b.splits[i] - a.splits[i]) / m;
    gapCtx.lineTo(x, mid - v * (h * 0.42));
  }
  gapCtx.lineTo(w, mid);
  gapCtx.closePath();
  gapCtx.fillStyle = 'rgba(125,249,255,0.25)';
  gapCtx.fill();
  gapCtx.strokeStyle = '#7df9ff';
  gapCtx.lineWidth = 3;
  gapCtx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = ((i + 1) / n) * w;
    const v = (b.splits[i] - a.splits[i]) / m;
    if (i === 0) gapCtx.moveTo(x, mid - v * (h * 0.42));
    else gapCtx.lineTo(x, mid - v * (h * 0.42));
  }
  gapCtx.stroke();
  gapCtx.fillStyle = 'rgba(255,255,255,0.6)';
  gapCtx.font = '600 16px system-ui,sans-serif';
  gapCtx.fillText('앞섬', 6, 18);
  gapCtx.fillText('뒤처짐', 6, h - 8);
}

function addChip(parent, text, cls) {
  const s = document.createElement('span');
  s.innerHTML = ic(chipIcon(text));
  s.appendChild(document.createTextNode(text));
  if (cls) s.className = cls;
  parent.appendChild(s);
}

function showResult() {
  const a = racers[0], b = racers[1];
  const mode = sel.mode;
  const diff = a.finishT - b.finishT;
  const absd = Math.abs(diff);
  const finished = !a.est;
  const win = mode === MODE_AI && finished && diff < 0;
  const closeWin = win && absd < G.closeMargin;
  const rivalRun = sel.course === QUICK_INDEX && mode === MODE_AI && quickRival;
  let title, sub = '', l1, l2 = '', l3 = '';
  if (mode === MODE_PRACTICE) {
    title = '연습 끝';
    l1 = a.name + '  ' + fmt(a.finishT) + '초';
  } else {
    if (mode === MODE_AI) title = rivalRun ? rivalVerdict(quickRival, win) : win ? pick(T.win) : pick(T.lose);
    else title = absd < 0.005 ? T.draw : diff < 0 ? T.p1win : T.p2win;
    if (absd < G.closeMargin) sub = T.close;
    else if (rivalRun) sub = fmt(absd) + '초 ' + (win ? '앞섰다' : '뒤졌다');
    l1 = a.name + '  ' + fmt(a.finishT) + '초' + (a.est ? ' (추정)' : '');
    l2 = b.name + '  ' + fmt(b.finishT) + '초' + (b.est ? ' (추정)' : '');
    l3 = '격차 ' + fmt(absd) + '초';
  }
  $('rTitle').textContent = title;
  $('rSub').textContent = sub;
  $('rL1').textContent = l1;
  $('rL2').textContent = l2;
  $('rL3').textContent = l3;
  const rew = $('rRew');
  rew.textContent = '';
  const showGraph = nViews === 2 && finished && !b.est;
  gapCv.style.display = showGraph ? 'block' : 'none';
  if (showGraph) drawGap(a, b);
  $('rStars').textContent = '';
  $('rGoals').textContent = '';
  $('rL4').innerHTML = statLine(a);

  if (mode !== MODE_2P) {
    const st = slot.stats;
    const lvBefore = levelInfo(slot.xp).lv;
    const par = L / R.parSpeed;
    let gold = mode === MODE_AI ? R.finish : R.practice;
    gold += a.coins * R.coin;
    const comboGold = Math.floor(a.maxCombo / 5) * 10;
    if (comboGold > 0) {
      gold += comboGold;
      addChip(rew, '최대 콤보 ' + a.maxCombo + ' +' + comboGold + 'G', 'gold');
    }
    let xp = mode === MODE_AI ? R.xp : R.xpPractice;
    st.races++;
    st.hits += a.hits;
    st.boosts += a.boosts;
    st.coins += a.coins;
    if (win) {
      st.wins++;
      gold += R.win;
      xp += R.xpWin;
      if (closeWin) st.close++;
      if (sel.course === BOSS_INDEX) st.boss++;
      if (!slot.first) {
        slot.first = 1;
        gold += R.firstWin;
        addChip(rew, '첫 승리 보너스 +' + R.firstWin + 'G', 'gold');
      }
    }
    if (mode === MODE_AI) {
      const g1 = win, g2 = finished && a.finishT <= par, g3 = win && a.hits === 0;
      const bits = (g1 ? 1 : 0) | (g2 ? 2 : 0) | (g3 ? 4 : 0);
      const have = slot.stars[sel.course];
      const gainBits = bits & ~have;
      let ng = 0;
      for (let i = 0; i < 3; i++) if ((gainBits >> i) & 1) ng++;
      slot.stars[sel.course] = have | bits;
      if (ng > 0) {
        gold += ng * R.star;
        addChip(rew, '새 별 ' + ng + '개 +' + ng * R.star + 'G', 'gold');
        Snd.star();
      }
      const sb = slot.stars[sel.course];
      $('rStars').innerHTML = starRow(sb);
      $('rGoals').innerHTML = [[g1, '승리'], [g2, fmt(par) + '초 이내'], [g3, '무피격']].map((g) => '<span class="goal" style="opacity:' + (g[0] ? 1 : 0.55) + '">' + ic(g[0] ? 'check' : 'flag') + g[1] + '</span>').join('');
    }
    if (finished && !a.rewound) {
      const prev = slot.best[sel.course];
      if (prev === 0 || a.finishT < prev) {
        slot.best[sel.course] = a.finishT;
        const g = new Uint8Array(rec.subarray(0, recN * 4));
        slot.ghost[sel.course] = b64enc(g);
        addChip(rew, '신기록 ' + fmt(a.finishT) + '초', '');
      } else {
        addChip(rew, '최고 ' + fmt(prev) + '초', '');
      }
    }
    addChip(rew, '코인·보상 +' + gold + 'G', 'gold');
    slot.xp += xp;
    const lvAfter = levelInfo(slot.xp).lv;
    if (lvAfter > lvBefore) {
      let lg = 0;
      for (let l = lvBefore + 1; l <= lvAfter; l++) lg += R.levelGold * l;
      gold += lg;
      addChip(rew, '레벨 업 Lv.' + lvAfter + ' +' + lg + 'G', 'gold');
      for (let c = 0; c < CH.length; c++) {
        if (CH[c].level > lvBefore && CH[c].level <= lvAfter) addChip(rew, CH[c].name + ' 해금', '');
      }
    }
    const ctx = { finished, win, close: closeWin, hits: a.hits };
    for (let i = 0; i < ACH.length; i++) {
      if (!(slot.ach & (1 << i)) && achMet(i, ctx)) {
        slot.ach |= 1 << i;
        gold += ACH[i].gold;
        addChip(rew, '업적 · ' + ACH[i].name + ' +' + ACH[i].gold + 'G', 'gold');
      }
    }
    slot.gold += gold;
    SaveSys.commit();
  }
  if (mode === MODE_AI) (win ? Snd.win() : Snd.lose());
  else Snd.win();
  const isQuick = sel.course === QUICK_INDEX && mode !== MODE_2P;
  const showTime = mode !== MODE_2P && finished;
  const par0 = L / (isQuick ? R.quickParSpeed : R.parSpeed);
  const ratio = a.finishT / par0;
  const gradeCh = ratio <= 0.85 ? 'S' : ratio <= 0.95 ? 'A' : ratio <= 1.1 ? 'B' : 'C';
  const gradeEl = $('rGrade'), timeEl = $('rTime');
  gradeEl.style.display = showTime ? 'block' : 'none';
  timeEl.style.display = showTime ? 'block' : 'none';
  if (showTime) {
    gradeEl.textContent = gradeCh;
    gradeEl.style.animation = 'none';
    void gradeEl.offsetWidth;
    gradeEl.style.animation = '';
    countUp(timeEl, a.finishT, '초');
    if (win || gradeCh !== 'C') {
      const px = a.trackX + a.x, pz = -a.d;
      emit(px, 2, pz, 30, 1, 0.4, 0.6, 9);
      emit(px, 2, pz, 30, 0.4, 1, 0.8, 9);
      emit(px, 2, pz, 30, 1, 0.9, 0.3, 9);
      buzz(40);
    }
  }
  if (isQuick && chal && finished) {
    if (a.rewound) $('rL3').textContent = '되감기를 써서 도전 기록으로 인정되지 않습니다';
    else {
      const dd = a.finishT - chal.t;
      $('rL3').textContent = dd < 0 ? chal.from + '님의 기록을 ' + fmt(-dd) + '초 앞섰습니다' : chal.from + '님보다 ' + fmt(dd) + '초 느립니다. 한 번 더 붙어 보세요';
    }
  }
  lastRun = { t: a.finishT, grade: gradeCh, course: sel.course, valid: finished && !a.rewound && mode !== MODE_2P, rival: rivalRun ? quickRival.name : '', won: !!win, title };
  $('shareBtn').style.display = showTime ? '' : 'none';
  $('cardBtn').style.display = showTime ? '' : 'none';
  setBtn($('shareBtn'), 'share', isQuick ? '친구에게 도전장 보내기' : '결과 자랑하기');
  setBtn($('againBtn'), 'retry', isQuick ? '다시 도전' : '한 번 더');
  const nextOk = isQuick || (sel.course < BOSS_INDEX && mode !== MODE_2P && courseUnlocked(sel.course + 1));
  setBtn($('nextBtn'), 'next', isQuick ? '다른 상대와 붙기' : '다음 코스');
  $('nextBtn').style.display = nextOk ? '' : 'none';
  setScreen('result');
}

function countUp(el, target, suffix) {
  clearInterval(countUp.t);
  let k = 0;
  countUp.t = setInterval(() => {
    k++;
    el.textContent = (target * Math.min(1, k / 24)).toFixed(2) + suffix;
    if (k >= 24) clearInterval(countUp.t);
  }, 30);
}
